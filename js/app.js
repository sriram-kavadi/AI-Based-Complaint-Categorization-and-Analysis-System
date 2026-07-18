/* ============================================================
   App — SPA Router, Sidebar, Role Toggle, Mobile Menu
   ============================================================ */

const App = (() => {
  let currentView = 'dashboard';
  let currentRole = 'authority'; // 'citizen' or 'authority'

  const VIEWS = {
    dashboard:  { title: 'Dashboard Overview',  render: () => DashboardView.render(),  authOnly: true },
    complaints: { title: 'Complaint Records',   render: () => ComplaintsView.render(),  authOnly: true },
    submit:     { title: 'Submit Complaint',     render: () => SubmitView.render(),      authOnly: false },
    reports:    { title: 'Summary Report',       render: () => ReportsView.render(),     authOnly: true },
  };

  function init() {
    ComplaintStore.init();
    bindEvents();
    handleHashChange();
    updateSessionInfo();
  }

  function bindEvents() {
    // Hash navigation
    window.addEventListener('hashchange', handleHashChange);

    // Sidebar nav clicks
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = item.dataset.view;
        navigateTo(view);
        closeMobileMenu();
      });
    });

    // Role toggle
    document.getElementById('role-citizen')?.addEventListener('click', () => setRole('citizen'));
    document.getElementById('role-authority')?.addEventListener('click', () => setRole('authority'));

    // Mobile hamburger
    document.getElementById('hamburger-btn')?.addEventListener('click', toggleMobileMenu);
    document.getElementById('sidebar-overlay')?.addEventListener('click', closeMobileMenu);
  }

  function handleHashChange() {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    const view = VIEWS[hash] ? hash : 'dashboard';

    // If citizen tries to access authority-only view, redirect to submit
    if (currentRole === 'citizen' && VIEWS[view].authOnly) {
      navigateTo('submit');
      return;
    }

    renderView(view);
  }

  function navigateTo(view) {
    window.location.hash = view;
  }

  function renderView(view) {
    currentView = view;

    // Update topbar title
    const topTitle = document.getElementById('topbar-title');
    if (topTitle) topTitle.textContent = VIEWS[view].title;

    // Update nav active state
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
      item.classList.toggle('active', item.dataset.view === view);
    });

    // Render view
    VIEWS[view].render();
  }

  function setRole(role) {
    currentRole = role;

    // Toggle active buttons
    document.getElementById('role-citizen')?.classList.toggle('active', role === 'citizen');
    document.getElementById('role-authority')?.classList.toggle('active', role === 'authority');

    // Toggle nav items visibility
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
      const viewName = item.dataset.view;
      if (VIEWS[viewName].authOnly) {
        item.style.display = role === 'citizen' ? 'none' : 'flex';
      }
    });

    // Toggle nav section titles for authority-only sections
    document.querySelectorAll('.nav-section-authority').forEach(el => {
      el.style.display = role === 'citizen' ? 'none' : 'block';
    });

    // Update session info
    updateSessionInfo();

    // Redirect if needed
    if (role === 'citizen') {
      navigateTo('submit');
    } else {
      navigateTo('dashboard');
    }
  }

  function updateSessionInfo() {
    const nameEl = document.getElementById('session-name');
    const roleEl = document.getElementById('session-role');
    const avatarEl = document.getElementById('session-avatar');

    if (currentRole === 'authority') {
      if (nameEl) nameEl.textContent = 'Insp. R. Kumar';
      if (roleEl) roleEl.textContent = 'Badge #IT-4521';
      if (avatarEl) avatarEl.textContent = 'RK';
    } else {
      if (nameEl) nameEl.textContent = 'Citizen Portal';
      if (roleEl) roleEl.textContent = 'Public Access';
      if (avatarEl) avatarEl.textContent = 'CP';
    }
  }

  function toggleMobileMenu() {
    document.getElementById('sidebar')?.classList.toggle('open');
    document.getElementById('sidebar-overlay')?.classList.toggle('open');
  }

  function closeMobileMenu() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('open');
  }

  return { init, navigateTo };
})();

// ---------- Boot ----------
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
