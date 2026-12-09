/* =========================================================
   //* FILE: js/05-navigation.js
   //* FUNGSI: Mengatur alur rapi & terstruktur antar layar:
   //*         Splash → Landing → Wajib Masuk/Daftar → Dashboard App.
   //*         Menyimpan tujuan tab (pendingAppTab) agar setelah Login/Daftar
   //*         pengguna langsung diarahkan ke menu yang diklik.
   ========================================================= */

let pendingAppTab = null;

function switchGlobalScreen(screen) {
  //* Proteksi: Tidak bisa melompat langsung ke 'app' jika belum Login / Daftar
  if (screen === 'app' && !appState.isLoggedIn) {
    requireAuthForAction('dashboard', 'login', 'Silakan Masuk ke Akun AuWaste (atau Daftar Gratis) terlebih dahulu untuk mengakses Dashboard.');
    return;
  }

  const screens = ['splash', 'landing', 'auth', 'app'];
  screens.forEach(s => {
    const el = document.getElementById('screen-' + s);
    if (el) el.classList.add('hidden');
  });

  const target = document.getElementById('screen-' + screen);
  if (target) {
    target.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.top-nav-btn').forEach(btn => {
    btn.classList.remove('ring-2', 'ring-auLime');
  });
  const activeTop = document.getElementById('top-btn-' + screen);
  if (activeTop) activeTop.classList.add('ring-2', 'ring-auLime');
}

//* FUNGSI: Mengarahkan pengunjung yang belum login ke halaman Daftar / Masuk
function requireAuthForAction(targetTab = 'dashboard', defaultMode = 'login', customMsg = '') {
  if (appState.isLoggedIn) {
    openAppTab(targetTab);
    return;
  }

  const aliasMap = {
    'listing': 'beli-material',
    'add-listing': 'jual-material'
  };
  pendingAppTab = aliasMap[targetTab] || targetTab;

  if (typeof toggleAuthMode === 'function') {
    toggleAuthMode(defaultMode);
  }

  const noticeEl = document.getElementById('auth-redirect-notice');
  if (noticeEl) {
    const tabLabels = {
      'beli-material': 'Katalog Beli Material B2B & B2C',
      'jual-material': 'Menu Jual Material (AI)',
      'esg': 'Kalkulator Dampak Karbon (ESG)',
      'matching': 'Smart Matching & Nego',
      'laporan': 'Laporan Keuangan',
      'dashboard': 'Dashboard AuWaste'
    };
    const destLabel = tabLabels[pendingAppTab] || 'Platform AuWaste';
    noticeEl.textContent = customMsg || `Silakan Daftar atau Masuk terlebih dahulu untuk membuka ${destLabel}.`;
    noticeEl.classList.remove('hidden');
  }

  switchGlobalScreen('auth');
  showToast(customMsg || 'Silakan Daftar atau Masuk terlebih dahulu untuk melanjutkan.', 'info');
}

function openAppTab(tabName) {
  const aliasMap = {
    'listing': 'beli-material',
    'add-listing': 'jual-material'
  };
  let resolvedTab = aliasMap[tabName] || tabName;

  //* Wajib Login / Daftar dulu sebelum bisa masuk ke tab aplikasi mana pun
  if (!appState.isLoggedIn) {
    requireAuthForAction(resolvedTab, 'login');
    return;
  }

  //* Proteksi: Pelanggan tidak bisa membuka tab Panel Admin
  if (resolvedTab === 'admin-panel' && !isAdminMode()) {
    showToast('Akses ditolak! Panel Admin hanya dapat dibuka oleh akun Admin.', 'warning');
    resolvedTab = 'dashboard';
  }

  switchGlobalScreen('app');

  document.querySelectorAll('.app-tab').forEach(el => el.classList.add('hidden'));
  const activeTab = document.getElementById('tab-' + resolvedTab);
  if (activeTab) activeTab.classList.remove('hidden');

  document.querySelectorAll('.app-nav').forEach(btn => {
    btn.className = 'app-nav w-full text-left px-4 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center gap-3 transition';
  });

  const activeBtn = document.getElementById('nav-' + resolvedTab);
  if (activeBtn) {
    activeBtn.className = 'app-nav w-full text-left px-4 py-2.5 rounded-xl font-semibold bg-auGreen text-white shadow-md flex items-center gap-3 transition';
  }

  applyAccessRoleUI();

  const sidebar = document.getElementById('app-sidebar');
  if (sidebar && window.innerWidth < 768) {
    sidebar.classList.add('hidden');
  }

  renderAllViews();
}

function toggleMobileSidebar() {
  const sidebar = document.getElementById('app-sidebar');
  if (sidebar) sidebar.classList.toggle('hidden');
}

function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('auwaste_dark_mode', isDark ? '1' : '0');

  const btn = document.getElementById('btn-theme-toggle');
  if (btn) btn.textContent = isDark ? '☀ Terang' : '🌙 Gelap';
  showToast(isDark ? 'Mode Gelap diaktifkan' : 'Mode Terang diaktifkan', 'info');
}

function initThemePreference() {
  const savedDark = localStorage.getItem('auwaste_dark_mode') === '1';
  if (savedDark) {
    document.body.classList.add('dark-mode');
    const btn = document.getElementById('btn-theme-toggle');
    if (btn) btn.textContent = '☀ Terang';
  }
}


//* FUNGSI: Mengarahkan tombol Landing Page langsung ke tampilan "Masuk ke Akun AuWaste"
//*         agar tahapan alur website selalu terarah (Landing → Masuk ke Akun → Menu Tujuan).
function enterAuthFromLanding(targetTab = 'dashboard', customMsg = '') {
  const aliasMap = {
    'listing': 'beli-material',
    'add-listing': 'jual-material'
  };
  pendingAppTab = aliasMap[targetTab] || targetTab;

  if (typeof toggleAuthMode === 'function') {
    toggleAuthMode('login');
  }

  const noticeEl = document.getElementById('auth-redirect-notice');
  if (noticeEl) {
    const tabLabels = {
      'beli-material': 'Jelajahi Katalog B2B & B2C',
      'jual-material': 'Menu Jual Material (AI)',
      'esg': 'Cek Dampak Karbon (Kalkulator ESG)',
      'matching': 'Smart Matching & Nego',
      'laporan': 'Laporan Keuangan',
      'dashboard': 'Platform AuWaste (Individu / Bisnis)'
    };
    const destLabel = tabLabels[pendingAppTab] || 'Platform AuWaste';
    noticeEl.textContent = customMsg || `Tahap 1: Silakan Masuk ke Akun AuWaste Anda (atau pilih tab Daftar Gratis) untuk melanjutkan ke ${destLabel}.`;
    noticeEl.classList.remove('hidden');
  }

  switchGlobalScreen('auth');
}
