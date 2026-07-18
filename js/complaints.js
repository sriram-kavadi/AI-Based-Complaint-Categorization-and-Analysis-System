/* ============================================================
   Complaints — Data table with filters, search, inline status
   ============================================================ */

const ComplaintsView = (() => {
  const PAGE_SIZE = 8;
  let currentPage = 1;
  let currentFilters = { category: 'All', status: 'All', query: '' };

  function render() {
    currentPage = 1;
    currentFilters = { category: 'All', status: 'All', query: '' };
    renderFull();
  }

  function renderFull() {
    const container = document.getElementById('view-content');
    container.innerHTML = `
      <div class="view-container">
        <div class="page-header">
          <h2>Complaint Records</h2>
          <p>Browse, filter, and manage all submitted complaints</p>
        </div>

        <!-- Filters -->
        <div class="filters-bar">
          <div class="search-input-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" class="form-input" id="search-input" placeholder="Search by name, ID, or keyword..." value="${escapeHtml(currentFilters.query)}">
          </div>
          <select class="filter-select" id="filter-category">
            <option value="All">All Categories</option>
            <option value="Cybercrime">Cybercrime</option>
            <option value="Theft">Theft</option>
            <option value="Fraud">Fraud</option>
            <option value="Traffic Violation">Traffic Violation</option>
            <option value="Harassment">Harassment</option>
            <option value="Missing Person">Missing Person</option>
            <option value="Other Complaints">Other Complaints</option>
          </select>
          <select class="filter-select" id="filter-status">
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <!-- Table -->
        <div class="glass-card-static" style="padding: 0; overflow: hidden;">
          <div class="table-container" id="complaints-table-container">
            ${renderTable()}
          </div>
        </div>
      </div>
    `;

    // Restore filter values
    document.getElementById('filter-category').value = currentFilters.category;
    document.getElementById('filter-status').value = currentFilters.status;

    // Attach events
    attachEvents();
  }

  function renderTable() {
    const filtered = ComplaintStore.filterComplaints(currentFilters);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const page = filtered.slice(start, start + PAGE_SIZE);

    if (total === 0) {
      return `
        <div class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
          <h3>No complaints found</h3>
          <p>Try adjusting your filters or search query.</p>
        </div>
      `;
    }

    const rows = page.map(c => {
      const catClass = c.category.toLowerCase().replace(/\s+/g, '-');
      const statusClass = c.status.toLowerCase().replace(/\s+/g, '-');
      const excerpt = c.description.length > 60
        ? c.description.substring(0, 60) + '...'
        : c.description;
      const date = new Date(c.createdAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
      });

      return `
        <tr>
          <td><span class="complaint-id">${c.id}</span></td>
          <td style="font-weight:600; color:#0F1D45;">${escapeHtml(c.name)}</td>
          <td><span class="complaint-excerpt" title="${escapeHtml(c.description)}">${escapeHtml(excerpt)}</span></td>
          <td><span class="category-badge ${catClass}">${c.category}</span></td>
          <td style="white-space:nowrap; font-size:12px;">${date}</td>
          <td>
            <select class="status-select" data-id="${c.id}" aria-label="Update status for ${c.id}">
              <option value="Pending" ${c.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="In Progress" ${c.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');

    const paginationHtml = totalPages > 1 ? `
      <div class="pagination" style="padding: 12px 16px;">
        <div class="pagination-info">
          Showing ${start + 1}–${Math.min(start + PAGE_SIZE, total)} of ${total} records
        </div>
        <div class="pagination-btns">
          <button class="page-btn" data-page="prev" ${currentPage === 1 ? 'disabled' : ''}>← Prev</button>
          ${paginationButtons(currentPage, totalPages)}
          <button class="page-btn" data-page="next" ${currentPage === totalPages ? 'disabled' : ''}>Next →</button>
        </div>
      </div>
    ` : `
      <div class="pagination" style="padding: 12px 16px;">
        <div class="pagination-info">${total} record${total !== 1 ? 's' : ''} total</div>
        <div></div>
      </div>
    `;

    return `
      <table class="data-table">
        <thead>
          <tr>
            <th>Complaint ID</th>
            <th>Complainant</th>
            <th>Description</th>
            <th>Category</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      ${paginationHtml}
    `;
  }

  function paginationButtons(current, total) {
    let pages = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) {
        pages.push(`<button class="page-btn ${i === current ? 'active' : ''}" data-page="${i}">${i}</button>`);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages.map(p => p === '...' ? '<span style="color:var(--slate-500);padding:0 4px;">...</span>' : p).join('');
  }

  function refreshTable() {
    const tableContainer = document.getElementById('complaints-table-container');
    if (tableContainer) {
      tableContainer.innerHTML = renderTable();
      attachTableEvents();
    }
  }

  function attachEvents() {
    // Search
    const searchInput = document.getElementById('search-input');
    let searchTimeout;
    searchInput?.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        currentFilters.query = e.target.value;
        currentPage = 1;
        refreshTable();
      }, 300);
    });

    // Category filter
    document.getElementById('filter-category')?.addEventListener('change', (e) => {
      currentFilters.category = e.target.value;
      currentPage = 1;
      refreshTable();
    });

    // Status filter
    document.getElementById('filter-status')?.addEventListener('change', (e) => {
      currentFilters.status = e.target.value;
      currentPage = 1;
      refreshTable();
    });

    attachTableEvents();
  }

  function attachTableEvents() {
    // Status dropdowns
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        const newStatus = e.target.value;
        ComplaintStore.updateStatus(id, newStatus);
        // Brief visual feedback
        e.target.style.borderColor = 'var(--green-400)';
        setTimeout(() => { e.target.style.borderColor = ''; }, 800);
      });
    });

    // Pagination
    document.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const page = e.target.dataset.page;
        if (page === 'prev') currentPage--;
        else if (page === 'next') currentPage++;
        else currentPage = parseInt(page);
        refreshTable();
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { render };
})();
