export const LATEST_VERSION = '0.4.1';

export const CHANGELOG_ENTRIES = [
  {
    version: '0.4.1',
    date: '2026-12-06',
    title: 'Pewarnaan Border Badge Kolom Petugas',
    sections: [
      {
        type: 'changed',
        label: 'Ditingkatkan',
        items: [
          'Setiap nama petugas pada kolom Petugas maupun pada detail baris yang di-expand kini memiliki warna border dan latar belakang yang berbeda secara konsisten berdasarkan nama petugasnya, sehingga mudah membedakan penanggung jawab antar transaksi.',
        ],
      },
    ],
  },
  {
    version: '0.4.0',
    date: '2026-12-06',
    title: 'Kolom Petugas (User Input BukuBank)',
    sections: [
      {
        type: 'added',
        label: 'Ditambahkan',
        items: [
          'Kolom Petugas pada tabel hasil rekonsiliasi yang diambil dari kolom D (user input) file Excel BukuBank untuk transaksi berstatus Cocok dan Perlu Review.',
          'Nama petugas juga ditampilkan pada detail Kecocokan di Buku Bank saat baris di-expand dan dapat dicari melalui kolom pencarian tabel.',
        ],
      },
    ],
  },
  {
    version: '0.3.0',
    date: '2026-12-04',
    title: 'Pagination Tabel, Klasifikasi Perlu Review & Riwayat Update',
    sections: [
      {
        type: 'added',
        label: 'Ditambahkan',
        items: [
          'Pagination pada semua tab hasil rekonsiliasi (Semua, Cocok, Perlu Review, Belum Diambil, Pengecualian) dengan pilihan 5, 10, 20, 50, dan 100 baris per halaman.',
          'Klasifikasi alasan pada status Perlu Review: Beda Nominal (Buku Bank), Indikasi Terklaim Ganda / Multi-Voucher, dan Beda Nominal (Blok Wanita) beserta detail perbandingan nominal.',
          'Badge versi & modal Riwayat Update di Navbar untuk melihat changelog lengkap langsung dari aplikasi.',
        ],
      },
      {
        type: 'changed',
        label: 'Ditingkatkan',
        items: [
          'Performa rendering tabel untuk ribuan baris transaksi karena DOM hanya merender baris pada halaman aktif.',
          'Pencarian tabel kini turut mengindeks alasan dan detail Perlu Review.',
        ],
      },
    ],
  },
  {
    version: '0.2.0',
    date: '2026-11-22',
    title: 'Dukungan Blok Wanita, Optimasi Engine & Ekspor Excel',
    sections: [
      {
        type: 'added',
        label: 'Ditambahkan',
        items: [
          'Dukungan sumber data opsional Blok Wanita beserta parser otomatis dan pencocokan sekunder untuk transaksi Belum Diambil.',
          'Indikator asal sumber data (Buku Bank, Blok Wanita, atau Keduanya) pada badge status transaksi.',
          'Kartu ringkasan metrik khusus Blok Wanita pada SummaryCards dan kolom Tanggal & Jam Transaksi.',
        ],
      },
      {
        type: 'changed',
        label: 'Ditingkatkan',
        items: [
          'Precomputing index, chunking async dengan MessageChannel, serta useDeferredValue untuk pencarian real-time tanpa lag.',
          'Migrasi ekspor laporan ke format Excel (.xlsx) resmi dengan header formal dan baris total.',
        ],
      },
    ],
  },
  {
    version: '0.1.0',
    date: '2026-11-01',
    title: 'Rilis Awal QLola Filtering',
    sections: [
      {
        type: 'added',
        label: 'Ditambahkan',
        items: [
          'Upload dan parsing file DataQLOLA serta BukuBank.',
          'Mesin pencocokan otomatis berdasarkan nominal dan deskripsi ternormalisasi.',
          'Tampilan tabel hasil rekonsiliasi dengan filter status dan pencarian.',
        ],
      },
    ],
  },
];
