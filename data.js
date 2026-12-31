/* SUMBER DATA: Firebase Data SPPG (dokumen tim/sppg-data), sama dengan aplikasi Data BGN.
   Buka dengan ?contoh di akhir alamat untuk memakai data contoh.
   Repo ini publik: jangan menulis nama kepala, nomor HP, atau alamat asli di sini. */

const WILAYAH = {
  Banjarbaru:     { arah: 'Dekat rumah', c: [-3.442, 114.832] },
  Banjarmasin:    { arah: 'Arah barat', c: [-3.319, 114.592] },
  Gambut:         { arah: 'Arah barat', c: [-3.40, 114.68] },
  'Barito Kuala': { arah: 'Arah barat', c: [-3.05, 114.68] },
  Pelaihari:      { arah: 'Arah selatan', c: [-3.80, 114.77] },
  'Tanah Bumbu':  { arah: 'Arah selatan', c: [-3.45, 115.95] },
  Kotabaru:       { arah: 'Arah selatan', c: [-3.24, 116.22] },
  Martapura:      { arah: 'Arah utara, satu jalur', c: [-3.411, 114.85] },
  Tapin:          { arah: 'Arah utara, satu jalur', c: [-2.934, 115.15] },
  HSS:            { arah: 'Arah utara, satu jalur', c: [-2.783, 115.267] },
  HST:            { arah: 'Arah utara, satu jalur', c: [-2.583, 115.383] },
  HSU:            { arah: 'Arah utara, satu jalur', c: [-2.418, 115.249] },
  Balangan:       { arah: 'Arah utara, satu jalur', c: [-2.33, 115.47] },
  Tabalong:       { arah: 'Arah utara, satu jalur', c: [-2.17, 115.38] },
  Lainnya:        { arah: 'Belum diketahui', c: [-3.442, 114.832] }
};
/* wilayah ditebak dari nama dan alamat, urutannya penting */
const POLA = [
  ['Barito Kuala', /barito kuala|batola|marabahan|anjir|tamban|wanaraya|belawang|mandastana|kuripan|rantau badauh/],
  ['Banjarbaru', /banjarbaru|landasan ulin|liang anggang|cempaka|guntung|\bgt\.? ?(manggis|payung)|syamsudin noor|loktabat|mentaos|sungai besar|kemuning|sungai ulin/],
  ['Banjarmasin', /banjarmasin|kelayan|pekapuran|alalak|teluk tiram|sungai jingah|\bkuin\b|kertak baru|surgi mufti/],
  ['Pelaihari', /tanah laut|pelaihari|pleihari|bati[- ]?bati|takisung|jorong|kurau|panyipatan|kintap|tambang ulang|batu ampar|sungai jelai|martadah/],
  ['HSS', /hulu sungai selatan|\bhss\b|kandangan|angkinang|\bdaha\b|telaga langsat/],
  ['HST', /hulu sungai tengah|\bhst\b|barabai|batu benawa|pagat|haruyan|pandawan/],
  ['HSU', /hulu sungai utara|\bhsu\b|amuntai|alabio|babirik|sungai pandan/],
  ['Tapin', /tapin|rantau|candi laras|margasari|baringin/],
  ['Tanah Bumbu', /tanah bumbu|tanbu|batulicin|satui|kusan|angsana|sungai loban/],
  ['Kotabaru', /kotabaru|kota baru|pulau laut|sebuku|sampanahan|kelumpang|pamukan/],
  ['Balangan', /balangan|paringin|juai|halong|awayan/],
  ['Tabalong', /tabalong|murung pudak|kelua|muara uya|haruai|upau/],
  ['Gambut', /gambut|sungai tabuk|kertak hanyar|aluh/],
  ['Martapura', /martapura|astambul|karang intan|mataraman|simpang empat|pengaron|\bbanjar\b/]
];
/* alamatnya tidak menyebut wilayah, disamakan dengan aplikasi Data BGN */
const PASTI = { 'sppg sungai pinang': 'Pelaihari', 'sppg jilatan': 'Pelaihari', tbs: 'Banjarbaru', batara: 'Banjarbaru' };

