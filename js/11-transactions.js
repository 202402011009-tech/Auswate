/* =========================================================
   //* FILE: js/11-transactions.js
   //* FUNGSI: Mengelola transaksi 5 tahap, pencatatan transaksi BELI
   //*         & JUAL ke XAMPP, dukungan Clean State (0 transaksi),
   //*         Struk/Karcis + Ucapan Terima Kasih, & hapus transaksi Admin.
   ========================================================= */

function createTransactionRecord({ type, segment, buyer, seller, material, materialCode, weightKg, unitPrice, amount, logisticsCfg, route }) {
  const maxId = appState.transactions.reduce((mx, t) => Math.max(mx, Number(t.id || 0)), 0);
  const nextId = maxId + 1;
  const padded = String(nextId).padStart(4, '0');
  const prefix = type === 'BELI' ? 'STR-BELI-' : 'KRC-JUAL-';
  const code = prefix + padded;
  const trxFee = calculateTransactionFee(amount, segment);
  const logCfg = logisticsCfg || PLATFORM_FEE_CONFIG.logisticsOptions.lalamove_pickup;
  const resi = generateLogisticsResi(logCfg.provider, nextId);

  const trx = {
    id: nextId,
    code: code,
    type: type,
    date: getCurrentWIBTimestamp(),
    segment: segment || 'B2B',
    buyer: buyer,
    seller: seller,
    material: material,
    materialCode: materialCode || 'PP',
    weightKg: weightKg || 100,
    unitPrice: unitPrice || 8000,
    amount: amount,
    transactionFee: trxFee,
    logisticsFee: logCfg.fee,
    provider: logCfg.provider,
    vehicle: logCfg.vehicleType,
    logisticsMode: logCfg.label,
    resi: resi,
    detail: `${material} · Rp ${amount.toLocaleString('id-ID')} · ${segment}`,
    status: 'Pickup',
    truck: logCfg.fleet,
    driver: logCfg.driver,
    route: route || 'Surabaya → Mitra Tujuan'
  };

  appState.transactions.unshift(trx);
  appState.activeTrxStep = 3;
  if (!Array.isArray(appState.statusNotifications)) appState.statusNotifications = [];
  appState.statusNotifications.unshift({
    id: Date.now(),
    code: trx.code,
    status: trx.status,
    time: trx.date,
    message: `Transaksi ${trx.type === 'BELI' ? 'Pembelian' : 'Penjualan'} ${trx.material} tercatat (${trx.provider} · Resi ${trx.resi}).`
  });
  saveState();
  return trx;
}

function createDealFromMatch(buyerName, totalRupiah, materialLabel = '1.000 KG PP', segment = 'B2B', customLogistics = null) {
  const logCfg = customLogistics || (
    segment === 'B2C'
      ? PLATFORM_FEE_CONFIG.logisticsOptions.lalamove_sedan
      : PLATFORM_FEE_CONFIG.logisticsOptions.deliveree_engkel
  );

  const parsedWeight = parseInt(String(materialLabel).split('KG')[0].replace(/\./g, '').replace(/\D/g, ''), 10) || 100;
  const unitPrice = Math.max(100, Math.round(totalRupiah / parsedWeight));

  const trx = createTransactionRecord({
    type: 'JUAL',
    segment: segment,
    buyer: buyerName,
    seller: appState.user.company,
    material: materialLabel,
    materialCode: 'PP',
    weightKg: parsedWeight,
    unitPrice: unitPrice,
    amount: totalRupiah,
    logisticsCfg: logCfg,
    route: `${appState.user.company} → ${buyerName}`
  });

  renderAllViews();
  showToast(`Deal ${trx.code} (${segment}) tersimpan di XAMPP! Karcis/Nota diterbitkan.`, 'success');
  openReceiptTicketModal(trx.id);
}

//* FUNGSI: Hapus 1 transaksi tertentu (khusus Admin)
function deleteTransactionById(trxId) {
  if (!isAdminMode()) {
    showToast('Hanya Admin yang dapat menghapus data transaksi!', 'warning');
    return;
  }
  if (!confirm('Hapus transaksi ini secara permanen dari Database XAMPP?')) return;
  appState.transactions = appState.transactions.filter(t => t.id !== trxId);
  saveState();
  renderAllViews();
  showToast('Transaksi berhasil dihapus dari database.', 'info');
}

