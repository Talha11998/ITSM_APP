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

const authenticate = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");
const router = express.Router();


  router
  .route("/")
  .get(authenticate.auth, getTickets)
  .post(authenticate.auth, upload.single("attachment"), createTicket);

router.get("/incidents", authenticate.auth, getIncidents);


router
  .route("/:id")
  .get(authenticate.auth, getTicketById)
  .put(authenticate.auth, updateTicket)
  .delete(authenticate.auth, deleteTicket);

router.patch("/:id/assign", authenticate.auth, authorizeRoles("admin"), assignticket);

router.patch(
  "/:id/status",
  authenticate.auth,
  authorizeRoles("admin", "agent"),
  updateTicketStatus
);

router.post("/:id/comments", authenticate.auth, addCommentToTicket);




module.exports = router;