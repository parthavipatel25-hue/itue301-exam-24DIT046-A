require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const {
  registerNotificationListeners,
} = require("./listeners/notificationListener");
const requestLogger = require("./middleware/requestLogger");
const {
  notFoundHandler,
  globalErrorHandler,
} = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Register event listeners once on startup
registerNotificationListeners();

// Core middleware
app.use(cors({ exposedHeaders: ["X-Cache"] }));
app.use(express.json());
app.use(requestLogger);

// API v1 routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// 404 and global error handlers (must be registered last)
app.use(notFoundHandler);
app.use(globalErrorHandler);

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in environment variables.");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
