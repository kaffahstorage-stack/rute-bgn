'use strict';
/* Gambar untuk status WA, story IG, dan postingan FB.
   Sengaja tidak memuat nama kepala SPPG, nomor HP, alamat lengkap, nama PC, atau titik persisnya. */
const USAHA = { nama: 'Wiracom', wa: '0823-3735-4131', web: 'vpn.wirastore.web.id' };
const NAMA_WILAYAH = { HSS: 'Hulu Sungai Selatan', HST: 'Hulu Sungai Tengah', HSU: 'Hulu Sungai Utara', Lainnya: '' };
const bagi = { d: null, gaya: 'peta', ukuran: 'story', judul: 'Selesai dipasang', jumlah: true, foto: null, file: null, ke: 0 };
const TEMPLAT = { peta: 'Peta', foto: 'Foto', papan: 'Papan jalan' };
const pilihFoto = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true }); app.append(pilihFoto);
const muatGambar = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const aset = {}; const ambilAset = (n) => aset[n] ||= muatGambar(n).catch((e) => { delete aset[n]; throw e; });

const F = (c, tebal, px) => { c.font = `${tebal} ${px}px Overpass, "Segoe UI", sans-serif`; };
const kotakB = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const wilayahLengkap = (d) => [NAMA_WILAYAH[d.wilayah] ?? d.wilayah, 'Kalimantan Selatan'].filter(Boolean).join(', ');
function tanggalSelesai(d) { const v = V(d.id), t = d.doneAt || (v.servis ? 0 : v.selesai); return t ? new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; }
/* kecilkan huruf sampai muat dalam jumlah baris yang boleh */
function muatkan(c, teks, w, baris, dari, sampai) {
  for (let px = dari; ; px -= 4) {
    F(c, 800, px); const l = []; let k = '';
    for (const kata of teks.split(/\s+/)) { const n = k ? k + ' ' + kata : kata; if (c.measureText(n).width <= w || !k) k = n; else { l.push(k); k = kata; } }
    l.push(k); if (px <= sampai || (l.length <= baris && l.every((x) => c.measureText(x).width <= w))) return { px, l: l.slice(0, baris), t: px * 1.08 };
  }
}
function centang(c, x, y, r, latar, garis) {
  c.fillStyle = latar; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = garis; c.lineWidth = r * .26; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .42, y + r * .04); c.lineTo(x - r * .1, y + r * .36); c.lineTo(x + r * .46, y - r * .32); c.stroke();
}
function label(c, x, y, teks, px = 38) {
  F(c, 800, px); const w = c.measureText(teks).width + px * 2.9, h = px * 1.9;
  c.fillStyle = '#ffcb1f'; kotakB(c, x, y, w, h, h / 2); c.fill(); centang(c, x + h / 2, y + h / 2, h * .32, '#006341', '#fff');
  c.fillStyle = '#16201b'; c.fillText(teks, x + h * .98, y + h / 2 + px * .37); return h;
}
/* isi utama; dipanggil dua kali: mengukur tinggi, lalu menggambar */
function isiUtama(c, d, x, y, w, warna, gambar) {
  let k = y; if (gambar) label(c, x, k, bagi.judul); k += 72 + 34;
  const n = muatkan(c, d.nama, w, 3, 104, 52); for (const b of n.l) { if (gambar) { F(c, 800, n.px); c.fillStyle = warna.kuat; c.fillText(b, x, k + n.px * .82); } k += n.t; }
  k += 10; if (gambar) { const p = muatkan(c, wilayahLengkap(d), w, 1, 42, 28); F(c, 700, p.px); c.fillStyle = warna.lembut; c.fillText(wilayahLengkap(d), x, k + 38); } k += 58;
  k += 18; if (gambar) { c.fillStyle = warna.garis; c.fillRect(x, k, w, 3); } k += 36;
  for (const t of ['PC server terpasang', 'VPN tersambung ke pusat']) { if (gambar) { centang(c, x + 22, k + 22, 22, warna.cek, warna.cekGaris); F(c, 700, 38); c.fillStyle = warna.kuat; c.fillText(t, x + 64, k + 36); } k += 60; }
  const kaki = [tanggalSelesai(d), bagi.jumlah && jumlahSelesai() > 1 ? jumlahSelesai() + ' dapur sudah selesai' : ''].filter(Boolean).join('  |  ');
  if (kaki) { if (gambar) { const p = muatkan(c, kaki, w, 1, 34, 24); F(c, 400, p.px); c.fillStyle = warna.lembut; c.fillText(kaki, x, k + 44); } k += 56; }
  return k - y;
}
const jumlahSelesai = () => D.filter((x) => x.selesai).length;
function merek(c, logo, x, y, warna, kanan) {
  c.drawImage(logo, x, y, 92, 92); c.fillStyle = warna; F(c, 800, 44); c.fillText(USAHA.nama, x + 114, y + 44);
  F(c, 400, 30); c.fillText('Pasang VPN dan PC dapur SPPG', x + 114, y + 82);
  c.textAlign = 'right'; F(c, 800, 34); c.fillText('WA ' + USAHA.wa, kanan, y + 42); F(c, 400, 28); c.fillText(USAHA.web, kanan, y + 82); c.textAlign = 'left';
}
/* kaca buram tanpa ctx.filter, supaya jalan juga di Safari */
function kaca(c, x, y, w, h, r, warna) {
  const s = document.createElement('canvas'); s.width = Math.max(1, w / 26 | 0); s.height = Math.max(1, h / 26 | 0); const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c.canvas, x, y, w, h, 0, 0, s.width, s.height);
  c.save(); c.shadowColor = 'rgba(0,25,15,.45)'; c.shadowBlur = 60; c.shadowOffsetY = 24; c.fillStyle = '#dfeee6'; kotakB(c, x, y, w, h, r); c.fill(); c.restore();
  c.save(); kotakB(c, x, y, w, h, r); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(s, x, y, w, h); c.fillStyle = warna; c.fillRect(x, y, w, h);
  for (const [gx, gy, g] of [[x, y + h, '111,224,166'], [x + w * .85, y, '255,207,92'], [x + w, y + h * .8, '110,203,242']]) { const a = c.createRadialGradient(gx, gy, 0, gx, gy, w * .45); a.addColorStop(0, `rgba(${g},.5)`); a.addColorStop(1, `rgba(${g},0)`); c.fillStyle = a; c.fillRect(x, y, w, h); }
  c.restore(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4; kotakB(c, x + 2, y + 2, w - 4, h - 4, r - 2); c.stroke();
}
function gelapkan(c, W, y1, y2, a1, a2) { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, `rgba(6,22,14,${a1})`); g.addColorStop(1, `rgba(6,22,14,${a2})`); c.fillStyle = g; c.fillRect(0, Math.min(y1, y2), W, Math.abs(y2 - y1)); }
const TERANG = { kuat: '#0b2f22', lembut: '#28463a', garis: 'rgba(11,47,34,.18)', cek: '#006341', cekGaris: '#fff' };
const PUTIH = { kuat: '#ffffff', lembut: '#e6f3ec', garis: 'rgba(255,255,255,.4)', cek: '#ffcb1f', cekGaris: '#16201b' };

