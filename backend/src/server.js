const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const { connectDB, isDBConnected } = require("./config/db");
const { seedDefaultSecurityUser } = require("./controllers/authController");
const studentRequestRoutes = require("./routes/studentRequestRoutes");
const securityRequestRoutes = require("./routes/securityRequestRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PATCH"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Admin/client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Campus Emergency Assistance API is running!",
    database: isDBConnected() ? "mongodb" : "in-memory-fallback",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/requests", studentRequestRoutes);
app.use("/api/requests", securityRequestRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (process.env.NODE_ENV === "production") {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error("JWT_SECRET must be at least 32 characters in production.");
    }
    if (!process.env.SECURITY_USERNAME || !process.env.SECURITY_PASSWORD) {
      throw new Error(
        "SECURITY_USERNAME and SECURITY_PASSWORD must be configured in production."
      );
    }
    if (process.env.SECURITY_PASSWORD.length < 12) {
      throw new Error("SECURITY_PASSWORD must be at least 12 characters.");
    }
  }

  await connectDB();
  await seedDefaultSecurityUser();

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Socket.IO real-time notifications enabled!");
  });
}

startServer().catch((error) => {
  console.error("Backend startup failed:", error.message);
  process.exit(1);
});
