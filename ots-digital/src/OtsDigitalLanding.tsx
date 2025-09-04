import React, { useEffect, useMemo, useState } from "react";
import type { FormEvent, JSX } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Mail,
  MapPin,
  CalendarClock,
  Check,
  AppWindow,
  Smartphone,
  Bot,
  TrendingUp,
  Plus,
  X,
  Phone,
  Instagram,
  Tag,
  Rocket,
  PenTool,
} from "lucide-react";

import LogoURL from "./assets/logo.png";

import ExMinimarket from "./assets/minimarket.png";
import ExAsri from "./assets/asri.png";
import ExHealthcare from "./assets/healthcare.png";
import appart from "./assets/appart.png";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const LogoMark: React.FC<{ className?: string; title?: string }> = ({
  className,
  title = "OTS",
}) => (
  <svg
    className={cn("h-8 w-8", className)}
    viewBox="0 0 48 48"
    role="img"
    aria-label={title}
  >
    <defs>
      <linearGradient id="otsGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2563eb" />
        <stop offset="100%" stopColor="#1e40af" />
      </linearGradient>
    </defs>
    <rect
      x="10"
      y="10"
      width="28"
      height="28"
      rx="6"
      transform="rotate(45 24 24)"
      fill="url(#otsGrad)"
    />
  </svg>
);

function BrandLogo({
  className,
  showWord = true,
  wordClassName,
}: {
  className?: string;
  showWord?: boolean;
  wordClassName?: string;
}): JSX.Element {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <img src={LogoURL} alt="OTS" className="h-8 w-auto" loading="eager" />
      {showWord && (
        <span
          className={cn(
            "hidden text-lg font-semibold tracking-tight sm:inline",
            wordClassName
          )}
        >
          OTS
        </span>
      )}
    </div>
  );
}

const Section: React.FC<{
  id?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ id, className, children }) => (
  <section id={id} className={cn("py-16 sm:py-20", className)}>
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">{children}</div>
  </section>
);

interface ContactFormState {
  fullName: string;
  email: string;
  company?: string;
  details: string;
}

const EMAIL_RE = /.+@.+\..+/;

async function submitLeadViaWeb3Forms(payload: {
  fullName: string;
  email: string;
  company?: string;
  details: string;
}): Promise<void> {
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      access_key: import.meta.env.VITE_WEB3FORMS_KEY,
      from_name: "OTS",
      subject: `Nouveau lead: ${payload.fullName}`,
      "Nom complet": payload.fullName,
      "E-mail": payload.email,
      "Société": payload.company ?? "",
      "Détails": payload.details,
      botcheck: "",
    }),
  });

  type Web3FormsResponse = { success?: boolean; message?: string };
  const data: Web3FormsResponse = await res.json();
  if (!data.success) {
    throw new Error(data.message ?? "Échec de l’envoi du formulaire.");
  }
}

