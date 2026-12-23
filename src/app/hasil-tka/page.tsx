"use client";

import React, { useState, useMemo } from "react";
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase"; // <-- sesuaikan dengan path firebase config kamu
import {
  Search,
  Award,
  CheckCircle2,
  AlertCircle,
  User,
  Calendar,
  Hash,
  Loader2,
  Info,
  Sparkles,
  BookOpen,
} from "lucide-react";

interface NilaiMapel {
  mapel: string;
  skor: number;
  kategori: "Baik" | "Memadai" | "Kurang" | string;
}

interface HasilTKASiswa {
  nisn: string;
  nomorPeserta: string;
  nama: string;
  ttl: string;
  tanggalLahir: string; // format: "YYYY-MM-DD"
  nilai: NilaiMapel[];
}

type SearchMode = "nisn" | "nama";

function getKategoriStyle(kategori: string) {
  const k = kategori.toLowerCase();
  if (k === "baik" || k === "sangat baik") {
    return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/30";
  }
  if (k === "memadai") {
    return "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/30";
  }
  return "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:bg-rose-400/15 dark:text-rose-300 dark:border-rose-400/30";
}

function getBarGradient(kategori: string) {
  const k = kategori.toLowerCase();
  if (k === "baik" || k === "sangat baik") {
    return "from-emerald-500 to-teal-400";
  }
  if (k === "memadai") {
    return "from-blue-500 to-cyan-400";
  }
  return "from-rose-500 to-amber-400";
}

