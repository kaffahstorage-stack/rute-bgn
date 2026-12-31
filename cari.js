'use strict';
/* Kolom cari di atas peta: saran muncul selagi mengetik, lalu peta terbang ke SPPG yang dipilih. */
const elCari = document.querySelector('#pencarian'), inCari = document.querySelector('#caridapur'), usul = document.querySelector('#usul');
const PANJANG = { HSS: 'hulu sungai selatan', HST: 'hulu sungai tengah', HSU: 'hulu sungai utara' };
let cariAktif = false, kataCari = '', sorotCari = -1;
const rata = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();
/* selisih ketikan, supaya "kandagan" tetap ketemu "kandangan" */
function selisih(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9; let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; }
  return p[b.length];
}
const teksDapur = (d) => rata([d.nama, d.kepala, d.alamat, d.wilayah, NAMA_WIL[d.wilayah], PANJANG[d.wilayah], d.pc, d.owner].join(' ')) + ' ' + String(d.hp || '').replace(/\D/g, '');
function cariDapur(q) {
  const kata = rata(q).split(' ').filter(Boolean); if (!kata.length) return { l: [], mirip: false };
  const nilai = (d) => { const n = rata(d.nama), k = ' ' + n; return n.startsWith(kata.join(' ')) || n.startsWith('sppg ' + kata.join(' ')) ? 0 : kata.every((x) => k.includes(' ' + x)) ? 1 : kata.every((x) => n.includes(x)) ? 2 : 3; };
  const urut = (l) => l.map((d) => [nilai(d), jarakKe(d).km, d]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  const pas = D.filter((d) => { const t = teksDapur(d); return kata.every((x) => t.includes(x)); }); if (pas.length) return { l: urut(pas), mirip: false };
  return { l: urut(D.filter((d) => { const t = teksDapur(d).split(' '); return kata.every((x) => t.some((y) => y.includes(x) || (x.length > 3 && selisih(x, y) <= (x.length > 6 ? 2 : 1)))); })), mirip: true };
}
function tandai(s) {
  const k = rata(kataCari).split(' ').filter(Boolean); if (!k.length) return esc(s);
  return String(s).split(new RegExp('(' + k.sort((a, b) => b.length - a.length).join('|') + ')', 'i')).map((x, i) => i % 2 ? `<mark>${esc(x)}</mark>` : esc(x)).join('');
}
const riwayatCari = () => { try { return (JSON.parse(localStorage.getItem(KUNCI + '-cari')) || []).map(cari).filter(Boolean); } catch (e) { return []; } };
function barisCari(d, lama) {
  const s = servisnya(d), ket = [d.kepala, NAMA_WIL[d.wilayah] || d.wilayah].filter(Boolean), k = rata(kataCari).split(' ').filter(Boolean);
  /* kalau yang cocok ada di alamat, alamatnya yang ditampilkan */
  const kecil = k.length && d.alamat && !k.every((x) => rata(d.nama + ' ' + ket.join(' ')).includes(x)) ? d.alamat : ket.join(', ');
  return `<button type="button" class="ush" role="option" aria-selected="false" data-a="pilihcari" data-v="${esc(d.id)}"><i class="${s ? 'servis' : beres(d) ? 'sudah' : 'tunggu'}">${IK(lama ? '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.300l3.500 2"/>' : G.pin)}</i><span><b>${tandai(d.nama)}</b><small>${tandai(kecil)}</small></span><em>${teksKm(d)}</em></button>`;
}
function isiUsul() {
  let h = ''; const q = rata(kataCari);
  if (!D.length) h = `<p class="nihil">${memuat ? 'Memuat data dapur' : 'Data dapur belum ada, cek internet'}</p>`;
  else if (!q) {
    const r = riwayatCari(), dekat = D.filter((d) => !r.includes(d)).sort((a, b) => jarakKe(a).km - jarakKe(b).km).slice(0, 6);
    h = (r.length ? `<h2>Terakhir dicari</h2>${r.map((d) => barisCari(d, true)).join('')}` : '') + (dekat.length ? `<h2>Paling dekat ${dariMana()}</h2>${dekat.map((d) => barisCari(d)).join('')}` : '');
  } else {
    const w = wilAda().filter((x) => (' ' + rata([x, NAMA_WIL[x], PANJANG[x]].join(' '))).includes(' ' + q)), { l, mirip } = cariDapur(kataCari);
    h = w.map((x) => `<button type="button" class="ush" role="option" aria-selected="false" data-a="wilcari" data-v="${x}"><i class="wil">${IK('<path d="M3 6l6-2.500 6 2.500 6-2.500v14L15 20l-6-2.500L3 20zM9 3.500v14M15 6v14"/>')}</i><span><b>${tandai(NAMA_WIL[x] || x)}</b><small>Lihat semua SPPG di wilayah ini</small></span><em>${D.filter((d) => d.wilayah === x).length} SPPG</em></button>`).join('')
      + (mirip && l.length ? '<h2>Mungkin maksudnya</h2>' : '') + l.slice(0, 30).map((d) => barisCari(d)).join('');
    if (!h) h = `<p class="nihil">Tidak ada SPPG yang cocok dengan "${esc(kataCari.trim())}"</p>`;
  }
  usul.innerHTML = h; sorotCari = -1; inCari.removeAttribute('aria-activedescendant');
}
function sorotUsul(i) {
  const l = [...usul.querySelectorAll('.ush')]; if (!l.length) return; sorotCari = (i + l.length) % l.length;
  l.forEach((b, k) => { b.id = 'usul-' + k; b.setAttribute('aria-selected', k === sorotCari); }); l[sorotCari].scrollIntoView({ block: 'nearest' }); inCari.setAttribute('aria-activedescendant', 'usul-' + sorotCari);
}
/* isi kolom mengikuti SPPG yang sedang dibuka */
function samakanCari() {
  if (cariAktif) { if (!kataCari) isiUsul(); return; }
  const d = pilihan && cari(pilihan); inCari.value = d ? d.nama : ''; elCari.classList.toggle('berisi', !!d);
}
function bukaCari() {
  if (cariAktif) return; cariAktif = true; kataCari = ''; elCari.classList.add('aktif'); usul.hidden = false; inCari.setAttribute('aria-expanded', 'true'); inCari.select(); isiUsul(); usul.scrollTop = 0;
  if (!besar.matches) { const st = { ...history.state, cari: 1 }; if (history.state?.rinci) history.replaceState(st, ''); else history.pushState(st, ''); } /* tombol kembali HP menutup pencarian */
}
function tutupCari() { if (!cariAktif) return; cariAktif = false; elCari.classList.remove('aktif'); usul.hidden = true; inCari.setAttribute('aria-expanded', 'false'); inCari.blur(); samakanCari(); }
function batalCari() {
  const s = history.state; tutupCari();
  if (s?.cari) { if (s.rinci) history.replaceState({ rinci: 1 }, ''); else history.back(); }
}
inCari.addEventListener('focus', bukaCari); inCari.addEventListener('click', bukaCari);
inCari.addEventListener('input', () => { bukaCari(); kataCari = inCari.value; elCari.classList.toggle('berisi', !!kataCari); isiUsul(); usul.scrollTop = 0; });
inCari.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); bukaCari(); sorotUsul(e.key === 'ArrowDown' ? sorotCari + 1 : sorotCari < 0 ? -1 : sorotCari - 1); }
});
elCari.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); batalCari(); } });
elCari.addEventListener('submit', (e) => { e.preventDefault(); if (cariAktif && (rata(kataCari) || sorotCari >= 0)) usul.querySelectorAll('.ush')[Math.max(0, sorotCari)]?.click(); });
addEventListener('popstate', () => { if (cariAktif && !history.state?.cari) tutupCari(); });
document.addEventListener('pointerdown', (e) => { if (cariAktif && besar.matches && !elCari.contains(e.target)) tutupCari(); });

