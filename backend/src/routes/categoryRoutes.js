const express = require("express");
const {
  createCategory,
  getCategories,
  getActiveCategories,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const authenticate = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", authenticate.auth, getCategories);
router.get("/active", authenticate.auth, getActiveCategories);

router.post("/", authenticate.auth, authorizeRoles("admin"), createCategory);

router
  .route("/:id")
  .put(authenticate.auth, authorizeRoles("admin"), updateCategory)
  .delete(authenticate.auth, authorizeRoles("admin"), deleteCategory);

module.exports = router;