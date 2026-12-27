"use strict";

// Tanggal dicatat sebagai tanggal kalender. UTC menghindari pergeseran tanggal di peramban.
function bacaData(sumber) {
  return sumber.map(([date, casual, registered, total]) => {
    const waktu = new Date(date + "T00:00:00Z");
    return {
      date, casual, registered, total, waktu,
      tahun: String(waktu.getUTCFullYear()),
      bulan: waktu.getUTCMonth(),
      hari: (waktu.getUTCDay() + 6) % 7 // Senin = 0
    };
  });
}

function ringkas(data) {
  const hasil = { total: 0, registered: 0, casual: 0, puncak: data[0], jumlahHari: data.length };
  for (const baris of data) {
    hasil.total += baris.total;
    hasil.casual += baris.casual;
    hasil.registered += baris.registered;
    if (baris.total > hasil.puncak.total) hasil.puncak = baris;
  }
  hasil.rerata = hasil.total / hasil.jumlahHari;
  return hasil;
}

function kelompokHari(data) {
  const hasil = Array.from({length: 7}, () => ({total: 0, jumlah: 0}));
  for (const baris of data) {
    hasil[baris.hari].total += baris.total;
    hasil[baris.hari].jumlah++;
  }
  return hasil.map(item => ({...item, rerata: item.total / item.jumlah}));
}

function tren(data, interval) {
  const panjang = interval === "month" ? 1 : 3;
  const nilai = Array(data.length ? 12 / panjang : 0).fill(0);
  for (const baris of data) nilai[Math.floor(baris.bulan / panjang)] += baris.total;
  return nilai;
}

function bentukCSV(data, namaHari) {
  const baris = data.map(r => [r.date, namaHari[r.hari], r.registered, r.casual, r.total].join(","));
  return ["Tanggal,Hari,Terdaftar,Nonterdaftar,Total", ...baris].join("\r\n") + "\r\n";
}
