const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/inventoryDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

/* USER SCHEMA */
const User = mongoose.model("User", {
  username: String,
  password: String
});

/* PRODUCT SCHEMA */
const Product = mongoose.model("Product", {
  name: String,
  qty: Number,
  price: Number
});

/* SIGNUP */
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  const user = new User({
    username,
    password: hashed
  });

  await user.save();
  res.send("User Registered");
});

/* LOGIN */
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  const match = await bcrypt.compare(password, user.password);

  if (match) {
    const token = jwt.sign({ username: user.username }, "SECRET_KEY", { expiresIn: "24h" });
    res.json({ message: "Login success", token });
  } else {
    res.status(401).json({ message: "Wrong password" });
  }
});

/* AUTH MIDDLEWARE */
const authenticateToken = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) return res.status(401).send("Access Denied");
  try {
    const verified = jwt.verify(token, "SECRET_KEY");
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).send("Invalid Token");
  }
};

/* PRODUCT APIs */
app.post("/add", authenticateToken, async (req, res) => {
  const p = new Product(req.body);
  await p.save();
  res.send("Added");
});

app.get("/products", authenticateToken, async (req, res) => {
  const data = await Product.find();
  res.json(data);
});

app.put("/update/:id", authenticateToken, async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, req.body);
  res.send("Updated");
});

app.delete("/delete/:id", authenticateToken, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.send("Deleted");
});

app.listen(3000, () => console.log("Server running on port 3000"));