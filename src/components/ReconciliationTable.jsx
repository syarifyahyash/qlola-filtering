import React, { useState, useMemo, useDeferredValue, useEffect } from 'react';
import { Search, X, CheckCircle2, AlertTriangle, Clock, Ban, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';
import { formatRupiah } from '../utils/normalizer';
import { exportAllToExcel, exportBelumDiambilToExcel, exportPerluReviewToExcel, exportMatchedToExcel, exportPengecualianToExcel, exportToExcel, formatRowDateTime } from '../utils/exportReport';

const STATUS_CONFIG = {
  MATCHED: {
    label: 'Cocok',
    bgRow: '',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  PERLU_REVIEW: {
    label: 'Perlu Review',
    bgRow: 'bg-amber-50/40',
    badge: 'bg-amber-50 text-amber-700 border-amber-300',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
  },
  BELUM_DIAMBIL: {
    label: 'Belum Diambil',
    bgRow: 'bg-rose-50/30',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  PENGECUALIAN: {
    label: 'Pengecualian',
    bgRow: 'bg-slate-50/70',
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    icon: <Ban className="w-3.5 h-3.5" />,
  },
};

const SOURCE_LABELS = {
  BUKU_BANK: 'Buku Bank',
  BLOK_WANITA: 'Blok Wanita',
  KEDUANYA: 'Buku Bank + Blok Wanita',
};

const SOURCE_STYLE = {
  BUKU_BANK: {
    label: 'Buku Bank',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  BLOK_WANITA: {
    label: 'Blok Wanita',
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  KEDUANYA: {
    label: 'Keduanya',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
};

function StatusBadge({ status, source }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.BELUM_DIAMBIL;
  const src = SOURCE_STYLE[source];
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.badge}`}>
        {cfg.icon}
        {cfg.label}
      </span>
      {src && (
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10px] font-bold leading-tight whitespace-nowrap ${src.badge}`}
          title={`Sumber data: ${SOURCE_LABELS[source] || source}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
          {src.label}
        </span>
      )}
    </div>
  );
}

const BW_CONFIG = {
  TERCATAT: {
    label: 'Tercatat',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  NOMINAL_BEDA: {
    label: 'Nominal Beda',
    badge: 'bg-amber-50 text-amber-700 border-amber-300',
    icon: <AlertTriangle className="w-3 h-3" />,
  },
  TIDAK_TERCATAT: {
    label: 'Tidak Tercatat',
    badge: 'bg-slate-50 text-slate-500 border-slate-200',
    icon: <Clock className="w-3 h-3" />,
  },
};

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100];

const PETUGAS_PALETTE = [
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-amber-50 text-amber-700 border-amber-200',
  'bg-violet-50 text-violet-700 border-violet-200',
  'bg-rose-50 text-rose-700 border-rose-200',
  'bg-teal-50 text-teal-700 border-teal-200',
  'bg-indigo-50 text-indigo-700 border-indigo-200',
  'bg-orange-50 text-orange-700 border-orange-200',
  'bg-cyan-50 text-cyan-700 border-cyan-200',
  'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
];

function getPetugasBadgeStyle(name) {
  const key = (name || '').trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return PETUGAS_PALETTE[hash % PETUGAS_PALETTE.length];
}

function getPetugasList(item) {
  if (item.status !== 'MATCHED' && item.status !== 'PERLU_REVIEW') return [];
  return [...new Set((item.bbMatches || []).map(bb => (bb.userInput || '').trim()).filter(Boolean))];
}

function getPetugasLabel(item) {
  return getPetugasList(item).join(', ');
}

function ReconciliationTable({ results, activeFilter }) {
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  // Pencarian ditunda supaya mengetik tetap responsif untuk ribuan baris.
  const deferredSearch = useDeferredValue(search);
  const isFiltering = deferredSearch !== search;

  // Precompute teks pencarian sekali per perubahan data, bukan setiap ketikan.
  const indexed = useMemo(
    () => results.map(row => ({
      row,
      haystack: [
        row.deskripsi,
        row.namaPenerima,
        row.exclusionReason || '',
        row.reviewReason || '',
        row.reviewDetail || '',
        getPetugasLabel(row),
        String(row.nominal),
        row.qlRow?.mutasiDebet ? String(row.qlRow.mutasiDebet) : '',
        row.matchSource ? (SOURCE_LABELS[row.matchSource] || '') : '',
        formatRowDateTime(row.tanggal || row.qlRow?.tanggal, row.jamTran || row.qlRow?.jamTran),
        row.blokWanita?.tanggalPenarikan || '',
        ...(row.blokWanita?.matches || []).map(m => `${m.nominal} ${m.tanggalPenarikan}`),
      ].join('\n').toLowerCase(),
    })),
    [results],
  );

  // Filter by activeFilter tab + search
  const filtered = useMemo(() => {
    const q = deferredSearch.toLowerCase().trim();
    return indexed
      .filter(({ row }) => {
        if (activeFilter === 'matched') return row.status === 'MATCHED';
        if (activeFilter === 'review') return row.status === 'PERLU_REVIEW';
        if (activeFilter === 'belum') return row.status === 'BELUM_DIAMBIL';
        if (activeFilter === 'pengecualian') return row.status === 'PENGECUALIAN';
        return true; // 'all'
      })
      .filter(({ haystack }) => !q || haystack.includes(q))
      .map(({ row }) => row);
  }, [indexed, activeFilter, deferredSearch]);

  useEffect(() => {
    setCurrentPage(1);
    setExpandedId(null);
  }, [activeFilter, deferredSearch, results, pageSize]);

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;

  const paginatedRows = useMemo(
    () => filtered.slice(startIndex, startIndex + pageSize),
    [filtered, startIndex, pageSize],
  );

  const handleExport = () => {
    if (search.trim()) {
      return exportToExcel(filtered, activeFilter);
    }
    if (activeFilter === 'belum') return exportBelumDiambilToExcel(results);
    if (activeFilter === 'review') return exportPerluReviewToExcel(results);
    if (activeFilter === 'matched') return exportMatchedToExcel(results);
    if (activeFilter === 'pengecualian') return exportPengecualianToExcel(results);
    return exportAllToExcel(results);
  };

  if (results.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        Upload kedua file terlebih dahulu untuk melihat hasil rekonsiliasi.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Search + Export Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 print:hidden">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari deskripsi, nama penerima, atau nominal..."
            className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 justify-between sm:justify-start">
          <span className="text-xs text-slate-500 font-semibold">
            {filtered.length.toLocaleString('id-ID')} baris
            {isFiltering && <span className="text-slate-400 font-normal"> · memfilter…</span>}
          </span>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3 w-10 text-center">No</th>
                <th className="py-3 px-3 min-w-[145px]">Tgl / Jam</th>
                <th className="py-3 px-3 min-w-[260px]">Deskripsi QLola</th>
                <th className="py-3 px-3 min-w-[120px] text-right">Nominal</th>
                <th className="py-3 px-3 min-w-[200px]">Nama Penerima</th>
                <th className="py-3 px-3 min-w-[130px]">Petugas</th>
                <th className="py-3 px-3 w-40 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                    Tidak ada transaksi yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((item, idx) => {
                  const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.BELUM_DIAMBIL;
                  const isExpanded = expandedId === item.id;
                  return (
                    <React.Fragment key={item.id}>
                      <tr
                        className={`transition-colors hover:bg-slate-50 ${cfg.bgRow} cursor-pointer`}
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      >
                        {/* No */}
                        <td className="py-3 px-3 text-center text-slate-400 font-mono text-[11px]">{startIndex + idx + 1}</td>

                        {/* Tanggal & Jam */}
                        <td className="py-3 px-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {formatRowDateTime(item.tanggal || item.qlRow?.tanggal, item.jamTran || item.qlRow?.jamTran)}
                        </td>

                        {/* Deskripsi */}
                        <td className="py-3 px-3">
                          <div className="font-mono text-xs text-slate-700 truncate max-w-[300px]" title={item.deskripsi || '(Deskripsi kosong)'}>
                            {item.deskripsi || <span className="italic text-slate-400">(Deskripsi kosong)</span>}
                          </div>
                        </td>

                        {/* Nominal */}
                        <td className="py-3 px-3 text-right font-bold font-mono whitespace-nowrap text-slate-900">
                          <div>{formatRupiah(item.nominal)}</div>
                          {item.nominal === 0 && item.qlRow?.mutasiDebet > 0 && (
                            <div className="text-[10px] font-normal text-slate-400">
                              Debet: {formatRupiah(item.qlRow.mutasiDebet)}
                            </div>
                          )}
                        </td>

                        {/* Nama Penerima / Alasan Pengecualian */}
                        <td className="py-3 px-3">
                          {item.status === 'MATCHED' && (
                            <span className="font-semibold text-slate-900">{item.namaPenerima}</span>
                          )}
                          {item.status === 'PERLU_REVIEW' && (
                            <div className="space-y-0.5">
                              <div className="text-amber-700 font-medium text-xs">{item.namaPenerima}</div>
                              {item.reviewReason && (
                                <div className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-100/80 text-amber-800 text-[10px] font-semibold">
                                  {item.reviewReason}
                                </div>
                              )}
                            </div>
                          )}
                          {item.status === 'BELUM_DIAMBIL' && (
                            <span className="text-rose-400 italic text-xs">-</span>
                          )}
                          {item.status === 'PENGECUALIAN' && (
                            <span className="text-slate-600 italic text-xs">{item.exclusionReason || 'Pengecualian'}</span>
                          )}
                        </td>

                        {/* Petugas */}
                        <td className="py-3 px-3">
                          {(() => {
                            const petugasList = getPetugasList(item);
                            if (petugasList.length === 0) return <span className="text-slate-300 text-xs">-</span>;
                            return (
                              <div className="flex flex-wrap gap-1">
                                {petugasList.map(name => (
                                  <span
                                    key={name}
                                    className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-semibold ${getPetugasBadgeStyle(name)}`}
                                  >
                                    {name}
                                  </span>
                                ))}
                              </div>
                            );
                          })()}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <StatusBadge status={item.status} source={item.matchSource} />
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                          </div>
                        </td>
                      </tr>

                      {/* Expanded row: detail BukuBank matches */}
                      {isExpanded && (
                        <tr className="bg-slate-50/80">
                          <td colSpan={7} className="px-6 py-4 border-t border-slate-200">
                            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                              Detail Transaksi {item.qlRow?._rowIndex ? `(Baris Excel #${item.qlRow._rowIndex})` : ''}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                              <div>
                                <span className="text-slate-400 block mb-1">Deskripsi Lengkap (QLola):</span>
                                <span className="font-mono text-slate-800 break-all text-[11px]">
                                  {item.deskripsi || '(Deskripsi kosong)'}
                                </span>
                                {item.qlRow?.mutasiDebet > 0 && (
                                  <div className="mt-1.5 text-[11px] text-slate-600 font-mono">
                                    Mutasi Debet: <span className="font-semibold">{formatRupiah(item.qlRow.mutasiDebet)}</span>
                                  </div>
                                )}
                              </div>
                              {item.status === 'PERLU_REVIEW' && (item.reviewReason || item.reviewDetail) && (
                                <div>
                                  <span className="text-slate-400 block mb-1">Alasan Perlu Review:</span>
                                  <div className="bg-amber-50/70 rounded-xl border border-amber-200 p-2.5">
                                    <div className="font-semibold text-amber-800">{item.reviewReason || 'Perlu Review'}</div>
                                    {item.reviewDetail && (
                                      <div className="text-amber-700 text-[11px] mt-0.5">{item.reviewDetail}</div>
                                    )}
                                  </div>
                                </div>
                              )}
                              {item.status === 'PENGECUALIAN' && (
                                <div>
                                  <span className="text-slate-400 block mb-1">Alasan Pengecualian:</span>
                                  <div className="bg-white rounded-xl border border-slate-200 p-2.5">
                                    <div className="font-semibold text-slate-700">{item.exclusionReason || 'Pengecualian'}</div>
                                    <div className="text-slate-500 text-[11px] mt-0.5">
                                      Baris ini tidak diikutsertakan dalam pencocokan Buku Bank / Blok Wanita.
                                    </div>
                                  </div>
                                </div>
                              )}
                              {item.bbMatches?.length > 0 && (
                                <div>
                                  <span className="text-slate-400 block mb-1">Kecocokan di Buku Bank ({item.bbMatches.length}):</span>
                                  {item.bbMatches.map((bb, bi) => (
                                    <div key={bi} className="bg-white rounded-xl border border-slate-200 p-2.5 mb-1.5">
                                      <div className="font-semibold text-slate-900">{bb.namaPenerima || '(Nama kosong)'}</div>
                                      <div className="flex flex-wrap items-center gap-1.5 text-slate-500 text-[11px] mt-0.5">
                                        <span>Voucher: {bb.nomorVoucher || '-'}</span>
                                        {bb.userInput && (
                                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md border text-[10px] font-semibold ${getPetugasBadgeStyle(bb.userInput)}`}>
                                            Petugas: {bb.userInput}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {item.blokWanita && (
                                <div>
                                  <span className="text-slate-400 block mb-1">Pengecekan Blok Wanita:</span>
                                  <div className="bg-white rounded-xl border border-slate-200 p-2.5 mb-1.5">
                                    <div className={`font-semibold ${
                                      item.blokWanita.status === 'TERCATAT'
                                        ? 'text-emerald-700'
                                        : item.blokWanita.status === 'NOMINAL_BEDA'
                                          ? 'text-amber-700'
                                          : 'text-slate-500'
                                    }`}>
                                      {BW_CONFIG[item.blokWanita.status]?.label || '-'}
                                      {item.blokWanita.tanggalPenarikan ? ` · ${item.blokWanita.tanggalPenarikan}` : ''}
                                    </div>
                                    {item.blokWanita.matches?.length > 0 ? (
                                      item.blokWanita.matches.map((m, mi) => (
                                        <div key={mi} className="text-[11px] text-slate-500 mt-1">
                                          <span className="font-mono font-semibold text-slate-700">{formatRupiah(m.nominal)}</span>
                                          {m.tanggalPenarikan ? ` · ${m.tanggalPenarikan}` : ''}
                                          <div className="font-mono truncate" title={m.deskripsi}>{m.deskripsi}</div>
                                        </div>
                                      ))
                                    ) : (
                                      <div className="text-[11px] text-slate-500 mt-1">
                                        Transaksi ini tidak ditemukan pada rekap penarikan Blok Wanita.
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalRows > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/70 text-xs text-slate-600 print:hidden">
            <div className="flex items-center gap-3">
              <span>
                Menampilkan <span className="font-semibold text-slate-800">{(startIndex + 1).toLocaleString('id-ID')}</span>–
                <span className="font-semibold text-slate-800">{Math.min(startIndex + pageSize, totalRows).toLocaleString('id-ID')}</span> dari{' '}
                <span className="font-semibold text-slate-800">{totalRows.toLocaleString('id-ID')}</span> baris
              </span>
              <label className="inline-flex items-center gap-1.5">
                <span className="text-slate-500">Baris:</span>
                <select
                  value={pageSize}
                  onChange={e => setPageSize(Number(e.target.value))}
                  aria-label="Jumlah baris per halaman"
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  {PAGE_SIZE_OPTIONS.map(size => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Halaman sebelumnya"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Sebelumnya
              </button>
              <span className="px-2 font-medium text-slate-700">
                Halaman <span className="font-semibold">{safePage}</span> dari <span className="font-semibold">{totalPages}</span>
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Halaman berikutnya"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Berikutnya
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default React.memo(ReconciliationTable);

