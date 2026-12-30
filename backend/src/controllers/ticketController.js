const asyncHandler = require("express-async-handler");
const Ticket = require("../models/Ticket");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const SLA_POLICY = require("../utils/slaPolicy");
const { createNotification } = require("../utils/notificationService");
// @desc    Create ticket
// @route   POST /api/tickets
// @access  Private
const notifyUser = async (req, notificationData) => {
  try {

    await createNotification(null, notificationData);
  } catch (error) {
    // Notifications should not break ticket operations
    console.error("Notification error:", error.message);
  }
};
const notifyTicketParticipants = async (
  req,
  ticket,
  { type, title, message },
) => {
  const recipients = [ticket.createdBy, ticket.assignedTo]
    .filter(Boolean)
    .map((user) => (user._id ? user._id.toString() : user.toString()));

  const uniqueRecipients = [...new Set(recipients)];

  for (const userId of uniqueRecipients) {
    // Don't notify the person who performed the action
    if (userId === req.user._id.toString()) continue;

    await notifyUser(req, {
      userId,
      ticketId: ticket._id,
      type,
      title,
      message,
    });
  }
};


const createTicket = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    type,
    category,
    priority,
    affectedService,
  } = req.body;

  if (!title || !description || !category) {
    res.status(400);
    throw new Error("Title, description, and category are required");
  }

  const selectedPriority = priority || "medium";
  const sla = SLA_POLICY[selectedPriority];

  if (!sla) {
    res.status(400);
    throw new Error("Invalid ticket priority");
  }

  const now = new Date();

  // 1. Create ticket
  const ticket = await Ticket.create({
    title,
    description,
    type,
    category,
    priority: selectedPriority,
    createdBy: req.user._id,
    affectedService,

    responseDeadline: new Date(
      now.getTime() + sla.responseMinutes * 60 * 1000
    ),

    resolutionDeadline: new Date(
      now.getTime() + sla.resolutionMinutes * 60 * 1000
    ),
  });

  const populatedTicket = await Ticket.findById(ticket._id)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role");

  // 2. Find all active admins and agents
  const adminsAndAgents = await User.find({
    role: { $in: ["admin", "agent"] },
    isActive: true,
  }).select("_id");

  // 3. Prepare recipients without duplicates
  const recipientIds = new Set([
    req.user._id.toString(),
    ...adminsAndAgents.map(user => user._id.toString()),
  ]);

  // 4. Create notifications for all recipients
  try {
    await Promise.all(
      [...recipientIds].map(userId => {
        const isCreator =
          userId === req.user._id.toString();

        return createNotification(null, {
          userId,
          ticketId: ticket._id,
          type: "ticket_created",
          title: isCreator
            ? "Ticket Created Successfully"
            : "New Ticket Created",
          message: isCreator
            ? `Your ticket "${ticket.title}" has been created successfully.`
            : `A new ticket "${ticket.title}" has been raised.`,
        });
      })
    );
  } catch (error) {
    console.error("Ticket notification error:", error.message);
  }

  // 5. Return ticket response
  res.status(201).json(populatedTicket);
});


// @desc    Get tickets based on role
// @route   GET /api/tickets
// @access  Private
const assignTicket = asyncHandler(async (req, res) => {
  const { assignedTo } = req.body;

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    { assignedTo: assignedTo || null },
    { new: true },
  )
    .populate("category", "name")
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role");

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  if (assignedTo) {
    const assignedUser = await User.findById(assignedTo);

    if (assignedUser?.email) {
      await sendEmail({
        to: assignedUser.email,
        subject: "New Ticket Assigned",
        text: `You have been assigned a ticket: "${ticket.title}".`,
      });
    }
  }

  res.json(ticket);
});

const getTickets = asyncHandler(async (req, res) => {
  let query = {};

  if (req.user.role === "user") {
    query.createdBy = req.user._id;
  } else if (req.user.role === "agent") {
    query.assignedTo = req.user._id;
  }

  const tickets = await Ticket.find(query)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .sort({ createdAt: -1 });
  if (req.user.role === "user") {
    const name = req.user.name;
    return res.json({ tickets, name });
  }
  res.json(tickets);
});

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("comments.user", "name email role");

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const isOwner = ticket.createdBy._id.toString() === req.user._id.toString();
  const isAssignedAgent =
    ticket.assignedTo &&
    ticket.assignedTo._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAssignedAgent && !isAdmin) {
    res.status(403);
    throw new Error("Access denied");
  }

  res.json(ticket);
});

// @desc    Update ticket basic fields
// @route   PUT /api/tickets/:id
// @access  Private
const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const isOwner = ticket.createdBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";
  const isAssignedAgent =
    ticket.assignedTo &&
    ticket.assignedTo.toString() === req.user._id.toString();

  if (!isOwner && !isAssignedAgent && !isAdmin) {
    res.status(403);
    throw new Error("Access denied");
  }

  const { title, description, category, priority } = req.body;

  if (title !== undefined) ticket.title = title;
  if (description !== undefined) ticket.description = description;
  if (category !== undefined) ticket.category = category;
  if (priority !== undefined) ticket.priority = priority;

  const updatedTicket = await ticket.save();

  
  const populatedTicket = await Ticket.findById(updatedTicket._id)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("comments.user", "name email role");

  // Notify ticket owner and assigned agent
  await notifyTicketParticipants(req, ticket, {
    type: "TICKET_UPDATED",
    title: "Ticket Updated",
    message: `Ticket "${ticket.title}" has been updated.`,
  });

  res.json(populatedTicket);
});

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private
const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const isOwner = ticket.createdBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error("Access denied");
  }

  await ticket.deleteOne();

  res.json({ message: "Ticket deleted successfully" });
});

