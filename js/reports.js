/* ============================================================
   Reports — Executive summary with printable view
   ============================================================ */

const ReportsView = (() => {

  function render() {
    const stats = ComplaintStore.getStats();
    const all   = ComplaintStore.getAllComplaints();
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });

    // Critical pending (high-priority categories)
    const criticalPending = all.filter(c =>
      c.status === 'Pending' &&
      ['Cybercrime', 'Harassment', 'Missing Person'].includes(c.category)
    );

    // Resolution rate
    const resolutionRate = stats.total > 0
      ? Math.round((stats.resolved / stats.total) * 100)
      : 0;

    // Most common category
    const topCategory = Object.entries(stats.byCategory)
      .sort((a, b) => b[1] - a[1])[0];

    const container = document.getElementById('view-content');
    container.innerHTML = `
      <div class="view-container">
        <div class="report-header">
          <div>
            <h2>Summary Report</h2>
            <p style="color:var(--slate-400); font-size:14px; margin-top:4px;">
              Generated on ${today} · Police IT Cell Analytics Division
            </p>
          </div>
          <button class="btn btn-primary no-print" id="btn-print-report">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            Print Report
          </button>
        </div>

        <!-- Key Metrics -->
        <div class="report-section">
          <h3>Key Performance Metrics</h3>
          <div class="report-stats-grid">
            <div class="glass-card report-stat">
              <div class="value">${stats.total}</div>
              <div class="label">Total Complaints</div>
            </div>
            <div class="glass-card report-stat">
              <div class="value" style="color:var(--amber-400);">${stats.pending}</div>
              <div class="label">Pending Cases</div>
            </div>
            <div class="glass-card report-stat">
              <div class="value" style="color:var(--cyan-500);">${stats.inProgress}</div>
              <div class="label">In Progress</div>
            </div>
            <div class="glass-card report-stat">
              <div class="value" style="color:var(--green-400);">${stats.resolved}</div>
              <div class="label">Resolved Cases</div>
            </div>
            <div class="glass-card report-stat">
              <div class="value" style="color:var(--navy-500);">${resolutionRate}%</div>
              <div class="label">Resolution Rate</div>
            </div>
            <div class="glass-card report-stat">
              <div class="value" style="color:var(--red-400);">${criticalPending.length}</div>
              <div class="label">Critical Pending</div>
            </div>
          </div>
        </div>

        <!-- Category Breakdown -->
        <div class="report-section">
          <h3>Category Distribution</h3>
          <div class="glass-card-static" style="padding:0; overflow:hidden;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Count</th>
                  <th>Percentage</th>
                  <th>Visual</th>
                </tr>
              </thead>
              <tbody>
                ${renderCategoryRows(stats.byCategory, stats.total)}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Daily Trend -->
        <div class="report-section">
          <h3>7-Day Complaint Trend</h3>
          <div class="glass-card-static" style="padding:0; overflow:hidden;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Complaints Filed</th>
                  <th>Volume</th>
                </tr>
              </thead>
              <tbody>
                ${stats.dailyVolume.map(d => `
                  <tr>
                    <td style="font-weight:600; color:#0F1D45;">${d.label}</td>
                    <td>${d.count}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:8px;">
                        <div style="width:${Math.max(4, (d.count / Math.max(...stats.dailyVolume.map(x => x.count), 1)) * 120)}px; height:8px; background:linear-gradient(90deg, var(--navy-600), var(--navy-500)); border-radius:4px;"></div>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Critical Pending Incidents -->
        <div class="report-section">
          <h3 style="color:var(--red-400);">⚠ Critical Pending Incidents</h3>
          <p style="font-size:13px; color:var(--slate-400); margin-bottom:16px; margin-top:-8px;">
            High-priority complaints (Cybercrime, Harassment, Missing Person) requiring immediate attention
          </p>
          ${criticalPending.length > 0 ? `
            <div class="glass-card-static" style="padding:0; overflow:hidden;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Complainant</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Filed</th>
                  </tr>
                </thead>
                <tbody>
                  ${criticalPending.map(c => {
                    const catClass = c.category.toLowerCase().replace(/\s+/g, '-');
                    const excerpt = c.description.length > 80
                      ? c.description.substring(0, 80) + '...'
                      : c.description;
                    const date = new Date(c.createdAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric',
                    });
                    return `
                      <tr>
                        <td><span class="complaint-id">${c.id}</span></td>
                        <td style="font-weight:600; color:#0F1D45;">${escapeHtml(c.name)}</td>
                        <td><span class="category-badge ${catClass}">${c.category}</span></td>
                        <td style="font-size:12px; color:var(--slate-400); max-width:280px;">${escapeHtml(excerpt)}</td>
                        <td style="white-space:nowrap; font-size:12px;">${date}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="glass-card" style="padding:32px; text-align:center;">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--green-400)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:12px;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              <h3 style="color:var(--green-400); font-size:16px; margin-bottom:4px;">All Clear</h3>
              <p style="font-size:13px; color:var(--slate-500);">No critical pending incidents at this time.</p>
            </div>
          `}
        </div>

        <!-- Report Footer -->
        <div style="text-align:center; padding:24px; color:var(--slate-600); font-size:12px; border-top:1px solid var(--glass-border); margin-top:12px;">
          Police IT Cell · AI-Based Complaint Analysis System · Confidential Report · ${today}
        </div>
      </div>
    `;

    // Print button
    document.getElementById('btn-print-report')?.addEventListener('click', () => {
      window.print();
    });
  }

  function renderCategoryRows(byCategory, total) {
    const allCategories = [
      'Cybercrime', 'Theft', 'Fraud', 'Traffic Violation',
      'Harassment', 'Missing Person', 'Other Complaints',
    ];

    return allCategories.map(cat => {
      const count = byCategory[cat] || 0;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      const catClass = cat.toLowerCase().replace(/\s+/g, '-');

      return `
        <tr>
          <td><span class="category-badge ${catClass}">${cat}</span></td>
          <td style="font-weight:700; color:#0F1D45;">${count}</td>
          <td>${pct}%</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="width:${Math.max(4, pct * 1.5)}px; height:8px; background:linear-gradient(90deg, var(--navy-600), var(--navy-500)); border-radius:4px;"></div>
              <span style="font-size:11px; color:var(--slate-500);">${pct}%</span>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { render };
})();
