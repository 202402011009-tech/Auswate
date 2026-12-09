/* =========================================================
   //* FILE: js/13-main.js
   //* FUNGSI: Entry Point utama AuWaste XAMPP Edition.
   //*         Menyatukan sinkronisasi MySQL XAMPP, Panel Admin,
   //*         Proteksi Pelanggan, Chatbot Global, & Jam Digital WIB.
   ========================================================= */

function renderAllViews() {
  applyAccessRoleUI();
  updateUserProfileUI();
  renderMarketTickers();
  renderLandingCatalog();
  renderDashboard();
  renderListings();
  renderSmartMatching();
  renderTransactions();
  renderAnalytics();
  renderLaporan();
  renderMySalesHistory();
  updateESGCalculator();
  if (typeof renderAdminPanel === 'function') renderAdminPanel();
}

document.addEventListener('DOMContentLoaded', () => {
  initThemePreference();
  startDigitalClock();
  renderAllViews();
  runAISimulation();
  selectSellLogisticsProvider('Lalamove');

  //* Sinkronkan data permanen dari database MySQL XAMPP jika dijalankan di localhost
  syncFromXamppDatabase(false);

  //* Set tampilan default layar Auth pada tab Masuk ke Akun AuWaste
  if (typeof toggleAuthMode === 'function') toggleAuthMode('login');

  //* Mulai langsung dari Layar 1: Splash Screen
  switchGlobalScreen('splash');

  //* Tutup modal saat tombol ESC ditekan
  document.addEventListener('keydown', (evt) => {
    if (evt.key === 'Escape') {
      closeProductDetailModal();
      closeNegotiationChat();
      closeESGCertificateModal();
      closeHandoverReceiptModal();
      closeReportIssueModal();
      closeReceiptTicketModal();
      closeAdminPinModal();
      closeResetPasswordModal();
    }
  });
});