/* ===================== LIGHTBOX ===================== */
function ImageLightbox({
  open,
  src,
  alt,
  onClose,
}: {
  open: boolean;
  src?: string;
  alt?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || "Aperçu de l’image"}
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="absolute inset-0 p-4 sm:p-8 flex items-center justify-center overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={src}
          alt={alt}
          className="max-h-[90vh] max-w-[95vw] rounded-lg shadow-2xl object-contain"
        />
        <button
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow ring-1 ring-white/60 hover:bg-white"
          aria-label="Fermer l’aperçu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
/* ==================================================== */

export default function OtsDigitalLandingPage(): JSX.Element {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [form, setForm] = useState<ContactFormState>({
    fullName: "",
    email: "",
    company: "",
    details: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactFormState, string>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Lightbox preview state
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(
    null
  );

  const validate = (): boolean => {
    const next: Partial<Record<keyof ContactFormState, string>> = {};
    if (!form.fullName.trim()) next.fullName = "Veuillez indiquer votre nom.";
    if (!EMAIL_RE.test(form.email))
      next.email = "Veuillez indiquer une adresse e-mail valide.";
    if (!form.details.trim())
      next.details = "Dites-nous quelques mots sur votre projet.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await submitLeadViaWeb3Forms(form);
      setSubmitted(true);
      setForm({ fullName: "", email: "", company: "", details: "" });
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const year = useMemo(() => new Date().getFullYear(), []);

  /* examples data so we can map + open preview */
  const examples = [
    {
      img: ExMinimarket,
      title: "Minimarket Go",
      tag: "Commerce de proximité",
      desc: "✨ Livraison le jour-même. Votre minimarket de quartier — livré aujourd’hui.",
    },
    {
      img: ExAsri,
      title: "ASRI Apartments",
      tag: "Hôtellerie — Bord de mer",
      desc: "Luxury Seaside Accommodations. Appartements & chambres au bord de la Méditerranée.",
    },
    {
      img: ExHealthcare,
      title: "HealthCare",
      tag: "Hôpital / Santé",
      desc: "Site hospitalier clair : services, spécialités, informations patients & prise de RDV.",
    },
  ] as const;

  return (
    <div className="scroll-smooth bg-transparent text-slate-800 antialiased">
      {/* background */}
      <div className="fixed inset-0 -z-50 bg-gradient-to-b from-indigo-50 via-sky-50 to-white" />
      <div
        aria-hidden
        className="fixed -top-32 -left-32 -z-40 h-96 w-96 rounded-full bg-indigo-200/35 blur-3xl"
      />
      <div
        aria-hidden
        className="fixed top-1/3 -right-32 -z-40 h-96 w-96 rounded-full bg-sky-200/35 blur-3xl"
      />
      <div
        aria-hidden
        className="fixed bottom-0 left-1/4 -z-40 h-80 w-80 rounded-full bg-blue-200/25 blur-3xl"
      />
      <div aria-hidden className="fixed inset-0 -z-40 opacity-[0.035]">
        <svg className="h-full w-full text-blue-900" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="bgGrid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
        </svg>
      </div>

      {/* nav */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 transition-all",
          scrolled
            ? "backdrop-blur supports-[backdrop-filter]:bg-white/70 shadow-sm"
            : "bg-white/90"
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
          <BrandLogo />
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-8 md:flex"
          >
            <a href="#examples" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              Exemples
            </a>
            <a href="#services" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              Services
            </a>
            <a href="#process" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              Méthode
            </a>
            <a href="#faq" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              FAQ
            </a>
            <a href="#contact" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              Contact
            </a>
          </nav>

          <a
            href="#contact"
            className="inline-flex items-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            Obtenir un devis
          </a>
        </div>
      </header>

      {/* main */}
      <main id="main" className="pt-16">
        {/* hero */}
        <Section className="relative">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-xs font-medium text-sky-700 backdrop-blur">
                <LogoMark className="h-4 w-4" /> Basés à Tanger, Maroc
              </span>

              <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl md:text-7xl">
                Des sites qui{" "}
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-[#2563eb] via-[#1e40af] to-[#0ea5e9] bg-clip-text text-transparent">
                    performent
                  </span>
                  <svg
                    className="absolute -bottom-3 left-0 h-3 w-full"
                    viewBox="0 0 120 10"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M2,6 C25,1 45,9 65,6 85,3 105,7 118,4"
                      fill="none"
                      stroke="url(#gradBlue)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="gradBlue" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#2563eb" />
                        <stop offset="60%" stopColor="#1e40af" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg text-slate-600">
                Conception et développement web professionnels qui inspirent
                confiance et génèrent des résultats. Design clair, code robuste,
                chargements rapides.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                  Demander un devis <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#examples"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                >
                  Voir des exemples <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-10 grid max-w-xl grid-cols-3 gap-4">
                <Stat number="30+" label="Projets livrés" />
                <Stat number="100%" label="Satisfaction client" />
                <Stat number="3+" label="Années d’expérience" />
              </div>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="mx-auto w-full max-w-xl"
            >
              <div className="group relative overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
                <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3 py-1 text-xs font-medium text-sky-700 backdrop-blur">
                  <Tag className="h-3.5 w-3.5" /> Exemples de sites
                </div>
                <img
                  src={appart}
                  alt="Exemple de site"
                  className="h-[400px] w-full origin-center object-cover transition duration-500 group-hover:scale-[1.03] md:h-[440px]"
                  onClick={() => setPreview({ src: appart, alt: "Exemple de site" })}
                />
                <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-700 shadow ring-1 ring-slate-200">
                  Cliquer pour agrandir
                </div>
              </div>
            </motion.aside>
          </div>
        </Section>

        {/* examples */}
        <Section id="examples" className="pt-4">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Exemples de sites
              </h2>
              <p className="mt-1 text-slate-600">
                Quelques styles que nous réalisons — vitrine, e-commerce, SaaS /
                santé.
              </p>
            </div>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              Discuter de votre projet
            </a>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {examples.map((ex) => (
              <ExampleCard
                key={ex.title}
                img={ex.img}
                title={ex.title}
                tag={ex.tag}
                desc={ex.desc}
                onOpen={() => setPreview({ src: ex.img, alt: ex.title })}
              />
            ))}
          </div>
        </Section>

        {/* services */}
        <Section id="services" className="relative">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-400 via-indigo-500 to-blue-700 p-6 text-white">
              <div aria-hidden className="absolute -top-12 -left-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
              <div aria-hidden className="absolute bottom-6 right-6 h-24 w-24 rounded-full bg-white/10 blur-xl" />
              <p className="text-sm font-semibold tracking-wide text-white/90">
                Nos services
              </p>
              <h3 className="mt-2 text-3xl font-extrabold leading-tight">
                Des solutions
                <br /> qui accélèrent
                <br /> votre business
              </h3>
              <p className="mt-3 text-sm text-white/90">
                Sites vitrines, boutiques, intégrations et automatisation —
                livrés avec rigueur d’ingénierie.
              </p>
              <a
                href="#contact"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-white"
              >
                Parler à un expert <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <div className="md:col-span-2">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <SolutionCard
                  icon={<AppWindow className="h-5 w-5" />}
                  title="Développement sur-mesure"
                  description="Plateformes adaptées à votre marque, scalables et accessibles."
                />
                <SolutionCard
                  icon={<Smartphone className="h-5 w-5" />}
                  title="Applications métier"
                  description="Web & mobile pour optimiser vos opérations quotidiennes."
                />
                <SolutionCard
                  icon={<Bot className="h-5 w-5" />}
                  title="Automatisations"
                  description="Réduisez les tâches répétitives, gagnez du temps utile."
                />
                <SolutionCard
                  icon={<TrendingUp className="h-5 w-5" />}
                  title="Transformation digitale"
                  description="Feuille de route, intégrations, analytics et gouvernance."
                />
              </div>
            </div>
          </div>
        </Section>

        {/* process */}
        <ProcessSection />

        {/* why us */}
        <Section id="why-us">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Pourquoi nous choisir
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
              Conception claire + code rigoureux = livraisons fiables et
              performance mesurable.
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <ValueCard
              icon={ShieldCheck}
              title="Savoir-faire éprouvé"
              description="Équipe expérimentée, revues de code, CI/CD et QA."
            />
            <ValueCard
              icon={Clock}
              title="Délais tenus"
              description="Jalons clairs, communication proactive, plannings réalistes."
            />
            <ValueCard
              icon={CheckCircle2}
              title="Sens du détail"
              description="Accessibilité, SEO, Web Vitals, micro-interactions utiles."
            />
          </div>
        </Section>

        {/* faq */}
        <FAQSection />

        {/* contact */}
        <Section id="contact">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Construisons quelque chose de remarquable
              </h2>
              <p className="mt-3 max-w-prose text-slate-600">
                Partagez quelques détails et nous revenons vers vous sous un
                jour ouvré.
              </p>

              <dl className="mt-8 space-y-3 text-sm">
                <div className="flex items-center gap-3 text-slate-700">
                  <MapPin className="h-5 w-5 text-indigo-600" />{" "}
                  <span>Tanger, Maroc</span>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <Mail className="h-5 w-5 text-indigo-600" />
                  <a
                    className="underline decoration-indigo-300 underline-offset-4 hover:text-slate-900"
                    href="mailto:info@ots.ink"
                  >
                    info@ots.ink
                  </a>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <CalendarClock className="h-5 w-5 text-indigo-600" />{" "}
                  <span>Horaires : Lun–Ven, 9:00–18:00</span>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                {!submitted ? (
                  <form onSubmit={onSubmit} noValidate aria-label="Demande de devis">
                    <input
                      type="checkbox"
                      name="botcheck"
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <FormField
                        id="fullName"
                        label="Nom complet"
                        autoComplete="name"
                        required
                        value={form.fullName}
                        onChange={(v: string) =>
                          setForm((s) => ({ ...s, fullName: v }))
                        }
                        error={errors.fullName}
                      />
                      <FormField
                        id="email"
                        type="email"
                        label="E-mail"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={(v: string) =>
                          setForm((s) => ({ ...s, email: v }))
                        }
                        error={errors.email}
                      />
                      <FormField
                        id="company"
                        label="Société (optionnel)"
                        autoComplete="organization"
                        value={form.company ?? ""}
                        onChange={(v: string) =>
                          setForm((s) => ({ ...s, company: v }))
                        }
                      />
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="details"
                          className="mb-2 block text-sm font-medium text-slate-700"
                        >
                          Détails du projet
                        </label>
                        <textarea
                          id="details"
                          name="details"
                          required
                          rows={5}
                          value={form.details}
                          onChange={(e) =>
                            setForm((s) => ({ ...s, details: e.target.value }))
                          }
                          className={cn(
                            "block w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400",
                            errors.details
                              ? "border-sky-400 focus:border-sky-400 focus:ring-sky-400"
                              : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                          )}
                          aria-invalid={!!errors.details}
                          aria-describedby={
                            errors.details ? "details-error" : undefined
                          }
                          placeholder="Objectifs, périmètre, échéance, budget indicatif…"
                        />
                        {errors.details && (
                          <p
                            id="details-error"
                            className="mt-1 text-xs text-sky-700"
                          >
                            {errors.details}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        type="submit"
                        disabled={submitting}
                        className={cn(
                          "inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:w-auto",
                          submitting && "opacity-70"
                        )}
                      >
                        {submitting ? "Envoi…" : "Envoyer"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div role="status" aria-live="polite" className="text-center">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-indigo-50 p-3">
                      <Check className="h-6 w-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900">
                      Merci !
                    </h3>
                    <p className="mt-2 text-slate-600">
                      Nous revenons vers vous sous un jour ouvré.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="mt-6 inline-flex items-center rounded-xl border border-indigo-200 px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50"
                    >
                      Envoyer un autre message
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Section>
      </main>

      {/* WhatsApp sticky */}
      <WhatsAppButton />

      {/* Lightbox (global) */}
      <ImageLightbox
        open={!!preview}
        src={preview?.src}
        alt={preview?.alt}
        onClose={() => setPreview(null)}
      />

      {/* footer */}
      <FooterDark year={year} />
    </div>
  );
}

function Stat({ number, label }: { number: string; label: string }): JSX.Element {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-slate-200 bg-white/85 p-4 text-center shadow-sm backdrop-blur"
    >
      <div className="text-2xl font-extrabold tracking-tight text-slate-900">
        {number}
      </div>
      <div className="mt-1 text-xs font-medium text-slate-500">{label}</div>
    </motion.div>
  );
}

function ExampleCard({
  img,
  title,
  tag,
  desc,
  onOpen,
}: {
  img: string;
  title: string;
  tag: string;
  desc: string;
  onOpen?: () => void;
}): JSX.Element {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35 }}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <button
        type="button"
        onClick={onOpen}
        className="group relative block w-full text-left focus:outline-none"
        aria-label={`Agrandir ${title}`}
      >
        <img
          src={img}
          alt={title}
          className="h-52 w-full origin-center object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-sky-700 shadow ring-1 ring-sky-200">
          {tag}
        </span>
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 shadow ring-1 ring-slate-200">
          Cliquer pour agrandir
        </span>
      </button>
      <div className="p-5">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm text-slate-600">{desc}</p>
      </div>
    </motion.article>
  );
}

function SolutionCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}): JSX.Element {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35 }}
      className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-200 via-indigo-200 to-blue-200 text-indigo-700">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
      <a
        href="#contact"
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
      >
        En savoir plus <ArrowRight className="h-3.5 w-3.5" />
      </a>
    </motion.article>
  );
}

function ValueCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
}): JSX.Element {
  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className="h-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
        <Icon className="h-6 w-6 text-indigo-600" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </motion.article>
  );
}

