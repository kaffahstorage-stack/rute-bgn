'use strict';
/* Rute Dapur, Wiracom */
const $ = (s) => document.querySelector(s);
const app = $('#app'), isi = $('#isi'), lembar = $('#lembar');
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = (n) => 'Rp' + Math.round(n / 1000).toLocaleString('id-ID') + (Math.round(n / 1000) ? '.000' : '');
const jam = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
const hariIni = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const tglPanjang = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
const besar = matchMedia('(min-width: 768px)'); /* tampilan desktop */
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const CENTANG = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.6 3.6L13.5 4" fill="none" stroke="currentColor" stroke-width="2.8"/></svg>';
const SEGAR = '<button class="ikon segar" data-a="segarkan" aria-label="Muat ulang"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/></svg></button>';
const TARIK = '<button class="tarik" data-a="laci" aria-expanded="false" aria-label="Naikkan daftar"><i></i></button><button class="lipat" data-a="lipat"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg><span></span></button>';
const PANAH = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M11.5 3L5.5 9l6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';

/* ---------- simpanan di HP ---------- */
const KUNCI = SUMBER.contoh ? 'rute-contoh-1' : 'rute-dapur-1';
const AWAL = { ikut: false, visit: {}, pilih: [], rute: null, set: { hpAyah: '', kml: 12, harga: 10000, lat: -3.442, lng: 114.827, ns: 'Banjarbaru' } };
let S = structuredClone(AWAL);
try { const x = JSON.parse(localStorage.getItem(KUNCI)); if (x) S = { ...S, ...x, set: { ...S.set, ...x.set } }; } catch (e) {}
function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (e) { pesan('Memori HP penuh, perubahan belum tersimpan'); } }
const V = (id) => (S.visit[id] ||= { tugas: {}, catatan: '' });

const db = new Promise((ok, gagal) => {
  const r = indexedDB.open('rute-dapur', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'k', autoIncrement: true }).createIndex('id', 'id');
  r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error);
});
db.catch(() => {});
async function dbx(mode, f) {
  const d = await db;
  return new Promise((ok, no) => { const t = d.transaction('foto', mode), q = f(t.objectStore('foto')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
}
const fotoAmbil = (id) => dbx('readonly', (s) => s.index('id').getAll(id)).catch(() => []);
const fotoTambah = (id, blob) => dbx('readwrite', (s) => s.add({ id, blob }));
const fotoHapus = (k) => dbx('readwrite', (s) => s.delete(k));

/* ---------- data ---------- */
/* dipakai lembar bawah */
let D = [], pilihan = null, wil = 'Semua', memuat = true;
const cari = (id) => D.find((d) => d.id === id);
/* dapur yang sudah selesai bisa menunggu lagi: diminta servis (tersimpan di Firebase) atau ikut cek rutin di rute ini */
const servisnya = (d) => !d.selesai ? null : d.minta || (S.rute?.rutin?.includes(d.id) ? { masalah: 'Cek rutin', ket: '', t: 0 } : null);
const beres = (d) => !!d.selesai && !servisnya(d);
const servisIni = (d) => servisnya(d) || (V(d.id).servis && V(d.id).selesai ? V(d.id).servis : null);
const judulKerja = (d) => { const v = servisIni(d); return v ? 'Servis: ' + v.masalah : d.kerja; };
const tugasDari = (d) => { const v = servisIni(d); return v ? SERVIS[v.masalah] || SERVIS.Lainnya : TUGAS[d.kerja] || TUGAS['Pasang PC dan VPN']; };
const ketDapur = (d) => servisnya(d) ? judulKerja(d) : d.ket;
/* lembar kerja baru untuk servis; foto pemasangan lama tetap tersimpan terpisah */
function lembarBaru(id, tanda) { const l = V(id); S.visit[id] = { tugas: {}, catatan: '', fk: id + '#' + Date.now(), tanda }; if (l.titik) S.visit[id].titik = l.titik; }
const kunciFoto = (id) => V(id).fk || id;
const ikutRute = (w) => D.filter((d) => d.wilayah === w && (!beres(d) || S.ikut));
const wilAda = () => Object.keys(WILAYAH).filter((w) => D.some((d) => d.wilayah === w));
/* selesai lewat aplikasi ini tapi laporannya belum dikirim */
const perluLapor = (d) => beres(d) && !!V(d.id).selesai && !V(d.id).lapor;
function kapan(d) {
  const t = V(d.id).selesai || d.doneAt; if (!t) return '';
  return new Date(t).toDateString() === new Date().toDateString() ? jam(t) : new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}
const ketTitik = (d) => { const t = titik(d); return t.pasti ? 'titik sudah pasti' : d.kasar ? 'titik belum diketahui' : 'titik perkiraan dari alamat'; };
const titik = (d) => { const t = V(d.id).titik; return t ? { lat: t.lat, lng: t.lng, pasti: true } : { lat: d.lat, lng: d.lng, pasti: d.pasti }; };
const menunggu = (w) => D.filter((d) => !beres(d) && (!w || d.wilayah === w));

let tPesan;
function pesan(t) { const p = $('#pesan'); p.textContent = t; p.classList.add('ada'); clearTimeout(tPesan); tPesan = setTimeout(() => p.classList.remove('ada'), 3600); }

/* ---------- peta ---------- */
const map = L.map('map', { zoomControl: false, attributionControl: false, zoomSnap: .25, minZoom: 7, maxZoom: 19, maxBounds: [[-8, 109], [2, 121]] }).setView([-3.1, 115], 9);
L.control.attribution({ position: 'topright', prefix: false }).addTo(map);
/* gambar cadangan kalau tidak ada internet */
map.createPane('cadangan').style.zIndex = 100; /* di bawah citra satelit */
L.imageOverlay('peta.webp', [[-4.387, 114.45], [-2.05, 115.53]], { alt: '', pane: 'cadangan' }).addTo(map);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 17, maxZoom: 19, attribution: 'Citra: Esri, Maxar' }).addTo(map);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 17, maxZoom: 19, opacity: .7 }).addTo(map);
const lapis = L.layerGroup().addTo(map);
let saya = null, mobilRAF = 0;

