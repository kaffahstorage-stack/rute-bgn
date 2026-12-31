'use strict';
/* Daftar SPPG di layar Peta: kartu, pencarian, rincian, dan jarak dari titik berangkat. */
const IK = (d, w = 22) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const G = {
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>', telp: '<path d="M5 3.5h4l1.5 5-2.300 1.7a13 13 0 0 0 5.600 5.600l1.7-2.300 5 1.5v4a2 2 0 0 1-2.200 2A17.5 17.5 0 0 1 3 5.7a2 2 0 0 1 2-2.200z"/>',
  wa: '<path d="M4 20l1.300-4.200A8.300 8.300 0 1 1 8.5 19z"/><path d="M9 9.5c.3 2.7 2.7 5 5.5 5.5"/>', pin: '<path d="M12 21.5c-4-5-7-8-7-12a7 7 0 0 1 14 0c0 4-3 7-7 12z"/><circle cx="12" cy="9.5" r="2.5"/>', pc: '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M8.5 20h7M12 16v4"/>',
  tgl: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/>', surat: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>', catat: '<path d="M6 3.5h9l4 4v13H6zM9.5 11.5h6M9.5 15.5h6"/>', servis: '<path d="M14.5 6.5a4 4 0 0 1 5-1.5l-2.7 2.7 1.5 1.5L21 6.5a4.300 4.300 0 0 1-6 5L7.5 19a2.1 2.1 0 0 1-3-3L12 8.5a4 4 0 0 1 2.5-2z"/>',
  cari: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', silang: '<path d="M6 6l12 12M18 6L6 18"/>', maju: '<path d="M9 5l7 7-7 7"/>', salin: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>'
};

