const asyncHandler = require("express-async-handler");
const Category = require("../models/Category");

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, isActive } = req.body;

  if (!name) {
    res.status(400);
    throw new Error("Category name is required");
  }

  const existingCategory = await Category.findOne({
    name: name.trim(),
  });

  if (existingCategory) {
    res.status(400);
    throw new Error("Category already exists");
  }

  const category = await Category.create({
    name: name.trim(),
    description: description || "",
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json(category);
});

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).sort({ name: 1 });
  res.json(categories);
});

// @desc    Get active categories
// @route   GET /api/categories/active
// @access  Private
const getActiveCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json(categories);
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  const { name, description, isActive } = req.body;

  if (name !== undefined) {
    const duplicate = await Category.findOne({
      name: name.trim(),
      _id: { $ne: category._id },
    });

    if (duplicate) {
      res.status(400);
      throw new Error("Another category with this name already exists");
    }

    category.name = name.trim();
  }

  if (description !== undefined) {
    category.description = description;
  }

  if (isActive !== undefined) {
    category.isActive = isActive;
  }

  const updatedCategory = await category.save();
  res.json(updatedCategory);
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error("Category not found");
  }

  await category.deleteOne();

  res.json({ message: "Category deleted successfully" });
});

module.exports = {
  createCategory,
  getCategories,
  getActiveCategories,
  updateCategory,
  deleteCategory,
};