const ikon = (cls, html, w = 0) => L.divIcon({ className: cls, html, iconSize: [w, w] });
function pinSvg(pasti, aktif, sudah) {
  const isiW = aktif ? '#fff' : sudah ? '#006341' : pasti ? '#ffcb1f' : '#16201b';
  const garis = pasti || sudah ? '#fff' : '#ffcb1f', dot = sudah && !aktif ? '#fff' : aktif ? '#006341' : pasti ? '#16201b' : '#ffcb1f';
  return `<svg width="36" height="44" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 42C10 30 3 25 3 16a15 15 0 0 1 30 0c0 9-7 14-15 26z" fill="${isiW}" stroke="${garis}" stroke-width="3"${pasti || sudah ? '' : ' stroke-dasharray="5 3"'}/>${sudah && !aktif ? '<path d="M11.500 16.500l4.500 4.500 8.500-9" fill="none" stroke="#fff" stroke-width="3"/>' : `<circle cx="18" cy="16" r="5.5" fill="${dot}"/>`}</svg>`;
}
function tandaiSaya() {
  const p = saya || S.set;
  L.marker([p.lat, p.lng], { icon: ikon('saya', '', 20), interactive: false, keyboard: false }).addTo(lapis);
}
function gambarPeta() {
  if (app.dataset.view !== 'peta') return;
  lapis.clearLayers(); tandaiSaya();
  if (map.getZoom() < 11) {
    const g = [];
    for (const w of wilAda()) {
      const ds = D.filter((d) => d.wilayah === w); if (!ds.length) continue;
      const t = ds.map(titik), c = L.latLng(t.reduce((a, p) => a + p.lat, 0) / t.length, t.reduce((a, p) => a + p.lng, 0) / t.length);
      const p = map.latLngToLayerPoint(c), sama = g.find((x) => x.p.distanceTo(p) < 52);
      if (sama) { sama.w.push(w); sama.ds.push(...ds); } else g.push({ w: [w], ds: [...ds], c, p });
    }
    for (const x of g) {
      const n = x.ds.filter((d) => !beres(d)).length, dekat = g.some((y) => y !== x && y.p.x > x.p.x && y.p.x - x.p.x < 85 && Math.abs(y.p.y - x.p.y) < 60);
      L.marker(x.c, { icon: ikon('gugus' + (dekat ? ' balikatas' : ''), `<div class="dalam"><span class="jml ${n ? '' : 'sudah'}">${n || CENTANG}</span><span class="nm">${x.w.map(esc).join('<br>')}</span></div>`), title: x.w.join(', ') + ', ' + n + ' dapur menunggu' })
        .on('click', () => { wil = x.w.length === 1 ? x.w[0] : 'Semua'; pilihan = null; segarDaftar = true; gulirDaftar = 0; muatDapur(x.ds); layarPeta(true); }).addTo(lapis);
    }
  } else {
    const kotak = [];
    for (const d of [...D].sort((a, b) => (b.id === pilihan) - (a.id === pilihan))) {
      const t = titik(d), p = map.latLngToLayerPoint(t), aktif = d.id === pilihan;
      const tabrak = kotak.some((q) => Math.abs(q.x - p.x) < 108 && Math.abs(q.y - p.y) < 24);
      if (!tabrak) kotak.push(p);
      L.marker(t, { zIndexOffset: aktif ? 1000 : 0, title: d.nama, icon: ikon('pin' + (aktif ? ' aktif' : '') + (tabrak ? ' sembunyi' : ''), `<div class="dalam">${pinSvg(t.pasti, aktif, beres(d))}<span class="tag">${esc(d.nama)}</span></div>`) })
        .on('click', () => aktif ? tutupPilihan(true) : pilihDapur(d.id)).addTo(lapis);
    }
  }
  gambarPilihan();
}
map.on('zoomend', () => { gambarPeta(); if (app.dataset.view === 'peta' && $('#panelPeta')) layarPeta(true); });
map.on('click', () => { if (app.dataset.view === 'peta' && pilihan) tutupPilihan(true); });
const geser = () => !tenang.matches;
/* ---------- lembar bawah di HP: tiga posisi seperti Google Maps ---------- */
const BERLEMBAR = ['peta', 'rute', 'rekap'], URUT = ['penuh', 'tengah', 'bawah', 'tutup'], NAMA_LACI = { peta: 'Daftar SPPG', rute: 'Daftar rute', rekap: 'Rekap' };
const laci = { pos: 'bawah', y: 0 };
const pakaiLaci = () => !besar.matches && BERLEMBAR.includes(app.dataset.view) && !!$('#isi > .panel');
let petaDigeser = false;
map.on('dragstart', () => { petaDigeser = true; });
function tinggiLaci() {
  const h = app.clientHeight, pn = $('#isi > .panel'), pc = pn.querySelector('.puncak');
  const bawah = h - (pc.offsetTop + pc.offsetHeight + bar.offsetHeight + 26), penuh = 66 + (parseFloat(getComputedStyle(pn).getPropertyValue('--aman')) || 0);
  return { penuh, tengah: Math.max(penuh + 60, Math.min(h * .5, bawah - 70)), bawah, tutup: bar.offsetTop };
}
function taruhLaci(pos, halus = true) {
  if (!pakaiLaci()) { isi.style.removeProperty('--sy'); app.removeAttribute('data-laci'); return; }
  const pn = $('#isi > .panel'); laci.pos = pos; laci.y = tinggiLaci()[pos];
  pn.classList.toggle('langsung', !halus); isi.style.setProperty('--sy', laci.y + 'px'); app.dataset.laci = pos;
  const t = pn.querySelector('.tarik'); t.setAttribute('aria-expanded', pos === 'penuh'); t.setAttribute('aria-label', pos === 'penuh' ? 'Turunkan daftar' : 'Naikkan daftar');
  const lp = pn.querySelector('.lipat'), nm = NAMA_LACI[app.dataset.view], tt = pos === 'tutup'; lp.setAttribute('aria-expanded', !tt); lp.setAttribute('aria-label', tt ? 'Munculkan ' + nm.toLowerCase().replace('sppg', 'SPPG') : 'Tutup daftar'); lp.lastElementChild.textContent = nm;
  if (pos !== 'penuh') pn.querySelector('.gulir,.daftar').scrollTop = laci.gulir || 0;
}
function geserLaci(pos) {
  if (!pakaiLaci()) return; const lama = laci.pos; taruhLaci(pos);
  if (lama !== pos && pos !== 'penuh' && !petaDigeser && app.dataset.view !== 'peta') pasRute(true);
}
const atasPanel = () => pakaiLaci() ? (laci.pos === 'penuh' ? tinggiLaci().tengah : laci.y) : $('#isi > .panel') ? $('#isi > .panel').offsetTop : map.getSize().y - 100;
/* kerangka aplikasi tidak boleh ikut tergulung saat fokus pindah */
for (const el of [app, isi]) el.addEventListener('scroll', () => { el.scrollTop = 0; });
let tarikan = null, habisSeret = false;
function mulaiTarik(x, y, el) {
  const pn = el.closest('#isi > .panel'); habisSeret = false; if (!pn || !pakaiLaci()) return;
  tarikan = { x, y, pn, gl: el.closest('.gulir,.daftar'), aktif: false, y0: laci.y, jejak: [[performance.now(), y]] };
}
function terusTarik(x, y, e) {
  const t = tarikan; if (!t) return;
  if (!t.aktif) {
    const dx = x - t.x, dy = y - t.y; if (Math.hypot(dx, dy) < 4) return;
    if (Math.abs(dx) > Math.abs(dy) || (t.gl && laci.pos === 'penuh' && !(dy > 0 && t.gl.scrollTop <= 0))) { tarikan = null; return; }
    t.aktif = true; t.y = y; t.batas = tinggiLaci(); t.pn.classList.add('langsung'); app.dataset.laci = 'geser';
  }
  if (e.cancelable) e.preventDefault();
  let ny = t.y0 + y - t.y; if (ny < t.batas.penuh) ny = t.batas.penuh; if (ny > t.batas.tutup) ny = t.batas.tutup;
  laci.y = ny; isi.style.setProperty('--sy', ny + 'px'); t.jejak.push([performance.now(), y]); if (t.jejak.length > 5) t.jejak.shift();
}
function akhirTarik() {
  const t = tarikan; tarikan = null; if (!t || !t.aktif) return; habisSeret = true; setTimeout(() => { habisSeret = false; }, 60);
  const a = t.jejak[0], b = t.jejak[t.jejak.length - 1], v = performance.now() - b[0] > 90 ? 0 : (b[1] - a[1]) / Math.max(1, b[0] - a[0]);
  let i = URUT.reduce((m, p, k) => Math.abs(t.batas[p] - laci.y) < Math.abs(t.batas[URUT[m]] - laci.y) ? k : m, 0);
  if (Math.abs(v) > .4) { const arah = URUT.map((p, k) => [k, t.batas[p] - laci.y]).filter(([, j]) => v > 0 ? j > 2 : j < -2); if (arah.length) i = (v > 0 ? arah[0] : arah[arah.length - 1])[0]; }
  geserLaci(URUT[i]);
}
isi.addEventListener('touchstart', (e) => { if (e.touches.length === 1) mulaiTarik(e.touches[0].clientX, e.touches[0].clientY, e.target); }, { passive: true });
isi.addEventListener('touchmove', (e) => terusTarik(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
isi.addEventListener('touchend', akhirTarik); isi.addEventListener('touchcancel', akhirTarik);
isi.addEventListener('mousedown', (e) => { if (!e.button) mulaiTarik(e.clientX, e.clientY, e.target); });
addEventListener('mousemove', (e) => { if (tarikan) terusTarik(e.clientX, e.clientY, e); }); addEventListener('mouseup', akhirTarik);
isi.addEventListener('click', (e) => { if (habisSeret) { e.stopPropagation(); e.preventDefault(); } }, true);
/* pindah dengan keyboard ke isi daftar: naikkan supaya kelihatan */
isi.addEventListener('focusin', (e) => { if (pakaiLaci() && laci.pos !== 'penuh' && e.target.closest('.gulir,.daftar') && e.target.matches(':focus-visible')) taruhLaci('penuh'); });

/* pusatkan titik di bagian peta yang tidak tertutup panel */
function lihat(t, z) {
  const u = map.getSize(), geserX = besar.matches ? tepiPanel() / 2 : 0, geserY = besar.matches ? 30 : (u.y - atasPanel()) / 2 - 30;
  map.setView(map.unproject(map.project(t, z).add([-geserX, geserY]), z), z, { animate: geser() });
}
/* batas kanan panel di laptop; nol kalau panelnya ditutup */
const tepiPanel = () => app.dataset.sisi ? 0 : 16 + isi.offsetWidth;
function ruang(kiri = 60, kanan = 60) {
  const w = map.getSize();
  if (besar.matches) return { paddingTopLeft: [tepiPanel() + 80, 100], paddingBottomRight: [kanan + 50, 130] };
  return { paddingTopLeft: [kiri, 84], paddingBottomRight: [kanan, w.y - atasPanel() + 34] };
}
function muatDapur(ds, animate = true) {
  if (!ds.length) { map.setView([-3.1, 115.05], 9, { animate: false }); return; }
  const b = L.latLngBounds(ds.map((d) => titik(d)));
  map.fitBounds(b, { ...ruang(60, ds.length < D.length ? 100 : 60), maxZoom: 14, animate: animate && geser() });
}

/* ---------- hitung rute ---------- */
const jarak = (a, b) => { const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; };
const keliling = (o, ps) => ps.reduce((s, p, i) => s + jarak(i ? ps[i - 1] : o, p), 0) + (ps.length ? jarak(ps[ps.length - 1], o) : 0);
function urutkan(o, ds) {
  const sisa = [...ds]; let r = [], kini = o;
  while (sisa.length) { sisa.sort((a, b) => jarak(kini, titik(a)) - jarak(kini, titik(b))); kini = titik(sisa[0]); r.push(sisa.shift()); }
  /* jarak total paling pendek; kalau sama, dahulukan yang dilewati saat berangkat */
  const nilai = (x) => { let k = 0, tiba = 0, p = o; for (const d of x) { const q = titik(d); k += jarak(p, q); tiba += k; p = q; } return k + jarak(p, o) + .08 * tiba / x.length; };
  for (let ulang = true; ulang;) {
    ulang = false;
    for (let i = 0; i < r.length - 1; i++) for (let j = i + 1; j < r.length; j++) {
      const c = [...r.slice(0, i), ...r.slice(i, j + 1).reverse(), ...r.slice(j + 1)];
      if (nilai(c) < nilai(r) - 1e-6) { r = c; ulang = true; }
    }
    for (let i = 0; i < r.length; i++) for (let j = 0; j < r.length; j++) {
      const c = [...r]; c.splice(j, 0, c.splice(i, 1)[0]);
      if (nilai(c) < nilai(r) - 1e-6) { r = c; ulang = true; }
    }
  }
  return r;
}
let hitungKe = 0;
async function hitungRute(ds) {
  const ke = ++hitungKe, o = { lat: S.set.lat, lng: S.set.lng }, ps = ds.map(titik), semua = [o, ...ps, o];
  /* perkiraan dulu, langsung tampil walau tanpa internet */
  const legs = semua.slice(1).map((p, i) => jarak(semua[i], p) * 1.35);
  S.rute = { ...S.rute, ids: ds.map((d) => d.id), garis: semua.slice(0, -1).map((p) => [p.lat, p.lng]), legs, km: legs.reduce((a, b) => a + b, 0), kira: true };
  simpan();
  const henti = new AbortController(), t = setTimeout(() => henti.abort(), 12000);
  try {
    const u = 'https://router.project-osrm.org/route/v1/driving/' + semua.map((p) => p.lng.toFixed(5) + ',' + p.lat.toFixed(5)).join(';') + '?overview=simplified&geometries=geojson';
    const j = await (await fetch(u, { signal: henti.signal })).json();
    if (j.code !== 'Ok' || ke !== hitungKe || !S.rute) return;
    const g = j.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
    /* potong perjalanan pulang supaya garisnya tidak dobel */
    const akhir = ps[ps.length - 1]; let ia = 0, best = 1e9;
    g.forEach((c, i) => { const x = jarak({ lat: c[0], lng: c[1] }, akhir); if (x < best - .05) { best = x; ia = i; } });
    S.rute = { ...S.rute, garis: g.slice(0, ia + 1), legs: j.routes[0].legs.map((l) => l.distance / 1000), km: j.routes[0].distance / 1000, kira: false };
    simpan();
    if (['rute', 'rekap'].includes(app.dataset.view)) tampil();
  } catch (e) { /* tetap pakai perkiraan */ } finally { clearTimeout(t); }
}
function pasRute(halus) { if (pasRute.batas) map.fitBounds(pasRute.batas, { ...(besar.matches ? ruang(0, 120) : ruang(34, 116)), maxZoom: 14, animate: halus && geser() }); }
function gambarRute(jalan) {
  lapis.clearLayers(); cancelAnimationFrame(mobilRAF);
  const r = S.rute; if (!r) return;
  L.polyline(r.garis, { color: '#0c1a10', opacity: .55, weight: 12, interactive: false }).addTo(lapis);
  const utama = L.polyline(r.garis, { color: jalan ? '#ffcb1f' : '#fff', weight: 6, interactive: false }).addTo(lapis);
  if (jalan) L.polyline(r.garis, { color: '#16201b', weight: 2.4, dashArray: '7 9', className: 'alir', interactive: false }).addTo(lapis);
  L.marker([S.set.lat, S.set.lng], { icon: ikon('saya', '', 18), interactive: false, keyboard: false }).addTo(lapis);
  const ds = r.ids.map(cari).filter(Boolean), kini = ds.find((d) => !beres(d));
  ds.forEach((d, i) => L.marker(titik(d), { title: d.nama, icon: ikon('halte' + (beres(d) ? ' sudah' : d === kini ? ' kini' : ''), beres(d) ? CENTANG : i + 1, 30) }).on('click', () => pergi('dapur/' + d.id)).addTo(lapis));
  if (saya) L.marker([saya.lat, saya.lng], { icon: ikon('saya', '', 20), interactive: false, keyboard: false }).addTo(lapis);
  pasRute.batas = utama.getBounds().extend([S.set.lat, S.set.lng]); pasRute(false);
  const ada = []; /* nama yang bertabrakan tidak ditulis */
  for (const d of [kini, ...ds].filter((x, i, l) => x && l.indexOf(x) === i)) {
    const p = map.latLngToLayerPoint(titik(d)); if (ada.some((q) => Math.abs(q.x - p.x) < 130 && Math.abs(q.y - p.y) < 24)) continue; ada.push(p);
    L.marker(titik(d), { interactive: false, keyboard: false, icon: ikon('namahalte', `<span class="tag">${esc(d.nama)}</span>`) }).addTo(lapis);
  }
  if (!jalan || tenang.matches || r.garis.length < 2) return;
  const m = L.marker(r.garis[0], { icon: ikon('mobil', '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 16v-4l3-1 3-4h7l4 4 3 1v4z" fill="#d7263d"/><path d="M9 8.500h2.500V11H7.200zM13 8.500h1.600L17 11h-4z" fill="#d9ecff"/><circle cx="7" cy="16.500" r="2.300" fill="#16201b"/><circle cx="17" cy="16.500" r="2.300" fill="#16201b"/></svg>', 34), interactive: false, keyboard: false, zIndexOffset: 900 }).addTo(lapis);
  const pt = r.garis.map(([lat, lng]) => ({ lat, lng })), kum = [0];
  for (let i = 1; i < pt.length; i++) kum.push(kum[i - 1] + jarak(pt[i - 1], pt[i]));
  const total = kum[kum.length - 1] || 1; let t0 = null;
  const langkah = (t) => {
    if (!lapis.hasLayer(m)) return;
    t0 ??= t; const f = ((t - t0) % 10000) / 10000, s = (f < .5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2) * total;
    let i = 1; while (i < kum.length - 1 && kum[i] < s) i++;
    const q = (s - kum[i - 1]) / ((kum[i] - kum[i - 1]) || 1), a = pt[i - 1], b = pt[i];
    m.setLatLng([a.lat + (b.lat - a.lat) * q, a.lng + (b.lng - a.lng) * q]);
    mobilRAF = requestAnimationFrame(langkah);
  };
  mobilRAF = requestAnimationFrame(langkah);
}

/* ---------- layar ---------- */
const pergi = (h) => { if (location.hash === '#' + h) tampil(); else location.hash = h; };
const MENU = { peta: 'peta', wilayah: 'rute', rute: 'rute', dapur: 'rute', rekap: 'rekap', atur: 'atur' }, bar = $('#bar'), tombolBar = [...bar.querySelectorAll('button')];
function taruhLensa() {
  const b = tombolBar.find((x) => x.dataset.v === MENU[app.dataset.view]); if (!b || !b.offsetWidth) return;
  bar.style.setProperty('--x', b.offsetLeft + 'px'); bar.style.setProperty('--w', b.offsetWidth + 'px');
}
function segarkanBar() {
  tombolBar.forEach((b) => b.dataset.v === MENU[app.dataset.view] ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const n = S.rute ? S.rute.ids.map(cari).filter((d) => d && !beres(d)).length : 0, l = $('#lencana');
  l.hidden = !n; l.textContent = n; taruhLensa();
}
/* tahan lalu geser: lensa ikut jari, dilepas di menu terdekat */
let seret = null, baruGeser = false;
const terdekat = (x) => tombolBar.reduce((a, b) => { const j = (q) => { const k = q.getBoundingClientRect(); return Math.abs(k.left + k.width / 2 - x); }; return j(b) < j(a) ? b : a; });
bar.addEventListener('pointerdown', (e) => { if (!e.button) { seret = { x: e.clientX, id: e.pointerId, aktif: false }; baruGeser = false; } });
bar.addEventListener('pointermove', (e) => {
  if (!seret || seret.id !== e.pointerId) return;
  if (!seret.aktif) { if (Math.abs(e.clientX - seret.x) < 8) return; seret.aktif = true; bar.setPointerCapture(e.pointerId); bar.classList.add('tahan'); }
  const k = bar.getBoundingClientRect(), w = tombolBar[0].offsetWidth;
  bar.style.setProperty('--w', w + 'px'); bar.style.setProperty('--x', Math.max(4, Math.min(k.width - w - 4, e.clientX - k.left - w / 2)) + 'px');
  const d = terdekat(e.clientX); tombolBar.forEach((b) => b.classList.toggle('dek', b === d));
});
function lepas(e) {
  const g = seret?.aktif; seret = null; if (!g) return;
  baruGeser = true; setTimeout(() => { baruGeser = false; }, 80);
  bar.classList.remove('tahan'); tombolBar.forEach((b) => b.classList.remove('dek'));
  if (e.type === 'pointerup') AKSI.menu(terdekat(e.clientX).dataset.v); taruhLensa();
}
bar.addEventListener('pointerup', lepas); bar.addEventListener('pointercancel', lepas);
bar.addEventListener('click', (e) => { if (baruGeser) { e.stopPropagation(); baruGeser = false; } }, true);

function pasang(view, html) {
  if (app.dataset.view !== view) { laci.pos = view === 'peta' ? 'bawah' : 'tengah'; petaDigeser = false; } laci.gulir = 0;
  if (!BERLEMBAR.includes(view)) { bukaSisi(); app.removeAttribute('data-laci'); isi.style.removeProperty('--sy'); }
  if (view === 'peta') segarDaftar = true; app.dataset.view = view; isi.innerHTML = html; segarkanBar();
  map.invalidateSize({ animate: false });
  const bebas = BERLEMBAR.includes(view) || besar.matches;
  for (const k of ['dragging', 'touchZoom', 'doubleClickZoom', 'scrollWheelZoom', 'keyboard']) map[k] && map[k][bebas ? 'enable' : 'disable']();
  if (view !== 'rute') cancelAnimationFrame(mobilRAF);
}
function tampil() {
  const [v, id] = location.hash.slice(1).split('/');
  tutupLembar();
  if (v === 'wilayah') layarWilayah();
  else if (v === 'rute' && S.rute) layarRute();
  else if (v === 'dapur' && cari(id)) layarDapur(cari(id));
  else if (v === 'rekap' && S.rute) layarRekap();
  else if (v === 'atur') layarAtur();
  else { const dari = app.dataset.view; layarPeta(false); if (dari !== 'peta' || !tampil.sudah) { muatDapur(wil === 'Semua' ? D : D.filter((d) => d.wilayah === wil), false); tampil.sudah = true; } gambarPeta(); }
}
window.addEventListener('hashchange', () => {
  if (D.length || ['', 'peta', 'atur'].includes(location.hash.slice(1))) tampil();
  else { history.replaceState(null, '', '#peta'); tampil(); pesan(memuat ? 'Data dapur masih dimuat, tunggu sebentar' : 'Data dapur belum ada, cek internet'); }
});

function layarPeta(cukupPanel) {
  const s = pilihan && cari(pilihan), n = menunggu(wil === 'Semua' ? null : wil).length;
  const aktif = S.rute && S.rute.ids.some((i) => cari(i) && !beres(cari(i)));
  const gulung = $('.chips')?.scrollLeft || 0;
  const info = s ? [s.nama, `${esc(s.wilayah)}, ${beres(s) ? 'sudah selesai' : servisnya(s) ? esc(judulKerja(s)) : ketTitik(s)}`]
    : !D.length ? [memuat ? 'Memuat data dapur' : 'Data dapur belum ada', memuat ? 'Mengambil dari Data SPPG' : 'Cek internet, lalu buka ulang'] : [n ? n + ' dapur menunggu' + (wil === 'Semua' ? '' : ' di ' + wil) : 'Semua dapur sudah selesai', map.getZoom() < 11 ? besar.matches ? 'Klik wilayah untuk melihat dapurnya' : 'Ketuk wilayah di peta' : 'Pin putus-putus: titik masih perkiraan'];
  const panel = s ? TARIK + kepalaRinci(s) + isiRinci(s) : `${TARIK}<div class="puncak"><div class="info"><b>${esc(info[0])}</b><span>${info[1]}</span></div><div class="dua">${s ? `<button class="btn" data-a="buka" data-v="${esc(s.id)}">Buka<span class="pj"> detail dapur</span></button>`
      : (aktif ? '<button class="btn garis pj" data-a="ke" data-v="wilayah">Rute baru</button><button class="btn" data-a="ke" data-v="rute">Lanjutkan<span class="pj"> rute</span></button>'
        : `<button class="btn" data-a="ke" data-v="wilayah" ${D.length ? '' : 'disabled'}>Susun rute<span class="pj"> kunjungan</span></button>`)}</div><div class="chips">${['Semua', ...wilAda()].map((w) => `<button class="chip" data-a="wil" data-v="${w}" aria-pressed="${w === wil}">${w}</button>`).join('')}</div></div>
    ${isiDaftar()}`;
  const lama = $('.daftar'), rinciLama = lama?.classList.contains('rinci'), gd = lama?.scrollTop || 0;
  if (lama && !rinciLama) gulirDaftar = gd;
  const gulirBaru = s ? (rinciLama && layarPeta.id === s.id ? gd : 0) : gulirDaftar; layarPeta.id = s?.id;
  if (cukupPanel && $('#panelPeta')) {
    $('#panelPeta').innerHTML = panel; if ($('.chips')) $('.chips').scrollLeft = gulung; $('.daftar').scrollTop = laci.gulir = gulirBaru; if (pakaiLaci()) taruhLaci(laci.pos);
    segarDaftar = false; samakanCari(); return;
  }
  pasang('peta', `<div class="atas"><h1>Peta dapur</h1><span class="contoh" id="keadaan">${SUMBER.info}</span>${SEGAR}</div>
    <div class="kosong"></div>
    <div class="alat"><button class="ikon" data-a="lokasi" aria-label="Lokasi saya"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></button>
    <div class="grup"><button class="ikon" data-a="zin" aria-label="Perbesar peta"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="2.6"/></svg></button><button class="ikon" data-a="zout" aria-label="Perkecil peta"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14" stroke="currentColor" stroke-width="2.6"/></svg></button></div></div>
    <div class="panel" id="panelPeta">${panel}</div>`);
  $('.daftar').scrollTop = laci.gulir = gulirBaru; segarDaftar = false;
  taruhLaci(laci.pos, false); samakanCari();
}

function layarWilayah() {
  const g = {}; for (const w of wilAda()) (g[WILAYAH[w].arah] ||= []).push(w);
  const putar = { 'Dekat rumah': 45, 'Arah barat': -90, 'Arah selatan': 180 };
  S.pilih = S.pilih.filter((w) => ikutRute(w).length);
  const n = S.pilih.reduce((a, w) => a + ikutRute(w).length, 0);
  const lama = $('.papanwrap')?.scrollTop || 0, ulang = app.dataset.view === 'wilayah';
  pasang('wilayah', `<div class="atas"><h1 class="besarh">Mau ke arah mana?</h1></div>
    <div class="papanwrap"><div class="papan" ${ulang ? 'style="animation:none"' : ''}><div>${Object.entries(g).map(([a, ws]) => `<div class="arah"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style="transform:rotate(${putar[a] || 0}deg)"><path d="M20 35V8M9 18L20 7l11 11" fill="none" stroke="#fff" stroke-width="5.5"/></svg><div><small>${a}</small>${ws.map((w) => { const m = ikutRute(w).length; return `<button class="pilih" data-a="pilih" data-v="${w}" aria-pressed="${S.pilih.includes(w)}" ${m ? '' : 'disabled'}><b>${w}</b><span>${m ? m + ' dapur' : 'Selesai'}</span><i class="kotak">${CENTANG}</i></button>`; }).join('')}</div></div>`).join('')}</div></div></div>
    <div class="bawah"><button class="ikut" data-a="ikut" aria-pressed="${S.ikut}"><i class="kotak">${CENTANG}</i><span><b>Ikutkan yang sudah selesai</b>Untuk cek rutin</span></button><button class="btn" data-a="susun" ${n ? '' : 'disabled'}>${n ? 'Susun rute, ' + n + ' dapur' : 'Pilih wilayah dulu'}</button></div>`);
  $('.papanwrap').scrollTop = lama;
  if (besar.matches) {
    lapis.clearLayers(); tandaiSaya();
    if (!ulang) muatDapur(D, false);
    for (const d of D.filter((x) => !beres(x) || S.ikut)) {
      const on = S.pilih.includes(d.wilayah);
      L.marker(titik(d), { interactive: false, keyboard: false, opacity: on ? 1 : .55, zIndexOffset: on ? 500 : 0, icon: ikon('titikw' + (on ? ' on' : ''), '', on ? 24 : 14) }).addTo(lapis);
    }
  } else if (!ulang) { lapis.clearLayers(); map.setView([-3.1, 115.05], 9.5, { animate: false }); }
}

const bensin = (km) => km / (S.set.kml || 12) * S.set.harga;
const kmTeks = (k) => (k < 10 ? k.toFixed(1).replace('.', ',') : Math.round(k)) + ' km';
const linkMaps = (d) => { const t = titik(d); return t.pasti ? `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${t.lat},${t.lng}` : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.nama + ', ' + d.alamat); };
const KIRIM = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3L3 10.500l7.500 3L13.500 21z" fill="currentColor"/></svg>';
const RUMAH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>';
const ALAT = '<div class="alat"><button class="ikon" data-a="seluruh" aria-label="Lihat seluruh rute"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button class="ikon" data-a="lokasi" aria-label="Lokasi saya"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></button></div>';
const namaRute = () => { const w = [...new Set(S.rute.ids.map((i) => cari(i)?.wilayah).filter(Boolean))]; return w.length > 3 ? w.length + ' wilayah' : w.length > 1 ? w.slice(0, -1).join(', ') + ' dan ' + w[w.length - 1] : w[0] || ''; };
const dsRute = () => S.rute.ids.map(cari).filter(Boolean);

function layarRute() {
  const ds = dsRute(), n = ds.filter(beres).length, kini = ds.find((d) => !beres(d)), nm = namaRute();
  pasang('rute', `<div class="judul ${nm.length > 24 ? 'pendek' : ''}"><button class="balik" data-a="ke" data-v="wilayah">${PANAH}Ganti wilayah</button><h1>${esc(nm)}</h1>${SEGAR}
      <div class="angka"><b>${Math.round(S.rute.km)} km</b><span>pulang pergi${S.rute.kira ? ', perkiraan' : ''}</span></div><div class="angka"><b>${rp(bensin(S.rute.km))}</b><span>perkiraan bensin</span></div></div>
    <div class="kosong"></div>${ALAT}
    <div class="panel isi2">${TARIK}<div class="puncak">
      <div class="lanjutan">${kini ? `<div><b>${esc(kini.nama)}</b><span>Berikutnya, ${kmTeks(S.rute.legs[ds.indexOf(kini)])}</span></div><button class="btn" data-a="buka" data-v="${esc(kini.id)}">Buka</button><a class="btn bulatb" href="${esc(linkMaps(kini))}" target="_blank" rel="noopener" aria-label="Buka ${esc(kini.nama)} di Google Maps">${KIRIM}</a>` : '<div><b>Semua selesai</b><span>Rute ini sudah beres</span></div><button class="btn" data-a="ke" data-v="rekap">Lihat rekap</button>'}</div></div>
      <p class="ringkas"><b>${Math.round(S.rute.km)} km</b> ${S.rute.kira ? '(perkiraan)' : 'pulang pergi'}, bensin <b>${rp(bensin(S.rute.km))}</b></p>
      ${kartuBawaan()}
      <div class="maju"><div class="ruas">${ds.map((d) => `<i class="${beres(d) ? 'sudah' : d === kini ? 'kini' : ''}"></i>`).join('')}</div>${n} dari ${ds.length} selesai</div>
      <div class="gulir jalur"><div class="ujung awal"><span class="no">${RUMAH}</span><b>Berangkat dari ${esc(S.set.ns === 'Banjarbaru' ? 'Banjarbaru' : 'titik awal')}</b></div>
      ${ds.map((d, i) => { const km = kmTeks(S.rute.legs[i]), b = beres(d); return `<div class="halt ${b ? 'sudah' : d === kini ? 'kini' : ''}" style="animation-delay:${i * 70}ms"><span class="no ${b ? 'sudah' : d === kini ? 'kini' : ''}">${b ? CENTANG : i + 1}</span>
        ${d === kini ? `<div class="hk" data-a="buka" data-v="${esc(d.id)}"><small>Tujuan berikutnya, ${km}</small><b>${esc(d.nama)}</b><span>${esc(ketDapur(d))}</span><span class="almt">${esc(d.alamat || 'Alamat belum diisi')}</span><div class="dua"><button class="btn" data-a="buka" data-v="${esc(d.id)}">Buka kunjungan</button><a class="btn bulatb" href="${esc(linkMaps(d))}" target="_blank" rel="noopener" aria-label="Buka ${esc(d.nama)} di Google Maps">${KIRIM}</a></div></div>`
          : `<button class="hk" data-a="buka" data-v="${esc(d.id)}"><span class="isiht"><b>${esc(d.nama)}</b><span>${b ? 'Selesai ' + kapan(d) + (perluLapor(d) ? ', belum dilaporkan' : '') : esc(ketDapur(d))}</span></span><em>${km}</em></button>`}</div>`; }).join('')}
      <div class="ujung akhir"><span class="no">${RUMAH}</span><b>Pulang</b><em>${kmTeks(S.rute.legs[ds.length] || 0)}</em></div></div>
      ${kini ? '' : '<div class="dua akhirb"><button class="btn" data-a="ke" data-v="rekap">Lihat rekap</button></div>'}</div>`);
  const gl = $('.jalur'), hk = $('.halt.kini'); laci.gulir = hk && n ? hk.offsetTop - 34 : 0; gl.scrollTop = laci.gulir;
  taruhLaci(laci.pos, false);
  gambarRute(true);
}

let fotoKini = [], urls = [];
async function layarDapur(d) {
  const v = V(d.id), t = titik(d), diRute = S.rute?.ids.includes(d.id), tugas = tugasDari(d), ulang = app.dataset.view === 'dapur' && layarDapur.id === d.id;
  const sc = ulang ? $('.badan')?.scrollTop || 0 : 0; layarDapur.id = d.id;
  const maps = linkMaps(d);
  pasang('dapur', `<div class="kepala"><button class="balik" data-a="ke" data-v="${diRute ? 'rute' : 'peta'}">${PANAH}${diRute ? 'Kembali ke rute' : 'Kembali ke peta'}</button><div><h1>${esc(d.nama)}</h1><p>${esc(d.alamat || 'Alamat belum diisi')}</p></div></div>
    <div class="wadah"><div class="badan">
      <a class="btn" href="${esc(maps)}" target="_blank" rel="noopener"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3L3 10.5l7.500 3L13.500 21z" fill="currentColor"/></svg>${t.pasti ? 'Arahkan di Google Maps' : 'Cari alamat di Google Maps'}</a>
      <div class="kartu titik lurus"><div><b>${t.pasti ? 'Titik sudah pasti' : d.kasar ? 'Titik belum diketahui' : 'Titik masih perkiraan'}</b><span class="kecil">${v.titik ? 'Disimpan dari GPS, akurasi ' + Math.round(v.titik.akurasi) + ' m' : t.pasti ? 'Kurang tepat? Simpan ulang' : 'Sudah di lokasi?'}</span></div><button class="sm" data-a="titik">${t.pasti ? 'Simpan ulang' : 'Simpan titik'}</button></div>
      <div class="kartu lurus"><div><span class="kecil">Kepala SPPG</span><b>${esc(d.kepala || 'Belum diisi')}</b></div><button class="sm" data-a="telp">Telepon</button><button class="sm isi" data-a="wak">WA</button></div>
      ${d.catatan ? `<div class="kartu"><span class="kecil">Catatan di Data SPPG</span><p>${esc(d.catatan)}</p></div>` : ''}
      ${beres(d) ? `<div class="kartu lurus bagikan"><div><b>Dapur ini sudah selesai</b><span class="kecil">Jadikan status WA, story IG, atau postingan FB</span></div><button class="btn" data-a="bagikan">Bagikan</button></div>` : ''}
      ${beres(d) ? `<div class="kartu lurus"><div><b>Perlu dikunjungi lagi?</b><span class="kecil">Dapur ini masuk rute untuk diservis</span></div><button class="sm isi" data-a="buatservis">Buat servis</button></div>` : ''}
      ${servisnya(d)?.ket ? `<div class="kartu"><span class="kecil">Keluhan</span><p>${esc(servisnya(d).ket)}</p></div>` : ''}
      <div><span class="sub">${esc(judulKerja(d))}${d.pc ? ', ' + esc(d.pc) : ''}</span><div class="kartu tugas">${tugas.map((x) => `<button data-a="tugas" data-v="${esc(x)}" aria-pressed="${!!v.tugas[x]}"><i class="kotak">${CENTANG}</i>${esc(x)}</button>`).join('')}</div></div>
      <div><span class="sub">Foto bukti</span><div class="fotos" id="fotos"><button class="tambah" data-a="foto"><svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.200" aria-hidden="true"><path d="M3 9h5l2-3h8l2 3h5v13H3z"/><circle cx="14" cy="15" r="4"/></svg>Tambah</button></div></div>
      <div><label class="sub" for="catatan">Catatan</label><textarea id="catatan" placeholder="Misalnya: kabel LAN kurang 5 meter">${esc(v.catatan)}</textarea></div>
      ${(d.servis || []).length ? `<div><span class="sub">Riwayat servis</span><div class="kartu riwayat">${d.servis.map((x) => `<div><b>${esc(x.masalah)}</b><span class="kecil">${new Date(x.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}${x.kerja.length ? ', ' + esc(x.kerja.join(', ')) : ''}</span>${x.catatan ? `<p>${esc(x.catatan)}</p>` : ''}</div>`).join('')}</div></div>` : ''}
    </div>
    <div class="kaki">${beres(d) ? `${v.selesai ? '<button class="btn garis" data-a="batal">Batalkan</button>' : ''}<button class="btn wa" style="flex:1.7" data-a="lapor">Kirim laporan WA</button>` : `${diRute ? '<button class="btn garis" data-a="tunda">Tunda</button>' : d.minta ? '<button class="btn garis" data-a="batalminta">Batal servis</button>' : ''}<button class="btn hijau" style="flex:${diRute ? 2 : 1.4}" data-a="selesai">${servisnya(d) ? 'Servis selesai' : 'Kunjungan selesai'}</button>`}</div></div>`);
  $('.badan').scrollTop = sc;
  lapis.clearLayers();
  L.marker(t, { icon: ikon('sorot', '', 44), interactive: false, keyboard: false }).addTo(lapis);
  L.marker(t, { icon: ikon('pin', `<div class="dalam">${pinSvg(t.pasti, false, beres(d))}</div>`), interactive: false, keyboard: false }).addTo(lapis);
  map.setView(t, t.pasti ? 16 : 14, { animate: false }); map.panBy(besar.matches ? [-(isi.offsetLeft + isi.offsetWidth) / 2, 40] : [-50, map.getSize().y / 2 - 122], { animate: false });
  await muatFoto(d.id);
}
async function muatFoto(id) {
  const f = await fotoAmbil(kunciFoto(id)); if (layarDapur.id !== id || !$('#fotos')) return;
  fotoKini = f; urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
  document.querySelectorAll('#fotos .satu').forEach((e) => e.remove());
  f.forEach((x, i) => { const u = URL.createObjectURL(x.blob); urls.push(u); $('#fotos .tambah').insertAdjacentHTML('beforebegin', `<div class="satu"><img src="${u}" alt="Foto bukti ${i + 1}"><button class="hapus" data-a="hapusfoto" data-v="${x.k}" aria-label="Hapus foto ${i + 1}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 7.500l9 9M16.500 7.500l-9 9" stroke="#fff" stroke-width="2.200"/></svg></button></div>`); });
}
async function kecilkan(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('foto')), 'image/jpeg', .82));
  } finally { URL.revokeObjectURL(u); }
}
$('#foto').addEventListener('change', async (e) => {
  const id = layarDapur.id, fs = [...e.target.files]; e.target.value = '';
  let ok = 0;
  for (const f of fs) { try { await fotoTambah(kunciFoto(id), await kecilkan(f)); ok++; } catch (x) {} }
  if (ok < fs.length) pesan(fs.length - ok + ' foto gagal disimpan');
  if (ok) { V(id).tugas['Foto bukti'] = true; simpan(); }
  if (app.dataset.view === 'dapur' && layarDapur.id === id) layarDapur(cari(id));
});