const TUGAS = {
  'Pasang PC dan VPN':  ['Pasang PC', 'Setup VPN', 'Cek koneksi', 'Foto bukti'],
  'Cek VPN':            ['Cek VPN', 'Cek koneksi', 'Foto bukti'],
  'Survei lokasi':      ['Cek ruangan', 'Cek listrik', 'Cek internet', 'Foto bukti'],
  'Ambil Berita Acara': ['Tanda tangan', 'Foto bukti']
};

/* kunjungan servis ke dapur yang sudah selesai dipasang */
const SERVIS = {
  'VPN putus':          ['Cek Tailscale', 'Cek koneksi', 'Mulai ulang PC', 'Foto bukti'],
  'PC mati':            ['Cek listrik', 'Cek PC', 'Cek VPN', 'Foto bukti'],
  'Kamera tidak masuk': ['Cek agen', 'Cek NVR/DVR', 'Cek tampilan', 'Foto bukti'],
  'Internet bermasalah':['Cek kabel LAN', 'Cek koneksi', 'Cek VPN', 'Foto bukti'],
  'Cek rutin':          ['Cek PC', 'Cek VPN', 'Cek kamera', 'Foto bukti'],
  'Lainnya':            ['Perbaikan', 'Cek VPN', 'Foto bukti']
};
/* terapkan satu perubahan ke salinan ringkas di perangkat */
function ubahRingkas(d, a) {
  const n = a.nilai;
  if (a.jenis === 'status') { d.status = n.status; d.progres = n.progres; d.doneAt = n.status === 'selesai' ? a.t : 0; }
  else if (a.jenis === 'titik') d.loc = n;
  else if (a.jenis === 'minta') d.minta = n;
  else if (a.jenis === 'servis') { if (!(d.servis || []).some((x) => x.id === n.id)) d.servis = [n, ...(d.servis || [])]; d.minta = null; }
  else if (a.jenis === 'hapusservis') { d.servis = (d.servis || []).filter((x) => x.id !== n.id); d.minta = n.minta; }
}

/* ---------- data contoh (fiktif) ---------- */
const CONTOH = [
  ['Mawar', 'Banjarbaru', -3.458, 114.812, 1, 'Cek VPN'],
  ['Dahlia', 'Banjarbaru', -3.482, 114.851, 0, 'Pasang PC dan VPN'],
  ['Flamboyan', 'Banjarbaru', -3.428, 114.786, 1, 'Survei lokasi'],
  ['Seroja', 'Banjarmasin', -3.292, 114.588, 1, 'Pasang PC dan VPN'],
  ['Kamboja', 'Banjarmasin', -3.317, 114.617, 0, 'Pasang PC dan VPN'],
  ['Bakung', 'Banjarmasin', -3.340, 114.580, 0, 'Ambil Berita Acara'],
  ['Soka', 'Banjarmasin', -3.350, 114.636, 1, 'Cek VPN'],
  ['Tulip', 'Pelaihari', -3.782, 114.762, 0, 'Pasang PC dan VPN'],
  ['Alamanda', 'Pelaihari', -3.818, 114.802, 1, 'Survei lokasi'],
  ['Melati', 'Martapura', -3.408, 114.848, 1, 'Cek VPN'],
  ['Anggrek', 'Martapura', -3.372, 114.880, 0, 'Pasang PC dan VPN'],
  ['Kenanga', 'Martapura', -3.312, 114.965, 0, 'Survei lokasi'],
  ['Teratai', 'Tapin', -3.150, 115.082, 1, 'Pasang PC dan VPN'],
  ['Cempaka', 'Tapin', -2.936, 115.145, 0, 'Ambil Berita Acara'],
  ['Bugenvil', 'HSS', -2.775, 115.250, 0, 'Pasang PC dan VPN'],
  ['Lavender', 'HST', -2.610, 115.385, 1, 'Cek VPN'],
  ['Edelweis', 'HST', -2.640, 115.336, 0, 'Pasang PC dan VPN'],
  ['Asoka', 'HSU', -2.410, 115.248, 0, 'Survei lokasi']
];
const SUMBER_CONTOH = {
  contoh: true, antre: 0, info: 'Data contoh',
  mulai(terima) {
    terima(CONTOH.map((d, i) => ({
      id: 'contoh-' + (i + 1), nama: 'SPPG ' + d[0], wilayah: d[1], lat: d[2], lng: d[3], pasti: !!d[4], kerja: d[5], ket: d[5],
      alamat: 'Jl. Contoh No. ' + (i + 1) + ', ' + d[1], kepala: 'Nama K SPPG', hp: '', catatan: '', pc: '', selesai: false, servis: [], minta: null
    })), true);
  },
  async ubahStatus() {}, async simpanTitik() {}, async minta() {}, async servis() {}, async hapusServis() {}
};

