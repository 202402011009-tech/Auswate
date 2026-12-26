/* =========================================================
   //* FILE: js/16-chatbot-clock.js
   //* FUNGSI: 1) Widget Chat Bot Global berlogo resmi AuWaste
   //*            yang SELALU MUNCUL di semua layar/halaman apapun.
   //*         2) Jam Digital Real-Time WIB di Top Bar & Dashboard.
   ========================================================= */

let chatbotOpenedOnce = false;

//* FUNGSI: Memulai Jam Digital Real-Time WIB di Top Bar & Dashboard
function startDigitalClock() {
  const update = () => {
    const now = new Date();
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const fullDays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${hh}:${mm}:${ss} WIB`;
    const shortDate = `${days[now.getDay()]}, ${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
    const fullDate = `${fullDays[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    const topTime = document.getElementById('global-digital-time');
    const topDate = document.getElementById('global-digital-date');
    if (topTime) topTime.textContent = timeStr;
    if (topDate) topDate.textContent = shortDate;

    const dashTime = document.getElementById('dash-digital-time');
    const dashDate = document.getElementById('dash-digital-date');
    if (dashTime) dashTime.textContent = timeStr;
    if (dashDate) dashDate.textContent = fullDate;
  };

  update();
  setInterval(update, 1000);
}

//* FUNGSI: Membuka / menutup jendela Chat Bot AuWaste
function toggleAuWasteChatbot() {
  const panel = document.getElementById('au-chatbot-panel');
  if (!panel) return;
  const isOpen = panel.classList.toggle('open');
  if (isOpen && !chatbotOpenedOnce) {
    chatbotOpenedOnce = true;
    appendChatbotMessage('bot', `Halo! Saya <strong>AuBot</strong>, asisten resmi <strong>AuWaste</strong> 🌿<br/>Saya selalu siap membantu di halaman mana pun. Tanya tentang <strong>update harga terbaru</strong>, <strong>stok material</strong>, <strong>cara beli/jual</strong>, atau <strong>pengiriman Lalamove/Deliveree</strong>!`);
  }
  if (isOpen) {
    setTimeout(() => document.getElementById('au-chatbot-input')?.focus(), 120);
  }
}

//* FUNGSI: Menambahkan gelembung pesan ke jendela Chat Bot
function appendChatbotMessage(sender, htmlText) {
  const box = document.getElementById('au-chatbot-messages');
  if (!box) return;

  const wrap = document.createElement('div');
  if (sender === 'user') {
    wrap.className = 'flex justify-end';
    wrap.innerHTML = `<div class="chat-bubble-user px-3.5 py-2.5 text-xs max-w-[84%] shadow-sm">${htmlText}</div>`;
  } else {
    wrap.className = 'flex items-start gap-2';
    wrap.innerHTML = `
      <div class="w-7 h-7 rounded-full bg-white border border-auBorder p-1 shrink-0 shadow-sm flex items-center justify-center">
        <img src="assets/icon-auwaste.png" alt="AuBot" class="w-full h-full object-contain" />
      </div>
      <div class="chat-bubble-buyer px-3.5 py-2.5 text-xs max-w-[84%] leading-relaxed shadow-sm">${htmlText}</div>
    `;
  }
  box.appendChild(wrap);
  box.scrollTop = box.scrollHeight;
}

//* FUNGSI: Menghasilkan jawaban cerdas berdasarkan data REAL-TIME appState
function getChatbotReply(rawText) {
  const q = rawText.toLowerCase();

  if (q.includes('harga') || q.includes('update') || q.includes('tarif')) {
    const list = (appState.marketPrices || []).map(m =>
      `• <strong>${m.code}</strong> (${m.name}): <strong>Rp ${Number(m.price).toLocaleString('id-ID')}/kg</strong> (${m.up ? '▲' : '▼'} ${m.change})`
    ).join('<br/>');
    return `📊 <strong>Update Harga Resmi AuWaste Saat Ini:</strong><br/>${list}<br/><span class="text-[10px] opacity-75">Catatan: ${appState.lastPriceUpdateNote || 'Standar'}</span>`;
  }

  if (q.includes('stok') || q.includes('material') || q.includes('barang') || q.includes('katalog')) {
    const active = appState.listings.filter(l => l.status === 'Aktif');
    const totalKg = active.reduce((s, i) => s + Number(i.weight || 0), 0);
    const items = active.slice(0, 5).map(i =>
      `• <strong>${i.name}</strong>: ${Number(i.weight).toLocaleString('id-ID')} KG (Rp ${Number(i.price).toLocaleString('id-ID')}/kg)`
    ).join('<br/>');
    return `📦 <strong>Stok Material Aktif (${totalKg.toLocaleString('id-ID')} KG):</strong><br/>${items || 'Belum ada stok aktif.'}<br/><button onclick="openAppTab('beli-material')" class="mt-2 px-3 py-1 rounded-full bg-auGreen text-white font-bold text-[10px]">🛒 Buka Katalog Beli →</button>`;
  }

  if (q.includes('beli') || q.includes('order')) {
    return `🛒 <strong>Cara Beli Material di AuWaste:</strong><br/>1. Buka menu <strong>Beli Material</strong>.<br/>2. Pilih material & masukkan jumlah KG.<br/>3. Pilih armada <strong>Lalamove / Deliveree / Mandiri</strong>.<br/>4. Klik Beli — struk resmi otomatis muncul & tersimpan di MySQL XAMPP!<br/><button onclick="openAppTab('beli-material')" class="mt-2 px-3 py-1 rounded-full bg-auGreen text-white font-bold text-[10px]">🛒 Ke Menu Beli</button>`;
  }

  if (q.includes('jual') || q.includes('scan')) {
    return `💰 <strong>Cara Jual Material:</strong><br/>Buka menu <strong>Jual Material (AI)</strong>, pilih jenis plastik/unggah foto, tentukan berat & pengiriman, lalu klik Jual untuk langsung mendapat Karcis/Nota!<br/><button onclick="openAppTab('jual-material')" class="mt-2 px-3 py-1 rounded-full bg-auGreen text-white font-bold text-[10px]">💰 Ke Menu Jual</button>`;
  }

  if (q.includes('nego') || q.includes('match') || q.includes('mitra')) {
    const smList = (appState.smartMatches || []).slice(0, 3).map(s =>
      `• <strong>${s.shortName}</strong> (${s.segment}): Rp ${Number(s.offerPrice).toLocaleString('id-ID')}/kg`
    ).join('<br/>');
    return `🎯 <strong>Mitra Smart Match & Nego Aktif:</strong><br/>${smList}<br/><button onclick="openAppTab('matching')" class="mt-2 px-3 py-1 rounded-full bg-auGreen text-white font-bold text-[10px]">🎯 Buka Smart Match</button>`;
  }

  if (q.includes('admin') || q.includes('pelanggan') || q.includes('pin') || q.includes('role')) {
    return `🛡️ <strong>Status Akses Anda: ${isAdminMode() ? 'MODE ADMIN' : 'MODE PELANGGAN'}</strong><br/>• <strong>Admin</strong> bisa mengatur stok, tambah/hapus barang, update harga pasar, & atur Smart Match Nego.<br/>• <strong>Pelanggan</strong> bertransaksi sesuai harga resmi Admin (tidak bisa mengubah harga Admin).`;
  }

  if (q.includes('ongkir') || q.includes('lalamove') || q.includes('deliveree') || q.includes('kirim')) {
    return `🚚 <strong>Opsi Pengiriman AuWaste:</strong><br/>• <strong>Lalamove:</strong> Motor (Rp 18rb) s/d Truk CDD (Rp 380rb)<br/>• <strong>Deliveree:</strong> City Car (Rp 42rb) s/d Fuso 8 Ton (Rp 680rb)<br/>• <strong>Mandiri:</strong> Rp 0 (antar/jemput sendiri)`;
  }

  if (q.includes('laporan') || q.includes('omset') || q.includes('laba') || q.includes('xampp') || q.includes('database')) {
    const trxCount = appState.transactions.length;
    return `📑 <strong>Status Pembukuan & Database XAMPP:</strong><br/>• Total Transaksi Tercatat: <strong>${trxCount}</strong><br/>• Status Penyimpanan: <strong>🟢 Tersimpan Otomatis</strong><br/><button onclick="openAppTab('laporan')" class="mt-2 px-3 py-1 rounded-full bg-auDark text-auLime font-bold text-[10px]">📑 Buka Laporan Keuangan</button>`;
  }

  return `Terima kasih telah menghubungi <strong>AuBot</strong>! 😊<br/>Anda bisa menanyakan:<br/>• <em>"Cek harga terbaru"</em><br/>• <em>"Cek stok material"</em><br/>• <em>"Cara beli atau jual"</em><br/>• <em>"Info Smart Match & Nego"</em><br/>• <em>"Status Admin & XAMPP"</em>`;
}

function sendChatbotQuickAsk(text) {
  appendChatbotMessage('user', text);
  setTimeout(() => {
    appendChatbotMessage('bot', getChatbotReply(text));
  }, 320);
}

function handleChatbotSubmit(e) {
  e.preventDefault();
  const input = document.getElementById('au-chatbot-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const safeText = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  appendChatbotMessage('user', safeText);
  input.value = '';

  setTimeout(() => {
    appendChatbotMessage('bot', getChatbotReply(text));
  }, 360);
}
