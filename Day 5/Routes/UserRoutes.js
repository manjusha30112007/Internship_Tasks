import express from "express";
import User from "../model/UserModel.js";
import CheckRole from "../middleware/CheckRole.js";

const router = express.Router();

// CREATE USER
router.post("/", async (req, res) => {
  try {
    const newUser = await User.create(req.body);

    res.status(201).json({
      message: "User created successfully",
      user: newUser
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// GET ALL USERS
router.get("/", async (req, res) => {
  try {
    const users = await User.find();

    res.status(200).json(users);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE USER
router.delete("/:id",CheckRole, async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "User deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

export default router;