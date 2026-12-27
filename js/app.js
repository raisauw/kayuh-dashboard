"use strict";

const el = id => document.getElementById(id);
const daftarHari = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
const daftarBulan = ["Januari","Februari","Maret","April","Mei","Juni",
  "Juli","Agustus","September","Oktober","November","Desember"];
const angka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });
const pecahan = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const tanggal = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" });
const singkat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const tanggalPendek = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" });
const fmt = nilai => angka.format(nilai);
const persen = nilai => pecahan.format(nilai * 100) + "%";
const ikon = nama => '<svg class="icon" aria-hidden="true"><use href="#' + nama + '"/></svg>';
const sumber = bacaData(dataHarian);
const perTahun = {
  "2011": sumber.filter(r => r.tahun === "2011"),
  "2012": sumber.filter(r => r.tahun === "2012"),
  all: sumber
};
const grafik = {};
const perHalaman = 10;
let halaman = 1;
let kolom = "date";
let arah = 1;
let ukuran = "mean";
let siap = false;
let jedaNotifikasi;
const aktif = () => perTahun[el("year").value];
const tabelAktif = () => location.hash === "#harian";
const warna = nama => getComputedStyle(document.documentElement).getPropertyValue("--" + nama).trim();
const kecil = () => window.innerWidth < 600;

function setTema(tema) {
  document.documentElement.dataset.theme = tema;
  const gelap = tema === "dark";
  el("theme").innerHTML = ikon(gelap ? "sun" : "moon");
  const label = gelap ? "Aktifkan mode terang" : "Aktifkan mode gelap";
  el("theme").setAttribute("aria-label", label);
  el("theme").title = label;
  if (siap && !tabelAktif()) tampilRingkasan();
}

function catatan(id, nilai, sebelumnya, alternatif) {
  const wadah = el(id);
  if (el("year").value !== "2012") {
    wadah.textContent = alternatif;
    return;
  }
  const perubahan = persen(nilai / sebelumnya - 1);
  wadah.innerHTML = '<span class="growth">' + ikon("trend") + "+" + perubahan + '</span> dari 2011';
  wadah.setAttribute("title", "Naik " + perubahan + " dibandingkan 2011");
}

function tampilKartu(hasil) {
  const lama = ringkas(perTahun["2011"]);
  el("total").textContent = fmt(hasil.total);
  el("average").textContent = fmt(hasil.rerata);
  el("peak").textContent = fmt(hasil.puncak.total);
  el("peak-date").textContent = tanggal.format(hasil.puncak.waktu);
  catatan("total-note", hasil.total, lama.total, hasil.jumlahHari + " hari tercatat");
  catatan("average-note", hasil.rerata, lama.rerata, "Penyewaan per hari");
  if (el("year").value !== "2012") {
    el("total-note").removeAttribute("title");
    el("average-note").removeAttribute("title");
  }
}

function buatGrafik(id, konfigurasi) {
  if (grafik[id]) grafik[id].destroy();
  grafik[id] = new Chart(el(id), konfigurasi);
}

// Data alternatif dapat dibaca pembaca layar meskipun grafik memakai kanvas.
function tabelGrafik(id, judul, namaSeri, label, seri) {
  const judulKolom = [judul, ...namaSeri].map(s => '<th scope="col">' + s + '</th>').join("");
  const isi = label.map((nama, i) => '<tr><th scope="row">' + nama + '</th>' +
    seri.map(s => "<td>" + fmt(s[i]) + "</td>").join("") + "</tr>").join("");
  el(id).innerHTML = "<table><thead><tr>" + judulKolom + "</tr></thead><tbody>" + isi + "</tbody></table>";
}

function opsiDasar() {
  return {
    responsive: true, maintainAspectRatio: false, animation: false,
    locale: "id-ID",
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#14243c", titleColor: "#fff", bodyColor: "#fff",
        padding: 12, cornerRadius: 9, boxPadding: 6, titleMarginBottom: 6,
        titleFont: {size: 13, weight: 700}, bodyFont: {size: 13},
        usePointStyle: true
      }
    }
  };
}

