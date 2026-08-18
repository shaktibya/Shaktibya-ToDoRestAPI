const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

const app = express();

// Load .env from the main ToDoRestAPI folder
const envPath = path.join(__dirname, "..", ".env");
dotenv.config({ path: envPath });

// Stop immediately if MONGO_URL is missing
if (!process.env.MONGO_URL) {
  console.error("MONGO_URL was not found in:", envPath);
  process.exit(1);
}

// Middleware: reads JSON request bodies
app.use(express.json());

// Import task routes
const taskRoutes = require("./routes/TaskRoute");

// Use task routes
app.use("/api/tasks", taskRoutes);

// Home route
app.get("/", (req, res) => {
  res.status(200).json({ message: "To-Do List API is running" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);

  res.status(500).json({
    error: err.message
  });
});

// Start only after MongoDB connects successfully
const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("Successfully connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });