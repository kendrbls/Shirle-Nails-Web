import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  DEFAULT_SHIRLE_DATA,
  fetchLiveStudioSite,
  STUDIO_STATIC,
  type GalleryPhoto,
  type StudioSiteData,
} from '../lib/appwriteSite';

gsap.registerPlugin(ScrollTrigger);

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

const FALLBACK_HERO_SLIDES: GalleryPhoto[] = DEFAULT_SHIRLE_DATA.gallery;

export function ShirleStudioApp() {
  const [site, setSite] = useState<StudioSiteData>(DEFAULT_SHIRLE_DATA);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  // Fetch live editable content from Appwrite Cloud
  useEffect(() => {
    let active = true;
    fetchLiveStudioSite()
      .then((live) => {
        if (!active) return;
        setSite(live);
        document.title = `${live.businessName} — Manicura y Pedicura`;
      })
      .catch(() => {
        // Keep seamless fallback if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleGallery = useMemo(
    () => site.gallery.filter((g) => g && g.urlOrPath),
    [site.gallery]
  );

  const heroSlides = useMemo(
    () => (visibleGallery.length > 0 ? visibleGallery : FALLBACK_HERO_SLIDES),
    [visibleGallery]
  );

  const safeSlideIdx = activeSlide % heroSlides.length;

  // Automatic 2D crossfade carousel in Hero right panel
  useEffect(() => {
    if (heroSlides.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  // Escape closes Lightbox
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Pure 2D motion: Lenis smooth scroll + GSAP reveals, hairline draws & subtle parallax
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      gsap.from('.hero-enter', {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.reveal-item').forEach((el, idx) => {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          delay: (idx % 3) * 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('.hairline-draw').forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: line,
            start: 'top 92%',
            once: true,
          },
        });
      });

      // Subtle 2D vertical parallax on Shirle's portrait
      const portrait = document.querySelector('.about-portrait-img');
      if (portrait) {
        gsap.fromTo(
          portrait,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: '#sobre-mi',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    }, rootRef);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  const activeServices = useMemo(
    () => site.services.filter((s) => s && s.enabled !== false),
    [site.services]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(site.whatsappPhone),
    [site.whatsappPhone]
  );

  const navItems = [
    { label: 'Sobre mí', href: '#sobre-mi' },
    { label: 'Servicios', href: '#servicios' },
    { label: 'Galería', href: '#galeria' },
    { label: 'Ubicación', href: '#ubicacion' },
  ];

  return (
    <div ref={rootRef} className="min-h-screen bg-cream text-ink">
      {/* Editorial Top Navigation (QQ Nails & Spa inspired) */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-[#f4ede4]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
          {/* Brand Seal + Name */}
          <a
            href="#inicio"
            className="flex min-w-0 items-center gap-3.5 text-ink"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-hairline bg-ivory p-0.5">
              <img
                src={STUDIO_STATIC.heroImage}
                alt="Monograma Shirle Ávila"
                className="h-full w-full scale-[1.7] object-contain"
              />
            </div>
            <span className="hidden h-7 w-px bg-hairline sm:block" />
            <span className="font-editorial truncate text-xl font-semibold tracking-wide text-ink sm:text-2xl">
              {site.businessName}
            </span>
          </a>

          {/* Desktop Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-8 lg:flex"
          >
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="nav-link-2d">
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-4">
            <a
              href={STUDIO_STATIC.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Shirle Nails Studio"
              className="hidden text-taupe-mid transition-colors hover:text-ink sm:inline-flex"
            >
              <InstagramIcon className="h-[18px] w-[18px]" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-on-light hidden px-6 py-2.5 sm:inline-flex"
            >
              Reservar
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink transition-colors hover:border-taupe-deep lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-hairline bg-ivory px-5 py-4 lg:hidden">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-nav rounded-xl px-3 py-3 text-xs font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:bg-linen"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-solid-taupe mt-3 w-full px-6 py-3.5"
              >
                <MessageCircle className="h-4 w-4" />
                Reservar cita
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 50/50 SPLIT EDITORIAL HERO (inspired by QQ Nails & Spa) */}
        <section
          id="inicio"
          className="grid min-h-[calc(100vh-76px)] grid-cols-1 lg:min-h-[650px] lg:grid-cols-2"
        >
          {/* Left Warm Taupe Editorial Panel */}
          <div className="flex flex-col justify-center bg-taupe-deep px-7 py-16 text-cream sm:px-12 lg:px-16 xl:px-24">
            <div className="mx-auto w-full max-w-lg lg:mx-0">
              <p className="hero-enter font-nav mb-5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#e6d5c5]">
                Estudio de manicura &amp; pedicura
              </p>

              <h1 className="hero-enter font-editorial wrap-anywhere text-5xl font-medium leading-[1.03] tracking-tight text-cream sm:text-6xl xl:text-[4.35rem]">
                {site.heroTitle}
              </h1>

              <p className="hero-enter font-editorial wrap-anywhere mt-5 text-2xl italic text-[#f0dfd0]">
                {site.heroSubtitle}
              </p>

              <p className="hero-enter wrap-anywhere mt-6 text-sm leading-relaxed text-[#e8ddd3]/90 sm:text-[15px]">
                Un espacio íntimo y sereno dedicado al cuidado real de tus manos
                y pies. Esmaltado semipermanente, estructuras a la medida y
                pedicure spa —{' '}
                <span className="font-medium text-cream">
                  {site.hoursText.toLowerCase()}
                </span>
                .
              </p>

              <div className="hero-enter mt-10 flex flex-col gap-3.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-on-dark w-full px-8 py-4"
                >
                  <MessageCircle className="h-4 w-4" />
                  Reservar cita
                </a>
                <a
                  href="#servicios"
                  className="btn-pill-on-dark w-full px-8 py-4"
                >
                  Ver lista de precios
                </a>
              </div>
            </div>
          </div>

          {/* Right Full-Bleed 2D Slideshow Panel */}
          <div className="relative min-h-[420px] overflow-hidden bg-[#e7dbd0] lg:min-h-full">
            {heroSlides.map((slide, idx) => (
              <img
                key={slide.id}
                src={slide.urlOrPath}
                alt={slide.caption || 'Trabajo de manicura en Shirle Nails Studio'}
                className={`hero-photo-slide ${idx === safeSlideIdx ? 'is-active' : ''}`}
              />
            ))}

            {/* Soft warm vignette at bottom for discrete indicators */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2c221d]/45 to-transparent" />

            {heroSlides.length > 1 && (
              <div
                aria-label="Cambiar foto destacada"
                className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
              >
                {heroSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === safeSlideIdx
                        ? 'w-8 bg-cream'
                        : 'w-2 bg-cream/55 hover:bg-cream/85'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SOBRE MÍ */}
        <section
          id="sobre-mi"
          className="scroll-mt-20 bg-cream px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="reveal-up lg:col-span-5">
              <div className="overflow-hidden rounded-[4px] border border-hairline bg-linen p-3 shadow-[0_20px_50px_rgba(90,70,56,0.08)]">
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={STUDIO_STATIC.profileImage}
                    alt="Shirle, técnica en manicura y pedicura"
                    className="about-portrait-img h-[108%] w-full object-cover object-top"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            <div className="reveal-up lg:col-span-7">
              <p className="font-nav mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-blush">
                Sobre mí
              </p>
              <h2 className="font-editorial text-4xl font-medium leading-tight text-ink sm:text-5xl">
                Hola, soy <span className="italic text-taupe-deep">Shirle</span>
              </h2>
              <div className="hairline-draw my-6 max-w-xs" />

              <div className="space-y-4 text-[15px] leading-[1.8] text-taupe-mid">
                <p>
                  Soy técnica en manicura y pedicura, y este es mi espacio
                  propio: un salón pequeño donde atiendo a cada clienta de forma
                  personalizada, con calma y con el detalle que merecen tus
                  manos y tus pies. Me especializo en esmaltado semipermanente y
                  en estructuras — acrígel, acrílicas, resina y Gel X — cuidando
                  siempre la salud de la uña natural.
                </p>
                <p>
                  Trabajo sola, con cita previa, para poder dedicarle a cada
                  trabajo el tiempo y la atención que necesita.
                </p>
              </div>

              <ul className="mt-8 space-y-0">
                {[
                  'Atención personalizada, una clienta a la vez',
                  'Materiales de calidad y bioseguridad en cada cita',
                  'Diseños a la medida de lo que buscás',
                ].map((pillar) => (
                  <li key={pillar} className="reveal-item">
                    <div className="hairline-draw" />
                    <div className="flex items-center gap-3.5 py-4 text-sm font-medium text-ink">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-blush" />
                      <span>{pillar}</span>
                    </div>
                  </li>
                ))}
                <li>
                  <div className="hairline-draw" />
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* LISTA DE PRECIOS (100% live from Appwrite) */}
        <section
          id="servicios"
          className="scroll-mt-20 border-y border-hairline bg-linen px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto max-w-6xl">
            <div className="reveal-up mx-auto mb-14 max-w-xl text-center">
              <p className="font-nav mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-blush">
                Precios y servicios
              </p>
              <h2 className="font-editorial text-4xl font-medium text-ink sm:text-5xl">
                Lista de precios
              </h2>
              <div className="hairline-draw mx-auto mt-5 max-w-[140px]" />
            </div>

            {activeServices.length === 0 ? (
              <div className="editorial-card mx-auto max-w-xl rounded-2xl p-8 text-center text-taupe-mid">
                No hay servicios activos por el momento. Escribime por WhatsApp
                para consultar precios.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {activeServices.map((service) => (
                  <article
                    key={service.id}
                    className="editorial-card reveal-item flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl p-6"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                        <h3 className="font-editorial wrap-anywhere min-w-0 flex-1 text-2xl font-semibold leading-snug text-ink">
                          {service.title}
                        </h3>
                        <span className="wrap-anywhere shrink-0 font-nav text-base font-semibold tracking-wide text-taupe-deep">
                          {service.price}
                        </span>
                      </div>
                      {service.description && (
                        <p className="wrap-anywhere mt-2.5 text-sm leading-relaxed text-taupe-mid">
                          {service.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                      <span className="font-nav text-[10px] font-medium uppercase tracking-[0.18em] text-taupe-mid/80">
                        Con cita previa
                      </span>
                      <a
                        href={buildWhatsAppUrl(site.whatsappPhone, service.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-nav inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-taupe-deep transition-colors hover:text-blush"
                      >
                        Consultar
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <p className="reveal-up mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-taupe-mid">
              El faltante de uñas se cobra adicional. Precios sujetos a cambio
              según diseño y complejidad del trabajo.
            </p>
          </div>
        </section>

        {/* GALERÍA (100% live from Appwrite) */}
        <section
          id="galeria"
          className="scroll-mt-20 bg-cream px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto max-w-6xl">
            <div className="reveal-up mx-auto mb-14 max-w-xl text-center">
              <p className="font-nav mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-blush">
                Mis trabajos
              </p>
              <h2 className="font-editorial text-4xl font-medium text-ink sm:text-5xl">
                Galería
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-taupe-mid sm:text-base">
                Una muestra de diseños, estructuras y esmaltados hechos en el
                estudio.
              </p>
              <div className="hairline-draw mx-auto mt-5 max-w-[140px]" />
            </div>

            {visibleGallery.length === 0 ? (
              <div className="editorial-card mx-auto max-w-xl rounded-2xl p-8 text-center text-taupe-mid">
                Aún no hay fotos en la galería. Súbelas desde la app y recarga
                esta página.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                {visibleGallery.map((photo) => (
                  <figure
                    key={photo.id}
                    onClick={() => setSelectedPhoto(photo)}
                    className="editorial-card reveal-item group cursor-pointer overflow-hidden rounded-xl p-2.5"
                  >
                    <div className="overflow-hidden rounded-lg bg-linen">
                      <img
                        src={photo.urlOrPath}
                        alt={
                          photo.caption ||
                          'Diseño realizado en Shirle Nails Studio'
                        }
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                    {photo.caption && (
                      <figcaption className="wrap-anywhere px-2 pb-1 pt-3 text-center text-xs font-medium text-taupe-mid sm:text-sm">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* UBICACIÓN Y MAPA */}
        <section
          id="ubicacion"
          className="scroll-mt-20 border-t border-hairline bg-linen px-5 py-20 md:px-10 md:py-28"
        >
          <div className="reveal-up mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="editorial-card flex flex-col justify-between overflow-hidden rounded-2xl p-8 sm:p-10 lg:col-span-5">
              <div>
                <p className="font-nav mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-blush">
                  Encuéntrame
                </p>
                <h2 className="font-editorial text-4xl font-medium text-ink">
                  Ubicación
                </h2>
                <div className="hairline-draw my-5 max-w-[100px]" />

                <div className="space-y-5 text-sm text-taupe-mid">
                  <div className="flex min-w-0 items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blush" />
                    <address className="wrap-anywhere min-w-0 not-italic leading-relaxed text-ink">
                      {site.addressText}
                      <br />
                      <span className="font-medium text-taupe-deep">
                        {site.businessName}
                      </span>
                    </address>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blush" />
                    <p className="wrap-anywhere min-w-0 leading-relaxed">
                      {site.hoursText} — escribime para coordinar día y hora.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <a
                  href={STUDIO_STATIC.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-solid-taupe w-full px-6 py-4"
                >
                  Ver en Google Maps
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="editorial-card overflow-hidden rounded-2xl p-2.5 lg:col-span-7">
              <iframe
                title={`Mapa de ubicación de ${site.businessName}`}
                src={STUDIO_STATIC.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full rounded-xl border-0 lg:h-full lg:min-h-[380px]"
              />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER EDITORIAL EN TAUPE CÁLIDO */}
      <footer id="contacto" className="bg-taupe-deep px-5 py-20 text-cream md:px-10">
        <div className="reveal-up mx-auto max-w-4xl text-center">
          <p className="font-nav mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[#e6d5c5]">
            Reservá tu cita
          </p>
          <h2 className="font-editorial text-5xl font-medium text-cream sm:text-6xl">
            Escríbime
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#e8ddd3] sm:text-base">
            Coordinemos día, hora y el servicio que querés.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-on-dark px-9 py-3.5"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <a
              href={STUDIO_STATIC.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill-on-dark px-9 py-3.5"
            >
              <InstagramIcon className="h-4 w-4" />
              {STUDIO_STATIC.instagramHandle}
            </a>
            {site.email && (
              <a
                href={`mailto:${site.email}`}
                className="btn-pill-on-dark px-9 py-3.5"
              >
                <Mail className="h-4 w-4" />
                Correo
              </a>
            )}
          </div>

          <p className="font-editorial wrap-anywhere mt-12 text-2xl italic text-[#f0dfd0]">
            {site.heroSubtitle}
          </p>

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-cream/20 pt-6 text-xs text-[#e8ddd3]/80 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {site.businessName}
            </span>
            <span>
              Hecho con{' '}
              <a
                href="https://kendryweb.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-cream underline decoration-cream/40 underline-offset-4 transition-colors hover:decoration-cream"
              >
                Kendry.dev
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* 2D Lightbox Modal */}
      {selectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c221d]/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-2xl border border-hairline bg-ivory p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Cerrar imagen"
              className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-ivory/90 text-ink transition-colors hover:bg-taupe-deep hover:text-cream"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={selectedPhoto.urlOrPath}
              alt={selectedPhoto.caption || 'Vista ampliada'}
              className="max-h-[76vh] w-auto rounded-xl object-contain"
            />
            {selectedPhoto.caption && (
              <p className="wrap-anywhere py-3 text-center text-sm font-medium text-ink">
                {selectedPhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
