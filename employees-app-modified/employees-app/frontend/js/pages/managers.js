// frontend/js/pages/managers.js
// ─────────────────────────────────────────────────────────────
// Halaman Laporan Manager  — dua tab:
//   1. Laporan Manager     (dari VIEW view_manager_department)
//   2. Cari by Last Name   (menggunakan INDEX idx_last_name)
// ─────────────────────────────────────────────────────────────

/* ── State ── */
let mgrState = {
  page: 1, limit: 20, totalPages: 1,
  dept: "", activeOnly: false,
};
let srchState = {
  q: "", page: 1, limit: 20, totalPages: 1,
};
let srchTimeout;

/* ── Init ── */
function initManagersPage() {
  const el = document.getElementById("page-managers");
  el.innerHTML = `
    <div class="page-header">
      <h2>Laporan Manager & Pencarian</h2>
      <p>Data dari VIEW SQL &amp; INDEX last_name</p>
    </div>

    <!-- Tabs -->
    <div class="tab-bar" style="margin-bottom:1.25rem">
      <button class="tab-btn active" id="tab-mgr"  onclick="switchMgrTab('mgr')">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        Laporan Manager
      </button>
      <button class="tab-btn" id="tab-search" onclick="switchMgrTab('search')">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        Cari by Last Name
      </button>
    </div>

    <!-- Panel: Laporan Manager -->
    <div id="panel-mgr">
      <!-- Source badge + timing -->
      <div class="source-bar" id="mgr-sourcebar">
        <span class="source-badge">VIEW: view_manager_department</span>
      </div>

      <!-- Controls -->
      <div class="controls" style="margin-top:.75rem">
        <input class="search-input" id="mgr-dept-filter" placeholder="Filter departemen…"
          oninput="onMgrDeptChange(this.value)" style="max-width:240px">
        <label class="toggle-label">
          <input type="checkbox" id="mgr-active-toggle" onchange="onMgrActiveChange(this.checked)">
          Hanya manager aktif
        </label>
      </div>

      <div class="card" style="padding:0;overflow:hidden;margin-bottom:.75rem">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID Manager</th>
                <th>Nama Manager</th>
                <th>Departemen</th>
                <th>Mulai Jabatan</th>
                <th>Akhir Jabatan</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="mgr-table-body">
              <tr><td colspan="6" class="loading"><div class="spinner"></div> Memuat…</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="pagination">
        <span id="mgr-info" style="color:var(--text-muted);font-size:12px"></span>
        <div class="pagination-btns" id="mgr-pagination"></div>
      </div>
    </div>

    <!-- Panel: Cari by Last Name -->
    <div id="panel-search" style="display:none">
      <!-- Source badge -->
      <div class="source-bar" id="srch-sourcebar">
        <span class="source-badge index-badge">INDEX: idx_last_name ON employees(last_name)</span>
      </div>

      <div class="controls" style="margin-top:.75rem">
        <div style="position:relative;flex:1;max-width:360px">
          <svg style="position:absolute;left:10px;top:50%;transform:translateY(-50%);opacity:.4"
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input class="search-input" id="srch-input"
            placeholder="Ketik last name… (contoh: Smith)"
            oninput="onLastnameInput(this.value)"
            style="padding-left:34px;width:100%">
        </div>
      </div>

      <!-- EXPLAIN info box -->
      <div class="explain-box" id="explain-box" style="display:none">
        <div class="explain-title">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          EXPLAIN Query Result
        </div>
        <div id="explain-content" class="explain-content"></div>
      </div>

      <div class="card" style="padding:0;overflow:hidden;margin-bottom:.75rem">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Emp No</th>
                <th>Nama Lengkap</th>
                <th>Tanggal Lahir</th>
                <th>Tanggal Masuk</th>
                <th>Gender</th>
              </tr>
            </thead>
            <tbody id="srch-table-body">
              <tr><td colspan="5" class="empty">Ketik last name untuk mencari…</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="pagination">
        <span id="srch-info" style="color:var(--text-muted);font-size:12px"></span>
        <div class="pagination-btns" id="srch-pagination"></div>
      </div>
    </div>
  `;

  loadManagers();
}