/* ---------- laporan WA ---------- */
function teksLapor(d) {
  const v = V(d.id), t = titik(d), kerja = tugasDari(d).filter((x) => v.tugas[x] && x !== 'Foto bukti');
  const b = [`✅ *${servisIni(d) ? 'Servis ' : ''}${d.nama} selesai*`, `${d.alamat}`, '', servisIni(d) ? `Masalah: ${servisIni(d).masalah}${servisIni(d).ket ? ', ' + servisIni(d).ket : ''}` : `Pekerjaan: ${d.kerja}`];
  if (kerja.length) b.push(...kerja.map((x) => '- ' + x));
  b.push(`Jam selesai: ${jam(v.selesai || d.doneAt || Date.now())}`);
  if (d.pc) b.push(`PC: ${d.pc}`);
  if (v.catatan.trim()) b.push(`Catatan: ${v.catatan.trim()}`);
  if (t.pasti) b.push(`Lokasi: https://maps.google.com/?q=${t.lat.toFixed(6)},${t.lng.toFixed(6)}`);
  if (S.rute?.ids.includes(d.id)) { const ds = dsRute(); b.push('', `Progres rute: ${ds.filter(beres).length} dari ${ds.length} dapur`); }
  return b.join('\n');
}
const noWa = (h) => { let n = String(h).replace(/\D/g, ''); if (n.startsWith('0')) n = '62' + n.slice(1); else if (n.startsWith('8')) n = '62' + n; return n; };
const linkWa = (h, t) => 'https://wa.me/' + noWa(h) + '?text=' + encodeURIComponent(t);
let kirim = null;
async function lembarLapor(d, baru) {
  const f = await fotoAmbil(kunciFoto(d.id)), nama = d.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const files = f.map((x, i) => new File([x.blob], `${nama}-${i + 1}.jpg`, { type: 'image/jpeg' }));
  const teks = teksLapor(d), bisa = !besar.matches && files.length > 0 && !!navigator.canShare && navigator.canShare({ files });
  kirim = { d, teks, files };
  const sisa = S.rute?.ids.includes(d.id) && dsRute().find((x) => !beres(x));
  bukaLembar(`${baru ? `<div class="lurus" style="gap:16px"><span class="cap"><svg width="40" height="40" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.6 3.6L13.5 4" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></span><div><h1 style="font-size:26px">${servisIni(d) ? 'Servis ' : ''}${esc(d.nama)} selesai</h1></div></div>` : '<h1 style="font-size:26px">Laporan untuk Ayah</h1>'}
    <div class="surat">${esc(teks)}</div>
    ${bisa ? `<p class="kecil">${files.length} foto ikut dikirim. Setelah menekan tombol, pilih WhatsApp lalu pilih Ayah. Teksnya juga sudah disalin, jadi bisa ditempel kalau tidak ikut terbawa.</p>
      <div class="dua"><button class="btn wa" data-a="kirimfoto">Kirim teks dan ${files.length} foto</button></div><div class="dua"><button class="btn garis" data-a="kirimteks">Kirim teks saja ke Ayah</button></div>`
      : `<p class="kecil">${files.length && besar.matches ? 'Kirim teksnya lewat WhatsApp Web, lalu unduh fotonya dan seret ke chat Ayah.' : files.length ? 'Browser ini tidak bisa mengirim foto langsung. Kirim teksnya dulu, lalu lampirkan foto dari WA.' : 'Belum ada foto bukti, jadi yang dikirim teksnya saja.'}</p><div class="dua"><button class="btn wa" data-a="kirimteks">Kirim ke WA Ayah</button></div>${files.length ? `<div class="dua"><button class="btn garis" data-a="unduh">Unduh ${files.length} foto</button></div>` : ''}`}
    <div class="dua"><button class="btn garis" data-a="bagikan">Buat gambar untuk status</button></div>
    <div class="dua"><button class="btn" style="background:none" data-a="lanjut" data-v="${sisa ? 'rute' : S.rute?.ids.includes(d.id) ? 'rekap' : 'peta'}">${baru ? 'Lewati, kirim nanti' : 'Tutup'}</button></div>`);
}
function tandaiLapor() { V(kirim.d.id).lapor = Date.now(); simpan(); }
function setelahKirim() { const id = kirim.d.id, r = S.rute?.ids.includes(id); pergi(r ? (dsRute().some((x) => !beres(x)) ? 'rute' : 'rekap') : 'peta'); }
const salin = (t) => { try { navigator.clipboard?.writeText(t).catch(() => {}); } catch (e) {} };

function bukaLembar(h) { lembar.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${h}</div>`; lembar.hidden = false; lembar.querySelector('button,input')?.focus({ preventScroll: true }); }
function tutupLembar() { lembar.hidden = true; lembar.innerHTML = ''; }
lembar.addEventListener('click', (e) => { if (e.target === lembar) { tutupLembar(); if (app.dataset.view === 'dapur') layarDapur(cari(layarDapur.id)); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lembar.hidden) tutupLembar(); });

/* ---------- rekap ---------- */
function layarRekap() {
  const ds = dsRute(), n = ds.filter(beres).length, o = S.set;
  const acak = keliling(o, D.filter((d) => S.rute.ids.includes(d.id)).map(titik)), rapi = keliling(o, ds.map(titik)) || 1;
  const kmAcak = S.rute.km * acak / rapi, hemat = Math.round(kmAcak - S.rute.km), sisa = wilAda().map((w) => [w, menunggu(w).length]).filter((x) => x[1]), tot = sisa.reduce((a, x) => a + x[1], 0);
  const belum = ds.filter((d) => perluLapor(d));
  pasang('rekap', `<div class="judul"><button class="balik" data-a="ke" data-v="rute">${PANAH}Lihat rute</button><h1>${n} dapur beres</h1>${SEGAR}<div class="angka"><b>${Math.round(S.rute.km)} km</b><span>jarak rute</span></div><div class="angka"><b>${rp(bensin(S.rute.km))}</b><span>perkiraan bensin</span></div></div>
    <div class="kosong"></div>${ALAT}
    <div class="panel isi2">${TARIK}<div class="puncak"><div class="lanjutan"><div><b>${Math.round(S.rute.km)} km</b><span>Bensin ${rp(bensin(S.rute.km))}</span></div><button class="btn wa" data-a="kirimrekap">Kirim rekap WA</button></div></div><div class="gulir" style="display:flex;flex-direction:column;gap:18px">
      ${belum.length ? `<button class="baris" style="border:0;background:#fff3c4;border-radius:14px;padding:8px 14px;flex:none" data-a="buka" data-v="${esc(belum[0].id)}"><div><b>${belum.length} laporan belum dikirim</b><span class="kecil">Buka ${esc(belum[0].nama)}</span></div></button>` : ''}
      ${hemat > 0 ? `<div><h2>Rute diurutkan, hemat sekitar ${hemat} km</h2><div class="banding"><span>Diurutkan</span><b>${Math.round(S.rute.km)} km</b></div><div class="batang" style="width:${S.rute.km / kmAcak * 100}%;background:#006341"></div><div class="banding"><span>Mengikuti urutan daftar</span><b>${Math.round(kmAcak)} km</b></div><div class="batang" style="background:#b4beb8"></div></div>` : ''}
      <div><h2>${tot ? tot + ' dapur masih menunggu' : 'Semua dapur sudah selesai'}</h2><div class="sisa">${sisa.map(([w, x]) => `<div><span>${w}</span><b>${x}</b></div>`).join('')}</div></div></div>
      <div class="dua akhirb"><button class="btn garis" data-a="ke" data-v="peta">Ke peta</button><button class="btn wa" style="flex:1.5" data-a="kirimrekap">Kirim rekap WA</button></div></div>`);
  taruhLaci(laci.pos, false); gambarRute(false);
}
function teksRekap() {
  const ds = dsRute(), b = ds.filter(beres), s = ds.filter((d) => !beres(d));
  return [`*Rekap kunjungan ${tglPanjang()}*`, `Rute: ${namaRute()}`, '', `Selesai ${b.length} dari ${ds.length} dapur`, ...b.map((d) => `✅ ${d.nama} (${kapan(d)})`), ...(s.length ? ['', 'Belum:', ...s.map((d) => '- ' + d.nama)] : []), '', `Jarak rute: ${Math.round(S.rute.km)} km`, `Perkiraan bensin: ${rp(bensin(S.rute.km))}`].join('\n');
}

/* ---------- pengaturan ---------- */
let pasangApp = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pasangApp = e; if (app.dataset.view === 'atur') layarAtur(); });
function layarAtur() {
  const s = S.set;
  pasang('atur', `<div class="kosong"></div>
    <form class="panel" id="atur"><h1 style="font-size:28px">Pengaturan</h1><div class="gulir baru" style="align-content:start">
      <label>Nomor WA Ayah<small>Laporan teks langsung terbuka di chat Ayah. Nomornya hanya disimpan di perangkat ini.</small><input class="isian" id="hp" type="tel" inputmode="tel" autocomplete="off" placeholder="08..." value="${esc(s.hpAyah)}"></label>
      <div class="sisa"><label>Mobil, km per liter<input class="isian" id="kml" type="number" inputmode="decimal" min="1" max="60" step="0.1" required value="${s.kml}"></label><label>Bensin per liter (Rp)<input class="isian" id="harga" type="number" inputmode="numeric" min="1000" max="99999" required value="${s.harga}"></label></div>
      <div class="lurus"><div><b>Titik berangkat</b><span class="kecil">${esc(s.ns)}</span></div><button type="button" class="sm" data-a="rumah">Pakai lokasi saya</button></div>
      ${pasangApp ? '<div class="lurus"><div><b>Pasang di HP</b><span class="kecil">Muncul sebagai aplikasi di layar utama</span></div><button type="button" class="sm isi" data-a="pasang">Pasang</button></div>' : ''}
      <div class="lurus"><div><b>Mulai dari awal</b><span class="kecil">Hapus rute, catatan, dan foto di sini</span></div><button type="button" class="sm" data-a="reset">Reset</button></div>
    </div><div class="dua"><button class="btn">Simpan</button></div></form>`);
  lapis.clearLayers(); tandaiSaya();
  map.setView([S.set.lat, S.set.lng], 13, { animate: false });
  map.panBy(besar.matches ? [-tepiPanel() / 2, 0] : [0, map.getSize().y / 2 - 90], { animate: false });
}
isi.addEventListener('submit', (e) => {
  e.preventDefault();
  const hp = $('#hp').value.trim();
  if (hp && (noWa(hp).length < 10 || noWa(hp).length > 15)) { pesan('Nomor WA belum lengkap'); $('#hp').focus(); return; }
  Object.assign(S.set, { hpAyah: hp, kml: +$('#kml').value || 12, harga: +$('#harga').value || 10000 }); simpan(); ambilLagi = 0; ambilJarak(); pesan('Pengaturan tersimpan'); pergi('peta');
});
isi.addEventListener('input', (e) => {
  if (e.target.id === 'catatan') { V(layarDapur.id).catatan = e.target.value; simpan(); } });

