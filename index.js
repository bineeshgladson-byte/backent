require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.get("/", (req, res) => {
  res.send("City Helper Backend Running");
});

// ✅ GET all services
app.get("/services", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM services");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// ✅ POST new service
app.post("/services", async (req, res) => {
  const { name, location, phone, category, description } = req.body;

  try {
    const newService = await pool.query(
      "INSERT INTO services (name, location, phone, category, description) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [name, location, phone, category, description]
    );

    res.json(newService.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// DELETE service
app.delete("/services/:id", async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM services WHERE id = $1", [id]);
    res.json({ message: "Service deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// UPDATE service
app.put("/services/:id", async (req, res) => {
  const { id } = req.params;
  const { name, location, phone, category, description } = req.body;

  try {
    const updatedService = await pool.query(
      "UPDATE services SET name=$1, location=$2, phone=$3, category=$4, description=$5 WHERE id=$6 RETURNING *",
      [name, location, phone, category, description, id]
    );

    res.json(updatedService.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

pool.connect((err) => {
  if (err) {
    console.error("Database connection error:", err);
  } else {
    console.log("Connected to PostgreSQL database");
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});