require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const registerNotificationListener = require("./listeners/notificationListener");
const requestLogger = require("./middleware/requestLogger");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();

// 1. Global request logger
app.use(requestLogger);

// 2. CORS for local Vite dev and preview origins
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
    ],
    credentials: true,
    exposedHeaders: ["X-Cache"],
  })
);

// 3. JSON body parser
app.use(express.json());

// 4. API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// 5. 404 handler
app.use(notFound);

// 6. Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    registerNotificationListener();
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
