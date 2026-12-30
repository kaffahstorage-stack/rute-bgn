/* SUMBER DATA
   Sekarang: data contoh (fiktif). Nanti file ini saja yang diganti
   supaya datanya dibaca dari Firebase Data SPPG. */

const WILAYAH = {
  Banjarbaru:  { arah: 'Dekat rumah' },
  Banjarmasin: { arah: 'Arah barat' },
  Pelaihari:   { arah: 'Arah selatan' },
  Martapura:   { arah: 'Arah utara, satu jalur' },
  Tapin:       { arah: 'Arah utara, satu jalur' },
  HSS:         { arah: 'Arah utara, satu jalur' },
  HST:         { arah: 'Arah utara, satu jalur' },
  HSU:         { arah: 'Arah utara, satu jalur' }
};

const TUGAS = {
  'Pasang PC dan VPN':  ['Pasang PC', 'Setup VPN', 'Cek koneksi', 'Foto bukti'],
  'Cek VPN':            ['Cek VPN', 'Cek koneksi', 'Foto bukti'],
  'Survei lokasi':      ['Cek ruangan', 'Cek listrik', 'Cek internet', 'Foto bukti'],
  'Ambil Berita Acara': ['Tanda tangan', 'Foto bukti']
};

/* nama, wilayah, lat, lng, titik sudah pasti?, pekerjaan */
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

const SUMBER = {
  contoh: true,
  /* Mengembalikan daftar dapur */
  async muat() {
    return CONTOH.map((d, i) => ({
      id: 'contoh-' + (i + 1),
      nama: 'SPPG ' + d[0],
      wilayah: d[1],
      lat: d[2], lng: d[3], pasti: !!d[4],
      kerja: d[5],
      alamat: 'Jl. Contoh No. ' + (i + 1) + ', ' + d[1],
      kepala: 'Nama K SPPG',
      hp: ''
    }));
  },
  /* Dipanggil saat dapur ditandai selesai atau dibatalkan.
     Setelah tersambung Firebase, status di Data SPPG diubah dari sini. */
  async ubahStatus(id, selesai) {}
};
