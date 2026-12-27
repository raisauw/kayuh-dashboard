Raifanka Raisa Ramadhan
2311102205

## Judul dan Tujuan Dashboard

Kayuh menampilkan data penyewaan sepeda Capital Bikeshare di Washington, D.C. Tujuannya adalah membandingkan pola penyewaan antartahun, mengetahui hari tersibuk, serta melihat proporsi penyewaan setiap kelompok pengguna.

## Sumber dan deskripsi singkat dataset

Hadi Fanaee-T (2013). [Bike Sharing](https://doi.org/10.24432/C5W894). UCI Machine Learning Repository. Lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Berkas [day.csv](data/day.csv) memuat 731 baris harian dari 1 Januari 2011 sampai 31 Desember 2012. Setiap baris memuat jumlah penyewaan pada satu tanggal. Satu pengguna dapat menyewa sepeda lebih dari sekali.

## Penjelasan masing-masing visualisasi

Selama 2011–2012, Capital Bikeshare mencatat 3.292.679 penyewaan sepeda dengan rata-rata 4.504 penyewaan per hari. Jumlah penyewaan harian tertinggi terjadi pada 15 September 2012 sebanyak 8.714 penyewaan. Jumlah tersebut hampir dua kali lipat dari rata-rata penyewaan harian selama periode pengamatan.

1. LINE CHART
   Jumlah penyewaan sepeda meningkat sebesar 64,9%, dari 1.243.103 penyewaan pada 2011 menjadi 2.049.576 penyewaan pada 2012. Setiap bulan pada 2012 mencatat jumlah penyewaan yang lebih tinggi dibandingkan bulan yang sama pada 2011. Pada 2011, jumlah penyewaan mencapai puncaknya pada Juni sebanyak 143.512 penyewaan. Pada 2012, puncak penyewaan terjadi pada September sebanyak 218.573 penyewaan. Kedua tahun tersebut memiliki pola yang serupa, yaitu peningkatan jumlah penyewaan sejak awal tahun hingga mencapai puncaknya, kemudian mengalami penurunan secara bertahap hingga Desember.

2. PIE CHART
   Pengguna terdaftar mendominasi penyewaan sepeda selama 2011–2012 dengan 2.672.662 penyewaan (81,2%). Sementara itu, pengguna nonterdaftar mencatat 620.017 penyewaan (18,8%). Artinya, sekitar empat dari setiap lima penyewaan sepeda dilakukan oleh pengguna terdaftar. Jumlah penyewaan oleh pengguna nonterdaftar meningkat dari 247.252 pada 2011 menjadi 372.765 pada 2012. Namun, proporsinya terhadap total penyewaan turun dari 19,9% menjadi 18,2% karena jumlah penyewaan oleh pengguna terdaftar tumbuh lebih cepat.

3. BAR CHART
   Rata-rata penyewaan sepeda selama 2011–2012 meningkat secara bertahap dari Senin hingga Jumat. Jumat mencatat rata-rata tertinggi sebanyak 4.690 penyewaan per hari. Rata-rata penyewaan kemudian turun menjadi 4.551 pada Sabtu dan mencapai nilai terendah pada Minggu sebanyak 4.229 penyewaan per hari. Selisih rata-rata penyewaan antara Jumat dan Minggu mencapai 461 penyewaan. Berdasarkan perbandingan antartahun, hari dengan rata-rata penyewaan tertinggi mengalami perubahan. Pada 2011, rata-rata penyewaan tertinggi terjadi pada Jumat sebanyak 3.500 penyewaan per hari. Pada 2012, rata-rata penyewaan tertinggi terjadi pada Kamis sebanyak 5.978 penyewaan per hari.

## Link deployment aplikasi

- GitHub: https://github.com/raisauw/kayuh-dashboard
- Vercel: https://kayuh-dashboard.vercel.app/
