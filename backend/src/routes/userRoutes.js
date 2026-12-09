const express = require("express");
const router = express.Router();

const {
  getUsers,
  updateUserRole,
  updateUserStatus,
} = require("../controllers/userController");

const { auth } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.get("/users", auth, authorizeRoles("admin"), getUsers);

router.patch(
  "/users/:id/role",
  auth,
  authorizeRoles("admin"),
  updateUserRole
);

router.patch(
  "/users/:id/status",
  auth,
  authorizeRoles("admin"),
  updateUserStatus
);

module.exports = router;