const AKSI_CARI = {
  caribalik() { if (cariAktif) batalCari(); else inCari.focus(); },
  caribersih() { if (cariAktif) { inCari.value = kataCari = ''; elCari.classList.remove('berisi'); isiUsul(); inCari.focus(); } else tutupPilihan(true); },
  pilihcari(v) {
    try { localStorage.setItem(KUNCI + '-cari', JSON.stringify([v, ...riwayatCari().map((d) => d.id).filter((x) => x !== v)].slice(0, 5))); } catch (e) {}
    if (history.state?.cari) history.replaceState({ rinci: 1 }, ''); tutupCari(); pilihDapur(v, true);
  },
  wilcari(v) { batalCari(); bukaSisi(); AKSI.wil(v); if (pakaiLaci()) geserLaci('tengah'); muatDapur(D.filter((d) => d.wilayah === v)); const c = document.querySelector('.chip[aria-pressed=true]'); if (c) c.parentElement.scrollLeft = c.offsetLeft - 90; },
  /* tombol panah: tutup atau munculkan daftar supaya petanya luas */
  lipat() { geserLaci(laci.pos === 'tutup' ? 'tengah' : 'tutup'); },
  lipatsisi() { if (app.dataset.sisi) bukaSisi(); else { app.dataset.sisi = 'tutup'; sisiBerubah(); } }
};
function sisiBerubah() {
  const t = !!app.dataset.sisi, b = document.querySelector('#lipatsisi'); b.setAttribute('aria-expanded', !t); b.setAttribute('aria-label', t ? 'Munculkan daftar' : 'Tutup daftar'); b.title = t ? 'Munculkan daftar' : 'Tutup daftar';
  if (!petaDigeser && ['rute', 'rekap'].includes(app.dataset.view)) pasRute(true);
}
function bukaSisi() { if (!app.dataset.sisi) return; delete app.dataset.sisi; sisiBerubah(); }