// @desc    Assign ticket to agent
// @route   PATCH /api/tickets/:id/assign
// @access  Private/Admin
const assignticket = asyncHandler(async (req, res) => {
  const { assignedTo } = req.body;

  if (!assignedTo) {
    res.status(400);
    throw new Error("assignedTo user id is required");
  }

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const agentUser = await User.findById(assignedTo);

  if (!agentUser) {
    res.status(404);
    throw new Error("Assigned user not found");
  }

  if (agentUser.role !== "agent" || !agentUser.isActive) {
    res.status(400);
    throw new Error("Ticket can only be assigned to an agent or admin");
  }

  const previousAssignedTo = ticket.assignedTo
    ? ticket.assignedTo.toString()
    : null;

  ticket.assignedTo = assignedTo;

  if (ticket.status === "open") {
    ticket.status = "in-progress";
  }

  await ticket.save();

  // Notify newly assigned agent
  if (previousAssignedTo !== assignedTo.toString()) {
    await notifyUser(req, {
      userId: agentUser._id,
      ticketId: ticket._id,
      type: "TICKET_ASSIGNED",
      title: "New Ticket Assigned",
      message: `You have been assigned ticket "${ticket.title}".`,
    });

    // Notify ticket owner
    await notifyUser(req, {
      userId: ticket.createdBy,
      ticketId: ticket._id,
      type: "TICKET_ASSIGNED",
      title: "Agent Assigned",
      message: `An agent has been assigned to your ticket "${ticket.title}".`,
    });
  }

  const populatedTicket = await Ticket.findById(ticket._id)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("comments.user", "name email role");

  res.json(populatedTicket);
});

// @desc    Update ticket status
// @route   PATCH /api/tickets/:id/status
// @access  Private/Admin/Agent
const updateTicketStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!status) {
    res.status(400);
    throw new Error("Status is required");
  }

  const allowedStatuses = ["open", "in-progress", "resolved", "closed"];

  if (!allowedStatuses.includes(status)) {
    res.status(400);
    throw new Error("Invalid ticket status");
  }

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const isAssignedAgent =
    ticket.assignedTo &&
    ticket.assignedTo.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isAssignedAgent && !isAdmin) {
    res.status(403);
    throw new Error("Only assigned agent or admin can update status");
  }

const previousStatus = ticket.status;

ticket.status = status;
  if (["resolved", "closed"].includes(status)) {
    // Preserve the original resolution timestamp
    if (!ticket.resolvedAt) {
      ticket.resolvedAt = new Date();
    }
  } else {
    // Ticket reopened: clear the previous resolution timestamp
    ticket.resolvedAt = null;
  }

  await ticket.save();

const populatedTicket = await Ticket.findById(ticket._id)
  .populate("createdBy", "name email role")
  .populate("assignedTo", "name email role")
  .populate("comments.user", "name email role");

// Notify participants only when status actually changes
if (previousStatus !== status) {
  await notifyTicketParticipants(req, ticket, {
    type: "TICKET_STATUS_CHANGED",
    title: "Ticket Status Changed",
    message: `Ticket "${ticket.title}" status changed from ${previousStatus} to ${status}.`,
  });
}

res.json(populatedTicket);
});

// @desc    Add comment to ticket
// @route   POST /api/tickets/:id/comments
// @access  Private
const addCommentToTicket = asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (!message) {
    res.status(400);
    throw new Error("Comment message is required");
  }

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const isOwner = ticket.createdBy.toString() === req.user._id.toString();
  const isAssignedAgent =
    ticket.assignedTo &&
    ticket.assignedTo.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAssignedAgent && !isAdmin) {
    res.status(403);
    throw new Error("Access denied");
  }

  ticket.comments.push({
    user: req.user._id,
    message,
  });

  // Record the first actual response from support
  if (["agent", "admin"].includes(req.user.role) && !ticket.firstResponseAt) {
    ticket.firstResponseAt = new Date();
  }

  await ticket.save();

  const populatedTicket = await Ticket.findById(ticket._id)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("comments.user", "name email role");

  res.status(201).json(populatedTicket);
});

const getusers = asyncHandler(async (req, res) => {
  const users = await User.find({
    role: "agent",
    isActive: true,
  }).select("name email department");

  res.status(200).json({ data: users });
});

const getIncidents = asyncHandler(async (req, res) => {
  let filter = { type: "incident" };

  // Regular users can see only incidents they created
  if (req.user.role === "user") {
    filter.createdBy = req.user._id;
  }

  // Agents can see only incidents assigned to them
  if (req.user.role === "agent") {
    filter.assignedTo = req.user._id;
  }

  // Admins can see all incidents

  const incidents = await Ticket.find(filter)
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("comments.user", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents,
  });
});

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  assignTicket,
  assignticket,
  updateTicketStatus,
  addCommentToTicket,
  getusers,
  getIncidents,
};
