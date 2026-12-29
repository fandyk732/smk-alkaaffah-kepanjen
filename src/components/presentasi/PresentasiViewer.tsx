"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Maximize2,
  ExternalLink,
  Copy,
  Check,
  Download,
  Presentation,
  GraduationCap,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface PresentasiViewerProps {
  gammaUrl: string;
  pdfUrl?: string; // Opsional, jadi tombol hanya muncul jika URL PDF disediakan
}

export function PresentasiViewer({ gammaUrl, pdfUrl }: PresentasiViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;

    if (el.requestFullscreen) {
      el.requestFullscreen();
    } else if (
      (el as unknown as { webkitRequestFullscreen?: () => void }).webkitRequestFullscreen
    ) {
      (el as unknown as { webkitRequestFullscreen: () => void }).webkitRequestFullscreen();
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl =
        typeof window !== "undefined"
          ? window.location.href
          : "https://www.smkalkaaffah.sch.id/presentasi";
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback jika clipboard dibatasi browser
    }
  };

  return (
    <section className="container-page mx-auto">
      {/* Header Ringkas & Toolbar Guru */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <Presentation className="h-3.5 w-3.5" />
            <span>Media Sosialisasi SMP / MTs</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Presentasi Profil SMK Al Kaaffah
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gunakan tombol <strong>Layar Penuh</strong> di kanan untuk tampilan proyektor kelas yang maksimal.
          </p>
        </div>

        {/* Tombol Aksi Cepat untuk Guru & Pengunjung */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={handleFullscreen}
            className="rounded-xl bg-gradient-primary font-semibold shadow-sm"
          >
            <Maximize2 className="mr-2 h-4 w-4" />
            Layar Penuh
          </Button>

          {pdfUrl && (
            <Button asChild variant="outline" className="rounded-xl">
              <a
                href={pdfUrl}
                download="Presentasi-Profil-SMK-Al-Kaaffah.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="mr-2 h-4 w-4" />
                Unduh PDF
              </a>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleCopyLink}
            className="rounded-xl"
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4 text-emerald-500" />
                Link Tersalin
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Salin Link
              </>
            )}
          </Button>

          <Button asChild variant="outline" className="rounded-xl">
            <a href={gammaUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              Buka di Gamma
            </a>
          </Button>
        </div>
      </div>

      {/* Container Frame Presentasi */}
      <div
        ref={containerRef}
        className="relative aspect-video min-h-[420px] w-full overflow-hidden rounded-2xl border bg-card shadow-elegant sm:min-h-[540px] lg:min-h-[640px]"
      >
        {!isLoaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-muted/60">
            <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
            <p className="text-sm font-medium text-muted-foreground">
              Memuat slide presentasi...
            </p>
          </div>
        )}

        <iframe
          src={gammaUrl}
          title="Presentasi Profil SMK Al Kaaffah Kepanjen"
          onLoad={() => setIsLoaded(true)}
          allow="fullscreen; autoplay; clipboard-write"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>

      {/* Navigasi Pendukung Setelah Selesai Presentasi di Kelas */}
      <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border bg-card/60 p-4 sm:flex-row sm:px-6">
        <p className="text-center text-sm text-muted-foreground sm:text-left">
          Siswa SMP/MTs tertarik mendaftar atau ingin melihat detail jurusan?
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button asChild variant="secondary" size="sm" className="rounded-xl font-semibold">
            <Link href="/program">
              <FileText className="mr-1.5 h-4 w-4" />
              Lihat Semua Jurusan
            </Link>
          </Button>
          <Button asChild size="sm" className="rounded-xl bg-gradient-primary font-semibold">
            <Link href="/ppdb">
              <GraduationCap className="mr-1.5 h-4 w-4" />
              Pendaftaran SPMB
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}