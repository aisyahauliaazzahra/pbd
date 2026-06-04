// frontend/js/pages/employees.js
let empState = { page: 1, search: '', gender: '', totalPages: 1 };
let searchTimeout;

async function loadEmployees(resetPage = false) {
  if (resetPage) empState.page = 1;
  const container = document.getElementById('emp-table-body');
  const paginationEl = document.getElementById('emp-pagination');
  const infoEl = document.getElementById('emp-info');

  container.innerHTML = `<tr><td colspan="6" class="loading"><div class="spinner"></div> Memuat...</td></tr>`;

  try {
    const data = await API.employees({
      page: empState.page,
      limit: 20,
      search: empState.search,
      gender: empState.gender
    });

    empState.totalPages = data.pagination.totalPages;
    const { page, total, totalPages } = data.pagination;

    infoEl.textContent = `Menampilkan ${((page-1)*20)+1}–${Math.min(page*20, total)} dari ${total.toLocaleString()} karyawan`;

    if (!data.data.length) {
      container.innerHTML = `<tr><td colspan="6" class="empty">Tidak ada karyawan ditemukan</td></tr>`;
      paginationEl.innerHTML = '';
      return;
    }

    container.innerHTML = data.data.map(e => `
      <tr onclick="openEmployeeDetail(${e.emp_no})" style="cursor:pointer">
        <td style="font-family:monospace;font-size:12px;color:var(--text-dim)">${e.emp_no}</td>
        <td style="font-weight:500">${e.first_name} ${e.last_name}</td>
        <td style="color:var(--text-muted)">${e.birth_date?.split('T')[0] || '-'}</td>
        <td style="color:var(--text-muted)">${e.hire_date?.split('T')[0] || '-'}</td>
        <td><span class="badge badge-${e.gender?.toLowerCase()}">${e.gender === 'M' ? 'Laki-laki' : 'Perempuan'}</span></td>
        <td style="color:var(--accent);font-size:12px">Detail →</td>
      </tr>
    `).join('');

    // Pagination
    let pages = [];
    for (let i = Math.max(1, page-2); i <= Math.min(totalPages, page+2); i++) pages.push(i);
    paginationEl.innerHTML = `
      <button class="btn-page" onclick="goEmpPage(${page-1})" ${page<=1?'disabled':''}>‹</button>
      ${pages.map(p => `<button class="btn-page ${p===page?'active':''}" onclick="goEmpPage(${p})">${p}</button>`).join('')}
      <button class="btn-page" onclick="goEmpPage(${page+1})" ${page>=totalPages?'disabled':''}>›</button>
    `;
  } catch (err) {
    container.innerHTML = `<tr><td colspan="6" class="empty">⚠️ Error: ${err.message}</td></tr>`;
  }
}

function goEmpPage(p) {
  if (p < 1 || p > empState.totalPages) return;
  empState.page = p;
  loadEmployees();
}