/* ── Tab switching ── */
function switchMgrTab(tab) {
  const isMgr = tab === "mgr";
  document.getElementById("panel-mgr").style.display    = isMgr ? "" : "none";
  document.getElementById("panel-search").style.display = isMgr ? "none" : "";
  document.getElementById("tab-mgr").classList.toggle("active", isMgr);
  document.getElementById("tab-search").classList.toggle("active", !isMgr);
}

/* ── Load Manager Report ── */
async function loadManagers(resetPage = false) {
  if (resetPage) mgrState.page = 1;
  const tbody = document.getElementById("mgr-table-body");
  const infoEl = document.getElementById("mgr-info");
  const pagEl  = document.getElementById("mgr-pagination");
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="6" class="loading"><div class="spinner"></div> Memuat dari VIEW…</td></tr>`;

  try {
    const data = await API.managers({
      page:   mgrState.page,
      limit:  mgrState.limit,
      dept:   mgrState.dept,
      active: mgrState.activeOnly ? "1" : "",
    });

    mgrState.totalPages = data.pagination.totalPages;
    const { page, total, totalPages } = data.pagination;

    // Update source bar dengan timing
    const srcBar = document.getElementById("mgr-sourcebar");
    srcBar.innerHTML = `
      <span class="source-badge">VIEW: view_manager_department</span>
      <span class="timing-badge">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
        Query: <strong>${data.queryMs} ms</strong>
      </span>
    `;

    infoEl.textContent = total > 0
      ? `${((page-1)*mgrState.limit)+1}–${Math.min(page*mgrState.limit, total)} dari ${total.toLocaleString()} riwayat manager`
      : "Tidak ada data";

    if (!data.data.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty">Tidak ada data manager ditemukan</td></tr>`;
      pagEl.innerHTML = "";
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    tbody.innerHTML = data.data.map(m => {
      const isActive = m.periode_selesai >= today || m.periode_selesai === "9999-01-01";
      const statusBadge = isActive
        ? `<span class="badge badge-green">Aktif</span>`
        : `<span class="badge" style="background:rgba(255,255,255,0.06);color:var(--text-dim)">Non-aktif</span>`;

      return `
        <tr>
          <td style="font-family:monospace;font-size:12px;color:var(--text-dim)">${m.manager_id}</td>
          <td style="font-weight:500">${m.nama_manager}</td>
          <td>
            <span class="dept-chip">${m.nama_departemen}</span>
          </td>
          <td style="color:var(--text-muted);font-size:12px">${fmtDate(m.periode_mulai)}</td>
          <td style="color:var(--text-muted);font-size:12px">${fmtDate(m.periode_selesai)}</td>
          <td>${statusBadge}</td>
        </tr>`;
    }).join("");

    renderPagination(pagEl, page, totalPages, "goMgrPage");
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty">Error: ${err.message}</td></tr>`;
  }
}

function onMgrDeptChange(val) {
  clearTimeout(srchTimeout);
  srchTimeout = setTimeout(() => {
    mgrState.dept = val;
    loadManagers(true);
  }, 350);
}

function onMgrActiveChange(checked) {
  mgrState.activeOnly = checked;
  loadManagers(true);
}

function goMgrPage(p) {
  if (p < 1 || p > mgrState.totalPages) return;
  mgrState.page = p;
  loadManagers();
}

/* ── Last Name Search ── */
function onLastnameInput(val) {
  clearTimeout(srchTimeout);
  srchState.q = val.trim();
  if (!srchState.q) {
    document.getElementById("srch-table-body").innerHTML =
      `<tr><td colspan="5" class="empty">Ketik last name untuk mencari…</td></tr>`;
    document.getElementById("srch-info").textContent = "";
    document.getElementById("srch-pagination").innerHTML = "";
    document.getElementById("explain-box").style.display = "none";
    document.getElementById("srch-sourcebar").innerHTML =
      `<span class="source-badge index-badge">INDEX: idx_last_name ON employees(last_name)</span>`;
    return;
  }
  srchTimeout = setTimeout(() => searchByLastname(true), 300);
}

