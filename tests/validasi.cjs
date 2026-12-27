// Uji statistik terhadap 731 baris day.csv asli. Jalankan memakai Node.js.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = nama => fs.readFileSync(path.join(root, nama), "utf8");
const { dataHarian, bacaData, ringkas, kelompokHari, tren, bentukCSV } = vm.runInNewContext(
  [read("data/penyewaan.js"), read("js/statistik.js"),
   "({dataHarian, bacaData, ringkas, kelompokHari, tren, bentukCSV})"].join("\n")
);
const [header,...baris] = read("data/day.csv").trim().split(/\r?\n/);
const kolom = header.split(",");
const csv = baris.map(s => Object.fromEntries(s.split(",").map((v,i) => [kolom[i],v])));
const data = bacaData(dataHarian);
const jumlah = (rows,key) => rows.reduce((t,r) => t + Number(r[key]), 0);
assert.equal(csv.length, 731);
assert.equal(data.length, csv.length);
for (let i=0; i<csv.length; i++) {
  const r = csv[i];
  assert.equal(r.dteday, new Date(Date.UTC(2011,0,i+1)).toISOString().slice(0,10));
  assert.equal(data[i].date, r.dteday);
  assert.equal(data[i].registered, +r.registered);
  assert.equal(data[i].casual, +r.casual);
  assert.equal(data[i].total, +r.cnt);
  assert.equal(+r.registered + +r.casual, +r.cnt);
  assert.equal(data[i].hari, (+r.weekday + 6)%7);
  assert.equal(data[i].bulan, +r.mnth - 1);
}
for (const year of ["2011","2012",""]) {
  const asli = csv.filter(r=>r.dteday.startsWith(year));
  const bagian = data.filter(r=>r.date.startsWith(year));
  const h = ringkas(bagian);
  assert.equal(h.total, jumlah(asli,"cnt"));
  assert.equal(h.registered, jumlah(asli,"registered"));
  assert.equal(h.casual, jumlah(asli,"casual"));
  assert.equal(h.rerata, h.total/asli.length);
  assert.equal(h.puncak.total, Math.max(...asli.map(r=>+r.cnt)));
  assert.equal(h.puncak.date, asli.find(r=>+r.cnt===h.puncak.total).dteday);
  const hari = kelompokHari(bagian);
  hari.forEach((h,i)=>{
    const ref = asli.filter(r => +r.weekday === (i+1)%7);
    assert.equal(h.jumlah, ref.length);
    assert.equal(h.total, jumlah(ref,"cnt"));
    assert.equal(h.rerata, jumlah(ref,"cnt")/ref.length);
  });
  if (year) for(const interval of ["month","quarter"]) {
    const n = interval==="month" ? 1 : 3;
    const deret = tren(bagian,interval);
    assert.equal(deret.length,12/n);
    deret.forEach((v,i)=>{
      assert.equal(v,jumlah(asli.filter(r=>Math.ceil(+r.mnth/n)===i+1),"cnt"));
    });
  }
  const ekspor = bentukCSV(bagian,["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"]).trim().split("\r\n");
  assert.equal(ekspor.length, bagian.length+1);
  asli.forEach((r,i)=>{
    const hariAsli=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][Number(r.weekday)];
    assert.equal(ekspor[i+1],[r.dteday,hariAsli,r.registered,r.casual,r.cnt].join(","));
  });
  console.log(year || "2011–2012", "Lulus", h.jumlahHari,"hari,",h.total,"penyewaan.");
}