const gps = () => new Promise((ok, no) => {
  if (!navigator.geolocation) return no(new Error('HP ini tidak mendukung GPS'));
  navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, akurasi: p.coords.accuracy }), (e) => no(new Error(e.code === 1 ? 'Izin lokasi ditolak. Izinkan lokasi di pengaturan browser' : 'Lokasi belum ditemukan. Nyalakan GPS lalu coba lagi')), { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
});

/* ---------- tombol ---------- */
const AKSI = {
  ...AKSI_BAWAAN, ...AKSI_DAFTAR, ...AKSI_HOTEL, ...AKSI_CARI,
  /* ambil versi aplikasi dan data terbaru; rute, catatan, dan antrean tetap tersimpan di HP */
  async segarkan() {
    if (!navigator.onLine) { pesan('Tidak ada internet, memakai data tersimpan'); return; }
    document.querySelectorAll('.segar').forEach((b) => { b.disabled = true; b.classList.add('putar'); });
    simpan(); try { sessionStorage.setItem('rute-segar', '1'); } catch (e) {}
    const reg = await navigator.serviceWorker?.getRegistration().catch(() => null);
    await Promise.race([Promise.allSettled([reg?.update()]), new Promise((ok) => setTimeout(ok, 2500))]);
    location.reload();
  },
  menu(v) {
    if (v === 'rute') return pergi(S.rute && dsRute().some((d) => !beres(d)) ? 'rute' : 'wilayah');
    if (v === 'rekap' && !S.rute) { pesan('Susun rute dulu, rekapnya muncul di sini'); return; }
    pergi(v);
  },
  laci() { geserLaci(laci.pos === 'penuh' ? 'tengah' : URUT[URUT.indexOf(laci.pos) - 1]); },
  seluruh() { petaDigeser = false; pasRute(true); },
  ke: (v) => pergi(v),
  buka: (v) => pergi('dapur/' + v),
  sorot: (v) => pilihDapur(v, true),
  zin: () => map.zoomIn(1), zout: () => map.zoomOut(1),
  wil: (v) => { wil = v; gulirDaftar = 0; segarDaftar = true; if ($('.daftar')) $('.daftar').scrollTop = 0; pilihan = null; if (pakaiLaci() && laci.pos === 'penuh') taruhLaci('tengah'); muatDapur(v === 'Semua' ? D : D.filter((d) => d.wilayah === v)); gambarPeta(); layarPeta(true); },
  async lokasi() { pesan('Mencari lokasi...'); saya = await gps(); const v = app.dataset.view; if (!BERLEMBAR.includes(v)) return; if (v === 'peta') { lihat(saya, 13); gambarPeta(); } else { gambarRute(v === 'rute'); petaDigeser = true; lihat(saya, 14); } pesan('Ini lokasimu sekarang'); },
  ikut() { S.ikut = !S.ikut; simpan(); layarWilayah(); },
  pilih: (v) => { S.pilih = S.pilih.includes(v) ? S.pilih.filter((x) => x !== v) : [...S.pilih, v]; simpan(); layarWilayah(); },
  susun() {
    const ds = S.pilih.flatMap(ikutRute); if (!ds.length) return;
    const rutin = ds.filter(beres).map((d) => d.id); rutin.forEach((id) => lembarBaru(id, 'rutin'));
    S.ikut = false; S.rute = { tgl: hariIni(), rutin }; S.rute.muat = catatMuatan(ds); hitungRute(urutkan(S.set, ds)); pergi('rute');
  },
  tugas: (v) => { const t = V(layarDapur.id).tugas; t[v] = !t[v]; simpan(); document.querySelectorAll('.tugas button').forEach((b) => b.dataset.v === v && b.setAttribute('aria-pressed', t[v])); },
  foto: () => $('#foto').click(),
  async hapusfoto(v) { await fotoHapus(+v); await muatFoto(layarDapur.id); if (!fotoKini.length) { V(layarDapur.id).tugas['Foto bukti'] = false; simpan(); layarDapur(cari(layarDapur.id)); } },
  async titik() {
    const id = layarDapur.id; pesan('Membaca GPS, tunggu sebentar...');
    const p = await gps();
    if (p.akurasi > 150) { pesan('GPS masih lemah (' + Math.round(p.akurasi) + ' m). ' + (besar.matches ? 'Simpan titik dari HP saat di lokasi' : 'Coba di luar ruangan')); return; }
    V(id).titik = p; simpan(); pesan('Titik tersimpan, akurasi ' + Math.round(p.akurasi) + ' m'); SUMBER.simpanTitik(id, p);
    if (S.rute?.ids.includes(id)) hitungRute(dsRute());
    if (app.dataset.view === 'dapur' && layarDapur.id === id) layarDapur(cari(id));
  },
  telp() { const d = cari(layarDapur.id); if (d.hp) location.href = 'tel:' + d.hp.replace(/[^\d+]/g, ''); else pesan(SUMBER.contoh ? 'Dapur contoh belum punya nomor' : 'Nomor HP belum diisi di Data SPPG'); },
  wak() { const d = cari(layarDapur.id); if (d.hp) window.open(linkWa(d.hp, ''), '_blank', 'noopener'); else pesan(SUMBER.contoh ? 'Dapur contoh belum punya nomor' : 'Nomor HP belum diisi di Data SPPG'); },
  tunda() { const id = layarDapur.id, ds = dsRute(), d = cari(id); const lain = ds.filter((x) => x !== d); if (!lain.some((x) => !beres(x))) { pesan('Ini dapur terakhir di rute'); return; } hitungRute([...lain, d]); pergi('rute'); pesan(d.nama + ' dipindah ke urutan terakhir'); },
  selesai() {
    const d = cari(layarDapur.id), v = V(d.id), kurang = tugasDari(d).filter((x) => !v.tugas[x]);
    if (!kurang.length) return AKSI.tetap();
    bukaLembar(`<h1 style="font-size:26px">Masih ada yang belum dicentang</h1><p>${kurang.map(esc).join(', ')}</p><div class="dua"><button class="btn garis" data-a="tutup">Cek lagi</button><button class="btn hijau" style="flex:1.4" data-a="tetap">Tetap selesai</button></div>`);
  },
  async tetap() {
    const d = cari(layarDapur.id), v = V(d.id), t = Date.now();
    const sv = servisnya(d);
    if (sv) {
      const cat = { id: t, t, masalah: sv.masalah, kerja: tugasDari(d).filter((x) => v.tugas[x] && x !== 'Foto bukti'), catatan: [sv.ket, v.catatan.trim()].filter(Boolean).join('. ') };
      Object.assign(v, { selesai: t, lapor: null, servis: sv, rid: t, rutin: !d.minta });
      if (S.rute?.rutin) S.rute.rutin = S.rute.rutin.filter((x) => x !== d.id);
      ubahRingkas(d, { jenis: 'servis', nilai: cat }); if (SUMBER.contoh) (S.contoh ||= {})[d.id] = { servis: d.servis, minta: null };
      simpan(); segarkanBar(); SUMBER.servis(d.id, cat); await lembarLapor(cari(d.id), true); return;
    }
    Object.assign(v, { selesai: t, lapor: null, asal: { status: d.status || 'proses', progres: d.progres || 0 } }); d.selesai = true; simpan(); segarkanBar();
    SUMBER.ubahStatus(d.id, 'selesai', 100, t);
    await lembarLapor(d, true);
  },
  batal() {
    if (V(layarDapur.id).servis) {
      const d = cari(layarDapur.id), v = V(d.id), m = v.rutin ? null : v.servis;
      if (v.rutin && S.rute?.ids.includes(d.id)) S.rute.rutin = [...(S.rute.rutin || []), d.id];
      ubahRingkas(d, { jenis: 'hapusservis', nilai: { id: v.rid, minta: m } }); if (SUMBER.contoh) (S.contoh ||= {})[d.id] = { servis: d.servis, minta: m };
      const rid = v.rid; v.selesai = v.lapor = v.servis = v.rid = null; if (m) v.tanda = m.t; simpan(); SUMBER.hapusServis(d.id, rid, m);
      segarkanBar(); layarDapur(cari(d.id)); pesan('Servis dibatalkan'); return;
    }
    const d = cari(layarDapur.id), v = V(d.id), asal = v.asal && v.asal.status !== 'selesai' ? v.asal : { status: 'proses', progres: 25 };
    v.selesai = v.lapor = null; d.selesai = false; simpan(); SUMBER.ubahStatus(d.id, asal.status, asal.progres, Date.now());
    segarkanBar(); layarDapur(cari(d.id)); pesan('Dapur kembali ke daftar menunggu');
  },
  buatservis() {
    bukaLembar(`<h1 style="font-size:26px">Apa masalahnya?</h1><div class="masalah">${Object.keys(SERVIS).map((x) => `<button class="chip" data-a="masalah" data-v="${x}" aria-pressed="${x === 'VPN putus'}">${x}</button>`).join('')}</div>
      <div><label class="sub" for="keluhan">Keluhan (boleh kosong)</label><textarea id="keluhan" maxlength="300" placeholder="Misalnya: mati sejak semalam"></textarea></div>
      <div class="dua"><button class="btn garis" data-a="tutup">Tidak jadi</button><button class="btn hijau" style="flex:1.5" data-a="simpanservis">Simpan servis</button></div>`);
  },
  masalah: (v) => lembar.querySelectorAll('[data-a=masalah]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)),
  simpanservis() {
    const d = cari(layarDapur.id), m = { masalah: lembar.querySelector('[data-a=masalah][aria-pressed=true]').dataset.v, ket: $('#keluhan').value.trim(), t: Date.now() };
    lembarBaru(d.id, m.t); d.minta = m; if (SUMBER.contoh) (S.contoh ||= {})[d.id] = { servis: d.servis, minta: m };
    simpan(); tutupLembar(); SUMBER.minta(d.id, m); segarkanBar(); layarDapur(cari(d.id)); pesan(d.nama + ' masuk daftar servis');
  },
  batalminta() {
    const d = cari(layarDapur.id); d.minta = null; if (SUMBER.contoh) (S.contoh ||= {})[d.id] = { servis: d.servis, minta: null };
    simpan(); SUMBER.minta(d.id, null); segarkanBar(); layarDapur(cari(d.id)); pesan('Servis dibatalkan');
  },
  lapor: () => lembarLapor(cari(layarDapur.id), false),
  tutup: () => tutupLembar(),
  lanjut: (v) => { tutupLembar(); pergi(v); },
  async kirimfoto() {
    salin(kirim.teks);
    try { await navigator.share({ files: kirim.files, text: kirim.teks }); tandaiLapor(); setelahKirim(); }
    catch (e) { if (e.name !== 'AbortError') pesan('Foto gagal dibagikan. Coba kirim teks saja'); }
  },
  kirimteks() { window.open(linkWa(S.set.hpAyah, kirim.teks), '_blank', 'noopener'); tandaiLapor(); if (!S.set.hpAyah) pesan('Isi nomor Ayah di Pengaturan supaya langsung ke chatnya'); if (!(besar.matches && kirim.files.length)) setelahKirim(); },
  unduh() { for (const f of kirim.files) { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000); } },
  kirimrekap() { window.open(linkWa(S.set.hpAyah, teksRekap()), '_blank', 'noopener'); },
  async rumah() { pesan('Mencari lokasi...'); const p = await gps(); Object.assign(S.set, { lat: p.lat, lng: p.lng, ns: 'Lokasi tersimpan dari GPS' }); simpan(); const e = document.activeElement; if (app.dataset.view === 'atur') { const el = [...document.querySelectorAll('#atur .kecil')][0]; if (el) el.textContent = S.set.ns; } pesan('Titik berangkat tersimpan'); },
  async pasang() { const p = pasangApp; if (!p) return; pasangApp = null; p.prompt(); await p.userChoice; layarAtur(); },
  reset() { bukaLembar('<h1 style="font-size:26px">Hapus semua catatan?</h1><p>Rute, checklist, catatan, dan foto di perangkat ini hilang dan tidak bisa dikembalikan. Isi Data SPPG tidak berubah, dan nomor Ayah tetap tersimpan.</p><div class="dua"><button class="btn garis" data-a="tutup">Tidak jadi</button><button class="btn" data-a="resetya">Hapus</button></div>'); },
  async resetya() { S = { ...structuredClone(AWAL), set: S.set, bawaan: S.bawaan }; simpan(); wil = 'Semua'; pilihan = null; await dbx('readwrite', (s) => s.clear()).catch(() => {}); tutupLembar(); if (SUMBER.contoh) SUMBER.mulai(dataMasuk); pergi('peta'); pesan('Semua catatan dihapus'); }
};
app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'), a = e.target.closest('a[href]'); if (!b || b.disabled || (a && b !== a && b.contains(a))) return;
  try { await AKSI[b.dataset.a](b.dataset.v); } catch (x) { pesan(x.message || 'Ada yang gagal, coba lagi'); }
});

