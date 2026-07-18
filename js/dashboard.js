/* ============================================================
   Dashboard — Summary cards, Chart.js charts, activity feed
   ============================================================ */

const DashboardView = (() => {
  let donutChart = null;
  let barChart = null;

  const CATEGORY_COLORS = {
    'Cybercrime':        { bg: 'rgba(239, 68, 68, 0.7)',  border: '#EF4444' },
    'Theft':             { bg: 'rgba(251, 191, 36, 0.7)', border: '#FBBF24' },
    'Fraud':             { bg: 'rgba(249, 115, 22, 0.7)', border: '#F97316' },
    'Traffic Violation': { bg: 'rgba(6, 182, 212, 0.7)',  border: '#06B6D4' },
    'Harassment':        { bg: 'rgba(168, 85, 247, 0.7)', border: '#A855F7' },
    'Missing Person':    { bg: 'rgba(59, 130, 246, 0.7)', border: '#3B82F6' },
    'Other Complaints':  { bg: 'rgba(148, 163, 184, 0.7)', border: '#94A3B8' },
  };

  function render() {
    const stats = ComplaintStore.getStats();
    const all   = ComplaintStore.getAllComplaints();

    const container = document.getElementById('view-content');
    container.innerHTML = `
      <div class="view-container">
        <div class="page-header">
          <h2>Dashboard Overview</h2>
          <p>Real-time crime analytics and complaint monitoring</p>
        </div>

        <!-- Stat Cards -->
        <div class="stats-grid">
          ${statCard('total', 'Total Complaints', stats.total, svgIcons.folder)}
          ${statCard('pending', 'Pending Cases', stats.pending, svgIcons.clock)}
          ${statCard('progress', 'In Progress', stats.inProgress, svgIcons.activity)}
          ${statCard('resolved', 'Resolved Cases', stats.resolved, svgIcons.check)}
        </div>

        <!-- Charts -->
        <div class="charts-grid">
          <div class="glass-card chart-card">
            <h3>Category Distribution</h3>
            <div class="chart-wrapper">
              <canvas id="donutChart"></canvas>
            </div>
          </div>
          <div class="glass-card chart-card">
            <h3>Complaint Volume (Last 7 Days)</h3>
            <div class="chart-wrapper">
              <canvas id="barChart"></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="glass-card activity-card">
          <h3>Recent Activity</h3>
          ${renderActivityFeed(all.slice(0, 5))}
        </div>
      </div>
    `;

    // Animate counters
    animateCounters();

    // Build charts
    buildDonutChart(stats.byCategory);
    buildBarChart(stats.dailyVolume);
  }

  function statCard(type, label, value, icon) {
    return `
      <div class="glass-card stat-card ${type}">
        <div class="stat-icon ${type}">${icon}</div>
        <div class="stat-value counter" data-target="${value}">0</div>
        <div class="stat-label">${label}</div>
      </div>
    `;
  }

  function animateCounters() {
    document.querySelectorAll('.counter').forEach(el => {
      const target = parseInt(el.dataset.target);
      let current = 0;
      const increment = Math.max(1, Math.floor(target / 30));
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = current;
      }, 30);
    });
  }

  function renderActivityFeed(items) {
    if (items.length === 0) {
      return `<div class="empty-state"><p>No complaints submitted yet.</p></div>`;
    }

    return items.map(c => {
      const catClass = c.category.toLowerCase().replace(/\s+/g, '-');
      const dot = CATEGORY_COLORS[c.category]
        ? `background:${CATEGORY_COLORS[c.category].border}`
        : 'background:#94A3B8';
      const timeAgo = getTimeAgo(c.createdAt);

      return `
        <div class="activity-item">
          <div class="activity-dot" style="${dot}"></div>
          <div>
            <div class="activity-text">
              <strong>${escapeHtml(c.name)}</strong> filed a
              <span class="category-badge ${catClass}">${c.category}</span> complaint
            </div>
            <div class="activity-time">${timeAgo} · ${c.id}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function buildDonutChart(byCategory) {
    const ctx = document.getElementById('donutChart');
    if (!ctx) return;

    if (donutChart) donutChart.destroy();

    const labels = Object.keys(byCategory);
    const data = Object.values(byCategory);
    const bgColors = labels.map(l => CATEGORY_COLORS[l]?.bg || 'rgba(148,163,184,0.7)');
    const borderColors = labels.map(l => CATEGORY_COLORS[l]?.border || '#94A3B8');

    donutChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: bgColors,
          borderColor: borderColors,
          borderWidth: 2,
          hoverOffset: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#334155',
              padding: 16,
              font: { family: 'Inter', size: 12, weight: '500' },
              usePointStyle: true,
              pointStyleWidth: 10,
            },
          },
          tooltip: {
            backgroundColor: '#ffffff',
            titleColor: '#0F1D45',
            bodyColor: '#475569',
            borderColor: '#E2E8F0',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
            titleFont: { family: 'Inter', weight: '700' },
            bodyFont: { family: 'Inter' },
          },
        },
      },
    });
  }

  function buildBarChart(dailyVolume) {
    const ctx = document.getElementById('barChart');
    if (!ctx) return;

    if (barChart) barChart.destroy();

    const labels = dailyVolume.map(d => d.label);
    const data = dailyVolume.map(d => d.count);

    barChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Complaints',
          data,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx: c, chartArea } = chart;
            if (!chartArea) return 'rgba(59,130,246,0.6)';
            const gradient = c.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
            gradient.addColorStop(0, 'rgba(59, 130, 246, 0.2)');
            gradient.addColorStop(1, 'rgba(59, 130, 246, 0.8)');
            return gradient;
          },
          borderColor: '#3B82F6',
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { color: '#F1F5F9' },
            ticks: {
              color: '#64748B',
              font: { family: 'Inter', size: 11 },
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: '#F1F5F9' },
            ticks: {
              color: '#64748B',
              font: { family: 'Inter', size: 11 },
              stepSize: 1,
            },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#ffffff',
            titleColor: '#0F1D45',
            bodyColor: '#475569',
            borderColor: '#E2E8F0',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
            titleFont: { family: 'Inter', weight: '700' },
            bodyFont: { family: 'Inter' },
          },
        },
      },
    });
  }

  // ---------- Helpers ----------
  function getTimeAgo(isoStr) {
    const diff = Date.now() - new Date(isoStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { render };
})();

// SVG icon constants
const svgIcons = {
  folder: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
  clock: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
  activity: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
};