const LUKIS = {
  async peta(c, d, W, H, a, b, logo) {
    const p = await ambilAset('peta.webp'), derajat = bagi.ukuran === 'story' ? .5 : .56, sk = W / (derajat / 1.08 * p.width);
    const [la, lo] = WILAYAH[d.wilayah].c, tk = isiUtama(c, d, 0, 0, W - 232, TERANG, false) + 108, ky = H - b - 92 - 44 - tk;
    const px = (lo - 114.45) / 1.08 * p.width * sk, py = (-2.05 - la) / 2.337 * p.height * sk, tujuan = Math.max(a + 190, (a + ky) / 2 + 90);
    const ox = Math.min(0, Math.max(W - p.width * sk, W / 2 - px)), oy = Math.min(0, Math.max(H - p.height * sk, tujuan - py));
    c.drawImage(p, ox, oy, p.width * sk, p.height * sk); gelapkan(c, W, 0, H * .24, .55, 0); gelapkan(c, W, H * .6, H, 0, .85);
    const x = Math.max(120, Math.min(W - 120, px + ox)), y = Math.max(a + 170, Math.min(ky - 40, py + oy));
    for (const [r, o] of [[190, .16], [130, .22], [76, .34]]) { c.fillStyle = `rgba(255,203,31,${o})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.save(); c.translate(x, y); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = '#ffcb1f'; c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-34, -56, -68, -78, -68, -118); c.arc(0, -118, 68, Math.PI, 0); c.bezierCurveTo(68, -78, 34, -56, 0, 0); c.closePath(); c.stroke(); c.shadowColor = 'transparent'; c.fill(); c.restore(); centang(c, x, y - 118, 40, '#006341', '#fff');
    kaca(c, 60, ky, W - 120, tk, 60, 'rgba(247,254,250,.72)'); isiUtama(c, d, 116, ky + 54, W - 232, TERANG, true); merek(c, logo, 60, H - b - 92, '#fff', W - 60);
  },
  async foto(c, d, W, H, a, b, logo) {
    const f = bagi.foto;
    if (f) { const s = Math.max(W / f.width, H / f.height); c.drawImage(f, (W - f.width * s) / 2, (H - f.height * s) / 2, f.width * s, f.height * s); }
    else { c.fillStyle = '#1c4a37'; c.fillRect(0, 0, W, H); F(c, 700, 44); c.fillStyle = '#cfe9dc'; c.textAlign = 'center'; c.fillText('Pilih foto dapurnya dulu', W / 2, H * .3); c.textAlign = 'left'; }
    const tk = isiUtama(c, d, 0, 0, W - 136, PUTIH, false), ky = Math.round(H - b - 92 - 50 - tk);
    gelapkan(c, W, 0, H * .16, .45, 0); gelapkan(c, W, ky - 260, ky + 120, 0, .8); c.fillStyle = 'rgba(6,22,14,.8)'; c.fillRect(0, ky + 120, W, H - ky - 120);
    isiUtama(c, d, 68, ky, W - 136, PUTIH, true); merek(c, logo, 60, H - b - 92, '#fff', W - 60);
  },
  async papan(c, d, W, H, a, b, logo) {
    const st = bagi.ukuran === 'story', tanah = H - b - (st ? 330 : 250), g = c.createLinearGradient(0, 0, 0, tanah); g.addColorStop(0, '#ffb800'); g.addColorStop(1, '#ffe89a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(W * .8, tanah - 330, 210, 0, 7); c.fill();
    const bukit = (y, t, w1, f) => { c.fillStyle = w1; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, y - t * (Math.sin(x / 210 + f) * .5 + Math.sin(x / 97 + f * 2.3) * .22 + .5)); c.lineTo(W, H); c.fill(); };
    bukit(tanah - 10, 210, '#8fbf6a', .6); bukit(tanah + 10, 130, '#4f9a57', 2.9); bukit(tanah + 40, 60, '#1f7a4a', 5.1);
    c.fillStyle = '#26302b'; c.beginPath(); c.moveTo(W * .47, tanah + 10); c.lineTo(W * .53, tanah + 10); c.lineTo(W * 1.5, H); c.lineTo(-W * .5, H); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const y1 = tanah + 14 + i * i * 13 + i * 12, y2 = y1 + 8 + i * 8, z = (y) => 2 + (y - tanah) * .035; if (y2 > H - b - 112) break; c.beginPath(); c.moveTo(W / 2 - z(y1), y1); c.lineTo(W / 2 + z(y1), y1); c.lineTo(W / 2 + z(y2), y2); c.lineTo(W / 2 - z(y2), y2); c.fill(); }
    const w = W - 130, dalam = w - 330, n = muatkan(c, d.nama, dalam, 4, st ? 112 : 92, 48), nw = muatkan(c, NAMA_WILAYAH[d.wilayah] || (d.wilayah === 'Lainnya' ? 'Kalimantan Selatan' : d.wilayah), dalam, 1, 48, 30), t1 = 64 + 58 + 16 + n.t * n.l.length + 58, t2 = 116, t3 = 176, sela = 18;
    const total = t1 + t2 + t3 + sela * 2, y = Math.max(a, (a + tanah - (st ? 170 : 60) - total) / 2 + (st ? 20 : 0));
    for (const x of [W * .25, W * .75]) { const q = c.createLinearGradient(x - 20, 0, x + 20, 0); q.addColorStop(0, '#eef2f0'); q.addColorStop(1, '#8b9791'); c.fillStyle = q; c.fillRect(x - 18, y + 30, 36, tanah + 70 - y); }
    const plat = (yy, t, w1, w2, tepi) => { c.save(); c.shadowColor = 'rgba(60,35,0,.38)'; c.shadowBlur = 34; c.shadowOffsetY = 16; const q = c.createLinearGradient(0, yy, W, yy + t); q.addColorStop(0, w1); q.addColorStop(1, w2); c.fillStyle = q; kotakB(c, 65, yy, w, t, 40); c.fill(); c.restore(); c.strokeStyle = tepi; c.lineWidth = 7; kotakB(c, 79, yy + 14, w - 28, t - 28, 28); c.stroke(); };
    plat(y, t1, '#007a50', '#005a3b', '#fff');
    c.save(); c.translate(188, y + t1 / 2); c.strokeStyle = '#fff'; c.lineWidth = 34; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(0, 106); c.lineTo(0, -74); c.moveTo(-72, -12); c.lineTo(0, -84); c.lineTo(72, -12); c.stroke(); c.restore();
    let k = y + 64; F(c, 700, nw.px); c.fillStyle = '#d6eee2'; c.fillText(nw.l[0], 312, k + 40); k += 74; c.fillStyle = '#fff'; F(c, 800, n.px); for (const q of n.l) { c.fillText(q, 312, k + n.px * .82); k += n.t; }
    const y2 = y + t1 + sela; plat(y2, t2, '#ffd84a', '#ffc21a', '#16201b'); const j = muatkan(c, bagi.judul, w - 220, 1, 52, 30); F(c, 800, j.px); const jw = c.measureText(bagi.judul).width, jx = (W - jw - 74) / 2; centang(c, jx + 28, y2 + t2 / 2, 28, '#006341', '#fff'); c.fillStyle = '#16201b'; c.fillText(bagi.judul, jx + 74, y2 + t2 / 2 + j.px * .36);
    const y3 = y2 + t2 + sela; plat(y3, t3, '#ffffff', '#eef4f0', '#006341'); c.textAlign = 'center'; c.fillStyle = '#0b2f22'; F(c, 800, 40); c.fillText('PC server dan VPN terpasang', W / 2, y3 + 78);
    const kaki = [tanggalSelesai(d), bagi.jumlah && jumlahSelesai() > 1 ? jumlahSelesai() + ' dapur sudah selesai' : ''].filter(Boolean).join('  |  ') || 'Kalimantan Selatan', p = muatkan(c, kaki, w - 120, 1, 34, 24); F(c, 400, p.px); c.fillText(kaki, W / 2, y3 + 128); c.textAlign = 'left';
    merek(c, logo, 60, H - b - 92, '#fff', W - 60);
  }
};

async function gambarBagi() {
  const ke = ++bagi.ke, st = bagi.ukuran === 'story', W = 1080, H = st ? 1920 : 1350; bagi.file = null; tombolBagi();
  try {
    const [logo] = await Promise.all([ambilAset('logo.svg'), document.fonts.load('800 60px Overpass'), document.fonts.load('700 40px Overpass'), document.fonts.load('400 30px Overpass')]);
    const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d'); c.textBaseline = 'alphabetic';
    await LUKIS[bagi.gaya](c, bagi.d, W, H, st ? 210 : 60, st ? 250 : 60, logo); /* story: atas dan bawah tertutup tombol aplikasi */
    if (ke !== bagi.ke) return; const v = $('#pratinjau'); if (!v) return; v.width = W; v.height = H; v.getContext('2d').drawImage(k, 0, 0);
    const blob = await new Promise((ok) => k.toBlob(ok, 'image/jpeg', .93)); if (ke !== bagi.ke || !blob) return;
    bagi.file = new File([blob], bagi.d.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + bagi.ukuran + '.jpg', { type: 'image/jpeg' }); tombolBagi();
  } catch (e) { if (ke === bagi.ke) pesan('Gambar gagal dibuat, coba lagi'); }
}
function tombolBagi() { const siap = !!bagi.file && (bagi.gaya !== 'foto' || !!bagi.foto); lembar.querySelectorAll('[data-a=kirimgambar],[data-a=simpangambar]').forEach((b) => { b.disabled = !siap; }); }
const teksBagi = () => `✅ ${bagi.d.nama}, ${wilayahLengkap(bagi.d)}\n${bagi.judul}. PC server dan VPN ke pusat sudah terpasang.\n\nMau dapur SPPG Anda dipasang juga?\nWA ${USAHA.wa}\nhttps://${USAHA.web}`;
function lembarBagi() {
  const pil = (a, o, kini) => Object.entries(o).map(([v, n]) => `<button class="chip" data-a="${a}" data-v="${v}" aria-pressed="${v === kini}">${n}</button>`).join('');
  const bisa = !besar.matches && !!navigator.canShare && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] });
  bukaLembar(`<div class="lurus"><div><h1 style="font-size:26px">Bagikan</h1></div><button class="sm" data-a="tutup">Tutup</button></div>
    <canvas id="pratinjau" class="pratinjau" width="1080" height="1920" role="img" aria-label="Pratinjau gambar ${esc(bagi.d.nama)}"></canvas>
    <div class="pilihan">${pil('gayabagi', TEMPLAT, bagi.gaya)}</div><div class="pilihan">${pil('ukuranbagi', { story: 'Status dan story', post: 'Postingan' }, bagi.ukuran)}</div>
    <button class="btn garis" id="gantifoto" data-a="gantifoto" ${bagi.gaya === 'foto' ? '' : 'hidden'}>${bagi.foto ? 'Ganti foto' : 'Pilih foto'}</button>
    ${bisa ? '<div class="dua"><button class="btn hijau" data-a="kirimgambar" disabled>Bagikan ke WA, IG, FB</button></div>' : ''}
    <div class="dua"><button class="btn ${bisa ? 'garis' : 'hijau'}" data-a="simpangambar" disabled>Simpan gambar</button><button class="btn garis" data-a="salinbagi">Salin teks</button></div>
    <label class="sub" for="judulbagi" style="margin:0">Tulisan<input class="isian" id="judulbagi" maxlength="32" value="${esc(bagi.judul)}" autocomplete="off"></label>
    <button class="ikut" data-a="jumlahbagi" aria-pressed="${bagi.jumlah}"><i class="kotak">${CENTANG}</i><span><b>Tampilkan jumlah dapur</b>${jumlahSelesai()} dapur sudah selesai</span></button>
    <p class="kecil">Nama kepala SPPG, nomor HP, dan alamat lengkap tidak ikut ditampilkan.</p>`);
  gambarBagi();
}
const segarkanPil = (a, v) => lembar.querySelectorAll(`[data-a=${a}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
Object.assign(AKSI, {
  async bagikan() {
    const d = cari(layarDapur.id); Object.assign(bagi, { d, foto: null, file: null, judul: 'Selesai dipasang', gaya: bagi.gaya === 'foto' ? 'peta' : bagi.gaya }); lembarBagi();
    const f = await fotoAmbil(kunciFoto(d.id)); if (f.length && bagi.d === d && !bagi.foto) { try { const u = URL.createObjectURL(f[f.length - 1].blob); bagi.foto = await muatGambar(u); URL.revokeObjectURL(u); } catch (e) {} const g = $('#gantifoto'); if (g && bagi.foto) g.textContent = 'Ganti foto'; if (bagi.gaya === 'foto') gambarBagi(); }
  },
  gayabagi(v) { bagi.gaya = v; segarkanPil('gayabagi', v); $('#gantifoto').hidden = v !== 'foto'; gambarBagi(); if (v === 'foto' && !bagi.foto) pilihFoto.click(); },
  ukuranbagi(v) { bagi.ukuran = v; segarkanPil('ukuranbagi', v); gambarBagi(); },
  gantifoto: () => pilihFoto.click(),
  jumlahbagi() { bagi.jumlah = !bagi.jumlah; lembar.querySelector('[data-a=jumlahbagi]').setAttribute('aria-pressed', bagi.jumlah); gambarBagi(); },
  salinbagi() { salin(teksBagi()); pesan('Teks disalin, tinggal ditempel'); },
  async kirimgambar() {
    if (!bagi.file) return; salin(teksBagi());
    try { await navigator.share({ files: [bagi.file] }); } catch (e) { if (e.name !== 'AbortError') pesan('Gagal membuka menu bagikan. Pakai Simpan gambar'); }
  },
  simpangambar() { if (!bagi.file) return; const a = document.createElement('a'), u = URL.createObjectURL(bagi.file); a.href = u; a.download = bagi.file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); pesan('Gambar disimpan'); }
});
pilihFoto.addEventListener('change', async () => {
  const f = pilihFoto.files[0]; pilihFoto.value = ''; if (!f) return; const u = URL.createObjectURL(f);
  try { bagi.foto = await muatGambar(u); const g = $('#gantifoto'); if (g) g.textContent = 'Ganti foto'; gambarBagi(); } catch (e) { pesan('Foto tidak bisa dibuka'); } finally { URL.revokeObjectURL(u); }
});
let tJudul; lembar.addEventListener('input', (e) => { if (e.target.id !== 'judulbagi') return; bagi.judul = e.target.value.trim() || 'Selesai dipasang'; clearTimeout(tJudul); tJudul = setTimeout(gambarBagi, 350); });
