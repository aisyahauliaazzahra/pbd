// backend/routes/employees.js
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET /api/employees?page=1&limit=20&search=&gender=
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || "";
    const gender = req.query.gender || "";

    let whereClause = "WHERE 1=1";
    const params = [];

    if (search) {
      whereClause += " AND (e.first_name LIKE ? OR e.last_name LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (gender) {
      whereClause += " AND e.gender = ?";
      params.push(gender);
    }

    const [rows] = await db.query(
      `SELECT e.emp_no, e.first_name, e.last_name, e.birth_date, e.hire_date, e.gender
       FROM employees e
       ${whereClause}
       ORDER BY e.emp_no
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM employees e ${whereClause}`,
      params
    );

    res.json({
      data: rows,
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

// GET /api/employees/:emp_no — detail satu karyawan
router.get("/:emp_no", async (req, res) => {
  try {
    const { emp_no } = req.params;

    const [[employee]] = await db.query(
      `SELECT * FROM employees WHERE emp_no = ?`,
      [emp_no]
    );

    if (!employee) return res.status(404).json({ error: "Karyawan tidak ditemukan" });

    const [salaries] = await db.query(
      `SELECT salary, from_date, to_date FROM salaries WHERE emp_no = ? ORDER BY from_date DESC LIMIT 5`,
      [emp_no]
    );

    const [titles] = await db.query(
      `SELECT title, from_date, to_date FROM titles WHERE emp_no = ? ORDER BY from_date DESC`,
      [emp_no]
    );

    const [departments] = await db.query(
      `SELECT d.dept_name, de.from_date, de.to_date
       FROM dept_emp de JOIN departments d ON de.dept_no = d.dept_no
       WHERE de.emp_no = ? ORDER BY de.from_date DESC`,
      [emp_no]
    );

    res.json({ employee, salaries, titles, departments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
