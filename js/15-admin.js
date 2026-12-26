/* =========================================================
   //* FILE: js/15-admin.js
   //* FUNGSI: Panel Kontrol Khusus ADMIN AuWaste:
   //*         1) Atur Stok (KG), Harga Satuan, Gambar Lokal, Status,
   //*            Tambah & Hapus Barang / Material Katalog.
   //*         2) Update Indeks Harga Pasar (Live Ticker) + Riwayat
   //*            Update Harga + Sinkron 1-klik ke Katalog & AI.
   //*         3) Atur Harga & Batas Nego Smart Match (Tambah/Edit/Hapus).
   //*         4) Manajemen Database MySQL XAMPP & Clean Reset.
   ========================================================= */

function renderAdminPanel() {
  const matTbody = document.getElementById('admin-materials-tbody');
  const priceTbody = document.getElementById('admin-market-prices-tbody');
  const matchTbody = document.getElementById('admin-smartmatch-tbody');
  const historyWrap = document.getElementById('admin-price-history');
  if (!matTbody || !priceTbody || !matchTbody) return;

  //* 1. Render Tabel Stok & Barang Material
  if (appState.listings.length === 0) {
    matTbody.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-xs text-gray-500">Belum ada barang di katalog. Tambahkan melalui form di atas.</td></tr>';
  } else {
    matTbody.innerHTML = appState.listings.map(item => `
      <tr class="border-b border-gray-100 text-xs hover:bg-emerald-50/30 transition">
        <td class="py-2.5 px-2">
          <div class="flex items-center gap-2.5">
            <img src="${item.image}" onerror="this.onerror=null;this.src='${item.fallbackImg || getLocalMaterialImage(item.code)}'" alt="${item.name}" class="w-11 h-9 rounded-lg object-cover border border-auBorder shrink-0" />
            <div class="min-w-0">
              <input id="adm-name-${item.id}" type="text" value="${item.name.replace(/"/g, '&quot;')}" class="w-44 px-2 py-1 text-xs font-bold rounded-lg border border-gray-200 bg-white" />
              <div class="text-[10px] text-gray-400 mt-0.5">${item.code} · ${item.segment} · ${item.city}</div>
            </div>
          </div>
        </td>
        <td class="py-2.5 px-2">
          <input id="adm-weight-${item.id}" type="number" min="0" value="${item.weight}" class="w-24 px-2 py-1 text-xs font-extrabold rounded-lg border border-gray-200 bg-white text-right" />
        </td>
        <td class="py-2.5 px-2">
          <input id="adm-price-${item.id}" type="number" min="500" value="${item.price}" class="w-28 px-2 py-1 text-xs font-extrabold text-auGreen rounded-lg border border-gray-200 bg-white text-right" />
        </td>
        <td class="py-2.5 px-2">
          <input id="adm-img-${item.id}" type="text" value="${(item.image || '').replace(/"/g, '&quot;')}" class="w-44 px-2 py-1 text-[11px] font-mono rounded-lg border border-gray-200 bg-white" title="Path file gambar lokal di assets/materials/" />
        </td>
        <td class="py-2.5 px-2">
          <select id="adm-status-${item.id}" class="px-2 py-1 text-xs font-bold rounded-lg border border-gray-200 bg-white">
            <option value="Aktif" ${item.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
            <option value="Draft" ${item.status === 'Draft' ? 'selected' : ''}>Draft</option>
            <option value="Terjual" ${item.status === 'Terjual' ? 'selected' : ''}>Terjual</option>
          </select>
        </td>
        <td class="py-2.5 px-2 text-center">
          <input id="adm-feat-${item.id}" type="checkbox" ${item.featured ? 'checked' : ''} class="w-4 h-4 accent-auGreen cursor-pointer" />
        </td>
        <td class="py-2.5 px-2 text-right whitespace-nowrap space-x-1">
          <button onclick="adminSaveMaterialRow(${item.id})" class="px-3 py-1 rounded-full bg-auGreen text-white font-bold text-[11px] hover:bg-auDark transition">💾 Simpan</button>
          <button onclick="adminDeleteMaterial(${item.id})" class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-bold text-[11px] hover:bg-red-200 transition">🗑</button>
        </td>
      </tr>
    `).join('');
  }

  //* 2. Render Tabel Update Harga Pasar (Live Ticker)
  priceTbody.innerHTML = (appState.marketPrices || []).map(mp => `
    <tr class="border-b border-gray-100 text-xs">
      <td class="py-2.5 px-2 font-extrabold text-auDark">
        <span class="px-2 py-0.5 rounded bg-emerald-100 text-auDark text-[10px] mr-1">${mp.code}</span>
        ${mp.name}
      </td>
      <td class="py-2.5 px-2">
        <input id="adm-mp-price-${mp.code}" type="number" min="500" value="${mp.price}" class="w-28 px-2.5 py-1 text-xs font-extrabold text-auGreen rounded-lg border border-gray-200 bg-white text-right" />
      </td>
      <td class="py-2.5 px-2 font-bold ${mp.up ? 'text-emerald-600' : 'text-rose-600'}">
        ${mp.up ? '▲' : '▼'} ${mp.change || '0.0%'}
      </td>
      <td class="py-2.5 px-2 text-right">
        <button onclick="adminUpdateMarketPrice('${mp.code}')" class="px-3 py-1 rounded-full bg-auDark text-auLime font-extrabold text-[11px] hover:opacity-90 transition">
          Update Harga
        </button>
      </td>
    </tr>
  `).join('');

  //* 3. Render Riwayat Update Harga Terbaru
  if (historyWrap) {
    const logs = appState.priceHistory || [];
    if (logs.length === 0) {
      historyWrap.innerHTML = '<p class="text-[11px] text-gray-500">Belum ada riwayat perubahan harga. Saat Admin mengubah harga, catatan update akan tampil di sini.</p>';
    } else {
      historyWrap.innerHTML = logs.slice(0, 6).map(l => `
        <div class="flex items-center justify-between gap-2 text-[11px] py-1.5 border-b border-gray-100 last:border-0">
          <span class="font-semibold text-auDark">${l.label}</span>
          <span class="font-extrabold ${l.diff >= 0 ? 'text-auGreen' : 'text-rose-600'}">
            Rp ${Number(l.oldPrice).toLocaleString('id-ID')} → Rp ${Number(l.newPrice).toLocaleString('id-ID')} (${l.time})
          </span>
        </div>
      `).join('');
    }
  }

  //* 4. Render Tabel Smart Match & Nego
  matchTbody.innerHTML = (appState.smartMatches || []).map(sm => `
    <tr class="border-b border-gray-100 text-xs">
      <td class="py-2.5 px-2">
        <input id="adm-sm-name-${sm.id}" type="text" value="${sm.name.replace(/"/g, '&quot;')}" class="w-52 px-2 py-1 text-xs font-bold rounded-lg border border-gray-200 bg-white" />
        <div class="text-[10px] text-gray-400 mt-0.5">${sm.segment} · ${sm.city}</div>
      </td>
      <td class="py-2.5 px-2">
        <input id="adm-sm-price-${sm.id}" type="number" min="500" value="${sm.offerPrice}" class="w-24 px-2 py-1 text-xs font-extrabold text-auGreen rounded-lg border border-gray-200 bg-white text-right" />
      </td>
      <td class="py-2.5 px-2">
        <input id="adm-sm-bonus-${sm.id}" type="number" min="0" value="${sm.maxNegoBonus ?? 150}" class="w-20 px-2 py-1 text-xs font-bold rounded-lg border border-gray-200 bg-white text-right" />
      </td>
      <td class="py-2.5 px-2">
        <input id="adm-sm-weight-${sm.id}" type="number" min="1" value="${sm.exampleWeight}" class="w-20 px-2 py-1 text-xs font-bold rounded-lg border border-gray-200 bg-white text-right" />
      </td>
      <td class="py-2.5 px-2 text-right whitespace-nowrap space-x-1">
        <button onclick="adminSaveSmartMatchRow('${sm.id}')" class="px-3 py-1 rounded-full bg-auGreen text-white font-bold text-[11px] hover:bg-auDark transition">💾 Simpan</button>
        <button onclick="adminDeleteSmartMatch('${sm.id}')" class="px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-bold text-[11px] hover:bg-red-200 transition">🗑</button>
      </td>
    </tr>
  `).join('');
}

