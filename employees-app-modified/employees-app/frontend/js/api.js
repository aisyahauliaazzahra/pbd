// frontend/js/api.js
const BASE = "/api";

async function fetchAPI(path) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

window.API = {
  dashboard: () => fetchAPI("/dashboard"),
  employees: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetchAPI("/employees?" + q);
  },
  employeeDetail: (emp_no) => fetchAPI("/employees/" + emp_no),
  departments: () => fetchAPI("/departments"),
  departmentDetail: (dept_no) => fetchAPI("/departments/" + dept_no),
  salaryStats: () => fetchAPI("/salaries/stats"),
  salaryByDept: () => fetchAPI("/salaries/by-department"),
  topSalaries: (limit = 20) => fetchAPI("/salaries/top?limit=" + limit),
  titles: () => fetchAPI("/titles"),

  // ── NEW: Managers (VIEW & INDEX) ──
  managers: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetchAPI("/managers?" + q);
  },
  searchByLastname: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetchAPI("/managers/search-by-lastname?" + q);
  },
};