function FormField({
  id,
  label,
  value,
  onChange,
  required,
  autoComplete,
  type = "text",
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  required?: boolean;
  autoComplete?: string;
  type?: "text" | "email";
  error?: string;
}): JSX.Element {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label} {required && <span className="text-sky-700" aria-hidden>*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "block w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400",
          error
            ? "border-sky-400 focus:border-sky-400 focus:ring-sky-400"
            : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
        )}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder={label}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-sky-700">
          {error}
        </p>
      )}
    </div>
  );
}

const FAQ_ITEMS: Array<{ q: string; a: string }> = [
  {
    q: "Quel est le coût pour le développement web ?",
    a: "Le coût dépend de la complexité, des fonctionnalités et des échéances. Après un bref échange, nous partageons un devis clair avec options et délais.",
  },
  {
    q: "Combien de temps faut-il pour créer un site web ?",
    a: "Un site vitrine standard prend 1-3 semaines. Les projets sur-mesure (e-commerce, intégrations, SaaS) peuvent demander davantage selon l’ampleur.",
  },
  {
    q: "Optimisez-vous SEO et performance ?",
    a: "Oui, nous traitons SEO technique et Web Vitals dès la conception (accessibilité, sémantique, bundle, cache).",
  },
  {
    q: "Pouvez-vous refondre un site existant ?",
    a: "Oui. Audit UX/tech, plan d’amélioration, refonte progressive ou complète selon vos objectifs.",
  },
  {
    q: "Quel support fournissez-vous après la mise en ligne ?",
    a: "Plans de maintenance (mises à jour, sauvegardes, monitoring) et support réactif par e-mail.",
  },
];