/* ---------- jarak lewat jalan ---------- */
let J = {}; try { J = JSON.parse(localStorage.getItem('rute-jarak-1')) || {}; } catch (e) {}
const asalKunci = () => (+S.set.lat).toFixed(3) + ',' + (+S.set.lng).toFixed(3);
const kunciJarak = (t) => asalKunci() + '>' + t.lat.toFixed(4) + ',' + t.lng.toFixed(4);
/* sebelum hitungan jalan datang, pakai garis lurus dikali 1,35 dan rata-rata 40 km per jam */
function jarakKe(d) {
  const t = titik(d), j = J[kunciJarak(t)], km = j ? j[0] : jarak(S.set, t) * 1.35;
  return { km, mnt: j ? j[1] : km / 40 * 60, kira: !j || !t.pasti };
}
const teksKm = (d) => { const j = jarakKe(d); return (j.kira ? '± ' : '') + kmTeks(j.km); };
function teksWaktu(m) { m = Math.max(5, Math.round(m / 5) * 5); return m < 60 ? m + ' menit' : Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + m % 60 + ' menit' : ''); }
const dariMana = () => S.set.ns === 'Banjarbaru' ? 'dari Banjarbaru' : 'dari titik berangkat';
let ambilSibuk = false, ambilLagi = 0;
async function ambilJarak() {
  if (ambilSibuk || !navigator.onLine || Date.now() < ambilLagi) return;
  const perlu = [...new Map(D.map(titik).filter((t) => !J[kunciJarak(t)]).map((t) => [kunciJarak(t), t])).entries()].slice(0, 90); if (!perlu.length) return;
  ambilSibuk = true; ambilLagi = Date.now() + 60000; const henti = new AbortController(), jt = setTimeout(() => henti.abort(), 15000);
  try {
    const u = 'https://router.project-osrm.org/table/v1/driving/' + [S.set, ...perlu.map((x) => x[1])].map((p) => (+p.lng).toFixed(5) + ',' + (+p.lat).toFixed(5)).join(';') + '?sources=0&annotations=duration,distance';
    const j = await (await fetch(u, { signal: henti.signal })).json(); if (j.code !== 'Ok' || !j.distances) return;
    const asal = asalKunci() + '>'; for (const k of Object.keys(J)) if (!k.startsWith(asal)) delete J[k];
    perlu.forEach(([k], i) => { const m = j.distances[0][i + 1], s = j.durations[0][i + 1]; if (m != null && s != null) J[k] = [Math.round(m / 100) / 10, Math.round(s / 60)]; });
    ambilLagi = 0; try { localStorage.setItem('rute-jarak-1', JSON.stringify(J)); } catch (e) {}
    if (app.dataset.view === 'peta' && lembar.hidden) layarPeta(true);
  } catch (e) {} finally { clearTimeout(jt); ambilSibuk = false; }
}
/* garis jalan dari titik berangkat ke dapur yang dipilih */
const garisKe = new Map();
async function ambilGaris(d) {
  const t = titik(d), k = kunciJarak(t); if (d.kasar || garisKe.has(k) || !navigator.onLine) return;
  try {
    const j = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${(+S.set.lng).toFixed(5)},${(+S.set.lat).toFixed(5)};${t.lng.toFixed(5)},${t.lat.toFixed(5)}?overview=simplified&geometries=geojson`)).json();
    if (j.code !== 'Ok') return; garisKe.set(k, j.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]));
    if (pilihan === d.id && app.dataset.view === 'peta') gambarPeta();
  } catch (e) {}
}
function gambarPilihan() {
  const d = pilihan && cari(pilihan); if (!d) return; const t = titik(d), g = garisKe.get(kunciJarak(t));
  if (g) { L.polyline(g, { color: '#0c1a10', opacity: .5, weight: 11, interactive: false }).addTo(lapis); L.polyline(g, { color: '#ffcb1f', weight: 5, interactive: false }).addTo(lapis); L.polyline(g, { color: '#16201b', weight: 2, dashArray: '7 9', className: 'alir', interactive: false }).addTo(lapis); }
  gambarHotel(d);
  if (map.getZoom() < 11) L.marker(t, { zIndexOffset: 2000, title: d.nama, icon: ikon('pin aktif', `<div class="dalam">${pinSvg(t.pasti, true, beres(d))}<span class="tag">${esc(d.nama)}</span></div>`) }).addTo(lapis);
}

/* ---------- pilih dan tutup rincian ---------- */
let teksCari = '', gulirDaftar = 0, segarDaftar = true;
function pilihDapur(id, dariDaftar) {
  const d = cari(id); if (!d) return; pilihan = id;
  if (!history.state?.rinci) history.pushState({ rinci: 1 }, ''); /* tombol kembali HP menutup rincian */
  layarPeta(true); if (pakaiLaci()) geserLaci('tengah');
  if (dariDaftar) { const t = titik(d); if (d.kasar) lihat(t, 11); else map.fitBounds([[S.set.lat, S.set.lng], [t.lat, t.lng]], { ...ruang(56, 76), maxZoom: 15, animate: geser() }); }
  gambarPeta(); ambilGaris(d);
}
function tutupPilihan(kembali) { if (!pilihan) return; if (kembali && history.state?.rinci) { history.back(); return; } pilihan = null; gambarPeta(); layarPeta(true); }
addEventListener('popstate', () => { if (pilihan && !history.state?.rinci && app.dataset.view === 'peta' && !location.hash.startsWith('#dapur')) { pilihan = null; gambarPeta(); layarPeta(true); } });

/* ---------- daftar ---------- */
function kartuDapur(d, i) {
  const s = servisnya(d), jenis = s ? 'servis' : beres(d) ? 'sudah' : 'tunggu', st = s ? 'Servis: ' + s.masalah : beres(d) ? 'Selesai' + (kapan(d) ? ' ' + kapan(d) : '') : d.ket;
  return `<button class="kd ${jenis}" data-a="sorot" data-v="${esc(d.id)}" ${segarDaftar ? `style="animation-delay:${Math.min(i, 9) * 45}ms"` : ''}><i>${s ? IK(G.servis) : beres(d) ? CENTANG : IK(G.pc)}</i>
    <span><b>${esc(d.nama)}</b><small>${d.kepala ? esc(d.kepala) : 'Kepala SPPG belum diisi'}</small><u>${esc(st)}</u></span><em><b>${teksKm(d)}</b>${teksWaktu(jarakKe(d).mnt)}</em>${IK(G.maju, 18)}</button>`;
}
function hasilDaftar() {
  const q = teksCari.trim().toLowerCase(), dekat = (a, b) => jarakKe(a).km - jarakKe(b).km;
  const l = D.filter((d) => (wil === 'Semua' || d.wilayah === wil) && (!q || [d.nama, d.kepala, d.alamat, d.wilayah, NAMA_WIL[d.wilayah], d.pc, d.owner].join(' ').toLowerCase().includes(q))).sort(dekat);
  if (!D.length) return ''; if (!l.length) return `<p class="nihil">${q ? 'Tidak ada SPPG yang cocok dengan "' + esc(teksCari.trim()) + '"' : 'Belum ada SPPG di wilayah ini'}</p>`;
  const tunggu = l.filter((d) => !beres(d)), sudah = l.filter(beres), kel = tunggu.length ? [['Perlu dikunjungi', tunggu]] : [];
  if (wil === 'Semua') for (const w of wilAda()) { const x = sudah.filter((d) => d.wilayah === w); if (x.length) kel.push([NAMA_WIL[w] || w, x]); } else if (sudah.length) kel.push(['Sudah selesai', sudah]);
  let i = 0; return kel.map(([n, x]) => `<h2>${esc(n)}<span>${x.length}</span></h2>${x.map((d) => kartuDapur(d, i++)).join('')}`).join('');
}
const NAMA_WIL = { HSS: 'HSS, Kandangan', HST: 'HST, Barabai', HSU: 'HSU, Amuntai', Tapin: 'Tapin, Rantau', Lainnya: 'Wilayah belum diketahui' };
const isiDaftar = () => `<div class="daftar ${segarDaftar ? 'segarkan' : ''}"><label class="cari">${IK(G.cari)}<input id="caridapur" type="search" enterkeyhint="search" autocomplete="off" placeholder="Cari SPPG, kepala, atau alamat" aria-label="Cari SPPG" value="${esc(teksCari)}"></label><div id="hasil">${hasilDaftar()}</div></div>`;

/* ---------- rincian satu SPPG ---------- */
const nomorRapi = (h) => { const n = String(h).replace(/[^\d+]/g, '').replace(/^\+?62/, '0'); return n.length >= 9 ? n.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3') : String(h); };
const tglRapi = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
function kepalaRinci(d) {
  const s = servisnya(d), st = s ? 'Servis: ' + s.masalah : beres(d) ? 'Sudah selesai' : d.ket;
  return `<div class="puncak rk"><div class="info"><b>${esc(d.nama)}</b><span>${esc(NAMA_WIL[d.wilayah] || d.wilayah)}<em class="sth"> · ${esc(st)}</em></span></div><button class="ikon tutupr" data-a="tutuprinci" aria-label="Tutup rincian">${IK(G.silang)}</button>
    <div class="aksi"><button class="btn" data-a="buka" data-v="${esc(d.id)}">Buka</button><a class="btn hijau" href="${esc(linkMaps(d))}" target="_blank" rel="noopener">${KIRIM}Rute</a>${d.hp ? `<a class="btn garis" href="tel:${esc(d.hp.replace(/[^\d+]/g, ''))}" aria-label="Telepon kepala SPPG">${IK(G.telp)}</a><a class="btn garis" href="${esc(linkWa(d.hp, ''))}" target="_blank" rel="noopener" aria-label="WhatsApp kepala SPPG">${IK(G.wa)}</a>` : ''}</div>
    <p class="statusr ${s ? 'servis' : beres(d) ? 'sudah' : 'tunggu'}">${esc(st)}</p></div>`;
}
function isiRinci(d) {
  const j = jarakKe(d), t = titik(d), brs = (ik, n, v, salinan) => v ? `<div class="brs"><i>${IK(G[ik])}</i><div><small>${n}</small><b>${esc(v)}</b></div>${salinan ? `<button data-a="salinisi" data-v="${esc(v)}" aria-label="Salin ${n.toLowerCase()}">${IK(G.salin, 20)}</button>` : ''}</div>` : `<div class="brs kosongb"><i>${IK(G[ik])}</i><div><small>${n}</small><b>Belum diisi di Data SPPG</b></div></div>`, ada = (ik, n, v, c) => v ? brs(ik, n, v, c) : '';
  const [y, b, h] = (d.jadwal || '').split('-').map(Number), sv = (d.servis || [])[0];
  return `<div class="daftar rinci"><div class="petak"><div><b>${teksKm(d)}</b><span>${dariMana()}</span></div><div><b>${teksWaktu(j.mnt).replace(' jam', 'j').replace(/(\d+j \d+) menit/, '$1m')}</b><span>perkiraan jalan</span></div><div><b>${rp(bensin(j.km * 2))}</b><span>bensin PP</span></div></div>
    ${t.pasti ? '' : `<p class="ingat">${d.kasar ? 'Titiknya belum diketahui, jadi jaraknya dihitung ke pusat wilayah.' : 'Titiknya perkiraan dari alamat, jadi jaraknya bisa meleset.'}</p>`}
    <div class="kartu rk2">${brs('orang', 'Kepala SPPG', d.kepala, true)}${brs('telp', 'Nomor HP kepala SPPG', d.hp && nomorRapi(d.hp), true)}${ada('orang', 'Owner', d.owner, true)}${ada('telp', 'Nomor HP owner', d.hpOwner && nomorRapi(d.hpOwner), true)}${ada('surat', 'Email', d.email, true)}</div>
    <div class="kartu rk2">${brs('pin', 'Alamat', d.alamat, true)}${brs('pc', 'PC server', d.pc)}${ada('tgl', 'Jadwal', h ? tglRapi(new Date(y, b - 1, h)) : '')}${ada('tgl', 'Selesai dipasang', d.selesai && d.doneAt ? tglRapi(d.doneAt) : '')}${ada('catat', 'Catatan', d.catatan)}${ada('servis', 'Servis terakhir', sv && sv.masalah + ', ' + tglRapi(sv.t))}</div>
    ${isiHotel(d)}
    ${beres(d) ? `<div class="dua bagir"><button class="btn garis" data-a="bagikandari" data-v="${esc(d.id)}">Bagikan ke status</button></div>` : ''}</div>`;
}
const AKSI_DAFTAR = {
  tutuprinci: () => tutupPilihan(true),
  salinisi(v) { salin(v); pesan('Disalin: ' + v); },
  bagikandari(v) { layarDapur.id = v; return AKSI.bagikan(); }
};
