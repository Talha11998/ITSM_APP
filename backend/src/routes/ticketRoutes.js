const express = require("express");
const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  updateTicketStatus,
  addCommentToTicket,
  getusers,
  getIncidents,
  assignticket
} = require("../controllers/ticketController");

const { auth } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");
const router = express.Router();


  router
  .route("/")
  .get(auth, getTickets)
  .post(auth, upload.single("attachment"), createTicket);

router.get("/incidents", auth, getIncidents);


router
  .route("/:id")
  .get(auth, getTicketById)
  .put(auth, updateTicket)
  .delete(auth, deleteTicket);

router.patch("/:id/assign", auth, authorizeRoles("admin"), assignticket);

router.patch(
  "/:id/status",
  auth,
  authorizeRoles("admin", "agent"),
  updateTicketStatus
);

router.post("/:id/comments", auth, addCommentToTicket);




module.exports = router;