
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import middleware from "./middleware/logger.js";
import UserRoutes from "./Routes/UserRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(middleware);

app.use(cors({
    origin: "http://localhost:5173"
}));

// User Routes
app.use("/api/users", UserRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("User Management Backend is running!");
});

// Check MongoDB URL
if (!process.env.MONGO_URI) {
    console.log("MongoDB URI is missing in .env file!");
    process.exit(1);
}

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 5001;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });
