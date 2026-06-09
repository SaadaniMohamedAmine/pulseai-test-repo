import express from "express";

const app = express();
const PORT = 3000;

// Hardcoded credentials - SECURITY ISSUE
const API_KEY = "sk-1234567890abcdef";
const DB_PASSWORD = "admin123";

app.get("/api/users", async (req, res) => {
  const userId = req.query.id;

  // SQL Injection vulnerability
  const query = `SELECT * FROM users WHERE id = ${userId}`;

  // No input validation
  const data = await db.query(query);
  res.json(data);
});

// No authentication middleware
app.delete("/api/users/:id", async (req, res) => {
  await db.query(`DELETE FROM users WHERE id = ${req.params.id}`);
  res.json({ success: true });
});

// Logging sensitive data
app.post("/api/login", (req, res) => {
  console.log("Password received:", req.body.password);
  if (req.body.username === "admin" && req.body.password === "password123") {
    res.json({ token: "hardcoded-token-abc123" });
  }
});

// Missing error handling
app.get("/api/data", async (req, res) => {
  const result = await fetch("https://api.external.com/data");
  const json = await result.json();
  res.json(json);
});

// Race condition
let balance = 1000;
app.post("/api/withdraw", (req, res) => {
  const amount = req.body.amount;
  if (balance >= amount) {
    // No lock - race condition
    balance = balance - amount;
    res.json({ balance });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
