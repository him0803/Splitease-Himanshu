
const express = require("express");
const mongoose = require("mongoose");

const Expense = require("../models/Expense");
const Group = require("../models/Group");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Check group ownership
const getOwnedGroup = async (groupId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return null;
  }

  return Group.findOne({
    _id: groupId,
    owner: userId,
  });
};

// GET: Fetch expenses for a specific group
router.get("/:id/expenses", protect, async (req, res) => {
  try {
    const group = await getOwnedGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    const expenses = await Expense.find({
      group: group._id,
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      expenses,
    });
  } catch (error) {
    console.error("GET GROUP EXPENSES ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch expenses",
    });
  }
});

// POST: Add expense to a specific group
router.post("/:id/expenses", protect, async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    const group = await getOwnedGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: "Expense description is required",
      });
    }

    if (
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0",
      });
    }

    if (
      !paidBy ||
      !group.members.some(
        (member) =>
          member.toLowerCase() === paidBy.trim().toLowerCase()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Payer must be a member of this group",
      });
    }

    const expense = await Expense.create({
      group: group._id,
      description: description.trim(),
      amount: Number(amount),
      paidBy: group.members.find(
        (member) =>
          member.toLowerCase() === paidBy.trim().toLowerCase()
      ),
    });

    res.status(201).json({
      success: true,
      message: "Expense added successfully",
      expense,
    });
  } catch (error) {
    console.error("CREATE GROUP EXPENSE ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to add expense",
    });
  }
});

// PUT: Update an expense
router.put("/:id/expenses/:expenseId", protect, async (req, res) => {
  try {
    const { description, amount, paidBy } = req.body;

    const group = await getOwnedGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    const expense = await Expense.findOne({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Expense description is required",
        });
      }

      expense.description = description.trim();
    }

    if (amount !== undefined) {
      if (
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Amount must be greater than 0",
        });
      }

      expense.amount = Number(amount);
    }

    if (paidBy !== undefined) {
      if (
        typeof paidBy !== "string" ||
        !group.members.some(
          (member) =>
            member.toLowerCase() === paidBy.trim().toLowerCase()
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Payer must be a member of this group",
        });
      }

      expense.paidBy = group.members.find(
        (member) =>
          member.toLowerCase() === paidBy.trim().toLowerCase()
      );
    }

    await expense.save();

    res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    console.error("UPDATE GROUP EXPENSE ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update expense",
    });
  }
});

// DELETE: Delete an expense from a specific group
router.delete("/:id/expenses/:expenseId", protect, async (req, res) => {
  try {
    const group = await getOwnedGroup(req.params.id, req.user.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.expenseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      group: group._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("DELETE GROUP EXPENSE ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete expense",
    });
  }
});

module.exports = router;
