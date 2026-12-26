/* =========================================================
   //* FILE: js/10-matching-chat.js
   //* FUNGSI: Rekomendasi Smart Matching & Live Chat Nego dinamis
   //*         dari appState.smartMatches.
   //*         - Admin dapat mengubah harga tawaran & batas nego langsung
   //*           di tab ini maupun dari Panel Admin.
   //*         - Pelanggan tidak dapat mengubah ketetapan harga Admin.
   ========================================================= */

let activeChatBuyer = null;

function renderSmartMatching() {
  const container = document.getElementById('smart-match-list');
  if (!container) return;

  const list = appState.smartMatches || [];
  if (list.length === 0) {
    container.innerHTML = '<div class="theme-card p-6 rounded-2xl border border-auBorder text-center text-xs text-gray-500">Belum ada mitra Smart Match. Admin dapat menambahkan mitra di Panel Admin.</div>';
    return;
  }

  const admin = isAdminMode();
  container.innerHTML = list.map(b => {
    const totalSim = Number(b.offerPrice || 0) * Number(b.exampleWeight || 100);
    const estFee = calculateTransactionFee(totalSim, b.segment);
    const maxBonus = Number(b.maxNegoBonus ?? 150);
    return `
      <div class="theme-card theme-card-hover rounded-2xl border border-auBorder p-5 flex flex-col gap-4">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div class="flex items-start gap-4">
            <div class="w-12 h-12 rounded-2xl ${b.badgeClass || 'bg-emerald-100 text-auGreen'} font-extrabold text-base flex items-center justify-center shrink-0 shadow-sm">
              ${b.initial || 'MT'}
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="font-extrabold text-base text-auDark">${b.name}</h4>
                <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${getSegmentBadgeClass(b.segment)}">${b.segment} · ${b.buyerType}</span>
                <span class="bg-auLime/40 text-auDark text-[10px] font-bold px-2 py-0.5 rounded-full">✓ Terverifikasi</span>
              </div>
              <p class="text-xs text-gray-500">📍 ${b.city} · Kapasitas: ${b.capacity} · Estimasi: ${b.etaPickup}</p>
              <p class="text-xs text-gray-600">${b.reason}</p>
              <div class="pt-1 flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2">
                  <div class="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-auGreen to-auLime rounded-full" style="width: ${b.score || 90}%"></div>
                  </div>
                  <span class="text-xs font-extrabold text-auGreen">Match ${b.score || 90}%</span>
                </div>
                <span class="text-[10px] font-bold text-gray-500">Batas Nego: +Rp ${maxBonus.toLocaleString('id-ID')}/kg</span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-gray-100">
            <div class="text-left lg:text-right mr-2">
              <p class="text-[11px] text-gray-400">Simulasi ${Number(b.exampleWeight).toLocaleString('id-ID')} KG</p>
              <p class="font-extrabold text-lg text-auGreen">Rp ${totalSim.toLocaleString('id-ID')}</p>
              <p class="text-[10px] text-gray-500">Rp ${Number(b.offerPrice).toLocaleString('id-ID')}/kg · Fee Rp ${estFee.toLocaleString('id-ID')}</p>
            </div>
            <button onclick="openNegotiationChat('${b.id}')" class="px-4 py-2.5 rounded-full border border-auGreen text-auGreen font-bold text-xs hover:bg-emerald-50 transition">
              💬 Chat / Nego
            </button>
            <button onclick="createDealFromMatch('${b.shortName.replace(/'/g, "\\'")}', ${totalSim}, '${Number(b.exampleWeight).toLocaleString('id-ID')} KG Material', '${b.segment}')" class="px-5 py-2.5 rounded-full bg-auGreen text-white font-bold text-xs hover:bg-auDark transition shadow">
              Buat Deal →
            </button>
          </div>
        </div>

        ${admin ? `
          <div class="pt-3 border-t border-dashed border-auBorder bg-emerald-50/50 dark:bg-white/5 -mx-2 px-3 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
            <span class="font-extrabold text-auGreen">🛡️ Kontrol Cepat Admin (Smart Match & Nego):</span>
            <div class="flex flex-wrap items-center gap-2">
              <label class="flex items-center gap-1">
                <span class="text-[11px] text-gray-500">Harga/kg:</span>
                <input type="number" id="sm-inline-price-${b.id}" value="${b.offerPrice}" min="500" class="w-24 px-2 py-1 text-xs font-bold rounded-lg border border-gray-300 bg-white" />
              </label>
              <label class="flex items-center gap-1">
                <span class="text-[11px] text-gray-500">Batas Nego (+Rp):</span>
                <input type="number" id="sm-inline-bonus-${b.id}" value="${maxBonus}" min="0" class="w-20 px-2 py-1 text-xs font-bold rounded-lg border border-gray-300 bg-white" />
              </label>
              <label class="flex items-center gap-1">
                <span class="text-[11px] text-gray-500">Berat (KG):</span>
                <input type="number" id="sm-inline-weight-${b.id}" value="${b.exampleWeight}" min="1" class="w-20 px-2 py-1 text-xs font-bold rounded-lg border border-gray-300 bg-white" />
              </label>
              <button onclick="adminQuickUpdateSmartMatch('${b.id}')" class="px-3 py-1 rounded-full bg-auDark text-auLime font-extrabold text-[11px] hover:opacity-90 transition">
                💾 Update Harga Nego
              </button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

//* FUNGSI: Admin mengubah harga & batas nego langsung dari tab Smart Match
function adminQuickUpdateSmartMatch(buyerId) {
  if (!isAdminMode()) {
    showToast('Pelanggan tidak dapat mengubah harga Smart Match Admin!', 'warning');
    return;
  }
  const b = (appState.smartMatches || []).find(item => item.id === buyerId);
  if (!b) return;
  const newPrice = Math.max(500, Number(document.getElementById(`sm-inline-price-${buyerId}`)?.value) || b.offerPrice);
  const newBonus = Math.max(0, Number(document.getElementById(`sm-inline-bonus-${buyerId}`)?.value) || 0);
  const newWeight = Math.max(1, Number(document.getElementById(`sm-inline-weight-${buyerId}`)?.value) || b.exampleWeight);

  b.offerPrice = newPrice;
  b.maxNegoBonus = newBonus;
  b.exampleWeight = newWeight;
  b.totalExample = newPrice * newWeight;
  appState.lastPriceUpdateNote = `Update Smart Match ${b.shortName}: Rp ${newPrice.toLocaleString('id-ID')}/kg (${getCurrentWIBTimestamp()})`;

  saveState();
  renderAllViews();
  showToast(`Harga Smart Match ${b.shortName} diperbarui ke Rp ${newPrice.toLocaleString('id-ID')}/kg & tersimpan di XAMPP!`, 'success');
}

function openNegotiationChat(buyerId) {
  const buyer = (appState.smartMatches || []).find(b => b.id === buyerId);
  if (!buyer) return;

  activeChatBuyer = buyer;
  const maxBonus = Number(buyer.maxNegoBonus ?? 150);
  document.getElementById('chat-buyer-name').textContent = buyer.name;
  document.getElementById('chat-buyer-meta').textContent = `${buyer.segment} · Tawaran Resmi Rp ${Number(buyer.offerPrice).toLocaleString('id-ID')}/kg (Maks. Nego +Rp ${maxBonus.toLocaleString('id-ID')})`;

  const chatBody = document.getElementById('chat-messages-box');
  chatBody.innerHTML = `
    <div class="chat-bubble-buyer p-3 text-xs max-w-[85%]">
      <p class="font-bold mb-0.5">${buyer.shortName}</p>
      <p>Halo ${appState.user.company}! Kami siap menerima material Anda (${buyer.capacity}) dengan penawaran resmi <strong>Rp ${Number(buyer.offerPrice).toLocaleString('id-ID')}/kg</strong>. Anda bisa antar sendiri atau pakai Lalamove/Deliveree (${buyer.etaPickup}).</p>
    </div>
  `;

  document.getElementById('modal-chat-nego').classList.add('open');
}

function closeNegotiationChat() {
  document.getElementById('modal-chat-nego').classList.remove('open');
}

function sendNegotiationMessage(e) {
  e.preventDefault();
  const input = document.getElementById('chat-input-field');
  const text = input.value.trim();
  if (!text || !activeChatBuyer) return;

  const chatBody = document.getElementById('chat-messages-box');
  chatBody.innerHTML += `
    <div class="flex justify-end">
      <div class="chat-bubble-user p-3 text-xs max-w-[85%]">
        <p>${text}</p>
      </div>
    </div>
  `;
  input.value = '';
  chatBody.scrollTop = chatBody.scrollHeight;

  setTimeout(() => {
    const maxBonus = Number(activeChatBuyer.maxNegoBonus ?? 150);
    const bumpedPrice = Number(activeChatBuyer.offerPrice) + maxBonus;
    const reply = text.match(/\d{4}/)
      ? (maxBonus > 0
          ? `Sesuai kebijakan harga resmi Admin AuWaste, batas maksimal penawaran kami naik ke <strong>Rp ${bumpedPrice.toLocaleString('id-ID')}/kg</strong> (maks. +Rp ${maxBonus.toLocaleString('id-ID')}/kg). Silakan klik Sepakati Deal di bawah!`
          : `Mohon maaf, harga resmi sudah final di <strong>Rp ${Number(activeChatBuyer.offerPrice).toLocaleString('id-ID')}/kg</strong> sesuai ketetapan Admin. Silakan klik Sepakati Deal jika cocok!`)
      : `Siap, pembayaran & karcis nota digital tercatat otomatis di Database AuWaste. Silakan klik Sepakati Deal di bawah!`;

    chatBody.innerHTML += `
      <div class="chat-bubble-buyer p-3 text-xs max-w-[85%]">
        <p class="font-bold mb-0.5">${activeChatBuyer.shortName}</p>
        <p>${reply}</p>
      </div>
    `;
    chatBody.scrollTop = chatBody.scrollHeight;
  }, 550);
}

function finalizeDealFromChat() {
  if (!activeChatBuyer) return;
  const maxBonus = Number(activeChatBuyer.maxNegoBonus ?? 150);
  const buyerName = activeChatBuyer.shortName;
  const finalUnit = Number(activeChatBuyer.offerPrice) + maxBonus;
  const totalRp = finalUnit * Number(activeChatBuyer.exampleWeight);
  const seg = activeChatBuyer.segment;
  const label = `${Number(activeChatBuyer.exampleWeight).toLocaleString('id-ID')} KG (Hasil Nego · Rp ${finalUnit.toLocaleString('id-ID')}/kg)`;
  closeNegotiationChat();
  createDealFromMatch(buyerName, totalRp, label, seg);
}
