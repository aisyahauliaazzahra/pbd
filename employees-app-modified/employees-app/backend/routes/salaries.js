// backend/routes/salaries.js
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET /api/salaries/stats — statistik gaji global
router.get("/stats", async (req, res) => {
  try {
    const [[stats]] = await db.query(
      `SELECT
         ROUND(AVG(salary)) as avg_salary,
         MAX(salary) as max_salary,
         MIN(salary) as min_salary,
         COUNT(*) as total_records
       FROM salaries
       WHERE to_date = '9999-01-01'`
    );

    // distribusi rentang gaji
    const [distribution] = await db.query(
      `SELECT
         CASE
           WHEN salary < 40000 THEN '< 40k'
           WHEN salary < 50000 THEN '40k–50k'
           WHEN salary < 60000 THEN '50k–60k'
           WHEN salary < 70000 THEN '60k–70k'
           WHEN salary < 80000 THEN '70k–80k'
           WHEN salary < 90000 THEN '80k–90k'
           WHEN salary < 100000 THEN '90k–100k'
           WHEN salary < 120000 THEN '100k–120k'
           ELSE '> 120k'
         END as range_label,
         COUNT(*) as count
       FROM salaries
       WHERE to_date = '9999-01-01'
       GROUP BY range_label
       ORDER BY MIN(salary)`
    );

    res.json({ stats, distribution });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/salaries/by-department — rata-rata gaji per departemen
router.get("/by-department", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
         d.dept_name,
         ROUND(AVG(s.salary)) as avg_salary,
         MAX(s.salary) as max_salary,
         MIN(s.salary) as min_salary
       FROM salaries s
       JOIN dept_emp de ON s.emp_no = de.emp_no AND de.to_date = '9999-01-01'
       JOIN departments d ON de.dept_no = d.dept_no
       WHERE s.to_date = '9999-01-01'
       GROUP BY d.dept_no, d.dept_name
       ORDER BY avg_salary DESC`
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/salaries/top — top 20 gaji tertinggi
router.get("/top", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const [rows] = await db.query(
      `SELECT
         e.emp_no,
         CONCAT(e.first_name, ' ', e.last_name) as full_name,
         s.salary,
         d.dept_name,
         t.title
       FROM salaries s
       JOIN employees e ON s.emp_no = e.emp_no
       LEFT JOIN dept_emp de ON e.emp_no = de.emp_no AND de.to_date = '9999-01-01'
       LEFT JOIN departments d ON de.dept_no = d.dept_no
       LEFT JOIN titles t ON e.emp_no = t.emp_no AND t.to_date = '9999-01-01'
       WHERE s.to_date = '9999-01-01'
       ORDER BY s.salary DESC
       LIMIT ?`,
      [limit]
    );
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
