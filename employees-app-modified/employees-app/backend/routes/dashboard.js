// backend/routes/dashboard.js
const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET /api/dashboard — ringkasan semua data untuk halaman utama
router.get("/", async (req, res) => {
  try {
    // total karyawan
    const [[{ totalEmployees }]] = await db.query(
      `SELECT COUNT(*) as totalEmployees FROM employees`
    );

    // total departemen
    const [[{ totalDepartments }]] = await db.query(
      `SELECT COUNT(*) as totalDepartments FROM departments`
    );

    // rata-rata gaji aktif
    const [[{ avgSalary }]] = await db.query(
      `SELECT ROUND(AVG(salary)) as avgSalary FROM salaries WHERE to_date = '9999-01-01'`
    );

    // jabatan unik aktif
    const [[{ totalTitles }]] = await db.query(
      `SELECT COUNT(DISTINCT title) as totalTitles FROM titles WHERE to_date = '9999-01-01'`
    );

    // gender distribution
    const [genderDist] = await db.query(
      `SELECT gender, COUNT(*) as count FROM employees GROUP BY gender`
    );

    // top 6 departemen by jumlah karyawan
    const [topDepts] = await db.query(
      `SELECT d.dept_name, COUNT(de.emp_no) as count
       FROM departments d
       JOIN dept_emp de ON d.dept_no = de.dept_no AND de.to_date = '9999-01-01'
       GROUP BY d.dept_no, d.dept_name
       ORDER BY count DESC
       LIMIT 6`
    );

    // tren rekrutmen per tahun
    const [hireTrend] = await db.query(
      `SELECT YEAR(hire_date) as year, COUNT(*) as count
       FROM employees
       GROUP BY year
       ORDER BY year`
    );

    res.json({
      summary: { totalEmployees, totalDepartments, avgSalary, totalTitles },
      genderDist,
      topDepts,
      hireTrend,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
