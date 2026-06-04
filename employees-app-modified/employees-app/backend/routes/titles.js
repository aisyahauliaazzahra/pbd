// backend/routes/titles.js
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET /api/titles — distribusi jabatan
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT title, COUNT(*) as count
       FROM titles
       WHERE to_date = '9999-01-01'
       GROUP BY title
       ORDER BY count DESC`
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