/* ---------- Firebase ---------- */
const KONFIG = { apiKey: 'AIzaSyAvmrl-t-bCKYYn2cKhieObZStXZ-Me7QY', authDomain: 'bgn-data.firebaseapp.com', projectId: 'bgn-data', storageBucket: 'bgn-data.firebasestorage.app', messagingSenderId: '988646433314', appId: '1:988646433314:web:37e7ac40f457b2b732e07b' };
const LABEL = { belum: 'Belum dikerjakan', proses: 'Sedang dikerjakan', selesai: 'Sudah dikerjakan' };

const SUMBER_FIREBASE = (() => {
  const baca = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f; } catch (e) { return f; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  /* yang disimpan di HP hanya data untuk kunjungan, tanpa harga dan pembayaran */
  let daftar = baca('rute-data-1', null), antre = baca('rute-antre-1', []), geo = baca('rute-geo-1', {});
  let terima = () => {}, gagal = () => {}, dok = null, fs = null, sibuk = false, hidup = false;
  const km = (a, b) => Math.hypot((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 111.2;
  const adaTitik = (d) => d.loc && Number.isFinite(+d.loc.lat) && Number.isFinite(+d.loc.lng);

  function wilayahDari(d) {
    const t = [d.nama, d.alamat, (d.bast || {}).kota].map((x) => String(x || '').toLowerCase()).join(' ');
    const w0 = PASTI[String(d.nama || '').trim().toLowerCase()]; if (w0) return w0;
    const h = POLA.find(([, p]) => p.test(t)); if (h) return h[0];
    if (adaTitik(d)) {
      const [w, j] = Object.entries(WILAYAH).filter(([k]) => k !== 'Lainnya').map(([k, x]) => [k, km(x.c, [+d.loc.lat, +d.loc.lng])]).sort((a, b) => a[1] - b[1])[0];
      if (j < 40) return w;
    }
    return 'Lainnya';
  }
  /* ambil seperlunya dari satu SPPG */
  function ringkas(d, pc) {
    const st = LABEL[d.status] ? d.status : 'belum', p = d.pcId ? pc.find((x) => String(x.id) === String(d.pcId)) : null;
    return { id: String(d.id), nama: String(d.nama || 'SPPG tanpa nama').trim(), alamat: String(d.alamat || '').trim(), kepala: String(d.kepala || '').trim(), hp: String(d.telp || '').trim(),
      wilayah: wilayahDari(d), status: st, progres: +d.progress || 0, jadwal: d.jadwal || '', catatan: String(d.catatan || '').trim(), owner: String(d.owner || '').trim(), hpOwner: String(d.hpOwner || '').trim(), email: String(d.email || '').trim(), pc: p ? String(p.pc || '').trim() : '',
      doneAt: d.doneAt && d.doneAt !== d.id ? +d.doneAt : 0, loc: adaTitik(d) ? { lat: +d.loc.lat, lng: +d.loc.lng } : null,
      minta: d.mintaServis && d.mintaServis.masalah ? { masalah: String(d.mintaServis.masalah), ket: String(d.mintaServis.ket || ''), t: +d.mintaServis.t || 0 } : null,
      servis: (Array.isArray(d.servis) ? d.servis : []).map((x) => ({ id: +x.id || 0, t: +x.t || 0, masalah: String(x.masalah || ''), kerja: (x.kerja || []).map(String), catatan: String(x.catatan || '') })) };
  }
  const acak = (s, n) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return ((h * n) % 997 / 997 - .5) * .03; };
  function lengkapi(d0) {
    const d = { ...d0 };
    for (const a of antre) if (a.id === d.id) ubahRingkas(d, a);
    const g = geo[d.alamat], p = d.loc || (g && g.lat ? g : null), c = WILAYAH[d.wilayah].c;
    const [y, b, t] = (d.jadwal || '').split('-').map(Number);
    return { ...d, lat: p ? p.lat : c[0] + acak(d.id, 13), lng: p ? p.lng : c[1] + acak(d.id, 29), pasti: !!d.loc, kasar: !p, selesai: d.status === 'selesai', kerja: 'Pasang PC dan VPN',
      ket: d.status === 'selesai' ? 'Selesai' : LABEL[d.status] + (t ? ', jadwal ' + new Date(y, b - 1, t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '') };
  }
  const kabari = () => { S0.antre = antre.length; S0.info = antre.length ? antre.length + ' belum terkirim' : !navigator.onLine ? 'Offline' : hidup ? 'Tersambung' : 'Data tersimpan'; if (daftar) terima(daftar.map(lengkapi), hidup); };

  /* satu perubahan = satu transaksi: baca yang terbaru, ubah satu SPPG saja */
  function jalankan(a) {
    return fs.runTransaction(async (tx) => {
      const snap = await tx.get(dok), isi = snap.data();
      if (!snap.exists || !isi || !Array.isArray(isi.data)) throw new Error('Data SPPG tidak terbaca');
      const i = isi.data.findIndex((x) => String(x.id) === a.id); if (i < 0) return;
      const d = { ...isi.data[i] }, kini = Date.now(); let teks;
      if (a.jenis === 'status') {
        if ((d.status || 'belum') === a.nilai.status) return;
        d.status = a.nilai.status; d.progress = a.nilai.progres; d.doneAt = d.status === 'selesai' ? a.t : null;
        teks = 'Status ' + d.nama + ': ' + LABEL[d.status] + ' (Rute Dapur)';
      } else if (a.jenis === 'minta') {
        if (a.nilai) d.mintaServis = a.nilai; else delete d.mintaServis;
        teks = (a.nilai ? 'Perlu servis ' + d.nama + ': ' + a.nilai.masalah : 'Batal servis ' + d.nama) + ' (Rute Dapur)';
      } else if (a.jenis === 'servis') {
        const lama = Array.isArray(d.servis) ? d.servis : []; if (lama.some((x) => x.id === a.nilai.id)) return;
        d.servis = [a.nilai, ...lama].slice(0, 60); delete d.mintaServis; teks = 'Servis ' + d.nama + ': ' + a.nilai.masalah + ', beres (Rute Dapur)';
      } else if (a.jenis === 'hapusservis') {
        d.servis = (Array.isArray(d.servis) ? d.servis : []).filter((x) => x.id !== a.nilai.id); if (a.nilai.minta) d.mintaServis = a.nilai.minta;
        teks = 'Membatalkan servis ' + d.nama + ' (Rute Dapur)';
      } else { d.loc = { lat: +a.nilai.lat.toFixed(6), lng: +a.nilai.lng.toFixed(6) }; teks = 'Mengatur lokasi ' + d.nama + ' (Rute Dapur)'; }
      d.upd = kini;
      const data = isi.data.slice(); data[i] = d;
      tx.update(dok, { data, log: [{ t: kini, x: teks }, ...(Array.isArray(isi.log) ? isi.log : [])].slice(0, 200), upd: kini });
    });
  }
  /* supaya tampilan tidak sempat kembali ke status lama sebelum kabar dari server datang */
  function terapkan(a) {
    const d = daftar && daftar.find((x) => x.id === a.id); if (!d) return;
    ubahRingkas(d, a);
    tulis('rute-data-1', daftar);
  }
  async function kirimAntre() {
    if (sibuk || !hidup || !antre.length || !navigator.onLine) return; sibuk = true;
    try { while (antre.length) { const a = antre[0]; await jalankan(a); terapkan(a); antre = antre.filter((x) => x !== a); tulis('rute-antre-1', antre); kabari(); } }
    catch (e) { if (e.code === 'permission-denied') gagal('Firebase menolak perubahan. Status belum masuk ke Data SPPG'); }
    finally { sibuk = false; }
  }
  function tambahAntre(a) { antre = [...antre.filter((x) => x.id !== a.id || x.jenis !== a.jenis || a.jenis.endsWith('servis')), a]; tulis('rute-antre-1', antre); kabari(); return kirimAntre(); }

  /* titik perkiraan dari alamat, satu per satu, hasilnya diingat di HP */
  let mencari = false;
  async function cariTitik() {
    if (mencari || !daftar) return; mencari = true; let ada = false;
    try {
      for (const d of daftar.filter((x) => !x.loc && x.status !== 'selesai' && x.alamat)) {
        const g = geo[d.alamat]; if (g && (g.lat || Date.now() - g.t < 6048e5)) continue;
        const kec = (d.alamat.match(/kec(?:amatan|\.)?\s+([a-z ]+)/i) || [])[1], desa = (d.alamat.match(/(?:desa|kel(?:urahan|\.)?)\s+([a-z ]+)/i) || [])[1];
        const coba = [d.alamat, desa && [desa, kec].filter(Boolean).join(', '), kec].filter(Boolean); let hasil = null;
        for (const q of coba) {
          const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=' + encodeURIComponent(q.trim() + ', Kalimantan Selatan')); if (!r.ok) throw new Error('peta');
          const h = (await r.json())[0]; await new Promise((ok) => setTimeout(ok, 1200));
          if (h && +h.lat < -1.2 && +h.lat > -4.9 && +h.lon > 114.2 && +h.lon < 116.8 && (d.wilayah === 'Lainnya' || km(WILAYAH[d.wilayah].c, [+h.lat, +h.lon]) < 55)) { hasil = { lat: +h.lat, lng: +h.lon }; break; }
        }
        geo[d.alamat] = hasil || { t: Date.now() }; tulis('rute-geo-1', geo); if (hasil) { ada = true; }
      }
    } catch (e) {} finally { mencari = false; if (ada) kabari(); }
  }

  const S0 = {
    contoh: false, antre: antre.length, info: 'Menyambungkan',
    mulai(t, g) {
      terima = t; gagal = g; if (daftar) kabari();
      if (!window.firebase) { g('Firebase tidak termuat, coba buka ulang'); return; }
      firebase.initializeApp(KONFIG); fs = firebase.firestore(); dok = fs.collection('tim').doc('sppg-data');
      const masuk = () => firebase.auth().signInAnonymously().catch(() => { if (!daftar) gagal('Belum bisa masuk ke server, cek internet'); });
      let pasang = false;
      firebase.auth().onAuthStateChanged((u) => {
        if (!u) { masuk(); return; } if (pasang) return; pasang = true;
        dok.onSnapshot((s) => {
          if (s.metadata.hasPendingWrites) return;
          const x = s.data(); if (!x || !Array.isArray(x.data)) { if (!s.metadata.fromCache) gagal('Data SPPG masih kosong'); return; }
          hidup = !s.metadata.fromCache; daftar = x.data.map((d) => ringkas(d, Array.isArray(x.pc) ? x.pc : [])); tulis('rute-data-1', daftar);
          kabari(); kirimAntre(); cariTitik();
        }, (e) => { hidup = false; gagal(e.code === 'permission-denied' ? 'Firebase menolak membaca Data SPPG' : 'Sambungan ke Data SPPG terputus'); kabari(); });
      });
      addEventListener('online', () => { if (!firebase.auth().currentUser) masuk(); kabari(); kirimAntre(); });
      setInterval(kirimAntre, 45000);
      addEventListener('offline', kabari);
    },
    ubahStatus: (id, status, progres, t) => tambahAntre({ id, jenis: 'status', nilai: { status, progres }, t }),
    simpanTitik: (id, p) => tambahAntre({ id, jenis: 'titik', nilai: { lat: p.lat, lng: p.lng }, t: Date.now() }),
    minta: (id, n) => tambahAntre({ id, jenis: 'minta', nilai: n, t: Date.now() }),
    servis: (id, n) => tambahAntre({ id, jenis: 'servis', nilai: n, t: n.t }),
    hapusServis: (id, rid, minta) => tambahAntre({ id, jenis: 'hapusservis', nilai: { id: rid, minta }, t: Date.now() })
  };
  return S0;
})();

const SUMBER = new URLSearchParams(location.search).has('contoh') ? SUMBER_CONTOH : SUMBER_FIREBASE;
