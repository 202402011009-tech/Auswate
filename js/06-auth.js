/* =========================================================
   //* FILE: js/06-auth.js
   //* FUNGSI: Mengatur Login & Pendaftaran TERBUKA (B2B & B2C) serta
   //*         pemisahan hak akses ADMIN vs PELANGGAN:
   //*         - Wajib Login / Daftar dulu agar alur aplikasi rapi.
   //*         - ADMIN (PIN: 1234): Bebas atur stok, barang, harga, & Smart Match.
   //*         - PELANGGAN: Bertransaksi sesuai harga resmi tanpa bisa mengubah
   //*           pengaturan Admin maupun harga resmi.
   ========================================================= */

function closeAdminPinModal() {
  document.getElementById('modal-admin-pin')?.classList.remove('open');
}

function verifyAdminPinSubmit(e) {
  e.preventDefault();
  const pinVal = (document.getElementById('admin-pin-input')?.value || '').trim();
  const pinErr = document.getElementById('admin-pin-error');
  if (pinVal === ADMIN_PIN) {
    closeAdminPinModal();
    appState.isLoggedIn = true;
    appState.systemRole = 'admin';
    saveState();
    applyAccessRoleUI();
    renderAllViews();
    openAppTab('admin-panel');
  } else {
    if (pinErr) pinErr.classList.remove('hidden');
    showToast('PIN Admin salah! Coba lagi.', 'warning');
  }
}

//* FUNGSI: Keluar akun & kembali ke halaman Masuk / Daftar dengan rapi
function logoutToAuth() {
  appState.isLoggedIn = false;
  pendingAppTab = null;
  saveState();
  applyAccessRoleUI();
  const noticeEl = document.getElementById('auth-redirect-notice');
  if (noticeEl) noticeEl.classList.add('hidden');
  toggleAuthMode('login');
  switchGlobalScreen('auth');
  showToast('Anda telah keluar. Silakan Masuk atau Daftar kembali.', 'info');
}

//* FUNGSI: Mengunci/membuka komponen UI sesuai hak akses Admin vs Pelanggan
function applyAccessRoleUI() {
  const admin = isAdminMode();
  const navAdmin = document.getElementById('nav-admin-panel');
  const topResetBtn = document.getElementById('btn-top-reset');
  const dashAdminBtn = document.getElementById('dash-btn-admin-panel');
  const btnAdvanceStep = document.getElementById('btn-advance-trx-step');
  const sellPriceInput = document.getElementById('input-harga-jual');
  const sellPriceLockTag = document.getElementById('sell-price-lock-tag');

  if (navAdmin) navAdmin.classList.toggle('hidden', !admin);
  if (topResetBtn) topResetBtn.classList.toggle('hidden', !(admin && appState.isLoggedIn));
  if (dashAdminBtn) dashAdminBtn.classList.toggle('hidden', !admin);
  //* Tombol "▶ Simulasikan Tahap Berikutnya" HANYA boleh dilihat & diakses oleh Admin
  if (btnAdvanceStep) btnAdvanceStep.classList.toggle('hidden', !admin);

  //* Kunci kolom Harga Jual per KG bagi Pelanggan agar tidak bisa mengubah harga Admin
  if (sellPriceInput) {
    sellPriceInput.readOnly = !admin;
    if (!admin) {
      sellPriceInput.classList.add('bg-gray-100', 'cursor-not-allowed', 'text-gray-600');
      const jenisVal = document.getElementById('input-jenis')?.value || 'PP';
      sellPriceInput.value = getMarketPriceByCode(jenisVal);
    } else {
      sellPriceInput.classList.remove('bg-gray-100', 'cursor-not-allowed', 'text-gray-600');
    }
  }
  if (sellPriceLockTag) {
    sellPriceLockTag.textContent = admin
      ? '🛡️ Admin Bebas Ubah Harga'
      : 'Harga Resmi Berlaku';
    sellPriceLockTag.className = admin
      ? 'text-[10px] font-extrabold text-auGreen'
      : 'text-[10px] font-semibold text-gray-500';
  }
}

//* FUNGSI: Menampilkan/menyembunyikan input PIN Admin di layar Auth
function handleAuthSystemRoleChange(val) {
  const pinWrap = document.getElementById('auth-admin-pin-wrap');
  const pinInput = document.getElementById('auth-admin-pin');
  const isAdm = val === 'admin';
  if (pinWrap) pinWrap.classList.toggle('hidden', !isAdm);
  if (pinInput) {
    pinInput.required = isAdm;
    if (!isAdm) pinInput.value = '';
  }
}

function selectAccountCategory(category, segment) {
  appState.user.accountCategory = category;
  appState.user.segment = segment;
  saveState();

  document.querySelectorAll('.category-btn').forEach(btn => {
    if (btn.dataset.category === category) {
      btn.className = 'category-btn px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 border border-auGreen text-auDark transition';
    } else {
      btn.className = 'category-btn px-3.5 py-1.5 rounded-full text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition';
    }
  });

  const compLabel = document.getElementById('auth-company-label');
  const compInput = document.getElementById('auth-company');
  if (compLabel && compInput) {
    if (category.includes('Individu')) {
      compLabel.textContent = 'Nama Rumah Tangga / Komunitas (Opsional)';
      compInput.required = false;
      compInput.placeholder = 'Contoh: Warga RW 04 Ngagel / Pribadi';
      compInput.value = 'Akun Individu · Surabaya';
    } else if (category.includes('UMKM')) {
      compLabel.textContent = 'Nama Usaha / UMKM';
      compInput.required = true;
      compInput.placeholder = 'Contoh: Kedai / Usaha Daur Ulang...';
      compInput.value = 'UMKM Berkah Polimer Surabaya';
    } else if (category.includes('Bank Sampah')) {
      compLabel.textContent = 'Nama Bank Sampah / Pengepul / Komunitas';
      compInput.required = true;
      compInput.placeholder = 'Contoh: Bank Sampah RW 04...';
      compInput.value = 'Bank Sampah RW 04 Ngagel Rejo';
    } else {
      compLabel.textContent = 'Nama Perusahaan / Pabrik / Recycler';
      compInput.required = true;
      compInput.placeholder = 'PT / CV ...';
      compInput.value = 'PT Polimer Jaya Surabaya';
    }
  }
}

