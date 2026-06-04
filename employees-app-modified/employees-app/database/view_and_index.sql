-- ============================================================
-- FILE: database/view_and_index.sql
-- Jalankan file ini di MySQL untuk membuat VIEW dan INDEX
-- ============================================================

-- ============================================================
-- 1. VIEW: view_manager_department
--    Menampilkan seluruh riwayat manager setiap departemen
-- ============================================================

DROP VIEW IF EXISTS view_manager_department;

CREATE VIEW view_manager_department AS
SELECT
    dm.emp_no                                         AS manager_id,
    CONCAT(e.first_name, ' ', e.last_name)            AS nama_manager,
    d.dept_name                                       AS nama_departemen,
    dm.from_date                                      AS periode_mulai,
    dm.to_date                                        AS periode_selesai
FROM
    dept_manager dm
    JOIN employees   e ON dm.emp_no  = e.emp_no
    JOIN departments d ON dm.dept_no = d.dept_no
ORDER BY
    d.dept_name, dm.from_date;

-- Cek hasil VIEW
-- SELECT * FROM view_manager_department;


-- ============================================================
-- 2. INDEX: idx_last_name pada tabel employees
--    Mempercepat pencarian berdasarkan kolom last_name
-- ============================================================

-- Hapus index dulu jika sudah ada (aman dijalankan ulang)
DROP INDEX IF EXISTS idx_last_name ON employees;

CREATE INDEX idx_last_name ON employees(last_name);

-- ============================================================
-- 3. Contoh EXPLAIN — verifikasi index digunakan oleh optimizer
-- ============================================================

EXPLAIN SELECT * FROM employees WHERE last_name = 'Smith';

-- ============================================================
-- Selesai. Jalankan dengan:
--   mysql -u root -p employees < database/view_and_index.sql
-- ============================================================