function opsiSumbu() {
  const opsi = opsiDasar();
  const tanda = {color: warna("muted"), font: {size: kecil() ? 12 : 13, weight: 500}, padding: 7};
  opsi.interaction = {mode: "index", intersect: false};
  opsi.scales = {
    x: {
      grid: {display: false}, border: {display: false},
      ticks: {...tanda, maxRotation: 0, minRotation: 0, padding: 8}
    },
    y: {
      beginAtZero: true, grid: {color: warna("grid"), drawTicks: false},
      border: {display: false, dash: [4, 4]},
      ticks: {...tanda, padding: 10, maxTicksLimit: 6, callback: n => n >= 10000 ? fmt(n / 1000) + " rb" : fmt(n)}
    }
  };
  return opsi;
}

function tampilTren() {
  const periode = el("year").value;
  const interval = el("interval").value;
  const bulanan = interval === "month";
  const semua = periode === "all";
  const bandingkan = periode === "2012";
  const tahun = semua ? ["2011","2012"] : [periode];
  const nama = bulanan ? daftarBulan : ["Triwulan 1","Triwulan 2","Triwulan 3","Triwulan 4"];
  const label = tahun.flatMap(y => nama.map((b,i) =>
    (bulanan ? b.slice(0,3) : "TW " + (i + 1)) + (semua ? " ’" + y.slice(2) : "")));
  const rinci = tahun.flatMap(y => nama.map(b => b + (bandingkan ? "" : " " + y)));
  const nilai = tahun.flatMap(y => tren(perTahun[y], interval));
  const biru = warna("blue");
  const seri = [{
    label: semua ? "2011–2012" : periode,
    data: nilai, borderColor: biru, borderWidth: 3,
    backgroundColor: konteks => {
      const {ctx, chartArea: area} = konteks.chart;
      if (!area) return "transparent";
      const gradasi = ctx.createLinearGradient(0, area.top, 0, area.bottom);
      gradasi.addColorStop(0, biru + "40");
      gradasi.addColorStop(1, biru + "04");
      return gradasi;
    },
    pointBackgroundColor: warna("surface"), pointBorderColor: biru,
    pointBorderWidth: 2.3, pointRadius: semua && kecil() ? 1.6 : 3.6,
    pointHoverRadius: 5, pointHoverBackgroundColor: biru, fill: true,
    cubicInterpolationMode: "monotone"
  }];
  if (bandingkan) {
    seri.push({
      label: "2011", data: tren(perTahun["2011"], interval),
      borderColor: warna("secondary"), backgroundColor: warna("secondary"),
      borderWidth: 2.3, pointRadius: 0, pointHoverRadius: 4,
      borderDash: [6,5], fill: false, cubicInterpolationMode: "monotone"
    });
  }
  el("trend-legend").innerHTML = seri.map((s,i) => '<span class="legend-key"><i class="key-line' +
    (i ? ' comparison' : '') + '"></i>' + s.label + '</span>').join("");
  const opsi = opsiSumbu();
  opsi.scales.x.ticks.maxTicksLimit = kecil() ? (semua ? 4 : 6) : (semua ? 8 : 12);
  opsi.plugins.tooltip.callbacks = {
    title: item => rinci[item[0].dataIndex],
    label: ctx => (bandingkan ? ctx.dataset.label + " · " : "") + fmt(ctx.raw) + " penyewaan"
  };
  tabelGrafik("line-data", bulanan ? "Bulan" : "Triwulan", seri.map(s => s.label), rinci, seri.map(s => s.data));
  buatGrafik("line", { type: "line", data: {labels: label, datasets: seri}, options: opsi });
}

// Persentase ditulis di dalam irisan agar dua kelompok tetap bisa dibedakan tanpa warna.
const labelIrisan = {
  id: "persentase",
  afterDatasetsDraw(chart) {
    const {ctx} = chart;
    const nilai = chart.data.datasets[0].data;
    const jumlah = nilai.reduce((a,b) => a + b, 0);
    ctx.save();
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((irisan,i) => {
      const sudut = (irisan.startAngle + irisan.endAngle) / 2;
      const radius = irisan.outerRadius * (i === 0 ? .44 : .687);
      ctx.fillStyle = i === 0 ? "#fff" : "#402900";
      ctx.fillText(persen(nilai[i] / jumlah), irisan.x + Math.cos(sudut) * radius, irisan.y + Math.sin(sudut) * radius);
    });
    ctx.restore();
  }
};

