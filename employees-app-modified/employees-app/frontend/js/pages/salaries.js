// frontend/js/pages/salaries.js
let salaryCharts = {};

async function loadSalaries() {
  const container = document.getElementById('page-salaries');
  container.innerHTML = `<div class="loading"><div class="spinner"></div> Memuat data gaji...</div>`;

  try {
    const [statsRes, deptRes, topRes] = await Promise.all([
      API.salaryStats(), API.salaryByDept(), API.topSalaries(15)
    ]);

    const { stats, distribution } = statsRes;
    const deptData = deptRes.data;
    const topData = topRes.data;

    container.innerHTML = `
      <div class="page-header">
        <h2>Gaji</h2>
        <p>Analisis data dari tabel <code>salaries</code> (karyawan aktif)</p>
      </div>
      <div class="metrics-grid">
        <div class="metric-card"><div class="metric-label">Rata-rata Gaji</div><div class="metric-value">$${Number(stats.avg_salary).toLocaleString()}</div></div>
        <div class="metric-card green"><div class="metric-label">Gaji Tertinggi</div><div class="metric-value">$${Number(stats.max_salary).toLocaleString()}</div></div>
        <div class="metric-card rose"><div class="metric-label">Gaji Terendah</div><div class="metric-value">$${Number(stats.min_salary).toLocaleString()}</div></div>
        <div class="metric-card amber"><div class="metric-label">Total Records</div><div class="metric-value">${Number(stats.total_records).toLocaleString()}</div></div>
      </div>
      <div class="cards-grid">
        <div class="card full">
          <div class="card-title">Distribusi Rentang Gaji</div>
          <div style="position:relative;height:220px"><canvas id="c-salary-dist"></canvas></div>
        </div>
        <div class="card full">
          <div class="card-title">Rata-rata Gaji per Departemen</div>
          <div style="position:relative;height:220px"><canvas id="c-salary-dept"></canvas></div>
        </div>
      </div>
      <div class="card" style="padding:0;overflow:hidden">
        <div style="padding:1rem 1.25rem;border-bottom:1px solid var(--border)">
          <div class="card-title" style="margin:0">Top 15 Gaji Tertinggi</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Nama</th><th>Jabatan</th><th>Departemen</th><th>Gaji</th></tr></thead>
            <tbody>
              ${topData.map((e, i) => `
                <tr>
                  <td style="color:var(--text-dim);font-size:12px">${i+1}</td>
                  <td style="font-weight:500">${e.full_name}</td>
                  <td style="color:var(--text-muted);font-size:12px">${e.title||'—'}</td>
                  <td style="color:var(--text-muted);font-size:12px">${e.dept_name||'—'}</td>
                  <td><span class="badge badge-green">$${Number(e.salary).toLocaleString()}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    Object.values(salaryCharts).forEach(c => c.destroy());
    salaryCharts = {};

    salaryCharts.dist = new Chart(document.getElementById('c-salary-dist'), {
      type: 'bar',
      data: {
        labels: distribution.map(d => d.range_label),
        datasets: [{ data: distribution.map(d => d.count), backgroundColor: '#3ecf8e', borderRadius: 5, borderSkipped: false }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { callback: v => v >= 1000 ? (v/1000).toFixed(0)+'k' : v, color: '#555b6a', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          x: { ticks: { color: '#8a8f9a', font: { size: 10 }, autoSkip: false }, grid: { display: false } }
        }
      }
    });

    salaryCharts.dept = new Chart(document.getElementById('c-salary-dept'), {
      type: 'bar',
      data: {
        labels: deptData.map(d => d.dept_name.length > 12 ? d.dept_name.substring(0,12)+'…' : d.dept_name),
        datasets: [{ data: deptData.map(d => d.avg_salary), backgroundColor: '#9b7cf4', borderRadius: 5, borderSkipped: false }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { callback: v => '$'+(v/1000).toFixed(0)+'k', color: '#555b6a', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          x: { ticks: { color: '#8a8f9a', font: { size: 10 }, autoSkip: false, maxRotation: 30 }, grid: { display: false } }
        }
      }
    });

  } catch (err) {
    container.innerHTML = `<div class="empty">⚠️ Error: ${err.message}</div>`;
  }
}

window.loadSalaries = loadSalaries;

// ── TITLES ──
let titleCharts = {};

async function loadTitles() {
  const container = document.getElementById('page-titles');
  container.innerHTML = `<div class="loading"><div class="spinner"></div> Memuat data jabatan...</div>`;

  const COLORS = ['#5b8ef0','#3ecf8e','#f06b6b','#9b7cf4','#f5a623','#38bdf8','#fb7185'];

  try {
    const { data } = await API.titles();
    const total = data.reduce((s, t) => s + t.count, 0);

    container.innerHTML = `
      <div class="page-header">
        <h2>Jabatan</h2>
        <p>Data dari tabel <code>titles</code> (jabatan aktif)</p>
      </div>
      <div class="cards-grid">
        <div class="card">
          <div class="card-title">Distribusi Jabatan</div>
          <div class="chart-legend" id="title-legend">
            ${data.map((t,i) => `<span><span class="legend-dot" style="background:${COLORS[i]}"></span>${t.title}</span>`).join('')}
          </div>
          <div style="position:relative;height:220px"><canvas id="c-title-pie"></canvas></div>
        </div>
        <div class="card">
          <div class="card-title">Jumlah per Jabatan</div>
          <div style="position:relative;height:260px"><canvas id="c-title-bar"></canvas></div>
        </div>
      </div>
      <div class="card" style="padding:0;overflow:hidden">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Jabatan</th><th>Jumlah</th><th>% Total</th></tr></thead>
            <tbody>
              ${data.map((t,i) => `
                <tr>
                  <td style="font-weight:500;display:flex;align-items:center;gap:8px">
                    <span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${COLORS[i]};flex-shrink:0"></span>
                    ${t.title}
                  </td>
                  <td>${Number(t.count).toLocaleString()}</td>
                  <td style="color:var(--text-muted)">${((t.count/total)*100).toFixed(1)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    Object.values(titleCharts).forEach(c => c.destroy());
    titleCharts = {};

    titleCharts.pie = new Chart(document.getElementById('c-title-pie'), {
      type: 'doughnut',
      data: { labels: data.map(t => t.title), datasets: [{ data: data.map(t => t.count), backgroundColor: COLORS, borderWidth: 0, hoverOffset: 6 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '60%' }
    });

    titleCharts.bar = new Chart(document.getElementById('c-title-bar'), {
      type: 'bar',
      data: {
        labels: data.map(t => t.title.split(' ').slice(0,2).join(' ')),
        datasets: [{ data: data.map(t => t.count), backgroundColor: COLORS, borderRadius: 5, borderSkipped: false }]
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { callback: v => v >= 1000 ? (v/1000).toFixed(0)+'k' : v, color: '#555b6a', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { ticks: { color: '#8a8f9a', font: { size: 11 } }, grid: { display: false } }
        }
      }
    });

  } catch (err) {
    container.innerHTML = `<div class="empty">⚠️ Error: ${err.message}</div>`;
  }
}

window.loadTitles = loadTitles;
