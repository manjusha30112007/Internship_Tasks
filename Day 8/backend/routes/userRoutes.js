import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import streamifier from "streamifier";
import User from "../models/userModel.js";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";
import protect from "../middleware/authMiddleware.js";
import checkRole from "../middleware/checkRole.js";

const router = express.Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 24 * 60 * 60 * 1000,
};

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "pulseworks",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  age: user.age,
  role: user.role,
  imageUrl: user.imageUrl,
  createdAt: user.createdAt,
});

// 1-3. REGISTER USER: Hash password with bcrypt & store user in MongoDB
router.post("/register", upload.single("image"), async (req, res) => {
  let uploadedPublicId;

  try {
    const { name, email, password, age, role } = req.body;

    if (!name || !email || !password || !age) {
      return res.status(400).json({
        message: "Name, email, password, and age are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        message: "A user with this email already exists",
      });
    }

    let imageUrl = "";
    let imagePublicId = "";
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
      uploadedPublicId = result.public_id;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      age: Number(age),
      role: role === "admin" ? "admin" : "student",
      imageUrl,
      imagePublicId,
    });

    return res.status(201).json({
      message: "User registered successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId);
    }
    return res.status(400).json({
      message: error.message,
    });
  }
});

// 4-7. LOGIN: Compare password with bcrypt, generate JWT & store in HttpOnly cookie
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, COOKIE_OPTIONS);

    return res.status(200).json({
      message: "Login successful",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

// 11. LOGOUT: Clear the HttpOnly cookie
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return res.status(200).json({
    message: "Logged out successfully",
  });
});

// 8-9. PROTECTED ROUTE: Identify the logged-in user
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    user: sanitizeUser(req.user),
  });
});

// 10. RBAC PROTECTED ROUTE: Accessible to both student and admin
router.get("/dashboard", protect, checkRole("student", "admin"), (req, res) => {
  return res.status(200).json({
    message: `Welcome to the user dashboard, ${req.user.name} (${req.user.role})`,
    user: sanitizeUser(req.user),
  });
});

// 10. RBAC PROTECTED ROUTE: Admin-only resource
router.get("/admin", protect, checkRole("admin"), (req, res) => {
  return res.status(200).json({
    message: `Admin access granted for ${req.user.name}`,
  });
});

// 10. ADMIN-ONLY: Get all users
router.get("/", protect, checkRole("admin"), async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

// 10. ADMIN-ONLY: Delete a user
router.delete("/:id", protect, checkRole("admin"), async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        message: "Admin cannot delete their own active account",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.imagePublicId) {
      await cloudinary.uploader.destroy(user.imagePublicId);
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
});

export default router;
