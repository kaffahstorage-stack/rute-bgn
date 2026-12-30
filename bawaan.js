'use strict';
/* Daftar bawaan sebelum berangkat, disusun dari pekerjaan semua dapur di rute.
   per 'dapur' = satu untuk tiap dapur yang membutuhkan, per 'jalan' = cukup satu sekali jalan. */
const PASANG = 'Pasang PC dan VPN';
const BARANG = [
  { id: 'pc', nama: 'PC server', per: 'dapur', grup: 'Untuk dapur', untuk: [PASANG] },
  { id: 'power', nama: 'Kabel power PC', per: 'dapur', grup: 'Untuk dapur', untuk: [PASANG] },
  { id: 'lan', nama: 'Kabel LAN', per: 'dapur', grup: 'Untuk dapur', untuk: [PASANG, 'Internet bermasalah', 'Kamera tidak masuk'] },
  { id: 'berita', nama: 'Lembar Berita Acara', per: 'dapur', grup: 'Untuk dapur', untuk: [PASANG, 'Ambil Berita Acara'] },
  { id: 'psu', nama: 'Power supply cadangan', per: 'jalan', grup: 'Untuk dapur', untuk: ['PC mati'] },
  { id: 'ram', nama: 'RAM cadangan', per: 'jalan', grup: 'Untuk dapur', untuk: ['PC mati'] },
  { id: 'flashdisk', nama: 'Flashdisk Ubuntu', per: 'jalan', grup: 'Alat kerja', untuk: [PASANG, 'VPN putus', 'PC mati', 'Cek VPN', 'Lainnya'] },
  { id: 'keyboard', nama: 'Keyboard dan mouse', per: 'jalan', grup: 'Alat kerja', untuk: [PASANG, 'VPN putus', 'PC mati', 'Kamera tidak masuk', 'Cek rutin', 'Cek VPN', 'Lainnya'] },
  { id: 'monitor', nama: 'Monitor dan kabelnya', per: 'jalan', grup: 'Alat kerja', untuk: [PASANG, 'VPN putus', 'PC mati', 'Kamera tidak masuk', 'Cek VPN', 'Lainnya'] },
  { id: 'obeng', nama: 'Set obeng', per: 'jalan', grup: 'Alat kerja', untuk: [PASANG, 'PC mati', 'Lainnya'] },
  { id: 'stopkontak', nama: 'Stop kontak', per: 'jalan', grup: 'Alat kerja', untuk: [PASANG] },
  { id: 'tang', nama: 'Tang crimping dan konektor LAN', per: 'jalan', grup: 'Alat kerja', untuk: ['Internet bermasalah', 'Kamera tidak masuk'] },
  { id: 'kuas', nama: 'Kuas pembersih', per: 'jalan', grup: 'Alat kerja', untuk: ['PC mati', 'Cek rutin'] },
  { id: 'laptop', nama: 'Laptop dan charger', per: 'jalan', grup: 'Pribadi' },
  { id: 'hp', nama: 'Charger HP atau power bank', per: 'jalan', grup: 'Pribadi' }
];
const kerjaRute = (d) => servisnya(d)?.masalah || d.kerja;
/* pekerjaan dicatat saat rute disusun, supaya jumlahnya tidak berkurang ketika dapur selesai */
const catatMuatan = (ds) => ds.map((d) => ({ id: d.id, k: kerjaRute(d) }));
function daftarBawaan() {
  const u = S.bawaan || {}, muat = (S.rute.muat || catatMuatan(dsRute())).map((m) => ({ d: cari(m.id), k: m.k })).filter((m) => m.d);
  const semua = [...BARANG.filter((b) => !(u.hapus || []).includes(b.id)), ...(u.tambah || []).map((b) => ({ ...b, grup: 'Tambahan' }))];
  return semua.map((b) => { const perlu = b.untuk ? muat.filter((m) => b.untuk.includes(m.k)) : muat; return { ...b, perlu, n: b.per === 'dapur' ? perlu.length : 1, siap: !!S.rute.bawa?.[b.id] }; }).filter((b) => b.perlu.length);
}
function rinciBarang(b) {
  if (b.id === 'pc') return b.perlu.map((m) => (m.d.pc ? m.d.pc : 'PC belum dipilih') + ' untuk ' + m.d.nama);
  if (!b.untuk || (b.per === 'jalan' && b.grup === 'Alat kerja')) return [];
  const n = b.perlu.map((m) => m.d.nama); return [n.slice(0, 3).join(', ') + (n.length > 3 ? ', dan ' + (n.length - 3) + ' lainnya' : '')];
}
function kartuBawaan() {
  const l = daftarBawaan(), n = l.filter((b) => b.siap).length, ok = n === l.length;
  if (!l.length || dsRute().every(beres)) return '';
  return `<button class="bawaan ${ok ? 'siap' : ''}" id="kartuBawaan" data-a="bawaan"><i>${ok ? CENTANG : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h16v12H4zM9 8V4h6v4M4 13h16"/></svg>'}</i><span><b>Daftar bawaan</b>${ok ? 'Semua barang sudah siap' : n ? l.length - n + ' barang lagi belum siap' : 'Cek ' + l.length + ' barang sebelum berangkat'}</span><em>${n}/${l.length}</em></button>`;
}
let ubahBawaan = false;
function isiBawaan() {
  const l = daftarBawaan(), n = l.filter((b) => b.siap).length, grup = [...new Set(l.map((b) => b.grup))], u = S.bawaan || {};
  return `<div class="lurus"><div><h1 style="font-size:26px">Daftar bawaan</h1><span class="kecil">Untuk ${dsRute().length} dapur di rute ini</span></div><button class="sm" data-a="tutup">Tutup</button></div>
    <div class="maju"><i><i style="width:${l.length ? n / l.length * 100 : 0}%"></i></i>${n} dari ${l.length} siap</div>
    ${grup.map((g) => `<div><span class="sub">${g}</span><div class="kartu barang">${l.filter((b) => b.grup === g).map((b) => `<div class="satub"><button data-a="siap" data-v="${esc(b.id)}" aria-pressed="${b.siap}"><i class="kotak">${CENTANG}</i><span><b>${esc(b.nama)}</b>${rinciBarang(b).map((r) => `<small>${esc(r)}</small>`).join('')}</span>${b.n > 1 ? `<em>${b.n} buah</em>` : ''}</button>${ubahBawaan ? `<button class="buang" data-a="buangbarang" data-v="${esc(b.id)}" aria-label="Hapus ${esc(b.nama)}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button>` : ''}</div>`).join('')}</div></div>`).join('')}
    ${ubahBawaan ? `<div><label class="sub" for="barangbaru">Tambah barang</label><input class="isian" id="barangbaru" maxlength="40" autocomplete="off" placeholder="Misalnya: kabel HDMI"><div class="pilihan" style="justify-content:flex-start;margin-top:10px"><button class="chip" data-a="perbarang" data-v="jalan" aria-pressed="true">Satu sekali jalan</button><button class="chip" data-a="perbarang" data-v="dapur" aria-pressed="false">Satu tiap dapur</button></div></div>
      <div class="dua"><button class="btn garis" data-a="tambahbarang">Tambahkan</button><button class="btn hijau" data-a="ubahbawaan">Selesai</button></div>${(u.hapus || []).length ? '<div class="dua"><button class="btn garis" data-a="kembalikan">Kembalikan barang yang dihapus</button></div>' : ''}`
      : '<div class="dua"><button class="btn garis" data-a="ubahbawaan">Ubah daftar</button><button class="btn wa" data-a="kirimbawaan">Kirim ke Ayah</button></div>'}`;
}
function segarkanBawaan() {
  const p = lembar.querySelector('.panel'); if (p) { const y = p.scrollTop; p.innerHTML = isiBawaan(); p.scrollTop = y; }
  const k = $('#kartuBawaan'); if (k) k.outerHTML = kartuBawaan();
}
const AKSI_BAWAAN = {
  bawaan() { ubahBawaan = false; bukaLembar(isiBawaan()); },
  siap(v) {
    const b = (S.rute.bawa ||= {}); if (b[v]) delete b[v]; else b[v] = true; simpan(); segarkanBawaan();
    lembar.querySelector(`[data-a=siap][data-v="${CSS.escape(v)}"]`)?.focus({ preventScroll: true });
    if (b[v] && daftarBawaan().every((x) => x.siap)) pesan('Semua barang siap, hati-hati di jalan');
  },
  ubahbawaan() { ubahBawaan = !ubahBawaan; segarkanBawaan(); },
  perbarang: (v) => lembar.querySelectorAll('[data-a=perbarang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)),
  tambahbarang() {
    const nama = $('#barangbaru').value.trim().replace(/\s+/g, ' '); if (!nama) { pesan('Tulis dulu nama barangnya'); $('#barangbaru').focus(); return; }
    if (daftarBawaan().some((b) => b.nama.toLowerCase() === nama.toLowerCase())) { pesan(nama + ' sudah ada di daftar'); return; }
    const per = lembar.querySelector('[data-a=perbarang][aria-pressed=true]').dataset.v;
    (S.bawaan ||= {}).tambah = [...(S.bawaan.tambah || []), { id: 't' + Date.now(), nama, per }]; simpan(); segarkanBawaan(); pesan(nama + ' ditambahkan');
  },
  buangbarang(v) {
    const u = (S.bawaan ||= {}); if (v.startsWith('t') && (u.tambah || []).some((b) => b.id === v)) u.tambah = u.tambah.filter((b) => b.id !== v); else u.hapus = [...(u.hapus || []), v];
    simpan(); segarkanBawaan();
  },
  kembalikan() { S.bawaan.hapus = []; simpan(); segarkanBawaan(); },
  kirimbawaan() {
    const l = daftarBawaan(), t = [`*Daftar bawaan ${tglPanjang()}*`, `Rute: ${namaRute()}`];
    for (const g of new Set(l.map((b) => b.grup))) { t.push('', `*${g}*`); for (const b of l.filter((x) => x.grup === g)) { t.push(`${b.siap ? '✅' : '⬜'} ${b.nama}${b.n > 1 ? ' (' + b.n + ' buah)' : ''}`); if (b.id === 'pc') rinciBarang(b).forEach((r) => t.push('   - ' + r)); } }
    window.open(linkWa(S.set.hpAyah, t.join('\n')), '_blank', 'noopener');
  }
};
