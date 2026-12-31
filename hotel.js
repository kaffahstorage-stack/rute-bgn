'use strict';
/* Hotel dan penginapan di Kalimantan Selatan. Data: © OpenStreetMap contributors (ODbL), diambil 31 Desember 2026.
   Menambah hotel: salin satu baris, isi [nama, jalan, kota, lintang, bujur, nomor telepon (boleh kosong)]. */
const HOTEL = [
  ['Hotel Grand Sandaga Syariah', 'Jl. Letjen Suprapto', 'Kandangan', -2.78591, 115.26733],
  ['Hotel Mutia', 'Jl. Letjen Suprapto', 'Kandangan', -2.78572, 115.26775],
  ['Hotel Loksado Permai', 'Jl. Letjen Suprapto', 'Kandangan', -2.78598, 115.26795],
  ['Medina Guest House Syariah', 'Jl. Merah Johansyah', 'Kandangan', -2.78512, 115.26698],
  ['Air Panas Hotel', 'Jl. Raya Loksado, Tanuhi', 'Loksado', -2.79147, 115.45276],
  ['Amandir River Lodge', 'Jl. Raya Loksado, Muara Tanuhi', 'Loksado', -2.7943, 115.43593],
  ['Wisma Family', 'Jl. Raya Loksado, Tanuhi', 'Loksado', -2.79261, 115.45326],
  ['Mountain Meratus Resort', 'Jl. Haratai', 'Loksado', -2.80033, 115.49938],
  ['Hotel Wahyu', 'Jl. Pembangunan', 'Rantau', -2.931, 115.15438],
  ['Hotel Bouraq', 'Gang Asyura', 'Barabai', -2.58435, 115.38306],
  ['Hotel Bhima', 'Jl. Bhima', 'Barabai', -2.58517, 115.38333],
  ['Hotel Fusfa', 'Jl. Brigjen H. Hasan Basri', 'Barabai', -2.58926, 115.38073],
  ['Hotel Bandung', 'Jl. Bhima', 'Barabai', -2.58535, 115.3836],
  ['Grand Balqis Hotel', 'Jl. Norman Umar', 'Amuntai', -2.42399, 115.25218],
  ['Amuntai Indah Hotel', 'Jl. Bihman Villa', 'Amuntai', -2.42237, 115.26163],
  ['Hostel Mama', 'Jl. Patma Raga', 'Amuntai', -2.42077, 115.25324],
  ['Hotel Mulia', 'Jl. A. Yani', 'Paringin', -2.34287, 115.46195],
  ['Sina Hotel Pelaihari', 'Jl. KH. Mansyur', 'Pelaihari', -3.79109, 114.77659],
  ['Hotel Duta', 'Jl. KH. Mansyur', 'Pelaihari', -3.79052, 114.77668],
  ['Hotel Tala Indah', 'Jl. Pancasila', 'Pelaihari', -3.80189, 114.76684],
  ['Hotel Family', 'Jl. Taqwa', 'Pelaihari', -3.80107, 114.76375],
  ['Hotel Linda Lestari', 'Jl. A. Yani, Sungai Baru', 'Tanah Laut', -3.90002, 115.09203],
  ['Hotel Batung Batulis', 'Jl. A. Yani', 'Banjarbaru', -3.44383, 114.84029],
  ['Q-Hotel Grand Dafam', 'Jl. Abadi', 'Banjarbaru', -3.43947, 114.84943],
  ['Hotel Roditha', 'Jl. A. Yani', 'Banjarbaru', -3.44245, 114.84573],
  ['Hotel Syariah Montana', 'Jl. Nangka', 'Banjarbaru', -3.4437, 114.83296],
  ['Hotel Rahayu', 'Jl. A. Yani', 'Banjarbaru', -3.44251, 114.8258],
  ['Hotel Anggrek', 'Jl. A. Yani', 'Banjarbaru', -3.44244, 114.82699],
  ['Hotel Aeris', 'Jl. Panglima Batur Barat', 'Banjarbaru', -3.4392, 114.82225],
  ['Home Stay Al Anwari Syariah', 'Jl. Delima', 'Banjarbaru', -3.44365, 114.83092],
  ['Hotel Novotel', 'Jl. A. Yani, Guntung Manggis', 'Banjarbaru', -3.44597, 114.76486],
  ['Banjar Permai Hotel', 'Jl. A. Yani No. 2', 'Banjarbaru', -3.44302, 114.82186, '0511 4772280'],
  ['Hotel Ratu Elok', 'Jl. Mistar Cokrokusumo', 'Banjarbaru', -3.45405, 114.84677],
  ["Villa Bunga's", 'Mekatani, Guntung Payung', 'Banjarbaru', -3.45141, 114.78548],
  ['Penginapan Ar-Rahman', 'Jl. Angkasa No. 29', 'Banjarbaru', -3.43586, 114.75185, '0813 5100 8947'],
  ['Guest House Sultan Sulaiman', 'Jl. A. Yani', 'Martapura', -3.42618, 114.84919],
  ['Aria Barito Hotel', 'Jl. Haryono MT No. 16', 'Banjarmasin', -3.32196, 114.58872],
  ['FUGO Hotel', 'Jl. A. Yani No. 98', 'Banjarmasin', -3.32287, 114.60392, '0511 4228888'],
  ['Hotel Banjarmasin International', 'Jl. A. Yani', 'Banjarmasin', -3.33674, 114.61605],
  ['NASA Hotel', 'Jl. H. Djok Mentaya', 'Banjarmasin', -3.32414, 114.58754, '0511 3366868'],
  ['Hotel Kharisma', 'Jl. KS. Tubun', 'Banjarmasin', -3.32959, 114.59452, '0813 4947 3300'],
  ['Hotel Kalimantan', 'Jl. Haryono MT', 'Banjarmasin', -3.32667, 114.58753],
  ['Hotel Tokyo', 'Gang ABC, Pekapuran Laut', 'Banjarmasin', -3.32707, 114.59867],
  ['Hotel Rajawali Samaindah', 'Gang ABC, Pekapuran Laut', 'Banjarmasin', -3.32643, 114.5986],
  ['Hotel Sampaga', 'Jl. Sutoyo S', 'Banjarmasin', -3.32034, 114.58216],
  ['Hotel Midoo', 'Jl. Ade Irma Suryani No. 8', 'Banjarmasin', -3.32004, 114.59575, '0511 3258918'],
  ['Hotel Sembilan Sembilan', 'Jl. A. Yani', 'Banjarmasin', -3.32727, 114.60787],
  ['Hotel Asia Baru', 'Jl. KS. Tubun', 'Banjarmasin', -3.32789, 114.59731],
  ['Hotel Pelangi Indah', 'Jl. Sutoyo S', 'Banjarmasin', -3.32024, 114.58631],
  ['Amaris Hotel Banjar', 'Jl. Pasar Ahad, Kertak Hanyar', 'Banjarmasin', -3.35425, 114.6294],
  ['Hotel Rahmat', 'Jl. A. Yani', 'Banjarmasin', -3.32143, 114.59546],
  ['Hotel Purimas', 'Jl. Pangeran Samudera', 'Banjarmasin', -3.32365, 114.58962],
  ['Hotel Metro', 'Jl. Sutoyo S', 'Banjarmasin', -3.31929, 114.58777],
  ['Hotel Grand Balqis', 'Jl. Haryono MT', 'Banjarmasin', -3.32134, 114.59007],
  ['Hotel Grand Mentari', 'Jl. Pangeran Samudera', 'Banjarmasin', -3.32406, 114.59065],
  ['Hotel Niagara', 'Jl. Brigjen Katamso', 'Banjarmasin', -3.32574, 114.59174],
  ['Hotel Palm', 'Gang Nusantara, Belitung Utara', 'Banjarmasin', -3.30756, 114.58828],
  ['Hotel Pelita', 'Jl. Brigjen Katamso', 'Banjarmasin', -3.32616, 114.59275],
  ['Rattan Inn', 'Jl. A. Yani', 'Banjarmasin', -3.34716, 114.62195],
  ['Swiss-Belhotel Borneo', 'Gang Ketawa, Kelayan Luar', 'Banjarmasin', -3.32723, 114.59598],
  ['Best Western', 'Jl. Dharma Praja 2', 'Banjarmasin', -3.33864, 114.61867],
  ['Sienna Inn', 'Gang Angsoka 1', 'Banjarmasin', -3.31895, 114.58873],
  ['Filips Homestay', 'Jl. Kemiri', 'Banjarmasin', -3.33089, 114.61668],
  ['Bumi Mas Guest House', 'Jl. Bumi Mas', 'Banjarmasin', -3.33868, 114.6161],
  ['Wisma Isen Mulang', 'Jl. Bank Rakyat', 'Banjarmasin', -3.32436, 114.59229],
  ['Pulau Laut Guest House', 'Gang Panorama', 'Banjarmasin', -3.31371, 114.58809]
].map(([nama, jalan, kota, lat, lng, telp]) => ({ nama, jalan, kota, lat, lng, telp }));