function renderTransactions() {
  const steps = ['Offer', 'Order', 'Pickup', 'Delivery', 'Selesai'];
  const stepperEl = document.getElementById('trx-stepper');
  const historyEl = document.getElementById('transaction-history-list');
  if (!stepperEl || !historyEl) return;

  const activeTrx = appState.transactions[0];
  const currentStep = activeTrx ? (appState.activeTrxStep || 3) : 0;

  stepperEl.innerHTML = steps.map((label, idx) => {
    const stepNum = idx + 1;
    let circleClass = 'bg-gray-100 text-gray-500';
    let content = stepNum;

    if (currentStep > 0 && stepNum < currentStep) {
      circleClass = 'bg-auGreen text-white';
      content = '✓';
    } else if (currentStep > 0 && stepNum === currentStep) {
      circleClass = 'bg-auLime text-auDark ring-4 ring-auLime/35 scale-110';
    }

    return `
      <div class="flex flex-col items-center gap-1.5 z-10">
        <div class="w-10 h-10 rounded-full font-extrabold text-xs flex items-center justify-center transition-all ${circleClass}">${content}</div>
        <span class="text-xs ${stepNum === currentStep ? 'font-extrabold text-auDark' : 'text-gray-500'}">${label}</span>
      </div>
    `;
  }).join('');

  const feeBox = document.getElementById('active-trx-fee-summary');
  const metaEl = document.getElementById('active-trx-fleet-meta');
  const titleEl = document.getElementById('active-trx-title');
  const truckMarker = document.getElementById('fleet-truck-marker');
  const routeProgress = document.getElementById('fleet-route-progress');
  const liveStatusText = document.getElementById('fleet-live-status');

  if (!activeTrx) {
    if (titleEl) titleEl.textContent = 'Belum ada transaksi aktif (Clean State — 0 Transaksi)';
    if (metaEl) metaEl.textContent = 'Armada Lalamove / Deliveree siap digunakan untuk transaksi pertama Anda.';
    if (feeBox) {
      feeBox.innerHTML = `
        <div class="bg-auBg p-4 rounded-2xl text-xs text-center text-gray-500">
          Belum ada transaksi yang tercatat. Silakan lakukan <strong>Beli Material</strong> atau <strong>Jual Material</strong> untuk memulai tracking pengiriman &amp; penyimpanan permanen di XAMPP.
        </div>
      `;
    }
    if (truckMarker) truckMarker.style.left = 'calc(8% - 20px)';
    if (routeProgress) routeProgress.style.width = '8%';
    if (liveStatusText) liveStatusText.textContent = 'Siap beroperasi — belum ada pengiriman aktif.';
    renderTransactionNotifications();
    historyEl.innerHTML = '<p class="text-xs text-gray-500 py-6 text-center">Riwayat transaksi masih kosong (Clean State).</p>';
    return;
  }

  const typeLabel = activeTrx.type === 'BELI' ? 'PEMBELIAN' : 'PENJUALAN';
  if (titleEl) titleEl.textContent = `${activeTrx.code} (${typeLabel} · ${activeTrx.segment || 'B2B'}) · ${activeTrx.material}`;
  if (metaEl) metaEl.textContent = `${activeTrx.provider || 'Logistik'}: ${activeTrx.truck} · Driver: ${activeTrx.driver} · Resi: ${activeTrx.resi || '-'} · Rute: ${activeTrx.route}`;

  if (feeBox) {
    const tFee = activeTrx.transactionFee ?? calculateTransactionFee(activeTrx.amount, activeTrx.segment);
    const lFee = activeTrx.logisticsFee ?? 0;
    const isBuy = activeTrx.type === 'BELI';
    const finalVal = isBuy ? (Number(activeTrx.amount) + Number(tFee) + Number(lFee)) : Math.max(0, Number(activeTrx.amount) - Number(tFee) - Number(lFee));

    feeBox.innerHTML = `
      <div class="grid sm:grid-cols-4 gap-3 text-xs">
        <div class="bg-auBg p-3 rounded-xl">
          <p class="text-[10px] text-gray-500">${isBuy ? 'Nilai Pembelian Material' : 'Omset Penjualan'}</p>
          <p class="font-extrabold text-auDark mt-0.5">Rp ${Number(activeTrx.amount).toLocaleString('id-ID')}</p>
        </div>
        <div class="bg-auBg p-3 rounded-xl">
          <p class="text-[10px] text-gray-500">Transaction Fee (Transparan)</p>
          <p class="font-extrabold text-auGreen mt-0.5">Rp ${Number(tFee).toLocaleString('id-ID')}</p>
        </div>
        <div class="bg-auBg p-3 rounded-xl">
          <p class="text-[10px] text-gray-500">Pengiriman (${activeTrx.provider || 'Mandiri'})</p>
          <p class="font-extrabold text-auDark mt-0.5">${lFee === 0 ? 'Rp 0 (Mandiri)' : 'Rp ' + Number(lFee).toLocaleString('id-ID')}</p>
        </div>
        <div class="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
          <p class="text-[10px] text-auGreen font-bold">${isBuy ? 'Total Bayar' : 'Estimasi Diterima Bersih'}</p>
          <p class="font-black text-auGreen mt-0.5">Rp ${finalVal.toLocaleString('id-ID')}</p>
        </div>
      </div>
    `;
  }

  const truckPositions = { 1: 8, 2: 26, 3: 48, 4: 74, 5: 90 };
  const statusMessages = {
    1: 'Penawaran harga & armada pengiriman (Lalamove/Deliveree) sedang dikonfirmasi.',
    2: 'Pesanan disepakati. Driver mitra sedang menuju titik penjemputan.',
    3: 'Proses penimbangan, muat barang, & verifikasi serah terima sedang berlangsung.',
    4: 'Armada dalam perjalanan menuju lokasi tujuan (terpantau real-time).',
    5: 'Serah terima selesai! Struk / Karcis & bukti serah terima telah tercatat di Laporan.'
  };

  const pos = truckPositions[appState.activeTrxStep] || 48;
  if (truckMarker) truckMarker.style.left = `calc(${pos}% - 20px)`;
  if (routeProgress) routeProgress.style.width = `${pos}%`;
  if (liveStatusText) liveStatusText.textContent = statusMessages[appState.activeTrxStep];

  renderTransactionNotifications();
  const admin = isAdminMode();
  historyEl.innerHTML = appState.transactions.map(t => {
    const isBuy = t.type === 'BELI';
    return `
      <div class="py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3.5 min-w-0">
          <span class="w-10 h-10 rounded-xl ${isBuy ? 'bg-sky-100 text-sky-900' : 'bg-emerald-100 text-auDark'} font-extrabold text-xs flex items-center justify-center shrink-0">${isBuy ? 'BELI' : 'JUAL'}</span>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <p class="font-bold text-sm text-auDark truncate">${t.code} · ${isBuy ? 'Dari ' + (t.seller || '-') : 'Ke ' + (t.buyer || '-')}</p>
              ${getProviderBadgeHtml(t.provider)}
              <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full ${getSegmentBadgeClass(t.segment || 'B2B')}">${t.segment || 'B2B'}</span>
            </div>
            <p class="text-xs text-gray-500 truncate">${t.material} · Rp ${Number(t.amount).toLocaleString('id-ID')} · ${t.vehicle || t.truck}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="px-2.5 py-1 rounded-full text-xs font-extrabold ${t.status === 'Selesai' ? 'bg-emerald-100 text-auGreen' : t.status === 'Pickup' || t.status === 'Delivery' ? 'bg-auLime/40 text-auDark' : 'bg-amber-100 text-amber-800'}">${t.status}</span>
          <button onclick="openReceiptTicketModal(${t.id})" class="px-3 py-1 rounded-full bg-auDark text-auLime text-[11px] font-extrabold hover:opacity-90 transition">
            🧾 ${isBuy ? 'Struk' : 'Karcis/Nota'}
          </button>
          ${admin ? `<button onclick="deleteTransactionById(${t.id})" class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-[11px] font-bold hover:bg-red-200 transition" title="Hapus Transaksi">🗑</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

//* FUNGSI: Merender daftar Notifikasi Update Status Transaksi (diterima Pelanggan & Admin)
function renderTransactionNotifications() {
  const notifBox = document.getElementById('trx-notifications-list');
  const notifCount = document.getElementById('trx-notif-count');
  if (!notifBox) return;

  const list = appState.statusNotifications || [];
  if (notifCount) notifCount.textContent = `${list.length} Notifikasi`;

  if (list.length === 0) {
    notifBox.innerHTML = '<p class="text-xs text-gray-500 py-3 text-center">Belum ada notifikasi pembaruan tahap transaksi.</p>';
    return;
  }

  notifBox.innerHTML = list.slice(0, 8).map((n, idx) => `
    <div class="py-2.5 px-3 rounded-xl ${idx === 0 ? 'bg-emerald-50/80 border border-auGreen/25' : 'bg-auBg/60'} flex flex-wrap items-start justify-between gap-2 text-xs">
      <div class="space-y-0.5 min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-extrabold text-auDark">🔔 ${n.code}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${n.status === 'Selesai' ? 'bg-emerald-100 text-auGreen' : 'bg-auLime/60 text-auDark'}">${n.status}</span>
          ${idx === 0 ? '<span class="px-1.5 py-0.5 rounded bg-auGreen text-white text-[9px] font-bold">TERBARU</span>' : ''}
        </div>
        <p class="text-[11px] text-gray-600">${n.message}</p>
      </div>
      <span class="text-[10px] text-gray-400 shrink-0">${n.time}</span>
    </div>
  `).join('');
}

//* FUNGSI: Memajukan tahap transaksi — KHUSUS ADMIN (Pelanggan hanya menerima notifikasinya)
function advanceTransactionStep() {
  if (!appState.isLoggedIn || !isAdminMode()) {
    showToast('Akses ditolak! Hanya Admin yang dapat memperbarui tahap pengiriman transaksi.', 'warning');
    return;
  }
  if (!appState.transactions[0]) {
    showToast('Belum ada transaksi aktif untuk diperbarui tahapnya.', 'info');
    return;
  }

  const steps = ['Offer', 'Order', 'Pickup', 'Delivery', 'Selesai'];
  const statusMessages = {
    1: 'Penawaran harga & armada pengiriman (Lalamove/Deliveree) sedang dikonfirmasi.',
    2: 'Pesanan disepakati. Driver mitra sedang menuju titik penjemputan.',
    3: 'Proses penimbangan, muat barang, & verifikasi serah terima sedang berlangsung.',
    4: 'Armada dalam perjalanan menuju lokasi tujuan (terpantau real-time).',
    5: 'Serah terima selesai! Struk / Karcis & bukti serah terima telah tercatat di Laporan.'
  };

  appState.activeTrxStep = appState.activeTrxStep < 5 ? appState.activeTrxStep + 1 : 1;
  const newStatus = steps[appState.activeTrxStep - 1];
  const activeTrx = appState.transactions[0];
  activeTrx.status = newStatus;

  if (!Array.isArray(appState.statusNotifications)) appState.statusNotifications = [];
  appState.statusNotifications.unshift({
    id: Date.now(),
    code: activeTrx.code,
    status: newStatus,
    time: getCurrentWIBTimestamp(),
    message: statusMessages[appState.activeTrxStep]
  });

  saveState();
  renderAllViews();
  showToast(`Admin memperbarui status ${activeTrx.code} → ${newStatus}. Notifikasi terkirim ke Pelanggan!`, 'success');
}

function openReceiptTicketModal(trxId) {
  const trx = appState.transactions.find(t => t.id === trxId) || appState.transactions[0];
  if (!trx) return;

  const isBuy = trx.type === 'BELI';
  const tFee = Number(trx.transactionFee || 0);
  const lFee = Number(trx.logisticsFee || 0);
  const grandTotal = isBuy
    ? (Number(trx.amount) + tFee + lFee)
    : Math.max(0, Number(trx.amount) - tFee - lFee);

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  setTxt('ticket-badge', isBuy ? '✅ STRUK PEMBELIAN LIMBAH RESMI' : '🎟️ KARCIS / NOTA PENJUALAN MATERIAL');
  setTxt('ticket-heading', isBuy ? 'Struk Pembelian Material' : 'Karcis & Nota Penjualan');
  setTxt('ticket-code', trx.code);
  setTxt('ticket-date', trx.date || getCurrentWIBTimestamp());
  setTxt('ticket-seller', trx.seller || appState.user.company);
  setTxt('ticket-buyer', trx.buyer || '-');
  setTxt('ticket-material', trx.material);
  setTxt('ticket-qty-price', `${Number(trx.weightKg || 0).toLocaleString('id-ID')} KG × Rp ${Number(trx.unitPrice || 0).toLocaleString('id-ID')}/kg`);

  const provEl = document.getElementById('ticket-provider-badge');
  if (provEl) provEl.innerHTML = getProviderBadgeHtml(trx.provider);
  setTxt('ticket-vehicle', `${trx.vehicle || trx.truck} (${trx.driver || '-'})`);
  setTxt('ticket-resi', trx.resi || '-');

  setTxt('ticket-subtotal-label', isBuy ? 'Subtotal Pembelian Material' : 'Total Omset Penjualan');
  setTxt('ticket-subtotal', 'Rp ' + Number(trx.amount).toLocaleString('id-ID'));
  setTxt('ticket-fee', (isBuy ? '+ ' : '- ') + 'Rp ' + tFee.toLocaleString('id-ID'));
  setTxt('ticket-ongkir', lFee === 0 ? 'Rp 0 (Mandiri)' : `${isBuy ? '+ ' : '- '}Rp ${lFee.toLocaleString('id-ID')} (${trx.provider})`);
  setTxt('ticket-grand-label', isBuy ? 'TOTAL PEMBAYARAN' : 'ESTIMASI DANA DITERIMA BERSIH');
  setTxt('ticket-grand-total', 'Rp ' + grandTotal.toLocaleString('id-ID'));

  setTxt('ticket-thankyou-title', isBuy
    ? '🙏 Terima Kasih Atas Pembelian Anda di AuWaste!'
    : '🎉 Terima Kasih Telah Menjual Material di AuWaste!');
  setTxt('ticket-thankyou-msg', isBuy
    ? `Pembelian material Anda melalui pengiriman ${trx.provider} (${trx.vehicle}) telah tersimpan permanen di Database XAMPP & Laporan Keuangan.`
    : `Penjualan Anda telah diterbitkan karcis/notanya dengan pengiriman ${trx.provider} (${trx.vehicle}). Omset & Laba Bersih otomatis tersimpan di XAMPP.`);

  document.getElementById('modal-receipt-ticket').classList.add('open');
}

function closeReceiptTicketModal() {
  document.getElementById('modal-receipt-ticket').classList.remove('open');
}

function openHandoverReceiptModal() {
  const trx = appState.transactions[0];
  if (!trx) {
    showToast('Belum ada transaksi untuk menampilkan bukti serah terima.', 'info');
    return;
  }

  const tFee = trx.transactionFee ?? calculateTransactionFee(trx.amount, trx.segment);
  const lFee = trx.logisticsFee ?? 0;

  document.getElementById('receipt-code').textContent = `${trx.code} (${trx.segment || 'B2B'})`;
  document.getElementById('receipt-parties').textContent = `${trx.seller || appState.user.company} ↔ ${trx.buyer}`;
  document.getElementById('receipt-material').textContent = trx.material;
  document.getElementById('receipt-logistics').textContent = `${trx.provider || ''} · ${trx.vehicle || trx.truck} (${trx.resi || '-'})`;
  document.getElementById('receipt-amount').textContent = 'Rp ' + Number(trx.amount).toLocaleString('id-ID');
  document.getElementById('receipt-fees').textContent = `Transaction Fee Rp ${Number(tFee).toLocaleString('id-ID')} · Ongkir Rp ${Number(lFee).toLocaleString('id-ID')}`;
  document.getElementById('receipt-status').textContent = trx.status;

  document.getElementById('modal-handover-receipt').classList.add('open');
}

function closeHandoverReceiptModal() {
  document.getElementById('modal-handover-receipt').classList.remove('open');
}

function openReportIssueModal() {
  document.getElementById('modal-report-issue').classList.add('open');
}

function closeReportIssueModal() {
  document.getElementById('modal-report-issue').classList.remove('open');
}

function submitReportIssue(e) {
  e.preventDefault();
  const reason = document.getElementById('report-reason').value;
  closeReportIssueModal();
  showToast(`Laporan "${reason}" tercatat (#TKT-2026). Tim bantuan AuWaste segera menindaklanjuti.`, 'warning');
}