function selectRole(role) {
  appState.user.role = role;
  saveState();

  document.querySelectorAll('.role-btn').forEach(btn => {
    if (btn.textContent.trim() === role) {
      btn.className = 'role-btn px-4 py-1.5 rounded-full text-xs font-bold bg-auLime/60 border border-auGreen text-auDark transition';
    } else {
      btn.className = 'role-btn px-4 py-1.5 rounded-full text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition';
    }
  });
}

function toggleAuthMode(mode) {
  const isLogin = mode === 'login';
  const titleEl = document.getElementById('auth-title');
  const submitBtn = document.getElementById('auth-submit-btn');
  const regFields = document.getElementById('register-fields');
  const regCat = document.getElementById('register-category-wrap');
  const confirmWrap = document.getElementById('auth-confirm-pass-wrap');
  const confirmInput = document.getElementById('auth-confirm-pass');
  const companyWrap = document.getElementById('auth-company-wrap');

  if (titleEl) titleEl.textContent = isLogin ? 'Masuk ke Akun AuWaste' : 'Daftar Gratis — Terbuka untuk Umum & Bisnis';
  if (submitBtn) submitBtn.textContent = isLogin ? 'Masuk ke Platform →' : 'Buat Akun & Masuk ke Platform →';
  if (regFields) regFields.style.display = isLogin ? 'none' : 'grid';
  if (regCat) regCat.style.display = isLogin ? 'none' : 'block';
  if (confirmWrap) confirmWrap.style.display = isLogin ? 'none' : 'block';
  if (confirmInput) confirmInput.required = !isLogin;
  if (companyWrap) companyWrap.style.display = isLogin ? 'none' : 'block';

  const compInput = document.getElementById('auth-company');
  if (compInput && isLogin) compInput.required = false;

  const loginBtn = document.getElementById('btn-mode-login');
  const regBtn = document.getElementById('btn-mode-register');
  if (loginBtn) {
    loginBtn.className = isLogin
      ? 'py-2 rounded-full text-sm font-semibold bg-auGreen text-white transition'
      : 'py-2 rounded-full text-sm font-semibold text-gray-600 transition';
  }
  if (regBtn) {
    regBtn.className = !isLogin
      ? 'py-2 rounded-full text-sm font-semibold bg-auGreen text-white transition'
      : 'py-2 rounded-full text-sm font-semibold text-gray-600 transition';
  }
}

function handleAuthSubmit(e) {
  e.preventDefault();
  const comp = (document.getElementById('auth-company')?.value || '').trim();
  const name = (document.getElementById('auth-name')?.value || '').trim();
  const selectedMode = document.getElementById('auth-system-role')?.value || 'customer';

  if (selectedMode === 'admin') {
    const enteredPin = (document.getElementById('auth-admin-pin')?.value || '').trim();
    if (enteredPin !== ADMIN_PIN) {
      showToast('PIN Admin salah! Pastikan Anda memiliki akses Admin.', 'warning');
      return;
    }
  }

  appState.isLoggedIn = true;
  appState.systemRole = selectedMode;
  if (name) appState.user.name = name;
  if (selectedMode === 'admin') {
    appState.user.company = comp || 'AuWaste Official Admin';
  } else {
    appState.user.company = comp || name || 'Pengguna AuWaste';
  }
  saveState();

  const noticeEl = document.getElementById('auth-redirect-notice');
  if (noticeEl) noticeEl.classList.add('hidden');

  applyAccessRoleUI();
  updateUserProfileUI();

  const targetTab = pendingAppTab || (isAdminMode() ? 'admin-panel' : 'dashboard');
  pendingAppTab = null;

  triggerPlatformLoading(() => {
    openAppTab(targetTab);
    showToast(`Selamat datang, ${appState.user.company}!`, 'success');
    if (!isAdminMode()) {
      const latestNotif = (appState.statusNotifications || [])[0];
      if (latestNotif) {
        setTimeout(() => {
          showToast(`🔔 Update Status ${latestNotif.code}: ${latestNotif.status} — ${latestNotif.message}`, 'info');
        }, 1200);
      }
    }
  }, `Menyiapkan Ruang Kerja ${isAdminMode() ? 'Admin' : 'Anda'}`);
}

function updateUserProfileUI() {
  const compEl = document.getElementById('sidebar-company');
  const roleEl = document.getElementById('sidebar-user-role');
  const catEl = document.getElementById('sidebar-user-category');
  const welcomeEl = document.getElementById('dash-welcome-name');

  const modeTag = isAdminMode() ? '🛡️ ADMIN' : '👤 PELANGGAN';
  if (compEl) compEl.textContent = appState.user.company;
  if (roleEl) roleEl.textContent = `${modeTag} · ${appState.user.segment}`;
  if (catEl) catEl.textContent = appState.user.accountCategory;
  if (welcomeEl) welcomeEl.textContent = appState.user.company;
}
