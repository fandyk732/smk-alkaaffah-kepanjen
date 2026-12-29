import type { Metadata } from "next";
import { PresentasiViewer } from "@/components/presentasi/PresentasiViewer";
import { school } from "@/data/site";

export const metadata: Metadata = {
  title: `Presentasi Profil & SPMB — ${school.name}`,
  description:
    "Materi presentasi resmi profil sekolah, program keahlian, prestasi, dan informasi SPMB SMK Al Kaaffah Kepanjen untuk sosialisasi SMP/MTs.",
  keywords: [
    "Presentasi SMK Al Kaaffah",
    "Sosialisasi SMK Al Kaaffah Kepanjen",
    "Profil SMK Al Kaaffah",
    "SPMB SMK Al Kaaffah",
  ],
  alternates: {
    canonical: "https://www.smkalkaaffah.sch.id/presentasi",
  },
  openGraph: {
    title: `Presentasi Profil & SPMB — ${school.name}`,
    description:
      "Materi presentasi resmi SMK Al Kaaffah Kepanjen untuk sosialisasi ke SMP/MTs.",
    url: "https://www.smkalkaaffah.sch.id/presentasi",
    siteName: school.name,
    locale: "id_ID",
    type: "website",
  },
};

export default function PresentasiPage() {
  return (
    <main className="min-h-screen pt-20 pb-16 sm:pt-24">
      <PresentasiViewer
        gammaUrl="https://presentasi-smk-al-kaaffa-pr78ldb.gamma.site/"
        pdfUrl="/docs/presentasi-smk-al-kaaffah.pdf"
      />
    </main>
  );
}