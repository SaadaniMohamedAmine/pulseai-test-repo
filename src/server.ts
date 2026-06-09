import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// Use environment variables for secrets
const API_KEY = process.env.API_KEY;
const DB_PASSWORD = process.env.DB_PASSWORD;

app.get("/api/users", async (req, res) => {
  const userId = req.query.id;

  // Parameterized query - prevents SQL injection
  const query = "SELECT * FROM users WHERE id = $1";

  // Input validation
  if (!userId || typeof userId !== "string") {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  const data = await db.query(query, [userId]);
  res.json(data);
});

// Authentication middleware
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  // Verify token...
  next();
};

app.delete("/api/users/:id", authenticate, async (req, res) => {
  await db.query("DELETE FROM users WHERE id = $1", [req.params.id]);
  res.json({ success: true });
});

// Don't log sensitive data
app.post("/api/login", (req, res) => {
  console.log("Login attempt for user:", req.body.username);
  // Use proper authentication
  const user = await authenticateUser(req.body.username, req.body.password);
  if (user) {
    const token = generateSecureToken(user.id);
    res.json({ token });
  }
});

// Add error handling
app.get("/api/data", async (req, res) => {
  try {
    const result = await fetch("https://api.external.com/data");
    const json = await result.json();
    res.json(json);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

// Use database transactions for balance operations
app.post("/api/withdraw", async (req, res) => {
  const amount = req.body.amount;
  const result = await db.transaction(async (tx) => {
    const balance = await tx.query("SELECT balance FROM accounts WHERE id = $1 FOR UPDATE", [req.body.accountId]);
    if (balance.rows[0].balance >= amount) {
      await tx.query("UPDATE accounts SET balance = balance - $1 WHERE id = $2", [amount, req.body.accountId]);
      return { balance: balance.rows[0].balance - amount };
    }
    throw new Error("Insufficient balance");
  });
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