/* ---------- mulai ---------- */
let sidik = '', pernah = false;
function dataMasuk(baru, langsung) {
  memuat = false; D = baru;
  if (SUMBER.contoh) D.forEach((d) => { const c = S.contoh?.[d.id]; if (c) Object.assign(d, c, { selesai: true }); else d.selesai = !!V(d.id).selesai; });
  else for (const d of D) {
    if (d.minta && V(d.id).tanda !== d.minta.t) lembarBaru(d.id, d.minta.t); /* servis baru, mungkin dari HP lain */
    const v = S.visit[d.id]; if (!v) continue;
    if (v.selesai && !d.selesai) v.selesai = v.lapor = null; /* dibatalkan dari Data BGN */
    if (v.titik && d.pasti && Math.hypot(v.titik.lat - d.lat, v.titik.lng - d.lng) > 1e-5) delete v.titik; /* titik diganti dari Data BGN */
  }
  if (S.rute) {
    const ids = (S.rute.ids || []).filter(cari);
    if (!ids.length || !S.rute.garis) S.rute = null; else if (ids.length !== S.rute.ids.length) hitungRute(ids.map(cari));
  }
  if (pilihan && !cari(pilihan)) pilihan = null; ambilJarak();
  simpan(); segarkanBar(); const k = $('#keadaan'); if (k) k.textContent = SUMBER.info;
  if (langsung) try { if (sessionStorage.getItem('rute-segar')) { sessionStorage.removeItem('rute-segar'); pesan('Data sudah yang terbaru'); } } catch (e) {}
  const s = JSON.stringify(D); if (s === sidik) return; const titikLama = sidik && JSON.parse(sidik); sidik = s;
  if (!pernah) { pernah = true; tampil.sudah = false; tampil(); return; }
  if (S.rute && titikLama) { const p = (l) => S.rute.ids.map((i) => { const d = l.find((x) => x.id === i); return d ? d.lat.toFixed(4) + d.lng.toFixed(4) : ''; }).join(); if (p(titikLama) !== p(D)) hitungRute(dsRute()); }
  if (!lembar.hidden) return;
  const v = app.dataset.view;
  if (v === 'peta') { gambarPeta(); layarPeta(true); if (pilihan) ambilGaris(cari(pilihan)); }
  else if (v === 'dapur') { const d = cari(layarDapur.id), l = titikLama && titikLama.find((x) => x.id === layarDapur.id); if (!d) pergi('peta'); else if (JSON.stringify(d) !== JSON.stringify(l) && document.activeElement?.id !== 'catatan') layarDapur(d); }
  else if (v !== 'atur') tampil();
}
if (!SUMBER.contoh) for (const k of Object.keys(S.visit)) if (k.startsWith('contoh-')) delete S.visit[k];
layarPeta(false); map.setView([-3.1, 115.05], 9, { animate: false });
SUMBER.mulai(dataMasuk, (t) => { memuat = false; pesan(t); if (!D.length && app.dataset.view === 'peta') layarPeta(true); });
let lebar;
besar.addEventListener('change', () => { if (!lembar.hidden) return; tampil.sudah = false; tampil(); });
addEventListener('resize', () => { clearTimeout(lebar); lebar = setTimeout(() => { map.invalidateSize({ animate: false }); taruhLensa(); taruhLaci(laci.pos, false); if (['rute', 'rekap'].includes(app.dataset.view)) gambarRute(app.dataset.view === 'rute'); }, 200); });
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js');
