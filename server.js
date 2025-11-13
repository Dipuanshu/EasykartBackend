/** @format */

// server.js
import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import cors from "cors";
import jwt from "jsonwebtoken"; // ✅ ADD THIS
import productsRouter from "./routes/products.js"; // ✅ use .js if ES module
import config from "./config.js"; // ✅ same here
import userModel from "./models/User.js"; // ✅ import properly

const app = express();

// ✅ JWT Secret key
const jwtKey = "e-commerce-secret-key"; // you can move this to config if you want

// ✅ Middlewares (order matters)
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// ✅ Test route
app.get("/", (req, res) =>
  res.send({ success: true, message: "Product API is running" })
);

// ✅ REGISTER
app.post("/register", async (req, res) => {
  try {
    const { email, password, ...rest } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existing = await userModel.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const users = new userModel({ email, password, ...rest });
    let result = await users.save();
    result = result.toObject();
    delete result.password;

    const token = jwt.sign({ id: result._id, email: result.email }, jwtKey, {
      expiresIn: "2h",
    });

    res.send({ result, auth: token });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ LOGIN
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const users = await userModel
    .findOne({ email, password })
    .select("-password");
  if (!users) {
    return res.status(404).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ id: users._id, email: users.email }, jwtKey, {
    expiresIn: "2h",
  });

  res.send({ users, auth: token });
});

// ✅ Product routes
app.use("/api/products", productsRouter);

// ✅ Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

// ✅ MongoDB + Server start
async function start() {
  try {
    await mongoose.connect(config.mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB connected");
    app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