//* Simpan perubahan 1 baris barang / stok / harga / gambar
function adminSaveMaterialRow(id) {
  if (!isAdminMode()) return;
  const item = appState.listings.find(l => l.id === id);
  if (!item) return;

  const oldPrice = Number(item.price);
  const newName = (document.getElementById(`adm-name-${id}`)?.value || item.name).trim();
  const newWeight = Math.max(0, Number(document.getElementById(`adm-weight-${id}`)?.value) || 0);
  const newPrice = Math.max(500, Number(document.getElementById(`adm-price-${id}`)?.value) || item.price);
  const newImg = (document.getElementById(`adm-img-${id}`)?.value || '').trim() || getLocalMaterialImage(item.code);
  const newStatus = document.getElementById(`adm-status-${id}`)?.value || 'Aktif';
  const newFeat = Boolean(document.getElementById(`adm-feat-${id}`)?.checked);

  item.name = newName;
  item.weight = newWeight;
  item.price = newPrice;
  item.image = newImg;
  item.fallbackImg = getLocalMaterialImage(item.code);
  item.status = newStatus;
  item.featured = newFeat;

  if (oldPrice !== newPrice) {
    appState.priceHistory.unshift({
      label: `Katalog: ${item.name}`,
      oldPrice: oldPrice,
      newPrice: newPrice,
      diff: newPrice - oldPrice,
      time: getCurrentWIBTimestamp()
    });
    appState.lastPriceUpdateNote = `Update Katalog ${item.name}: Rp ${newPrice.toLocaleString('id-ID')}/kg (${getCurrentWIBTimestamp()})`;
  }

  saveState();
  renderAllViews();
  showToast(`Material "${item.name}" berhasil diperbarui & tersimpan di XAMPP!`, 'success');
}

