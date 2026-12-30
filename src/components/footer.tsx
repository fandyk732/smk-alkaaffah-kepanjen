import Link from "next/link";
import {
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
} from "lucide-react";
import { navItems, school } from "@/data/site";

const programLinks = [
  { href: "/program/tkj", label: "Teknik Komputer & Jaringan" },
  { href: "/program/tav", label: "Teknik Audio Video" },
  { href: "/program/tkr", label: "Teknik Kendaraan Ringan" },
  { href: "/program/digital-marketing", label: "Kelas Digital Marketing" },
  { href: "/program/bahasa-jepang", label: "Kelas Bahasa Jepang" },
];

export function Footer() {
  const socialBtnClass =
    "grid h-9 w-9 place-items-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground";

  // Ubah format nomor 08... menjadi 628... untuk URL WhatsApp
  const rawPhone = school.phone.replace(/\D/g, "");
  const waNumber = rawPhone.startsWith("0")
    ? `62${rawPhone.slice(1)}`
    : rawPhone;
  const waMessage = encodeURIComponent(
    "Halo Admin SMK Al Kaaffah, saya ingin bertanya mengenai informasi sekolah & SPMB."
  );
  const waUrl = `https://wa.me/${waNumber}?text=${waMessage}`;

  return (
    <footer className="mt-24 border-t bg-section">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-4">
        {/* Brand & Sosmed */}
        <div className="sm:col-span-2 md:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-sm font-extrabold">{school.short}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {school.description}
          </p>
          <div className="mt-4 flex items-center gap-2">
            <a
              href={school.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className={socialBtnClass}
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={school.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className={socialBtnClass}
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={school.socials.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className={socialBtnClass}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
              >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Navigasi */}
        <div>
          <h3 className="text-sm font-semibold">Navigasi</h3>
          <ul className="mt-4 space-y-2.5">
            {navItems.map((i) => (
              <li key={i.to}>
                <Link
                  href={i.to}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Program Kami */}
        <div>
          <h3 className="text-sm font-semibold">Program Kami</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {programLinks.map((program) => (
              <li key={program.href}>
                <Link
                  href={program.href}
                  className="transition-colors hover:text-primary"
                >
                  {program.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Kontak */}
        <div>
          <h3 className="text-sm font-semibold">Kontak</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{school.address}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-primary"
              >
                {school.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <a
                href={`mailto:${school.email}`}
                className="break-all transition-colors hover:text-primary"
              >
                {school.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {school.name}. Hak cipta dilindungi.
          </p>
          <p>HandCrafted by Fandy</p>
        </div>
      </div>
    </footer>
  );
}