import { loadXLSX } from './xlsxLoader';

/**
 * Parse angka nominal dari nilai sel Excel atau CSV (mendukung format Indonesia & US).
 */
function parseAmount(rawVal) {
  if (typeof rawVal === 'number') return Number.isFinite(rawVal) ? rawVal : 0;
  const str = String(rawVal || '').trim();
  if (!str) return 0;

  const cleaned = str.replace(/[^0-9.,-]/g, '');
  if (!cleaned) return 0;

  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');

  let normalized = cleaned;
  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (lastComma !== -1) {
    if (/,\d{1,2}$/.test(cleaned) && (cleaned.match(/,/g) || []).length === 1) {
      normalized = cleaned.replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (lastDot !== -1) {
    const dotCount = (cleaned.match(/\./g) || []).length;
    if (dotCount > 1 || /^-?\d{1,3}(\.\d{3})+$/.test(cleaned)) {
      normalized = cleaned.replace(/\./g, '');
    }
  }

  const num = Number(normalized);
  return Number.isFinite(num) ? num : 0;
}

/**
 * Parse file BukuBank dari Excel atau CSV.
 * 
 * Struktur file BukuBank:
 *  - Header laporan di atas (Judul, Tanggal, dll)
 *  - Baris header kolom:
 *      No | Nomor Voucher | Deskripsi | User Input | Nama Narapidana/Penerima | Nominal | ...
 *  - Baris data transaksi
 * 
 * Kolom yang dipakai:
 *  - Deskripsi (biasanya kolom index 2)
 *  - Nama Penerima (biasanya kolom index 4)
 *  - Nominal (biasanya kolom index 5)
 */
export async function parseBukuBank(fileArrayBuffer) {
  const XLSX = await loadXLSX();
  const workbook = XLSX.read(new Uint8Array(fileArrayBuffer), { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  // Cari baris header kolom secara dinamis
  let headerIdx = rows.findIndex(row => {
    const rowStr = row.map(c => String(c).toLowerCase()).join(' ');
    return rowStr.includes('deskripsi') &&
           (rowStr.includes('voucher') || rowStr.includes('nominal') || rowStr.includes('narapidana') || rowStr.includes('penerima') || rowStr.includes('no'));
  });

  if (headerIdx === -1) {
    // Default fallback ke baris ke-4 (index 3) jika tidak terdeteksi
    headerIdx = 3;
  }

  const headerRow = rows[headerIdx] || [];

  // Cari index kolom secara dinamis
  let deskCol = headerRow.findIndex(c => /deskripsi/i.test(String(c)));
  let namaCol = headerRow.findIndex(c => /nama|narapidana|penerima/i.test(String(c)));
  let nomCol = headerRow.findIndex(c => /^nominal$/i.test(String(c).trim()));
  let voucherCol = headerRow.findIndex(c => /voucher/i.test(String(c)));

  if (deskCol === -1) deskCol = 2;
  if (namaCol === -1) namaCol = 4;
  if (nomCol === -1) nomCol = 5;
  if (voucherCol === -1) voucherCol = 1;

  const dataRows = rows.slice(headerIdx + 1);

  return dataRows
    .filter(row => {
      const deskripsi = String(row[deskCol] || '').trim();
      const nominal = parseAmount(row[nomCol]);
      // Abaikan baris kosong dan nominal 0 atau baris TOTAL
      const isTotalRow = String(row[0] || '').toUpperCase().includes('TOTAL') || deskripsi.toUpperCase().includes('TOTAL');
      return deskripsi.length > 0 && nominal > 0 && !isTotalRow;
    })
    .map((row, idx) => {
      const nominal = parseAmount(row[nomCol]);
      return {
        _rowIndex: headerIdx + 2 + idx,
        nomorVoucher: String(row[voucherCol] || '').trim(),
        deskripsi: String(row[deskCol] || '').trim(),
        userInput: String(row[3] || '').trim(),
        namaPenerima: String(row[namaCol] || '').trim(),
        nominal,
      };
    });
}

/**
 * Parse file DataQlola dari Excel atau CSV.
 *
 * Semua baris non-kosong setelah header dimuat agar tidak ada baris yang hilang
 * secara diam-diam. Baris yang sebelumnya diabaikan (nominal kredit <= 0 /
 * mutasi debet, deskripsi kosong, atau baris TOTAL) tetap dimuat dengan flag
 * `isIgnored = true` sehingga masuk ke tab Pengecualian.
 *
 * Struktur file DataQlola:
 *  - Baris header kolom:
 *      ID_NUM | SEQ | NO_REK | NAMA | VALUTA | JENIS_REKENING |
 *      DATE | JAM_TRAN | KODE_TRAN | DESK_TRAN |
 *      SALDO_AWAL | MUTASI_DEBET | MUTASI_KREDIT | ...
 *  - Baris data transaksi
 */
export async function parseDataQlola(fileArrayBuffer) {
  const XLSX = await loadXLSX();
  const workbook = XLSX.read(new Uint8Array(fileArrayBuffer), { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  // Cari baris header secara dinamis
  let headerIdx = rows.findIndex(row => {
    const rowStr = row.map(c => String(c).toUpperCase()).join(' ');
    return (rowStr.includes('DESK_TRAN') || rowStr.includes('DESKRIPSI')) &&
           (rowStr.includes('MUTASI') || rowStr.includes('KREDIT') || rowStr.includes('NOMINAL'));
  });

  if (headerIdx === -1) {
    headerIdx = 0; // Default baris 1
  }

  const headerRow = rows[headerIdx] || [];

  let deskCol = headerRow.findIndex(c => /DESK_TRAN|DESKRIPSI/i.test(String(c)));
  let nomCol = headerRow.findIndex(c => /MUTASI_KREDIT|KREDIT|NOMINAL/i.test(String(c)));
  let debetCol = headerRow.findIndex(c => /MUTASI_DEBET|DEBET|DEBIT/i.test(String(c)));
  let dateCol = headerRow.findIndex(c => /^DATE$|^TANGGAL$/i.test(String(c)));
  let jamCol = headerRow.findIndex(c => /JAM_TRAN|JAM/i.test(String(c)));
  let idCol = headerRow.findIndex(c => /ID_NUM|^NO$/i.test(String(c)));

  if (deskCol === -1) deskCol = 9;
  if (nomCol === -1) nomCol = 12;
  if (debetCol === -1 && headerRow.length > 12 && nomCol === 12) debetCol = 11;
  if (dateCol === -1) dateCol = 6;
  if (jamCol === -1) jamCol = 7;
  if (idCol === -1) idCol = 0;

  const dataRows = rows.slice(headerIdx + 1);
  const parsed = [];

  dataRows.forEach((row, idx) => {
    const isBlankRow = row.every(c => String(c ?? '').trim() === '');
    if (isBlankRow) return;

    const deskripsi = String(row[deskCol] || '').trim();
    const nominal = parseAmount(row[nomCol]);
    const mutasiDebet = debetCol !== -1 ? parseAmount(row[debetCol]) : 0;

    const firstCellUpper = String(row[0] || '').trim().toUpperCase();
    const idCellUpper = String(row[idCol] || '').trim().toUpperCase();
    const descUpper = deskripsi.toUpperCase();
    const isTotalRow =
      firstCellUpper.includes('TOTAL') ||
      idCellUpper.includes('TOTAL') ||
      /^(GRAND\s+)?TOTAL(\s+MUTASI)?$/.test(descUpper) ||
      (descUpper.includes('TOTAL') && !row[dateCol]);

    let isIgnored = false;
    let ignoreReason = '';
    if (isTotalRow) {
      isIgnored = true;
      ignoreReason = 'Baris Total';
    } else if (deskripsi.length === 0) {
      isIgnored = true;
      ignoreReason = 'Deskripsi kosong';
    } else if (nominal <= 0) {
      isIgnored = true;
      ignoreReason = mutasiDebet > 0 ? 'Mutasi Debet (Dana Keluar)' : 'Nominal Kredit 0';
    }

    parsed.push({
      _rowIndex: headerIdx + 2 + idx,
      idNum: row[idCol] || (idx + 1),
      seq: row[1],
      tanggal: row[dateCol],
      jamTran: row[jamCol],
      kodeTran: row[8],
      deskripsi,
      nominal,
      mutasiDebet,
      isTotalRow,
      isIgnored,
      ignoreReason,
    });
  });

  return parsed;
}

/**
 * Parse file Rekap Penarikan Tunai Blok Wanita dari Excel atau CSV.
 *
 * Struktur file:
 *  - Judul laporan di atas
 *  - Baris header: No | Bukti Pengiriman | Tanggal Penarikan Tunai | Nominal | Admin 5% | Total Penerimaan Tunai
 *  - Baris data transaksi, diakhiri baris "Total"
 *
 * Kolom yang dipakai:
 *  - Bukti Pengiriman (kolom B) -> deskripsi transaksi
 *  - Nominal (kolom D) -> nominal
 *  - Tanggal Penarikan Tunai (kolom C) -> informasi tambahan
 */
export async function parseBlokWanita(fileArrayBuffer) {
  const XLSX = await loadXLSX();
  const workbook = XLSX.read(new Uint8Array(fileArrayBuffer), { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  // Cari baris header kolom secara dinamis
  let headerIdx = rows.findIndex(row => {
    const rowStr = row.map(c => String(c).toLowerCase()).join(' ');
    return (rowStr.includes('bukti pengiriman') || rowStr.includes('deskripsi')) &&
           rowStr.includes('nominal');
  });

  if (headerIdx === -1) {
    headerIdx = 2; // Default baris ke-3 (index 2)
  }

  const headerRow = rows[headerIdx] || [];

  let deskCol = headerRow.findIndex(c => /bukti pengiriman|deskripsi/i.test(String(c)));
  let nomCol = headerRow.findIndex(c => /^nominal$/i.test(String(c).trim()));
  let tglCol = headerRow.findIndex(c => /tanggal penarikan/i.test(String(c)));

  if (deskCol === -1) deskCol = 1;
  if (nomCol === -1) nomCol = 3;
  if (tglCol === -1) tglCol = 2;

  const dataRows = rows.slice(headerIdx + 1);

  return dataRows
    .filter(row => {
      const deskripsi = String(row[deskCol] || '').trim();
      const nominal = parseAmount(row[nomCol]);
      const isTotalRow = String(row[0] || '').toUpperCase().includes('TOTAL') || deskripsi.toUpperCase().includes('TOTAL');
      return deskripsi.length > 0 && nominal > 0 && !isTotalRow;
    })
    .map((row, idx) => {
      const nominal = parseAmount(row[nomCol]);
      return {
        _index: idx,
        _rowIndex: headerIdx + 2 + idx,
        // Rapikan tab/newline agar enak ditampilkan & dicocokkan
        deskripsi: String(row[deskCol] || '').replace(/\s+/g, ' ').trim(),
        nominal,
        tanggalPenarikan: String(row[tglCol] || '').trim(),
      };
    });
}