//* Tambah Material / Barang Baru oleh Admin
function adminAddNewMaterial(e) {
  e.preventDefault();
  if (!isAdminMode()) return;

  const name = document.getElementById('adm-new-name').value.trim();
  const code = document.getElementById('adm-new-code').value;
  const segment = document.getElementById('adm-new-segment').value;
  const weight = Math.max(1, Number(document.getElementById('adm-new-weight').value) || 100);
  const price = Math.max(500, Number(document.getElementById('adm-new-price').value) || getMarketPriceByCode(code));
  const grade = document.getElementById('adm-new-grade').value;
  const city = document.getElementById('adm-new-city').value.trim() || 'Surabaya';
  const imgPath = document.getElementById('adm-new-image').value.trim() || getLocalMaterialImage(code);
  const desc = document.getElementById('adm-new-desc').value.trim() || `Material ${name} siap transaksi (${segment}).`;

  appState.listings.unshift({
    id: Date.now(),
    soldCount: 0,
    totalKgSold: 0,
    code: code,
    segment: segment,
    sellerType: segment === 'B2B' ? 'Perusahaan / Pabrik' : 'UMKM / Bank Sampah',
    sellerName: appState.user.company,
    featured: false,
    name: name,
    weight: weight,
    city: city,
    zone: city,
    grade: grade,
    price: price,
    status: 'Aktif',
    aiScore: 96,
    co2Saved: Math.round(weight * 1.8),
    purity: '96.0%',
    desc: desc,
    image: imgPath,
    fallbackImg: getLocalMaterialImage(code)
  });

  e.target.reset();
  document.getElementById('adm-new-image').value = getLocalMaterialImage('PP');
  saveState();
  renderAllViews();
  showToast(`Material baru "${name}" berhasil ditambahkan & tersimpan di XAMPP!`, 'success');
}

function adminDeleteMaterial(id) {
  if (!isAdminMode()) return;
  if (!confirm('Hapus material ini dari katalog & database XAMPP?')) return;
  appState.listings = appState.listings.filter(l => l.id !== id);
  saveState();
  renderAllViews();
  showToast('Material berhasil dihapus.', 'info');
}

//* Update Harga Pasar (Live Ticker) + Log Riwayat Update Harga
function adminUpdateMarketPrice(code) {
  if (!isAdminMode()) return;
  const mp = (appState.marketPrices || []).find(m => m.code === code);
  if (!mp) return;

  const oldPrice = Number(mp.price);
  const newPrice = Math.max(500, Number(document.getElementById(`adm-mp-price-${code}`)?.value) || oldPrice);
  const diff = newPrice - oldPrice;
  const pct = oldPrice > 0 ? ((Math.abs(diff) / oldPrice) * 100).toFixed(1) : '0.0';

  mp.price = newPrice;
  mp.up = diff >= 0;
  mp.change = `${diff >= 0 ? '+' : '-'}${pct}%`;

  appState.priceHistory.unshift({
    label: `Indeks Pasar ${mp.code} (${mp.name})`,
    oldPrice: oldPrice,
    newPrice: newPrice,
    diff: diff,
    time: getCurrentWIBTimestamp()
  });
  appState.lastPriceUpdateNote = `Update Harga ${mp.code}: Rp ${newPrice.toLocaleString('id-ID')}/kg (${mp.change}) · ${getCurrentWIBTimestamp()}`;

  saveState();
  renderAllViews();
  runAISimulation();
  showToast(`Harga pasar ${mp.code} diperbarui ke Rp ${newPrice.toLocaleString('id-ID')}/kg!`, 'success');
}

