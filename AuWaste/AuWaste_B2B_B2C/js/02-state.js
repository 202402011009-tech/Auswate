/* =========================================================
   //* FILE: js/02-state.js
   //* FUNGSI: Mengelola state aplikasi dengan penyimpanan PERMANEN
   //*         ke MySQL XAMPP (api/state.php) + cadangan LocalStorage,
   //*         Clean Reset, dan sinkronisasi harga resmi Admin.
   ========================================================= */

const STORAGE_KEY = 'auwaste_xampp_clean_v8';
const XAMPP_API_URL = 'api/state.php';

let xamppConnected = false;
let appState = loadInitialState();

//* FUNGSI: Memastikan seluruh properti penting tersedia pada objek state
function normalizeAppState(parsed) {
  const base = JSON.parse(JSON.stringify(DEFAULT_APP_DATA));
  const merged = Object.assign(base, parsed || {});
  if (!Array.isArray(merged.listings)) merged.listings = base.listings;
  if (!Array.isArray(merged.transactions)) merged.transactions = [];
  if (!Array.isArray(merged.marketPrices) || merged.marketPrices.length === 0) {
    merged.marketPrices = base.marketPrices;
  }
  if (!Array.isArray(merged.smartMatches) || merged.smartMatches.length === 0) {
    merged.smartMatches = base.smartMatches;
  }
  if (!Array.isArray(merged.priceHistory)) merged.priceHistory = [];
  if (!Array.isArray(merged.statusNotifications)) merged.statusNotifications = [];
  if (!merged.systemRole) merged.systemRole = 'customer';
  if (typeof merged.isLoggedIn !== 'boolean') merged.isLoggedIn = false;
  return merged;
}

//* FUNGSI: Memuat data awal dengan aman dari LocalStorage (sebelum sinkron XAMPP selesai)
function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.listings) && Array.isArray(parsed.transactions)) {
        return normalizeAppState(parsed);
      }
    }
  } catch (err) {
    console.warn('Gagal membaca cache lokal, memakai Clean State:', err);
  }
  return normalizeAppState(null);
}

//* FUNGSI: Memperbarui badge status koneksi XAMPP di Top Bar & Panel Admin
function updateXamppBadgeUI(status, customText) {
  const adminBadge = document.getElementById('admin-xampp-status');
  if (!adminBadge) return;
  if (status === 'connected') {
    adminBadge.textContent = customText || '🟢 Database Aktif';
    adminBadge.className = 'px-3 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-auDark border border-auGreen/40';
    adminBadge.classList.remove('hidden');
  } else if (status === 'saving') {
    adminBadge.textContent = '🔄 Menyimpan...';
    adminBadge.className = 'px-3 py-1 rounded-full text-[11px] font-bold bg-sky-100 text-sky-900 border border-sky-300';
    adminBadge.classList.remove('hidden');
  } else {
    // Sembunyikan jika berjalan tanpa server agar tampilan tetap bersih
    adminBadge.classList.add('hidden');
  }
}

//* FUNGSI: Memuat state terbaru langsung dari database MySQL XAMPP
async function syncFromXamppDatabase(showNotif = false) {
  try {
    const res = await fetch(`${XAMPP_API_URL}?action=load`, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data && data.ok) {
      xamppConnected = true;
      updateXamppBadgeUI('connected', '🟢 XAMPP MySQL Aktif');
      if (data.hasData && data.state && Array.isArray(data.state.listings)) {
        appState = normalizeAppState(data.state);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        renderAllViews();
        if (showNotif) showToast('Data berhasil disinkronkan dari MySQL XAMPP!', 'success');
      } else {
        await pushStateToXampp();
        if (showNotif) showToast('Database XAMPP kosong — Clean State awal berhasil disimpan!', 'info');
      }
      return true;
    }
  } catch (err) {
    xamppConnected = false;
    updateXamppBadgeUI('offline');
    if (showNotif) showToast('Data tersimpan otomatis pada penyimpanan aktif.', 'info');
  }
  return false;
}

