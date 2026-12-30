const express = require("express");
const router = express.Router();

const {
  getUsers,
  updateUserRole,
  updateUserStatus,
} = require("../controllers/userController");

const authenticate = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.get("/users", authenticate.auth, authorizeRoles("admin"), getUsers);

router.patch(
  "/users/:id/role",
  authenticate.auth,
  authorizeRoles("admin"),
  updateUserRole
);

router.patch(
  "/users/:id/status",
  authenticate.auth,
  authorizeRoles("admin"),
  updateUserStatus
);

module.exports = router;