function tampilKomposisi(hasil) {
  const labels = ["Terdaftar", "Nonterdaftar"];
  const data = [hasil.registered, hasil.casual];
  const opsi = opsiDasar();
  opsi.plugins.tooltip.callbacks = {
    label: ctx => fmt(ctx.raw) + " penyewaan (" + persen(ctx.raw / hasil.total) + ")"
  };
  opsi.layout = {padding: 2};
  el("pie-legend").innerHTML = labels.map((nama,i) =>
    '<div class="pie-row"><span class="dot"></span>' + nama +
    '<strong>' + fmt(data[i]) + '</strong><span class="sr-only">' +
    persen(data[i] / hasil.total) + '</span></div>').join("");
  buatGrafik("pie", {
    type: "pie", plugins: [labelIrisan], options: opsi,
    data: { labels, datasets: [{
      data, backgroundColor: [warna("blue"), warna("gold")],
      hoverOffset: 4, borderWidth: 3, borderColor: warna("surface")
    }]}
  });
}

const labelBatang = {
  id: "angkaBatang",
  afterDatasetsDraw(chart) {
    const {ctx} = chart;
    const sempit = chart.width < 430;
    const data = chart.data.datasets[0].data;
    if (chart.width < 300 || (sempit && ukuran === "sum")) return;
    ctx.save();
    ctx.fillStyle = warna("label");
    ctx.font = '600 ' + (sempit ? 12 : 13) + 'px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    chart.getDatasetMeta(0).data.forEach((batang,i) => {
      ctx.fillText(fmt(data[i]), batang.x, batang.y - 9);
    });
    ctx.restore();
  }
};

function tampilHari() {
  const rata = ukuran === "mean";
  const kumpulan = kelompokHari(aktif());
  const nilai = kumpulan.map(h => rata ? h.rerata : h.total);
  const ukuranTeks = rata ? "Rata-rata" : "Total";
  const nama = daftarHari.map(hari => kecil() ? hari.slice(0,3) : hari);
  const indeks = nilai.indexOf(Math.max(...nilai));
  el("bar-note").textContent = daftarHari[indeks] + " mencatat " +
    (rata ? "rata-rata" : "total") + " tertinggi, yaitu " + fmt(nilai[indeks]) + " penyewaan.";
  document.querySelectorAll("[data-mode]").forEach(btn => {
    btn.setAttribute("aria-pressed", btn.dataset.mode === ukuran);
  });
  const opsi = opsiSumbu();
  opsi.layout = {padding: {top: 11}};
  opsi.scales.y.grace = "9%";
  opsi.scales.x.ticks.autoSkip = false;
  opsi.plugins.tooltip.callbacks = {
    title: items => daftarHari[items[0].dataIndex],
    label: ctx => ukuranTeks + " · " + fmt(ctx.raw) + " penyewaan",
    afterLabel: ctx => kumpulan[ctx.dataIndex].jumlah + " hari tercatat"
  };
  tabelGrafik("bar-data", "Hari", [ukuranTeks], daftarHari, [nilai]);
  buatGrafik("bar", {
    type: "bar", options: opsi, plugins: [labelBatang],
    data: { labels: nama, datasets: [{
      data: nilai, label: ukuranTeks, backgroundColor: warna("teal"),
      hoverBackgroundColor: "#0c9686", maxBarThickness: 84,
      barPercentage: .74, categoryPercentage: .86, borderRadius: kecil() ? 5 : 8
    }]}
  });
}

function tampilRingkasan() {
  const hasil = ringkas(aktif());
  tampilKartu(hasil);
  tampilTren();
  tampilKomposisi(hasil);
  tampilHari();
}

function pilihanTabel() {
  const bulan = el("month").value;
  const data = aktif().filter(r => bulan === "" || r.bulan === Number(bulan));
  return data.sort((a,b) => {
    if (a[kolom] === b[kolom]) return a.date.localeCompare(b.date);
    return (a[kolom] > b[kolom] ? 1 : -1) * arah;
  });
}

