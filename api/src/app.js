const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const authRoutes =
require("./routes/authRoutes");

const taskRoutes =
require("./routes/taskRoutes");

const projectRoutes =
require("./routes/projectRoutes");

const userRoutes =
require("./routes/userRoutes");

const app = express();

const notificationRoutes =
require(
 "./routes/notificationRoutes"
);

app.use(cors());

app.use(express.json());

app.get("/health", (_req, res) => {
  const mongoConnected = mongoose.connection.readyState === 1;

  return res.status(mongoConnected ? 200 : 503).json({
    status: mongoConnected ? "ok" : "unavailable",
    checks: {
      mongodb: mongoConnected ? "connected" : "disconnected",
    },
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/tasks", taskRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/users", userRoutes);

app.use("/api/notifications", notificationRoutes);

app.use(require("./middlewares/errorMiddleware"));

module.exports = app;