//* Terapkan harga pasar resmi Admin ke semua barang katalog sesuai jenis polimernya
function adminSyncPricesToAllCatalog() {
  if (!isAdminMode()) return;
  appState.listings.forEach(item => {
    item.price = getMarketPriceByCode(item.code);
  });
  appState.lastPriceUpdateNote = `Seluruh harga katalog disinkronkan ke Indeks Pasar Admin (${getCurrentWIBTimestamp()})`;
  saveState();
  renderAllViews();
  showToast('Semua harga katalog & AI Scanner telah disinkronkan ke harga resmi Admin!', 'success');
}

//* Simpan perubahan Smart Match & Nego dari Panel Admin
function adminSaveSmartMatchRow(id) {
  if (!isAdminMode()) return;
  const sm = (appState.smartMatches || []).find(s => s.id === id);
  if (!sm) return;

  const oldPrice = Number(sm.offerPrice);
  sm.name = (document.getElementById(`adm-sm-name-${id}`)?.value || sm.name).trim();
  sm.shortName = sm.name.split('(')[0].trim().slice(0, 26);
  sm.offerPrice = Math.max(500, Number(document.getElementById(`adm-sm-price-${id}`)?.value) || sm.offerPrice);
  sm.maxNegoBonus = Math.max(0, Number(document.getElementById(`adm-sm-bonus-${id}`)?.value) || 0);
  sm.exampleWeight = Math.max(1, Number(document.getElementById(`adm-sm-weight-${id}`)?.value) || sm.exampleWeight);
  sm.totalExample = sm.offerPrice * sm.exampleWeight;

  if (oldPrice !== sm.offerPrice) {
    appState.priceHistory.unshift({
      label: `Smart Match: ${sm.shortName}`,
      oldPrice: oldPrice,
      newPrice: sm.offerPrice,
      diff: sm.offerPrice - oldPrice,
      time: getCurrentWIBTimestamp()
    });
  }

  saveState();
  renderAllViews();
  showToast(`Smart Match "${sm.shortName}" berhasil diperbarui & tersimpan di XAMPP!`, 'success');
}

function adminAddSmartMatch(e) {
  e.preventDefault();
  if (!isAdminMode()) return;

  const name = document.getElementById('adm-sm-new-name').value.trim();
  const segment = document.getElementById('adm-sm-new-seg').value;
  const city = document.getElementById('adm-sm-new-city').value.trim() || 'Surabaya';
  const price = Math.max(500, Number(document.getElementById('adm-sm-new-price').value) || 8000);
  const bonus = Math.max(0, Number(document.getElementById('adm-sm-new-bonus').value) || 150);
  const weight = Math.max(1, Number(document.getElementById('adm-sm-new-weight').value) || 100);

  appState.smartMatches.unshift({
    id: 'buyer-' + Date.now(),
    initial: name.slice(0, 2).toUpperCase(),
    name: name,
    shortName: name.split('(')[0].trim().slice(0, 26),
    segment: segment,
    buyerType: segment === 'B2B' ? 'Mitra Industri B2B' : 'Mitra Komunitas / UMKM',
    score: 92,
    city: city,
    offerPrice: price,
    maxNegoBonus: bonus,
    minWeight: segment === 'B2C' ? 5 : 100,
    exampleWeight: weight,
    totalExample: price * weight,
    capacity: segment === 'B2B' ? '3.000 KG / minggu' : '10 KG – 400 KG',
    reason: 'Mitra resmi baru ditambahkan oleh Admin AuWaste.',
    badgeClass: segment === 'B2B' ? 'bg-emerald-100 text-auGreen' : 'bg-teal-100 text-teal-900',
    verified: true,
    etaPickup: 'Hari ini · Fleksibel'
  });

  e.target.reset();
  saveState();
  renderAllViews();
  showToast(`Mitra Smart Match "${name}" berhasil ditambahkan!`, 'success');
}

function adminDeleteSmartMatch(id) {
  if (!isAdminMode()) return;
  if (!confirm('Hapus mitra Smart Match ini?')) return;
  appState.smartMatches = (appState.smartMatches || []).filter(s => s.id !== id);
  saveState();
  renderAllViews();
  showToast('Mitra Smart Match dihapus.', 'info');
}

//* Bersihkan hanya transaksi (pertahankan katalog & harga yang sudah diatur Admin)
function adminClearTransactionsOnly() {
  openResetPasswordModal('transactions');
}

//* Sinkronkan path default gambar saat dropdown kode material diganti di form tambah Admin
function adminSyncNewImageDefault(code) {
  const input = document.getElementById('adm-new-image');
  if (input) input.value = getLocalMaterialImage(code);
  const priceInput = document.getElementById('adm-new-price');
  if (priceInput) priceInput.value = getMarketPriceByCode(code);
}
