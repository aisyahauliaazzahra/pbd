// frontend/js/pages/dashboard.js
const CHART_COLORS = ['#5b8ef0','#3ecf8e','#f06b6b','#9b7cf4','#f5a623','#38bdf8','#fb7185','#a3e635','#fbbf24'];

let dashCharts = {};

function destroyChart(key) {
  if (dashCharts[key]) { dashCharts[key].destroy(); delete dashCharts[key]; }
}

async function loadDashboard() {
  const container = document.getElementById('page-dashboard');
  container.innerHTML = `<div class="loading"><div class="spinner"></div> Memuat data...</div>`;

  try {
    const data = await API.dashboard();
    const { summary, genderDist, topDepts, hireTrend } = data;

    const mCount = genderDist.find(g => g.gender === 'M')?.count || 0;
    const fCount = genderDist.find(g => g.gender === 'F')?.count || 0;
    const total = mCount + fCount;

    container.innerHTML = `
      <div class="page-header">
        <h2>Dashboard</h2>
        <p>Ringkasan data dari database <strong>employees</strong></p>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">Total Karyawan</div>
          <div class="metric-value">${summary.totalEmployees.toLocaleString()}</div>
          <div class="metric-sub">Semua data historis</div>
        </div>
        <div class="metric-card green">
          <div class="metric-label">Departemen</div>
          <div class="metric-value">${summary.totalDepartments}</div>
          <div class="metric-sub">Departemen aktif</div>
        </div>
        <div class="metric-card amber">
          <div class="metric-label">Rata-rata Gaji</div>
          <div class="metric-value">$${Number(summary.avgSalary).toLocaleString()}</div>
          <div class="metric-sub">Karyawan aktif</div>
        </div>
        <div class="metric-card purple">
          <div class="metric-label">Jabatan Unik</div>
          <div class="metric-value">${summary.totalTitles}</div>
          <div class="metric-sub">Jenis posisi</div>
        </div>
      </div>

      <div class="cards-grid">
        <div class="card">
          <div class="card-title">Distribusi Gender</div>
          <div class="chart-legend">
            <span><span class="legend-dot" style="background:#5b8ef0"></span>Laki-laki ${((mCount/total)*100).toFixed(1)}%</span>
            <span><span class="legend-dot" style="background:#f06b6b"></span>Perempuan ${((fCount/total)*100).toFixed(1)}%</span>
          </div>
          <div style="position:relative;height:200px"><canvas id="c-gender"></canvas></div>
        </div>
        <div class="card">
          <div class="card-title">Top Departemen</div>
          <div style="position:relative;height:220px"><canvas id="c-dept"></canvas></div>
        </div>
        <div class="card full">
          <div class="card-title">Tren Rekrutmen per Tahun</div>
          <div style="position:relative;height:200px"><canvas id="c-hire"></canvas></div>
        </div>
      </div>
    `;

    destroyChart('gender'); destroyChart('dept'); destroyChart('hire');

    dashCharts.gender = new Chart(document.getElementById('c-gender'), {
      type: 'doughnut',
      data: {
        labels: ['Laki-laki', 'Perempuan'],
        datasets: [{ data: [mCount, fCount], backgroundColor: ['#5b8ef0','#f06b6b'], borderWidth: 0, hoverOffset: 6 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '65%' }
    });

    dashCharts.dept = new Chart(document.getElementById('c-dept'), {
      type: 'bar',
      data: {
        labels: topDepts.map(d => d.dept_name.replace(' ', '\n')),
        datasets: [{ data: topDepts.map(d => d.count), backgroundColor: CHART_COLORS, borderRadius: 5, borderSkipped: false }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { callback: v => v >= 1000 ? (v/1000).toFixed(0)+'k' : v, color: '#555b6a', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          x: { ticks: { color: '#555b6a', font: { size: 10 } }, grid: { display: false } }
        }
      }
    });

    dashCharts.hire = new Chart(document.getElementById('c-hire'), {
      type: 'line',
      data: {
        labels: hireTrend.map(h => h.year),
        datasets: [{
          data: hireTrend.map(h => h.count),
          borderColor: '#5b8ef0', backgroundColor: 'rgba(91,142,240,0.08)',
          fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#5b8ef0', borderWidth: 2
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { callback: v => v >= 1000 ? (v/1000).toFixed(0)+'k' : v, color: '#555b6a', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          x: { ticks: { color: '#555b6a', font: { size: 11 } }, grid: { display: false } }
        }
      }
    });

  } catch (err) {
    container.innerHTML = `<div class="empty">⚠️ Gagal memuat data: ${err.message}</div>`;
  }
}

window.loadDashboard = loadDashboard;
