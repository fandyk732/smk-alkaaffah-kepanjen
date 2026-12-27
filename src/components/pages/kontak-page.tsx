"use client";

import { useState } from "react";
import { MapPin, Phone, Mail, MessageCircle, Send, Instagram, Facebook, } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { school } from "@/data/site";

export function KontakPage() {
  const [sending, setSending] = useState(false);
  const [botCheck, setBotCheck] = useState(""); // honeypot anti-spam
  const [cooldown, setCooldown] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 1. Jika honeypot terisi bot -> hentikan diam-diam
    if (botCheck.trim() !== "") return;

    // 2. Cooldown biar nggak di-spam klik
    if (cooldown || sending) return;
    setCooldown(true);
    setTimeout(() => setCooldown(false), 3000);

    setSending(true);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const userEmail = String(formData.get("email") || "");
    const userSubject = String(formData.get("subject") || "");

    // Access Key Web3Forms yang terhubung ke email Google Workspace sekolah
    formData.append(
      "access_key",
      process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "GANTI_DENGAN_ACCESS_KEY_BARU"
    );
    formData.append("from_name", "Pesan Website SMK Al Kaaffah");
    formData.append("subject", `[Kontak Web] ${userSubject}`);
    if (userEmail) {
      formData.append("replyto", userEmail);
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Pesan terkirim ke email sekolah! Kami akan segera menghubungi Anda.");
        form.reset();
      } else {
        toast.error(data.message || "Mohon maaf, terjadi kendala saat mengirim pesan. Silakan hubungi kami melalui WhatsApp atau DM kami di Instagram.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Terjadi kesalahan jaringan. Coba periksa koneksi Anda.");
    } finally {
      setSending(false);
    }
  };

  const contacts = [
    { icon: MapPin, t: "Alamat", d: school.address, href: null },
    { icon: Phone, t: "Telepon", d: school.phone, href: `tel:${school.phone.replace(/\s+/g, "")}` },
    { icon: Mail, t: "Email", d: school.email, href: `mailto:${school.email}` },
  ];

  return (
    <>
      <PageHero
        eyebrow="Kontak"
        title="Hubungi kami"
        description="Punya pertanyaan? Tim kami siap membantu Anda."
      />

      <section className="container-page py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="space-y-4">
              {contacts.map((c) => {
                const content = (
                  <>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                      <c.icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">{c.t}</p>
                      <p className="break-words text-sm text-muted-foreground">{c.d}</p>
                    </div>
                  </>
                );

                return c.href ? (
                  <a
                    key={c.t}
                    href={c.href}
                    className="flex gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/50"
                  >
                    {content}
                  </a>
                ) : (
                  <div key={c.t} className="flex gap-4 rounded-2xl border bg-card p-5">
                    {content}
                  </div>
                );
              })}

              <a
                href={`https://wa.me/${school.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-primary p-4 font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-[1.01]"
              >
                <MessageCircle className="h-5 w-5" /> Chat via WhatsApp
              </a>

              <div className="flex items-center gap-2 pt-2">
              <a
                href={school.socials.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Instagram className="h-5 w-5" />
              </a>

              <a
                href={school.socials.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Facebook className="h-5 w-5" />
              </a>

              <a
                href={school.socials.tiktok} // sesuaikan dengan nama property di site.ts
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-6">
              {/* Honeypot anti-bot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="company_site">Company Site</label>
                <input
                  id="company_site"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={botCheck}
                  onChange={(e) => setBotCheck(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Nama</Label>
                  <Input id="name" name="name" required placeholder="Nama lengkap" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required placeholder="email@contoh.com" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subjek</Label>
                <Input id="subject" name="subject" required placeholder="Perihal pesan" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="message">Pesan</Label>
                <Textarea id="message" name="message" required rows={5} placeholder="Tulis pesan Anda..." />
              </div>
              <Button type="submit" disabled={sending || cooldown} className="w-full bg-gradient-primary">
                {sending ? (
                  "Mengirim..."
                ) : (
                  <>
                    Kirim Pesan <Send className="ml-1 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </Reveal>
        </div>

        <Reveal>
          <div className="mt-8 overflow-hidden rounded-2xl border">
            <iframe
              src={school.maps}
              title="Lokasi sekolah"
              loading="lazy"
              className="h-80 w-full"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Reveal>
      </section>
    </>
  );
}