export default function HasilTKAPage() {
  const [mode, setMode] = useState<SearchMode>("nisn");
  const [nisn, setNisn] = useState("");
  const [nama, setNama] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");

  // Anti-spam states: honeypot & cooldown
  const [website, setWebsite] = useState("");
  const [cooldown, setCooldown] = useState(false);

  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [siswa, setSiswa] = useState<HasilTKASiswa | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSwitchMode = (newMode: SearchMode) => {
    setMode(newMode);
    setHasSearched(false);
    setSiswa(null);
    setErrorMsg(null);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Cek honeypot: jika terisi, berarti bot -> hentikan diam-diam
    if (website.trim() !== "") {
      setLoading(false);
      return;
    }

    // 2. Cek cooldown agar tombol tidak bisa di-spam klik
    if (cooldown || loading) return;
    setCooldown(true);
    setTimeout(() => setCooldown(false), 2000);

    setLoading(true);
    setHasSearched(true);
    setErrorMsg(null);
    setSiswa(null);

    try {
      if (mode === "nisn") {
        const cleanNisn = nisn.trim();
        if (!cleanNisn) {
          setLoading(false);
          return;
        }

        const docRef = doc(db, "hasil_tka", cleanNisn);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setSiswa(docSnap.data() as HasilTKASiswa);
        } else {
          setSiswa(null);
        }
      } else {
        const cleanNama = nama.trim().toLowerCase();
        const cleanTgl = tanggalLahir.trim();

        if (!cleanNama || !cleanTgl) {
          setErrorMsg("Mohon lengkapi Nama Lengkap dan Tanggal Lahir terlebih dahulu.");
          setLoading(false);
          return;
        }

        // Query berdasarkan tanggalLahir ("YYYY-MM-DD"), lalu cocokkan nama di client
        const q = query(
          collection(db, "hasil_tka"),
          where("tanggalLahir", "==", cleanTgl),
          limit(5)
        );
        const snapshot = await getDocs(q);

        let matched: HasilTKASiswa | null = null;
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as HasilTKASiswa;
          if (data.nama.toLowerCase().includes(cleanNama)) {
            matched = data;
          }
        });

        setSiswa(matched);
      }
    } catch (err) {
      console.error("Gagal mengambil data TKA:", err);
      setErrorMsg("Terjadi kendala koneksi saat memuat data. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const rataRata = useMemo(() => {
    if (!siswa || siswa.nilai.length === 0) return "0.00";
    const total = siswa.nilai.reduce((acc, item) => acc + item.skor, 0);
    return (total / siswa.nilai.length).toFixed(2);
  }, [siswa]);

  const isSubmitDisabled =
    loading ||
    cooldown ||
    (mode === "nisn" ? !nisn.trim() : !nama.trim() || !tanggalLahir.trim());

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* HERO SECTION */}
        <section className="text-center mb-10 animate-in fade-in slide-in-from-bottom-3 duration-500">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-white/70 dark:bg-blue-500/10 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 shadow-sm mb-5">
            <Award className="h-3.5 w-3.5" />
            Portal Resmi SMKS Al Kaaffah Kepanjen
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Pengumuman Hasil{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-cyan-300 bg-clip-text text-transparent">
              TKA 2026
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Tidak perlu memasukkan NPSN atau memilih provinsi. Cukup gunakan{" "}
            <strong className="text-slate-900 dark:text-white">NISN</strong> atau{" "}
            <strong className="text-slate-900 dark:text-white">
              Nama &amp; Tanggal Lahir
            </strong>{" "}
            untuk melihat hasil TKA kamu.
          </p>
        </section>

        {/* SEARCH CARD (GLASSMORPHISM + 2 MODE TAB) */}
        <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-900/55 backdrop-blur-xl p-5 sm:p-6 shadow-[0_8px_30px_rgb(15,23,42,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.35)] mb-8">
          {/* Toggle Tabs */}
          <div className="mb-5 flex justify-center">
            <div className="inline-flex rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-slate-950/60 p-1">
              <button
                type="button"
                onClick={() => handleSwitchMode("nisn")}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  mode === "nisn"
                    ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Cari pakai NISN
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode("nama")}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  mode === "nama"
                    ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Nama &amp; Tanggal Lahir
              </button>
            </div>
          </div>

          <form onSubmit={handleSearch} className="space-y-3">
            {/* Honeypot anti-bot (tersembunyi dari user asli) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
            >
              <label htmlFor="website_url">Website</label>
              <input
                id="website_url"
                name="website_url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {mode === "nisn" ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value)}
                    placeholder="Masukkan 10 digit NISN kamu..."
                    className="w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 py-3.5 pl-12 pr-4 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-blue-600/25 dark:shadow-blue-500/20 transition active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mencari...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Lihat Hasil
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama lengkap (sesuai data sekolah)..."
                    className="w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 py-3.5 pl-12 pr-4 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15"
                  />
                </div>
                <div className="relative sm:w-52">
                  <Calendar className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="date"
                    value={tanggalLahir}
                    onChange={(e) => setTanggalLahir(e.target.value)}
                    aria-label="Tanggal Lahir"
                    className="w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/80 dark:bg-slate-950/60 py-3.5 pl-12 pr-4 text-sm sm:text-base text-slate-900 dark:text-white outline-none transition focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-500/15"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-blue-600/25 dark:shadow-blue-500/20 transition active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mencari...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Lihat Hasil
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </section>

        {/* ERROR STATE */}
        {errorMsg && (
          <section className="rounded-3xl border border-rose-300/60 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 backdrop-blur-xl p-6 text-center animate-in fade-in duration-300">
            <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
              {errorMsg}
            </p>
          </section>
        )}

        {/* EMPTY / NOT FOUND STATE */}
        {!loading && !errorMsg && hasSearched && !siswa && (
          <section className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 bg-white/60 dark:bg-slate-900/45 backdrop-blur-xl p-10 text-center animate-in fade-in zoom-in-95 duration-300">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Data tidak ditemukan
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {mode === "nisn"
                ? "Pastikan NISN yang kamu masukkan benar (tanpa spasi)."
                : "Pastikan ejaan nama dan tanggal lahir sesuai dengan data sekolah."}
              {" "}Jika masih terkendala, silakan hubungi wali kelas atau panitia TKA sekolah.
            </p>
          </section>
        )}

        {/* HASIL TKA SISWA (DIGITAL SCORECARD) */}
        {!loading && siswa && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
            <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-900/55 backdrop-blur-xl p-6 sm:p-8 shadow-[0_12px_40px_rgb(15,23,42,0.08)] dark:shadow-[0_12px_40px_rgb(0,0,0,0.4)]">
              {/* Header Identitas */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5 pb-6 border-b border-slate-200/70 dark:border-white/10">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Peserta Terverifikasi
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {siswa.nama}
                  </h2>
                  <div className="mt-3 flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                      NISN: <strong className="text-slate-900 dark:text-white">{siswa.nisn}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Hash className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                      No. Peserta:{" "}
                      <strong className="text-slate-900 dark:text-white font-mono text-xs sm:text-sm">
                        {siswa.nomorPeserta}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      {siswa.ttl}
                    </span>
                  </div>
                </div>

                {/* Skor Rata-rata KPI */}
                <div className="relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 dark:from-blue-600 dark:via-indigo-600 dark:to-slate-900 px-7 py-4 text-center text-white shadow-lg shadow-blue-900/20">
                  <Sparkles className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-blue-200/60" />
                  <p className="text-xs font-medium text-blue-100/80">Rata-rata Skor</p>
                  <p className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-0.5 tabular-nums">
                    {rataRata}
                  </p>
                  <p className="text-[11px] text-blue-200/70 mt-0.5">TKA SMK 2026</p>
                </div>
              </div>

              {/* Rincian Nilai per Mata Pelajaran */}
              <div className="pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Rincian Hasil Tes per Mata Pelajaran
                  </h3>
                </div>

                <div className="grid gap-4">
                  {siswa.nilai.map((item, idx) => {
                    const barWidth = Math.min(Math.max((item.skor / 800) * 100, 12), 100);
                    return (
                      <div
                        key={`${item.mapel}-${idx}`}
                        style={{ animationDelay: `${idx * 70}ms` }}
                        className="rounded-2xl border border-slate-200/70 dark:border-white/10 bg-white/60 dark:bg-slate-800/40 backdrop-blur-md p-4 transition-all duration-300 hover:border-blue-400/50 hover:shadow-md animate-in fade-in slide-in-from-bottom-2 fill-mode-both"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <span className="font-semibold text-sm sm:text-base text-slate-800 dark:text-slate-100">
                            {item.mapel}
                          </span>
                          <div className="flex items-center gap-2.5">
                            <span className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                              {item.skor.toFixed(2)}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getKategoriStyle(
                                item.kategori
                              )}`}
                            >
                              {item.kategori}
                            </span>
                          </div>
                        </div>

                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700/70">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${getBarGradient(
                              item.kategori
                            )} transition-all duration-700 ease-out`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* INFO SERTIFIKAT MENYUSUL */}
            <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-50/70 dark:bg-blue-500/10 backdrop-blur-xl p-4 sm:p-5 text-sm text-blue-900 dark:text-blue-200">
              <Info className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Informasi Sertifikat (SHTKA)</p>
                <p className="text-xs sm:text-sm text-blue-800/85 dark:text-blue-200/80 leading-relaxed">
                  Hasil yang ditampilkan merupakan daftar kolektif resmi TKA SMK Tahun 2026.{" "}
                  <strong>Sertifikat Hasil TKA (SHTKA) PDF</strong> akan menyusul dan dapat
                  diunduh setelah proses penandatanganan dari dinas provinsi dan kabupaten selesai.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}