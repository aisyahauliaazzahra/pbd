// frontend/js/pages/departments.js
let deptChart;

async function loadDepartments() {
  const container = document.getElementById('page-departments');
  container.innerHTML = `<div class="loading"><div class="spinner"></div> Memuat data departemen...</div>`;

  try {
    const { data } = await API.departments();

    container.innerHTML = `
      <div class="page-header">
        <h2>Departemen</h2>
        <p>Data dari tabel <code>departments</code>, <code>dept_emp</code>, dan <code>dept_manager</code></p>
      </div>
      <div class="card">
        <div class="card-title">Jumlah Karyawan Aktif per Departemen</div>
        <div style="position:relative;height:280px"><canvas id="c-dept-full"></canvas></div>
      </div>
      <div class="card" style="padding:0;overflow:hidden">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kode</th><th>Nama Departemen</th><th>Karyawan Aktif</th><th>Manager Saat Ini</th></tr></thead>
            <tbody>
              ${data.map(d => `
                <tr>
                  <td style="font-family:monospace;font-size:12px;color:var(--text-dim)">${d.dept_no}</td>
                  <td style="font-weight:500">${d.dept_name}</td>
                  <td><span class="badge badge-green">${Number(d.total_employees).toLocaleString()}</span></td>
                  <td style="color:var(--text-muted)">${d.manager_name || '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    if (deptChart) deptChart.destroy();
    deptChart = new Chart(document.getElementById('c-dept-full'), {
      type: 'bar',
      data: {
        labels: data.map(d => d.dept_name),
        datasets: [{
          data: data.map(d => d.total_employees),
          backgroundColor: ['#5b8ef0','#3ecf8e','#f06b6b','#9b7cf4','#f5a623','#38bdf8','#fb7185','#a3e635','#fbbf24'],
          borderRadius: 5, borderSkipped: false
        }]
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { callback: v => v >= 1000 ? (v/1000).toFixed(0)+'k' : v, color: '#555b6a', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { ticks: { color: '#8a8f9a', font: { size: 12 } }, grid: { display: false } }
        }
      }
    });
  } catch (err) {
    container.innerHTML = `<div class="empty">⚠️ Error: ${err.message}</div>`;
  }
}

window.loadDepartments = loadDepartments;