async function openEmployeeDetail(emp_no) {
  const overlay = document.getElementById('modal-overlay');
  const body = document.getElementById('modal-body');
  overlay.classList.add('open');
  body.innerHTML = `<div class="loading"><div class="spinner"></div> Memuat detail...</div>`;

  try {
    const { employee: e, salaries, titles, departments } = await API.employeeDetail(emp_no);

    const latestSalary = salaries[0]?.salary;
    const latestTitle = titles[0]?.title || '-';
    const latestDept = departments[0]?.dept_name || '-';

    document.getElementById('modal-header-content').innerHTML = `
      <div>
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:4px;font-family:monospace">#${e.emp_no}</div>
        <div style="font-size:18px;font-weight:600;font-family:'Syne',sans-serif">${e.first_name} ${e.last_name}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${latestTitle} · ${latestDept}</div>
      </div>
    `;

    body.innerHTML = `
      <div class="detail-section">
        <h4>Info Pribadi</h4>
        <div class="detail-row"><span class="detail-key">Tanggal Lahir</span><span class="detail-val">${e.birth_date?.split('T')[0]||'-'}</span></div>
        <div class="detail-row"><span class="detail-key">Gender</span><span class="detail-val"><span class="badge badge-${e.gender?.toLowerCase()}">${e.gender==='M'?'Laki-laki':'Perempuan'}</span></span></div>
        <div class="detail-row"><span class="detail-key">Tanggal Bergabung</span><span class="detail-val">${e.hire_date?.split('T')[0]||'-'}</span></div>
      </div>
      <div class="detail-section">
        <h4>Gaji (5 Terakhir)</h4>
        ${salaries.length ? salaries.map(s => `
          <div class="detail-row">
            <span class="detail-key">${s.from_date?.split('T')[0]} – ${s.to_date==='9999-01-01'?'Sekarang':s.to_date?.split('T')[0]}</span>
            <span class="detail-val" style="color:var(--green)">$${Number(s.salary).toLocaleString()}</span>
          </div>
        `).join('') : '<div class="empty" style="padding:1rem">Tidak ada data gaji</div>'}
      </div>
      <div class="detail-section">
        <h4>Riwayat Jabatan</h4>
        ${titles.length ? titles.map(t => `
          <div class="detail-row">
            <span class="detail-key">${t.from_date?.split('T')[0]} – ${t.to_date==='9999-01-01'?'Sekarang':t.to_date?.split('T')[0]}</span>
            <span class="detail-val">${t.title}</span>
          </div>
        `).join('') : '<div class="empty" style="padding:1rem">Tidak ada data jabatan</div>'}
      </div>
      <div class="detail-section">
        <h4>Riwayat Departemen</h4>
        ${departments.length ? departments.map(d => `
          <div class="detail-row">
            <span class="detail-key">${d.from_date?.split('T')[0]} – ${d.to_date==='9999-01-01'?'Sekarang':d.to_date?.split('T')[0]}</span>
            <span class="detail-val">${d.dept_name}</span>
          </div>
        `).join('') : '<div class="empty" style="padding:1rem">Tidak ada data departemen</div>'}
      </div>
    `;
  } catch (err) {
    body.innerHTML = `<div class="empty">⚠️ Gagal memuat detail: ${err.message}</div>`;
  }
}

function initEmployeesPage() {
  const container = document.getElementById('page-employees');
  container.innerHTML = `
    <div class="page-header">
      <h2>Karyawan</h2>
      <p>Data dari tabel <code>employees</code> — klik baris untuk detail</p>
    </div>
    <div class="controls">
      <input class="search-input" type="text" id="emp-search" placeholder="Cari nama karyawan..." oninput="onEmpSearch(this.value)">
      <select class="filter-select" id="emp-gender" onchange="onEmpGender(this.value)">
        <option value="">Semua gender</option>
        <option value="M">Laki-laki</option>
        <option value="F">Perempuan</option>
      </select>
    </div>
    <div class="card" style="padding:0;overflow:hidden">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No</th><th>Nama</th><th>Tgl Lahir</th><th>Bergabung</th><th>Gender</th><th></th>
            </tr>
          </thead>
          <tbody id="emp-table-body"></tbody>
        </table>
      </div>
      <div style="padding:10px 14px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
        <span id="emp-info" style="font-size:12px;color:var(--text-muted)"></span>
        <div class="pagination-btns" id="emp-pagination"></div>
      </div>
    </div>
  `;
  loadEmployees();
}

function onEmpSearch(val) {
  empState.search = val;
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => loadEmployees(true), 400);
}

function onEmpGender(val) {
  empState.gender = val;
  loadEmployees(true);
}

window.initEmployeesPage = initEmployeesPage;
window.goEmpPage = goEmpPage;
window.openEmployeeDetail = openEmployeeDetail;
window.onEmpSearch = onEmpSearch;
window.onEmpGender = onEmpGender;