//* FUNGSI: Mengirim & menyimpan perubahan state secara permanen ke MySQL XAMPP
async function pushStateToXampp() {
  try {
    updateXamppBadgeUI('saving');
    const res = await fetch(`${XAMPP_API_URL}?action=save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: appState })
    });
    const data = await res.json();
    if (data && data.ok) {
      xamppConnected = true;
      updateXamppBadgeUI('connected', '🟢 Tersimpan di XAMPP');
      return true;
    }
  } catch (err) {
    xamppConnected = false;
    updateXamppBadgeUI('offline');
  }
  return false;
}

//* FUNGSI: Menyimpan perubahan state terbaru ke LocalStorage + MySQL XAMPP
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.warn('Gagal menyimpan cache lokal:', err);
  }
  pushStateToXampp();
}

let pendingResetActionType = 'full';

//* FUNGSI: Memicu verifikasi Password Admin sebelum reset data (hanya Admin)
function resetDemoData() {
  openResetPasswordModal('full');
}

//* FUNGSI: Membuka Modal Verifikasi Password Reset khusus Admin
function openResetPasswordModal(resetType = 'full') {
  if (!appState.isLoggedIn || !isAdminMode()) {
    showToast('Akses ditolak! Hanya Admin yang dapat mereset data website.', 'warning');
    return;
  }
  pendingResetActionType = resetType;
  const titleEl = document.getElementById('reset-modal-title');
  const descEl = document.getElementById('reset-modal-desc');
  const pwInput = document.getElementById('reset-admin-password-input');
  const errEl = document.getElementById('reset-admin-password-error');

  if (resetType === 'transactions') {
    if (titleEl) titleEl.textContent = '🔐 Konfirmasi Kosongkan Transaksi';
    if (descEl) descEl.textContent = 'Masukkan Password Reset Admin untuk mengosongkan seluruh riwayat transaksi (Laporan kembali Rp 0) tanpa menghapus katalog & harga.';
  } else {
    if (titleEl) titleEl.textContent = '🔐 Konfirmasi Clean Reset Total';
    if (descEl) descEl.textContent = 'Masukkan Password Reset Admin untuk membersihkan seluruh data transaksi, stok, & harga ke kondisi awal (Clean State) di Database XAMPP.';
  }

  if (pwInput) pwInput.value = '';
  if (errEl) errEl.classList.add('hidden');

  const modal = document.getElementById('modal-reset-password');
  if (modal) {
    modal.classList.add('open');
    setTimeout(() => pwInput?.focus(), 100);
  }
}

//* FUNGSI: Menutup Modal Verifikasi Password Reset Admin
function closeResetPasswordModal() {
  document.getElementById('modal-reset-password')?.classList.remove('open');
}

//* FUNGSI: Memvalidasi Password Admin lalu mengeksekusi Reset Data
async function confirmResetPasswordSubmit(e) {
  e.preventDefault();
  if (!appState.isLoggedIn || !isAdminMode()) {
    closeResetPasswordModal();
    showToast('Akses ditolak! Hanya Admin yang dapat mereset data.', 'warning');
    return;
  }

  const pwVal = (document.getElementById('reset-admin-password-input')?.value || '').trim();
  const errEl = document.getElementById('reset-admin-password-error');

  if (pwVal !== ADMIN_RESET_PASSWORD) {
    if (errEl) errEl.classList.remove('hidden');
    showToast('Password Reset Admin salah! Reset data dibatalkan.', 'warning');
    return;
  }

  closeResetPasswordModal();

  if (pendingResetActionType === 'transactions') {
    appState.transactions = [];
    appState.statusNotifications = [];
    appState.listings.forEach(l => { l.soldCount = 0; l.totalKgSold = 0; });
    appState.activeTrxStep = 1;
    saveState();
    renderAllViews();
    showToast('Seluruh transaksi berhasil dikosongkan (0 transaksi). Katalog & harga tetap terjaga!', 'success');
    return;
  }

  //* Clean Reset Total (XAMPP MySQL + LocalStorage)
  const currentUserBackup = Object.assign({}, appState.user);
  localStorage.removeItem(STORAGE_KEY);
  appState = normalizeAppState(null);
  appState.isLoggedIn = true;
  appState.systemRole = 'admin';
  appState.user = currentUserBackup;

  try {
    await fetch(`${XAMPP_API_URL}?action=reset`, { method: 'POST' });
    await pushStateToXampp();
  } catch (err) {
    // Tetap bersih di browser jika offline
  }

  applyAccessRoleUI();
  renderAllViews();
  showToast('Clean Reset Total berhasil! Seluruh data kembali bersih seperti baru (0 transaksi).', 'success');
}

//* FUNGSI: Mengecek apakah pengguna saat ini berada pada Mode Admin
function isAdminMode() {
  return (appState.systemRole || 'admin') === 'admin';
}

//* FUNGSI: Mengambil harga pasar resmi terbaru (yang diatur Admin) berdasarkan kode polimer
function getMarketPriceByCode(code) {
  const mapAlias = { PE: 'PET', HD: 'HDPE', LD: 'LDPE', AB: 'ABS' };
  const targetCode = mapAlias[code] || code;
  const found = (appState.marketPrices || []).find(m => m.code === targetCode || m.code === code);
  if (found) return Number(found.price) || 8000;
  const ai = AI_PRICE_CATALOG[targetCode] || AI_PRICE_CATALOG[code];
  return ai ? ai.avg : 8000;
}

//* FUNGSI: Mengambil path gambar lokal yang valid berdasarkan kode material
function getLocalMaterialImage(code) {
  return MATERIAL_LOCAL_IMAGES[code] || MATERIAL_LOCAL_IMAGES.PP;
}

//* FUNGSI: Mengembalikan kelas warna badge sesuai kode jenis material plastik
function getMaterialBadgeClass(code) {
  if (code === 'PP') return 'bg-emerald-100 text-auDark';
  if (code === 'HD' || code === 'HDPE') return 'bg-blue-100 text-blue-900';
  if (code === 'PE' || code === 'PET') return 'bg-amber-100 text-amber-900';
  if (code === 'AB' || code === 'ABS') return 'bg-purple-100 text-purple-900';
  if (code === 'LD' || code === 'LDPE') return 'bg-slate-200 text-slate-800';
  return 'bg-gray-100 text-gray-700';
}

//* FUNGSI: Mengembalikan kelas warna badge segmen B2B vs B2C
function getSegmentBadgeClass(segment) {
  return segment === 'B2C'
    ? 'bg-teal-100 text-teal-900 border border-teal-300'
    : 'bg-indigo-100 text-indigo-900 border border-indigo-300';
}

//* FUNGSI: Menentukan apakah material termasuk Best Seller (>= 2 transaksi pada mode bersih)
function isBestSeller(item) {
  return Number(item.soldCount || 0) >= 2;
}

//* FUNGSI: Mengembalikan badge HTML untuk provider pengiriman Lalamove / Deliveree / Mandiri
function getProviderBadgeHtml(provider) {
  if (provider === 'Lalamove') {
    return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold badge-lalamove">🟠 LALAMOVE</span>';
  }
  if (provider === 'Deliveree') {
    return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold badge-deliveree">🟢 DELIVEREE</span>';
  }
  return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold badge-mandiri">🏠 MANDIRI</span>';
}

//* FUNGSI: Membuat nomor resi berdasarkan media pengiriman
function generateLogisticsResi(provider, trxId) {
  const rand = Math.floor(100 + Math.random() * 899);
  if (provider === 'Lalamove') return `LLM-${rand}${trxId}`;
  if (provider === 'Deliveree') return `DLV-${rand}${trxId}`;
  return `MDR-${rand}${trxId}`;
}

//* FUNGSI: Memformat tanggal & jam transaksi saat ini dalam format WIB
function getCurrentWIBTimestamp() {
  const now = new Date();
  const datePart = now.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const timePart = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  }).replace('.', ':');
  return `${datePart} · ${timePart} WIB`;
}

//* FUNGSI: Menghitung Transaction Fee secara transparan berdasarkan segmen B2B atau B2C
function calculateTransactionFee(amount, segment = 'B2B') {
  const rate = segment === 'B2C'
    ? PLATFORM_FEE_CONFIG.b2cTransactionRate
    : PLATFORM_FEE_CONFIG.b2bTransactionRate;
  return Math.round(amount * rate);
}

//* FUNGSI: Mengambil daftar opsi kendaraan berdasarkan provider ('Lalamove', 'Deliveree', 'Mandiri')
function getLogisticsOptionsByProvider(provider) {
  return Object.values(PLATFORM_FEE_CONFIG.logisticsOptions).filter(opt => opt.provider === provider);
}
