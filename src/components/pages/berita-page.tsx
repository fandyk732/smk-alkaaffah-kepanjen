"use client";

import { useMemo, useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/motion-primitives";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

interface Berita {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  konten: string;
  gambar: string;
  tanggal: string;
  penulis: string;
}

const categories = ["Semua", "Berita", "Pengumuman", "Prestasi", "Event"];
const PER_PAGE = 6;

const stripHtml = (htmlString: string) => {
  if (!htmlString) return "";
  const decoded = htmlString
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

  return decoded
    .replace(/<[^>]*>?/gm, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// Hanya ambil halaman aktif dan tetangga terdekat (misal: 3, 4, 5)
function getNearbyPages(currentPage: number, totalPages: number): number[] {
  if (totalPages <= 3) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage === 1) return [1, 2, 3];
  if (currentPage === totalPages) return [totalPages - 2, totalPages - 1, totalPages];
  return [currentPage - 1, currentPage, currentPage + 1];
}

function BeritaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const pageParam = Number(searchParams.get("page")) || 1;

  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");
  const [page, setPage] = useState(pageParam);
  const [jumpInput, setJumpInput] = useState("");

  const [daftarBerita, setDaftarBerita] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = Number(searchParams.get("page")) || 1;
    setPage(p);
  }, [searchParams]);

  useEffect(() => {
    const ambilBerita = async () => {
      try {
        const qSnapshot = await getDocs(
          query(collection(db, "berita"), orderBy("createdAt", "desc"))
        );

        const data: Berita[] = [];
        qSnapshot.forEach((doc) => {
          data.push({ id: doc.id, ...doc.data() } as Berita);
        });

        setDaftarBerita(data);
      } catch (error) {
        console.error("Gagal mengambil data berita dari Firestore:", error);
      } finally {
        setLoading(false);
      }
    };

    ambilBerita();
  }, []);

  const filtered = useMemo(() => {
    return daftarBerita.filter(
      (n) =>
        (cat === "Semua" || n.kategori === cat) &&
        n.judul.toLowerCase().includes(q.toLowerCase())
    );
  }, [q, cat, daftarBerita]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const items = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const handlePageChange = (newPage: number, shouldScrollTop = true) => {
    const clampedPage = Math.min(Math.max(1, newPage), totalPages);
    setPage(clampedPage);
    setJumpInput("");
    router.push(`/berita?page=${clampedPage}`, { scroll: false });
    if (shouldScrollTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(jumpInput, 10);
    if (!Number.isNaN(target)) {
      handlePageChange(target);
    }
  };

  return (
    <>
      {/* Filter Pencarian & Kategori */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              handlePageChange(1, false);
            }}
            placeholder="Cari berita..."
            className="pl-9"
            aria-label="Cari berita"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCat(c);
                handlePageChange(1, false);
              }}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                cat === c
                  ? "bg-gradient-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-primary/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* State Loading Spinner */}
      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
      ) : items.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">Tidak ada berita yang cocok.</p>
      ) : (
        /* Grid Berita Utama */
        <div className="mt-10 grid w-full min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((n, i) => (
            <Reveal key={n.slug} delay={i * 0.06} className="h-full w-full min-w-0">
              <Link
                href={`/berita/${n.slug}`}
                className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-elegant"
              >
                <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={n.gambar}
                    alt={n.judul}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800";
                    }}
                  />
                </div>

                <div className="flex min-w-0 grow flex-col justify-between p-5">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-primary">
                      <span className="truncate">{n.kategori}</span>
                      <span className="shrink-0 font-normal text-muted-foreground">
                        {n.tanggal}
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-2 break-words font-bold leading-snug group-hover:text-primary [overflow-wrap:anywhere]">
                      {n.judul}
                    </h3>

                    <p className="mt-2 line-clamp-2 break-words text-sm text-muted-foreground [overflow-wrap:anywhere]">
                      {stripHtml(n.konten)}
                    </p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}

      {/* Pagination Controls: Prev/Next + Halaman Terdekat + Input Lompat Halaman */}
      {!loading && totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman berita"
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
        >
          {/* Tombol Prev, Halaman Terdekat, dan Next */}
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full"
              disabled={safePage <= 1}
              onClick={() => handlePageChange(safePage - 1)}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {getNearbyPages(safePage, totalPages).map((item) => (
              <Button
                key={item}
                variant={safePage === item ? "default" : "outline"}
                size="icon"
                className="h-9 w-9 shrink-0 rounded-full font-semibold"
                onClick={() => handlePageChange(item)}
                aria-label={`Halaman ${item}`}
                aria-current={safePage === item ? "page" : undefined}
              >
                {item}
              </Button>
            ))}

            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0 rounded-full"
              disabled={safePage >= totalPages}
              onClick={() => handlePageChange(safePage + 1)}
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Field Kosong untuk Lompat ke Halaman Tertentu */}
          <form onSubmit={handleJumpSubmit} className="flex items-center gap-2 text-sm">
            <label htmlFor="jump-page" className="text-muted-foreground whitespace-nowrap">
              Ke hal:
            </label>
            <Input
              id="jump-page"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value.replace(/\D/g, ""))}
              placeholder={`${safePage}`}
              aria-label={`Masukkan nomor halaman antara 1 sampai ${totalPages}`}
              className="h-9 w-14 rounded-xl text-center px-2 font-medium"
            />
            <span className="text-muted-foreground whitespace-nowrap">
              / {totalPages}
            </span>
            <Button
              type="submit"
              variant="secondary"
              size="sm"
              disabled={!jumpInput}
              className="h-9 rounded-xl px-3 font-semibold"
            >
              Go
            </Button>
          </form>
        </nav>
      )}
    </>
  );
}

export function BeritaPage() {
  return (
    <>
      <PageHero
        eyebrow="Berita & Artikel"
        title="Kabar terbaru dari sekolah"
        description="Ikuti perkembangan kegiatan, prestasi, dan informasi terbaru SMK Al Kaaffah Kepanjen."
      />

      <section className="container-page py-8">
        <Suspense
          fallback={
            <div className="flex justify-center items-center py-24">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
            </div>
          }
        >
          <BeritaContent />
        </Suspense>
      </section>
    </>
  );
}