const KASUR = '<path d="M3 19v-13M3 15.5h18V19M21 15.5v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.8"/>';
/* hotel dalam 15 km; kalau tidak ada, tiga yang paling dekat */
function hotelDekat(d) {
  const t = titik(d), l = HOTEL.map((h) => ({ ...h, km: jarak(t, h) * 1.35 })).sort((a, b) => a.km - b.km), dekat = l.filter((h) => h.km <= 15).slice(0, 6);
  return { l: dekat.length ? dekat : l.slice(0, 3), jauh: !dekat.length };
}
const linkHotel = (h) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${h.nama} ${h.kota}`);
let hotelSemua = null;
function isiHotel(d) {
  const { l, jauh } = hotelDekat(d), t = titik(d), buka = hotelSemua === d.id, tampil = buka ? l : l.slice(0, 3);
  return `<h2 class="jdh">Hotel terdekat</h2>${jauh ? '<p class="ingat">Belum ada hotel yang tercatat dalam 15 km, ini yang paling dekat.</p>' : d.kasar ? '<p class="ingat">Titik SPPG belum diketahui, jaraknya dihitung dari pusat wilayah.</p>' : ''}
    <div class="kartu rk2 hotel">${tampil.map((h) => `<div class="brs"><a href="${esc(linkHotel(h))}" target="_blank" rel="noopener"><i>${IK(KASUR)}</i><span><b>${esc(h.nama)}</b><small>${esc(h.jalan)}, ${esc(h.kota)}</small></span><em>± ${kmTeks(h.km)}</em></a>${h.telp ? `<a class="tlp" href="tel:${h.telp.replace(/\D/g, '')}" aria-label="Telepon ${esc(h.nama)}">${IK(G.telp, 20)}</a>` : ''}</div>`).join('')}</div>
    <div class="dua bagir">${l.length > 3 && !buka ? `<button class="btn garis" data-a="hotelsemua" data-v="${esc(d.id)}">${l.length - 3} hotel lagi</button>` : ''}<a class="btn garis" href="https://www.google.com/maps/search/hotel/@${t.lat},${t.lng},14z" target="_blank" rel="noopener">Cari di Google Maps</a></div>
    <p class="sumber">Data hotel: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. Cek dulu di Google Maps, bisa saja sudah tutup atau pindah.</p>`;
}
function gambarHotel(d) {
  const z = map.getZoom(); if (z < 11) return;
  for (const h of hotelDekat(d).l) L.marker(h, { title: h.nama, zIndexOffset: -200, icon: ikon('pinhotel', `<i>${IK(KASUR, 18)}</i>${z >= 15 ? `<span class="tag">${esc(h.nama)}</span>` : ''}`, 34) }).on('click', () => pesan(`${h.nama}, ${h.jalan}`)).addTo(lapis);
}
const AKSI_HOTEL = { hotelsemua(v) { hotelSemua = v; layarPeta(true); } };
