const express = require("express");
const {
  createCategory,
  getCategories,
  getActiveCategories,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const { auth } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", auth, getCategories);
router.get("/active", auth, getActiveCategories);

router.post("/", auth, authorizeRoles("admin"), createCategory);

router
  .route("/:id")
  .put(auth, authorizeRoles("admin"), updateCategory)
  .delete(auth, authorizeRoles("admin"), deleteCategory);

module.exports = router;