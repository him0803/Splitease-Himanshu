
const express = require("express");
const mongoose = require("mongoose");

const Person = require("../models/Person");
const Expense = require("../models/Expense");

const router = express.Router();

// GET: Get all people
router.get("/", async (req, res) => {
  try {
    const people = await Person.find().sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      people
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch people"
    });
  }
});

// POST: Add a person
router.post("/", async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Person name is required"
      });
    }

    const existingPerson = await Person.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (existingPerson) {
      return res.status(409).json({
        success: false,
        message: "This person already exists"
      });
    }

    const person = await Person.create({ name });

    res.status(201).json({
      success: true,
      message: "Person added successfully",
      person
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add person"
    });
  }
});

// DELETE: Remove a person and their expenses
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid person ID"
      });
    }

    const person = await Person.findById(id);

    if (!person) {
      return res.status(404).json({
        success: false,
        message: "Person not found"
      });
    }

    await Expense.deleteMany({ paidBy: id });
    await Person.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Person and their expenses deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete person"
    });
  }
});

module.exports = router;
