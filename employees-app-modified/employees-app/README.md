# HR Dashboard — Database Employees

Dashboard web untuk visualisasi data dari database **employees** MySQL.
Dibuat dengan **Node.js + Express** (backend) dan **HTML/CSS/JS vanilla** (frontend).

---

## Struktur Proyek

```
employees-app/
├── backend/
│   ├── config/
│   │   └── database.js       # Koneksi MySQL (pool)
│   ├── routes/
│   │   ├── dashboard.js      # GET /api/dashboard
│   │   ├── employees.js      # GET /api/employees, /api/employees/:id
│   │   ├── departments.js    # GET /api/departments, /api/departments/:id
│   │   ├── salaries.js       # GET /api/salaries/stats, /by-department, /top
│   │   └── titles.js         # GET /api/titles
│   ├── server.js             # Entry point Express
│   └── package.json
├── frontend/
│   ├── css/
│   │   └── style.css         # Stylesheet utama (dark theme)
│   ├── js/
│   │   ├── api.js            # Helper fetch ke API
│   │   └── pages/
│   │       ├── dashboard.js  # Halaman dashboard
│   │       ├── employees.js  # Halaman karyawan + modal detail
│   │       ├── departments.js
│   │       └── salaries.js   # Halaman gaji + jabatan
│   └── index.html            # SPA utama
├── .env.example
└── README.md
```

---

## Cara Menjalankan

### 1. Pastikan MySQL berjalan & import database

```bash
mysql -u root -p < employees.sql
```

### 2. Setup backend

```bash
cd backend
npm install
```

### 3. Konfigurasi environment

```bash
cp ../.env.example .env
# Edit .env sesuai kredensial MySQL Anda
```

Isi file `.env`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=employees
PORT=3000
```

### 4. Jalankan server

```bash
# Mode production
npm start

# Mode development (auto-restart)
npm run dev
```

### 5. Buka browser

```
http://localhost:3000
```

---

## Fitur

| Halaman | Fitur |
|---------|-------|
| **Dashboard** | Ringkasan total karyawan, departemen, rata-rata gaji, distribusi gender, tren rekrutmen |
| **Karyawan** | Tabel paginasi 20/halaman, pencarian nama, filter gender, modal detail per karyawan |
| **Departemen** | Bar chart horizontal, tabel dengan manager aktif |
| **Gaji** | Statistik (avg/min/max), distribusi rentang, perbandingan per departemen, top 15 gaji |
| **Jabatan** | Doughnut chart, bar chart horizontal, tabel persentase |

---

## API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/dashboard` | Ringkasan dashboard |
| GET | `/api/employees?page=1&limit=20&search=&gender=` | List karyawan dengan paginasi |
| GET | `/api/employees/:emp_no` | Detail satu karyawan |
| GET | `/api/departments` | Semua departemen |
| GET | `/api/departments/:dept_no` | Detail departemen |
| GET | `/api/salaries/stats` | Statistik & distribusi gaji |
| GET | `/api/salaries/by-department` | Rata-rata gaji per departemen |
| GET | `/api/salaries/top?limit=20` | Top N gaji tertinggi |
| GET | `/api/titles` | Distribusi jabatan |

---

## Teknologi

- **Backend**: Node.js, Express, mysql2
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla), Chart.js
- **Database**: MySQL (schema employees standar)