function tampilTabel() {
  const data = pilihanTabel();
  const batas = Math.ceil(data.length / perHalaman);
  halaman = Math.min(Math.max(halaman, 1), batas);
  const awal = (halaman - 1) * perHalaman;
  const akhir = Math.min(awal + perHalaman, data.length);
  el("rows").innerHTML = data.slice(awal, akhir).map(r =>
    '<tr><td><span class="tanggal-lengkap">' + singkat.format(r.waktu) + '</span>' +
    '<span class="tanggal-ponsel">' + tanggalPendek.format(r.waktu) + '</span>' +
    '<span class="hari-ponsel">' + daftarHari[r.hari] + '</span></td><td>' + daftarHari[r.hari] +
    "</td><td>" + fmt(r.registered) + "</td><td>" + fmt(r.casual) +
    "</td><td>" + fmt(r.total) + "</td></tr>").join("");
  el("page-count").textContent = (awal + 1) + "–" + akhir + " dari " + data.length + " hari";
  el("page-number").textContent = halaman + " / " + batas;
  el("prev").disabled = halaman === 1;
  el("next").disabled = halaman === batas;
  document.querySelectorAll("[data-key]").forEach(btn => {
    const aktif = btn.dataset.key === kolom;
    const th = btn.closest("th");
    if (aktif) th.setAttribute("aria-sort", arah === 1 ? "ascending" : "descending");
    else th.removeAttribute("aria-sort");
    btn.querySelector("use").setAttribute("href", aktif ? "#chevron" : "#sort");
  });
}

function tampilHalaman() {
  const harian = tabelAktif();
  el("ringkasan").hidden = harian;
  el("harian").hidden = !harian;
  document.querySelectorAll("nav a").forEach(a => {
    if (a.hash === (harian ? "#harian" : "#ringkasan")) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (harian) tampilTabel();
  else tampilRingkasan();
}

function unduhCSV() {
  const data = tabelAktif() ? pilihanTabel() : aktif();
  const bulan = tabelAktif() ? el("month").value : "";
  const periode = el("year").value === "all" ? "2011-2012" : el("year").value;
  const isi = new Blob(["\uFEFF", bentukCSV(data, daftarHari)], {type: "text/csv;charset=utf-8"});
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(isi);
  tautan.download = "penyewaan-" + periode + (bulan === "" ? "" : "-" + daftarBulan[bulan].toLowerCase()) + ".csv";
  document.body.append(tautan);
  tautan.click();
  tautan.remove();
  setTimeout(() => URL.revokeObjectURL(tautan.href), 5000);
  clearTimeout(jedaNotifikasi);
  el("toast").textContent = "CSV siap diunduh · " + data.length + " baris data";
  jedaNotifikasi = setTimeout(() => el("toast").textContent = "", 3000);
}

function aturKontrol() {
  daftarBulan.forEach((nama,i) => el("month").add(new Option(nama, i)));
  document.querySelectorAll("[data-key]").forEach(btn => {
    btn.insertAdjacentHTML("beforeend", ikon("sort"));
    btn.addEventListener("click", () => {
      const kunci = btn.dataset.key;
      arah = kolom === kunci ? -arah : (kunci === "date" ? 1 : -1);
      kolom = kunci;
      halaman = 1;
      tampilTabel();
    });
  });
  el("prev").addEventListener("click", () => { halaman--; tampilTabel(); });
  el("next").addEventListener("click", () => { halaman++; tampilTabel(); });
  el("month").addEventListener("change", () => { halaman = 1; tampilTabel(); });
  el("year").addEventListener("change", () => { halaman = 1; tampilHalaman(); });
  el("interval").addEventListener("change", tampilTren);
  document.querySelectorAll("[data-mode]").forEach(btn => {
    btn.addEventListener("click", () => { ukuran = btn.dataset.mode; tampilHari(); });
  });
  el("export").addEventListener("click", unduhCSV);
  el("theme").addEventListener("click", () => {
    const tema = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTema(tema);
    try { localStorage.setItem("kayuh-tema", tema); } catch { /* Mode lokal tetap berfungsi. */ }
  });
  ["about","explain"].forEach(id => {
    el(id).addEventListener("click", () => el("details").showModal());
  });
  el("details").addEventListener("click", event => {
    if (event.target !== el("details")) return;
    const b = el("details").getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) el("details").close();
  });
  // Navigasi mempertahankan filter tahun tanpa memuat ulang halaman.
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== a.hash) history.pushState(null, "", a.hash);
      tampilHalaman();
      window.scrollTo(0,0);
    });
  });
  window.addEventListener("popstate", tampilHalaman);
  window.matchMedia("(max-width: 599px)").addEventListener("change", () => {
    if (!tabelAktif()) tampilRingkasan();
  });
}

async function mulai() {
  let tema = "light";
  try { tema = localStorage.getItem("kayuh-tema") || tema; } catch { /* Penyimpanan opsional. */ }
  setTema(tema);
  Chart.defaults.font.family = '"Plus Jakarta Sans", sans-serif';
  await document.fonts.ready;
  aturKontrol();
  siap = true;
  tampilHalaman();
}

mulai();
