// backend/routes/departments.js
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET /api/departments — semua departemen + jumlah karyawan aktif
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
         d.dept_no,
         d.dept_name,
         COUNT(DISTINCT de.emp_no) AS total_employees,
         CONCAT(e.first_name, ' ', e.last_name) AS manager_name
       FROM departments d
       LEFT JOIN dept_emp de ON d.dept_no = de.dept_no AND de.to_date = '9999-01-01'
       LEFT JOIN dept_manager dm ON d.dept_no = dm.dept_no AND dm.to_date = '9999-01-01'
       LEFT JOIN employees e ON dm.emp_no = e.emp_no
       GROUP BY d.dept_no, d.dept_name, e.first_name, e.last_name
       ORDER BY total_employees DESC`
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/departments/:dept_no — detail departemen
router.get("/:dept_no", async (req, res) => {
  try {
    const { dept_no } = req.params;

    const [[dept]] = await db.query(
      `SELECT d.dept_no, d.dept_name,
        COUNT(DISTINCT de.emp_no) as total_employees
       FROM departments d
       LEFT JOIN dept_emp de ON d.dept_no = de.dept_no AND de.to_date = '9999-01-01'
       WHERE d.dept_no = ?
       GROUP BY d.dept_no, d.dept_name`,
      [dept_no]
    );

    const [genderDist] = await db.query(
      `SELECT e.gender, COUNT(*) as count
       FROM dept_emp de
       JOIN employees e ON de.emp_no = e.emp_no
       WHERE de.dept_no = ? AND de.to_date = '9999-01-01'
       GROUP BY e.gender`,
      [dept_no]
    );

    const [[salaryStats]] = await db.query(
      `SELECT
         ROUND(AVG(s.salary)) as avg_salary,
         MAX(s.salary) as max_salary,
         MIN(s.salary) as min_salary
       FROM dept_emp de
       JOIN salaries s ON de.emp_no = s.emp_no AND s.to_date = '9999-01-01'
       WHERE de.dept_no = ? AND de.to_date = '9999-01-01'`,
      [dept_no]
    );

    res.json({ dept, genderDist, salaryStats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