function FAQSection(): JSX.Element {
  const [openIndex, setOpenIndex] = useState<number>(0);
  return (
    <Section id="faq">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-sky-700">Support</p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.05] text-slate-900 sm:text-5xl">
            Questions fréquentes
          </h2>
          <p className="mt-4 max-w-xl text-slate-600">
            D’autres questions ? Notre équipe est à votre disposition.
          </p>
          <a
            href="#contact"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
          >
            Contactez-nous <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item, i) => (
            <FAQItem
              key={i}
              index={i}
              open={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
              question={item.q}
              answer={item.a}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}

function FAQItem({
  index,
  open,
  onToggle,
  question,
  answer,
}: {
  index: number;
  open: boolean;
  onToggle: () => void;
  question: string;
  answer: string;
}): JSX.Element {
  const panelId = `faq-panel-${index}`;
  const btnId = `faq-btn-${index}`;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-900">{question}</h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-full transition",
            open
              ? "bg-sky-100 text-sky-700"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          {open ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          <span className="sr-only">{open ? "Fermer" : "Ouvrir"}</span>
        </button>
      </div>

      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        className="overflow-hidden"
      >
        <div className="mt-4 border-t border-slate-100 pt-4 text-slate-600">
          {answer}
        </div>
      </motion.div>
    </div>
  );
}

function ProcessSection(): JSX.Element {
  const steps: Array<{
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    title: string;
    text: string;
  }> = [
    {
      icon: PenTool,
      title: "Brief & Cadrage",
      text: "Objectifs, priorités, contraintes. On aligne dès le départ.",
    },
    {
      icon: CheckCircle2,
      title: "Design",
      text: "Parcours, UI, accessibilité et SEO intégrés dès la maquette.",
    },
    {
      icon: AppWindow,
      title: "Build",
      text: "Code propre, revues, CI/CD. Performance et QA en continu.",
    },
    {
      icon: Rocket,
      title: "Lancement",
      text: "Monitoring, correctifs et plan de maintenance clair.",
    },
  ];

  return (
    <Section id="process" className="bg-slate-50">
      <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900">
        Notre méthode
      </h2>
      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-4">
        {steps.map(({ icon: Icon, title, text }, idx) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
              <Icon className="h-6 w-6 text-indigo-600" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">{`${idx + 1}. ${title}`}</h3>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

function WhatsAppButton(): JSX.Element {
  return (
    <a
      href="https://wa.me/+212716982793?text=Bonjour%20OTS%2C%20je%20souhaite%20un%20devis."
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg ring-1 ring-emerald-600/30 transition hover:scale-105 hover:bg-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      aria-label="Discuter sur WhatsApp"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
        <path d="M20.52 3.48A11.86 11.86 0 0012.07 0C5.6.03.34 5.29.34 11.76a11.7 11.7 0 001.58 6l-1.03 3.76 3.86-1a11.74 11.74 0 005.95 1.6h.01c6.47 0 11.73-5.26 11.73-11.73a11.7 11.7 0 00-3.52-8.91zm-8.45 18.16h-.01a9.85 9.85 0 01-5.02-1.37l-.36-.21-2.29.59.61-2.23-.23-.37A9.83 9.83 0 1120.9 12c0 5.43-4.42 9.84-9.83 9.84zm5.65-7.37c-.31-.16-1.83-.9-2.11-1-.28-.1-.49-.16-.69.16-.2.31-.79 1-.97 1.2-.18.2-.36.23-.67.08-.31-.16-1.32-.49-2.52-1.56-.93-.83-1.56-1.86-1.74-2.17-.18-.31-.02-.48.14-.64.14-.14.31-.36.46-.54.15-.18.2-.31.31-.51.1-.2.05-.38-.03-.54-.08-.16-.69-1.66-.94-2.28-.25-.6-.5-.52-.69-.52h-.59c-.2 0-.51.08-.78.38-.27.31-1.03 1-1.03 2.46 0 1.46 1.06 2.87 1.21 3.08.15.2 2.08 3.18 5.05 4.45.7.3 1.24.48 1.66.61.7.22 1.34.19 1.84.12.56-.08 1.83-.75 2.09-1.48.26-.73.26-1.35.18-1.48-.08-.13-.28-.2-.59-.36z" />
      </svg>
    </a>
  );
}

function FooterDark({ year }: { year: number }): JSX.Element {
  return (
    <footer className="relative mt-10 border-t border-white/10 bg-[#0b132b] text-slate-300">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-10 left-0 h-48 w-48 rounded-full bg-white/5 blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-10 right-10 h-56 w-56 rounded-full bg-white/5 blur-2xl"
      />

      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <BrandLogo showWord wordClassName="text-white" />
            <p className="mt-5 max-w-md text-sm leading-6 text-slate-300/90">
              Notre équipe transforme vos idées en produits numériques fiables
              et performants.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://www.instagram.com/ots.ink2/"
                aria-label="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">Nos services</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a href="#services" className="text-slate-300 hover:text-white">
                  Conception Web
                </a>
              </li>
              <li>
                <a href="#services" className="text-slate-300 hover:text-white">
                  Développement Web
                </a>
              </li>
              <li>
                <a href="#services" className="text-slate-300 hover:text-white">
                  Automatisations
                </a>
              </li>
              <li>
                <a href="#services" className="text-slate-300 hover:text-white">
                  Développement Mobile
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">Contact</h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-sky-300" />
                <a
                  href="tel:+212716982793"
                  className="hover:text-white"
                  rel="nofollow"
                >
                  +212 7 16 98 27 93
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-sky-300" />
                <a href="mailto:info@ots.ink" className="hover:text-white">
                  info@ots.ink
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-sky-300" />
                <span className="leading-5">
                  Av. Harroun Errachid, Tangier, Morocco 90060
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-5 py-5 sm:px-8">
          <p className="text-xs text-slate-400">
            © {year} OTS — Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
