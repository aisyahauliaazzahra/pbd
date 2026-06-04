// backend/routes/managers.js
// ─────────────────────────────────────────────────────────────
// Route untuk laporan manager (menggunakan VIEW) dan pencarian
// karyawan berdasarkan last_name (menggunakan INDEX)
// ─────────────────────────────────────────────────────────────

const express = require("express");
const router  = express.Router();
const db      = require("../config/database");

// ─────────────────────────────────────────────────────────────
// GET /api/managers
// Ambil data dari VIEW view_manager_department
// Query params:
//   dept   - filter nama departemen (opsional)
//   active - "1" → hanya manager aktif (to_date >= CURDATE())
//   page, limit - pagination
// ─────────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const dept   = req.query.dept   || "";
    const active = req.query.active || "";

    let where  = "WHERE 1=1";
    const params = [];

    if (dept) {
      where += " AND nama_departemen LIKE ?";
      params.push(`%${dept}%`);
    }
    if (active === "1") {
      where += " AND periode_selesai >= CURDATE()";
    }

    const t0 = Date.now();

    const [rows] = await db.query(
      `SELECT manager_id, nama_manager, nama_departemen, periode_mulai, periode_selesai
       FROM   view_manager_department
       ${where}
       ORDER  BY nama_departemen, periode_mulai DESC
       LIMIT  ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM view_manager_department ${where}`,
      params
    );

    const queryMs = Date.now() - t0;

    res.json({
      data: rows,
      queryMs,
      source: "VIEW: view_manager_department",
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/managers/search-by-lastname
// Cari karyawan berdasarkan last_name menggunakan INDEX
// Query params:
//   q     - kata kunci last_name (wajib)
//   page, limit - pagination
// ─────────────────────────────────────────────────────────────
router.get("/search-by-lastname", async (req, res) => {
  try {
    const q      = req.query.q     || "";
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    if (!q.trim()) {
      return res.json({
        data: [],
        queryMs: 0,
        total: 0,
        explain: null,
        message: "Masukkan kata kunci last_name",
      });
    }

    const t0 = Date.now();

    // Query utama — memanfaatkan INDEX idx_last_name
    const [rows] = await db.query(
      `SELECT emp_no, first_name, last_name, birth_date, hire_date, gender
       FROM   employees
       WHERE  last_name LIKE ?
       ORDER  BY last_name, first_name
       LIMIT  ? OFFSET ?`,
      [`${q}%`, limit, offset]   // prefix match → pakai index penuh
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM employees WHERE last_name LIKE ?`,
      [`${q}%`]
    );

    const queryMs = Date.now() - t0;

    // EXPLAIN untuk menampilkan info penggunaan INDEX
    const [explainRows] = await db.query(
      `EXPLAIN SELECT * FROM employees WHERE last_name LIKE ?`,
      [`${q}%`]
    );

    res.json({
      data: rows,
      queryMs,
      total,
      source: "INDEX: idx_last_name ON employees(last_name)",
      explain: explainRows[0] || null,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