async function searchByLastname(resetPage = false) {
  if (resetPage) srchState.page = 1;
  const tbody  = document.getElementById("srch-table-body");
  const infoEl = document.getElementById("srch-info");
  const pagEl  = document.getElementById("srch-pagination");
  if (!tbody) return;

  tbody.innerHTML = `<tr><td colspan="5" class="loading"><div class="spinner"></div> Mencari dengan INDEX…</td></tr>`;

  try {
    const data = await API.searchByLastname({
      q:     srchState.q,
      page:  srchState.page,
      limit: srchState.limit,
    });

    srchState.totalPages = data.pagination?.totalPages || 1;
    const { page, total, totalPages } = data.pagination || { page:1, total:0, totalPages:1 };

    // Update source bar + timing
    const srcBar = document.getElementById("srch-sourcebar");
    srcBar.innerHTML = `
      <span class="source-badge index-badge">INDEX: idx_last_name ON employees(last_name)</span>
      <span class="timing-badge">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
        Query: <strong>${data.queryMs} ms</strong>
      </span>
    `;

    // EXPLAIN box
    if (data.explain) {
      const ex = data.explain;
      document.getElementById("explain-box").style.display = "";
      document.getElementById("explain-content").innerHTML = `
        <div class="explain-row"><span class="ek">type</span><span class="ev ev-${ex.type}">${ex.type}</span></div>
        <div class="explain-row"><span class="ek">possible_keys</span><span class="ev">${ex.possible_keys || '—'}</span></div>
        <div class="explain-row"><span class="ek">key (digunakan)</span><span class="ev ev-key">${ex.key || '—'}</span></div>
        <div class="explain-row"><span class="ek">key_len</span><span class="ev">${ex.key_len || '—'}</span></div>
        <div class="explain-row"><span class="ek">rows (estimasi)</span><span class="ev">${ex.rows?.toLocaleString() || '—'}</span></div>
        <div class="explain-row"><span class="ek">Extra</span><span class="ev">${ex.Extra || '—'}</span></div>
      `;
    }

    infoEl.textContent = total > 0
      ? `${((page-1)*srchState.limit)+1}–${Math.min(page*srchState.limit, total)} dari ${total.toLocaleString()} karyawan`
      : "";

    if (!data.data.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty">Tidak ada karyawan dengan last name "<b>${srchState.q}</b>"</td></tr>`;
      pagEl.innerHTML = "";
      return;
    }

    tbody.innerHTML = data.data.map(e => `
      <tr>
        <td style="font-family:monospace;font-size:12px;color:var(--text-dim)">${e.emp_no}</td>
        <td style="font-weight:500">${e.first_name} <strong>${e.last_name}</strong></td>
        <td style="color:var(--text-muted);font-size:12px">${fmtDate(e.birth_date)}</td>
        <td style="color:var(--text-muted);font-size:12px">${fmtDate(e.hire_date)}</td>
        <td><span class="badge badge-${e.gender?.toLowerCase()}">${e.gender === 'M' ? 'Laki-laki' : 'Perempuan'}</span></td>
      </tr>
    `).join("");

    renderPagination(pagEl, page, totalPages, "goSrchPage");
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">Error: ${err.message}</td></tr>`;
  }
}

function goSrchPage(p) {
  if (p < 1 || p > srchState.totalPages) return;
  srchState.page = p;
  searchByLastname();
}

/* ── Helpers ── */
function fmtDate(d) {
  if (!d) return "—";
  const s = d.split ? d.split("T")[0] : String(d).split("T")[0];
  if (s === "9999-01-01") return '<span style="color:var(--green)">Sekarang</span>';
  return s;
}

function renderPagination(el, page, totalPages, fnName) {
  let pages = [];
  for (let i = Math.max(1, page-2); i <= Math.min(totalPages, page+2); i++) pages.push(i);
  el.innerHTML = `
    <button class="btn-page" onclick="${fnName}(${page-1})" ${page<=1?'disabled':''}>‹</button>
    ${pages.map(p => `<button class="btn-page ${p===page?'active':''}" onclick="${fnName}(${p})">${p}</button>`).join("")}
    <button class="btn-page" onclick="${fnName}(${page+1})" ${page>=totalPages?'disabled':''}>›</button>
  `;
}
