
const express = require("express");
const Group = require("../models/Group");
const protect = require("../middleware/authMiddleware");


const router = express.Router();

// GET - Fetch user's groups
router.get("/", protect, async (req, res) => {
  try {
    const groups = await Group.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: groups.length,
      groups,
    });
  } catch (error) {
    console.error("GET GROUPS ERROR:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching groups",
    });
  }
});

// POST - Create group
router.post("/", protect, async (req, res) => {
  try {
    const { name, members } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !Array.isArray(members) ||
      members.length < 2 ||
      members.length > 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a group name and between 2 and 6 members",
      });
    }

    if (
      members.some(
        (member) => typeof member !== "string" || !member.trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every member must have a valid name",
      });
    }

    const group = await Group.create({
      name: name.trim(),
      owner: req.user.id,
      members: members.map((member) => member.trim()),
    });

    res.status(201).json({
      success: true,
      message: "Group created successfully",
      group,
    });
  } catch (error) {
    console.error("CREATE GROUP ERROR:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while creating group",
    });
  }
});

// DELETE - Delete group
router.delete("/:id", protect, async (req, res) => {
  try {
    const group = await Group.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Group deleted successfully",
    });
  } catch (error) {
    console.error("DELETE GROUP ERROR:", error.message);

    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Group not found",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while deleting group",
    });
  }
});

module.exports = router;
