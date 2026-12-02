"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useInView,
  animate,
  type Variants,
} from "motion/react";
import {
  ShoppingBag, Heart, Search, User, Menu, X, ChevronLeft, ChevronRight,
  Leaf, ShieldCheck, Truck, Headphones, MapPin, Phone, MessageCircle,
  Eye, Plus, Minus, ArrowRight, Sparkles, LayoutDashboard, Trash2, CheckCircle2,
} from "lucide-react";
import { CATEGORIES, VERIFIED_BUSINESS } from "@/data/catalog";
import { useStore } from "@/store/useStore";
import type { Product } from "@/types/pos";

const HERO_SLIDES: {
  desktop: string; mobile: string; eyebrow: string; title: string; subtitle: string; note: string;
  align?: "left" | "center"; posDesktop?: string; posMobile?: string;
}[] = [
  {
    desktop: "/images/hero/hero-desktop-spices.webp",
    mobile: "/images/hero/hero-mobile-spices.webp",
    eyebrow: "AUTHENTIC CEYLON SPICES",
    title: "The True Taste of Sri Lanka.",
    subtitle: "Cinnamon, Turmeric, Cardamom & More.",
    note: "Pure, carefully selected spices and pantry staples — delivered islandwide to your doorstep.",
    align: "center",
  },
  {
    desktop: "/images/hero/hero-desktop-family.webp",
    mobile: "/images/hero/hero-mobile-family.webp",
    eyebrow: "LOVED BY SRI LANKAN FAMILIES",
    title: "Groceries for the Whole Family.",
    subtitle: "Order in a Tap, Delivered with Care.",
    note: "Fresh produce, lentils, spices and everyday essentials — order from your phone via WhatsApp.",
    posDesktop: "65% center",
    posMobile: "center 20%",
  },
  {
    desktop: "/images/hero/hero-desktop-1.webp",
    mobile: "/images/hero/hero-mobile-1.webp",
    eyebrow: "FROM THE ISLAND, WITH CARE",
    title: "Pure Goodness, Naturally Grown.",
    subtitle: "Freshness for Every Day.",
    note: "Your Favourite Sri Lankan Flavours, Delivered to Your Doorstep!",
  },
  {
    desktop: "/images/hero/hero-desktop-2.webp",
    mobile: "/images/hero/hero-mobile-2.webp",
    eyebrow: "AUTHENTIC SRI LANKAN PANTRY",
    title: "Spices, Lentils & Ceylon Tea.",
    subtitle: "Carefully Selected for You.",
    note: "Carefully selected spices, lentils, Ceylon black tea, and everyday essentials.",
  },
  {
    desktop: "/images/hero/hero-desktop-3.webp",
    mobile: "/images/hero/hero-mobile-3.webp",
    eyebrow: "ISLANDWIDE DELIVERY ACROSS SRI LANKA",
    title: "Quality & Value to Every Home.",
    subtitle: "Delivered with Care.",
    note: "Bringing quality products and great value to every Sri Lankan home.",
  },
];

const NAV = [
  { href: "#top", label: "Home" },
  { href: "#shop-catalog", label: "Shop" },
  { href: "#categories", label: "Our Range" },
  { href: "#offers", label: "Offers" },
  { href: "#about", label: "About Us" },
  { href: "#contact", label: "Contact" },
];

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

function SectionHeading({ eyebrow, title, light = false }: { eyebrow: string; title: string; light?: boolean }) {
  return (
    <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
      <motion.span variants={fadeUp} className={`inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold ${light ? "text-lime" : "text-organic"}`}>
        <span className={`h-px w-6 ${light ? "bg-lime" : "bg-organic"}`} /> {eyebrow}
      </motion.span>
      <motion.h2 variants={fadeUp} className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 leading-tight ${light ? "text-ivory" : "text-forest"}`}>
        {title}
      </motion.h2>
    </motion.div>
  );
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const node = ref.current;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (v) => (node.textContent = `${Math.round(v)}${suffix}`),
    });
    return () => controls.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export default function StorefrontClient({ initialSection }: { initialSection?: string }) {
  const { cart, wishlist, products, addToCart, updateCartQty, removeFromCart, toggleWishlist, placeOrder, customerProfile, clearCart } = useStore();
  const [mounted, setMounted] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [selectedVariantMap, setSelectedVariantMap] = useState<Record<string, string>>({});
  const [fulfillment, setFulfillment] = useState<"DELIVERY" | "STORE_PICKUP">("DELIVERY");
  const [orderName, setOrderName] = useState(customerProfile.name);
  const [orderPhone, setOrderPhone] = useState(customerProfile.phone);
  const [orderAddress, setOrderAddress] = useState(customerProfile.address);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [paused, setPaused] = useState(false);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.3 });
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "25%"]);
  const heroFade = useTransform(heroProgress, [0, 0.8], [1, 0]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, [paused, heroIdx]);

  useEffect(() => {
    if (initialSection === "shop") {
      setTimeout(() => document.getElementById("shop-catalog")?.scrollIntoView({ behavior: "smooth" }), 200);
    }
  }, [initialSection]);

  const anyOverlay = cartOpen || checkoutOpen || !!quickViewProduct || mobileMenuOpen;
  useEffect(() => {
    document.body.style.overflow = anyOverlay ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [anyOverlay]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setCartOpen(false);
      setCheckoutOpen(false);
      setQuickViewProduct(null);
      setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const catOk = activeCategory === "all" || p.categorySlug === activeCategory;
      const verOk = !verifiedOnly || p.isVerified;
      const q = searchQuery.trim().toLowerCase();
      const qOk = !q || p.name.toLowerCase().includes(q) || p.categoryName.toLowerCase().includes(q);
      const minP = Math.min(...p.variants.map((v) => v.discountPriceLkr ?? v.priceLkr));
      return catOk && verOk && qOk && minP <= maxPrice;
    });
  }, [products, activeCategory, verifiedOnly, searchQuery, maxPrice]);

  const cartCount = mounted ? cart.reduce((sum, i) => sum + i.qty, 0) : 0;
  const cartTotal = cart.reduce((sum, i) => sum + i.priceLkr * i.qty, 0);
  const verifiedCount = products.filter((p) => p.isVerified).length;

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const goTo = (id: string) => {
    setMobileMenuOpen(false);
    setTimeout(() => document.querySelector(id)?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const pickCategory = (slug: string) => {
    setActiveCategory(slug);
    document.getElementById("shop-catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAdd = (p: Product, qty = 1) => {
    const vid = selectedVariantMap[p.id] || p.variants[0].id;
    const v = p.variants.find((x) => x.id === vid) || p.variants[0];
    addToCart({
      productId: p.id,
      variantId: v.id,
      name: p.name,
      variantLabel: v.label,
      priceLkr: v.discountPriceLkr ?? v.priceLkr,
      image: p.image,
      qty,
    });
    notify(`Added ${p.name} (${v.label}) to cart`);
  };

  const handleCheckout = (mode: "COD" | "WHATSAPP") => {
    if (!orderName.trim() || !orderPhone.trim() || (fulfillment === "DELIVERY" && !orderAddress.trim())) {
      notify("Please fill in your name, phone and address");
      return;
    }
    const order = placeOrder({
      channel: mode === "WHATSAPP" ? "ONLINE_WHATSAPP" : "ONLINE_COD",
      fulfillment,
      customerName: orderName,
      customerPhone: orderPhone,
      address: fulfillment === "STORE_PICKUP" ? VERIFIED_BUSINESS.demoStoreAddress : orderAddress,
      items: cart.map((c) => ({
        productId: c.productId,
        variantId: c.variantId,
        name: c.name,
        variantLabel: c.variantLabel,
        unitPriceLkr: c.priceLkr,
        qty: c.qty,
      })),
      totalLkr: cartTotal,
    });
    setLastOrderId(order.id);
    if (mode === "WHATSAPP") {
      const lines = order.items.map((i) => `- ${i.name} (${i.variantLabel}) x${i.qty} = LKR ${i.unitPriceLkr * i.qty}`);
      const text = encodeURIComponent(
        `Hello Ceylonya Foods! New Order ${order.id}\nFulfillment: ${fulfillment}\nName: ${orderName}\nPhone: ${orderPhone}\nAddress: ${order.address}\nItems:\n${lines.join("\n")}\nTotal: LKR ${order.totalLkr}`
      );
      window.open(`https://api.whatsapp.com/send/?phone=${VERIFIED_BUSINESS.whatsappRaw}&text=${text}`, "_blank");
    }
    clearCart();
  };

  const slide = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 overflow-x-clip">
      {/* Scroll progress */}
      <motion.div style={{ scaleX: progress }} className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-lime via-gold to-organic origin-left z-[60]" />

      {/* Announcement Bar */}
      <div className="bg-forest text-ivory text-[11px] sm:text-xs py-2 overflow-hidden border-b border-organic/30">
        <div className="animate-marquee gap-10 whitespace-nowrap font-medium tracking-wide">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-10 pr-10">
              <span>✦ {VERIFIED_BUSINESS.eyebrow}</span>
              <span>✦ {VERIFIED_BUSINESS.deliveryNote}</span>
              <span>✦ Order via WhatsApp: {VERIFIED_BUSINESS.whatsappNumber}</span>
              <span>✦ {verifiedCount} Verified Ceylonya Essentials</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? "bg-ivory/85 backdrop-blur-xl shadow-[0_8px_30px_-12px_rgba(6,61,32,0.25)]" : "bg-ivory/95 backdrop-blur-md"
        } border-b border-forest/10`}
      >
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 transition-all duration-300 ${scrolled ? "h-14" : "h-16 sm:h-[72px]"}`}>
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <motion.img
              whileHover={{ rotate: -8, scale: 1.06 }}
              transition={{ type: "spring", stiffness: 300 }}
              src="/images/brand/ceylonya-logo.webp"
              alt="Ceylonya Foods Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-gold/50"
            />
            <div>
              <span className="font-serif text-base sm:text-lg font-bold text-forest block leading-none">Ceylonya Foods</span>
              <span className="text-[9px] sm:text-[10px] tracking-widest uppercase text-organic font-semibold">Pure Organic</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-charcoal">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="relative py-1 hover:text-organic transition after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:w-0 after:bg-organic after:transition-all hover:after:w-full">
                {n.label}
              </a>
            ))}
            <Link href="/admin" className="inline-flex items-center gap-1.5 text-forest font-semibold bg-lime/25 px-3 py-1.5 rounded-full hover:bg-lime/40 transition">
              <LayoutDashboard className="w-3.5 h-3.5" /> POS Admin
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <div className="hidden md:flex items-center bg-white border border-forest/15 rounded-full px-3 py-1.5 w-44 xl:w-56 focus-within:border-organic focus-within:ring-2 focus-within:ring-organic/20 transition">
              <Search className="w-4 h-4 text-forest/60 mr-2 shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && goTo("#shop-catalog")}
                placeholder="Search groceries..."
                className="bg-transparent text-xs outline-none w-full"
              />
            </div>
            <button aria-label="Account" className="hidden sm:inline-flex p-2 rounded-full hover:bg-forest/5">
              <User className="w-5 h-5 text-forest" />
            </button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setCartOpen(true)}
              aria-label="Cart"
              className="relative p-2 rounded-full bg-forest text-ivory hover:bg-organic transition"
            >
              <ShoppingBag className="w-5 h-5" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.35, 1] }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.4 }}
                    className="absolute -top-1 -right-1 bg-lime text-forest text-[10px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
            <button onClick={() => setMobileMenuOpen((o) => !o)} aria-label="Menu" className="lg:hidden p-2 rounded-full hover:bg-forest/5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={mobileMenuOpen ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }} className="block">
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease }}
              className="lg:hidden overflow-hidden border-t border-forest/10 bg-ivory"
            >
              <motion.div variants={stagger} initial="hidden" animate="show" className="px-4 sm:px-6 py-4 space-y-1">
                <motion.div variants={fadeUp} className="md:hidden flex items-center bg-white border border-forest/15 rounded-full px-4 py-2.5 mb-3">
                  <Search className="w-4 h-4 text-forest/60 mr-2" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && goTo("#shop-catalog")}
                    placeholder="Search groceries..."
                    className="bg-transparent text-sm outline-none w-full"
                  />
                </motion.div>
                {NAV.map((n) => (
                  <motion.button
                    variants={fadeUp}
                    key={n.href}
                    onClick={() => goTo(n.href)}
                    className="w-full flex items-center justify-between text-left py-3 px-2 rounded-xl font-serif text-lg font-semibold text-forest hover:bg-forest/5"
                  >
                    {n.label} <ArrowRight className="w-4 h-4 text-organic" />
                  </motion.button>
                ))}
                <motion.div variants={fadeUp}>
                  <Link href="/admin" className="mt-2 flex items-center justify-center gap-2 text-forest font-semibold bg-lime/30 py-3 rounded-full">
                    <LayoutDashboard className="w-4 h-4" /> POS Admin
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        ref={heroRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative overflow-hidden bg-forest text-ivory"
      >
        <div className="relative h-[78svh] min-h-[520px] max-h-[760px]">
          <motion.div style={{ y: heroY }} className="absolute inset-0">
            <AnimatePresence initial={false}>
              <motion.div
                key={heroIdx}
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 1.1 }, scale: { duration: 7, ease: "easeOut" } }}
                className="absolute inset-0"
              >
                <img src={slide.desktop} alt={slide.title} style={{ objectPosition: slide.posDesktop ?? "center" }} className="hidden md:block w-full h-full object-cover" fetchPriority={heroIdx === 0 ? "high" : "auto"} />
                <img src={slide.mobile} alt={slide.title} style={{ objectPosition: slide.posMobile ?? "center" }} className="md:hidden w-full h-full object-cover" fetchPriority={heroIdx === 0 ? "high" : "auto"} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <AnimatePresence initial={false}>
            <motion.div
              key={slide.align === "center" ? "c" : "l"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className={`absolute inset-0 z-10 ${
                slide.align === "center"
                  ? "bg-[radial-gradient(ellipse_at_center,rgba(6,61,32,0.55)_0%,rgba(6,61,32,0.35)_45%,rgba(6,61,32,0.15)_75%)]"
                  : "bg-gradient-to-t md:bg-gradient-to-r from-forest/95 via-forest/65 to-forest/10"
              }`}
            />
          </AnimatePresence>
          <div className="absolute inset-x-0 bottom-0 h-40 z-10 bg-gradient-to-t from-forest/80 to-transparent md:hidden" />

          {/* floating leaves */}
          <div aria-hidden className="absolute inset-0 z-10 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-lime/40"
                style={{ left: `${10 + i * 15}%`, top: `${15 + ((i * 37) % 60)}%` }}
                animate={{ y: [0, -18, 0], rotate: [0, 15, -10, 0], opacity: [0.25, 0.6, 0.25] }}
                transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
              >
                <Leaf className={i % 2 ? "w-4 h-4" : "w-6 h-6"} />
              </motion.div>
            ))}
          </div>

          <motion.div style={{ opacity: heroFade }} className={`relative z-20 max-w-7xl mx-auto px-5 sm:px-6 h-full flex flex-col pb-28 md:pb-6 ${slide.align === "center" ? "justify-center items-center text-center" : "justify-end md:justify-center"}`}>
            <AnimatePresence mode="wait">
              <motion.div key={heroIdx} variants={stagger} initial="hidden" animate="show" exit={{ opacity: 0, y: -16, transition: { duration: 0.3 } }} className={slide.align === "center" ? "max-w-3xl flex flex-col items-center" : "max-w-2xl"}>
                {slide.align === "center" && (
                  <motion.img
                    variants={{ hidden: { opacity: 0, scale: 0.6, rotate: -20 }, show: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 160, damping: 14 } } }}
                    src="/images/brand/ceylonya-logo.webp"
                    alt="Ceylonya Foods"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-gold/70 shadow-2xl shadow-black/40 mb-4"
                  />
                )}
                <motion.span variants={fadeUp} className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-[0.2em] text-lime font-semibold mb-3 bg-forest/40 backdrop-blur px-3 py-1.5 rounded-full border border-lime/20">
                  <Leaf className="w-3.5 h-3.5" /> {slide.eyebrow}
                </motion.span>
                <motion.h1 variants={fadeUp} className="font-serif text-[2.3rem] leading-[1.08] sm:text-6xl lg:text-7xl font-bold mb-3">
                  {slide.title}
                </motion.h1>
                <motion.p variants={fadeUp} className="font-serif italic text-lg sm:text-2xl text-gold mb-3 sm:mb-4">
                  {slide.subtitle}
                </motion.p>
                <motion.p variants={fadeUp} className={`text-sm sm:text-base text-ivory/90 max-w-lg mb-6 sm:mb-7 ${slide.align === "center" ? "mx-auto" : ""}`}>
                  {slide.note}
                </motion.p>
                <motion.div variants={fadeUp} className={`flex flex-wrap gap-3 ${slide.align === "center" ? "justify-center" : ""}`}>
                  <motion.a
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    href="#shop-catalog"
                    className="group bg-lime text-forest font-semibold px-6 py-3 rounded-full inline-flex items-center gap-2 hover:bg-gold transition-colors shadow-lg shadow-lime/20"
                  >
                    Shop Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    href="#categories"
                    className="border border-ivory/40 text-ivory font-semibold px-6 py-3 rounded-full hover:bg-ivory/10 transition-colors backdrop-blur-sm"
                  >
                    Explore Our Range
                  </motion.a>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Slide controls */}
          <div className="absolute bottom-14 sm:bottom-16 inset-x-0 z-20 max-w-7xl mx-auto px-5 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((_, i) => (
                <button key={i} onClick={() => setHeroIdx(i)} aria-label={`Slide ${i + 1}`} className="relative h-1.5 w-10 sm:w-14 rounded-full bg-ivory/25 overflow-hidden">
                  {i === heroIdx && (
                    <motion.span
                      key={`${heroIdx}-${paused}`}
                      className="absolute inset-y-0 left-0 bg-lime rounded-full"
                      initial={{ width: paused ? "100%" : "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: paused ? 0 : 6, ease: "linear" }}
                    />
                  )}
                  {i < heroIdx && <span className="absolute inset-0 bg-ivory/60 rounded-full" />}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <motion.button whileTap={{ scale: 0.85 }} aria-label="Previous" onClick={() => setHeroIdx((heroIdx - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)} className="p-2.5 rounded-full bg-ivory/15 hover:bg-ivory/30 text-ivory backdrop-blur">
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button whileTap={{ scale: 0.85 }} aria-label="Next" onClick={() => setHeroIdx((heroIdx + 1) % HERO_SLIDES.length)} className="p-2.5 rounded-full bg-ivory/15 hover:bg-ivory/30 text-ivory backdrop-blur">
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 -mt-8 sm:-mt-10">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-forest/10 border border-forest/10 p-3 sm:p-4"
        >
          {[
            { icon: Truck, t: "Islandwide Delivery", d: "Across Sri Lanka" },
            { icon: ShieldCheck, t: "Quality Checked", d: "Carefully selected" },
            { icon: MessageCircle, t: "WhatsApp Orders", d: "Quick & easy" },
            { icon: Leaf, t: "Naturally Grown", d: "Pure goodness" },
          ].map((x) => (
            <motion.div key={x.t} variants={fadeUp} className="flex items-center gap-2.5 sm:gap-3 p-2 sm:p-3 rounded-xl hover:bg-ivory transition">
              <span className="shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-lime/25 text-forest flex items-center justify-center">
                <x.icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-forest leading-tight">{x.t}</p>
                <p className="text-[10px] sm:text-xs text-charcoal/60">{x.d}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Shop by Category */}
      <section id="categories" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <SectionHeading eyebrow="Curated Aisles" title="Shop by Category" />
          <button onClick={() => pickCategory("all")} className="group text-sm font-semibold text-organic inline-flex items-center gap-1">
            View All {products.length} Items <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4"
        >
          {CATEGORIES.map((c) => (
            <motion.button
              key={c.id}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => pickCategory(c.slug)}
              className={`group text-left rounded-2xl overflow-hidden bg-white border transition-shadow hover:shadow-xl hover:shadow-forest/10 ${
                activeCategory === c.slug ? "border-organic ring-2 ring-organic/30" : "border-forest/10"
              }`}
            >
              <div className="aspect-[4/3] overflow-hidden relative">
                <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/40 to-transparent opacity-0 group-hover:opacity-100 transition duration-500" />
                <span className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${c.isVerified ? "bg-forest text-ivory" : "bg-ivory/90 text-charcoal"}`}>
                  {c.isVerified ? "Verified" : "Demo"}
                </span>
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-[13px] sm:text-sm text-forest leading-snug">{c.name}</h3>
                <p className="text-[11px] sm:text-xs text-charcoal/65 line-clamp-1 mt-0.5">{c.description}</p>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Product Catalog */}
      <section id="shop-catalog" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <SectionHeading eyebrow="Fresh & Pantry Selection" title="Featured Products" />
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold bg-white border border-forest/15 px-3 py-2 rounded-full cursor-pointer select-none">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="accent-organic" />
              Verified Only ({verifiedCount})
            </label>
            <div className="flex items-center gap-2 text-xs bg-white border border-forest/15 px-3 py-2 rounded-full">
              <span className="whitespace-nowrap">Max LKR {maxPrice}</span>
              <input type="range" min={150} max={2000} step={50} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="accent-organic w-20 sm:w-28" />
            </div>
          </div>
        </div>

        {/* category chips */}
        <div className="-mx-4 px-4 sm:mx-0 sm:px-0 mb-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 w-max">
            {[{ slug: "all", name: "All" }, ...CATEGORIES].map((c) => (
              <button
                key={c.slug}
                onClick={() => setActiveCategory(c.slug)}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeCategory === c.slug ? "text-ivory" : "text-forest bg-white border border-forest/15 hover:border-organic"
                }`}
              >
                {activeCategory === c.slug && (
                  <motion.span layoutId="chip" className="absolute inset-0 bg-forest rounded-full" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {searchQuery && (
          <p className="text-xs text-charcoal/70 mb-4">
            Showing results for <strong>“{searchQuery}”</strong> —{" "}
            <button className="text-organic font-semibold underline" onClick={() => setSearchQuery("")}>clear</button>
          </p>
        )}

        <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((p, idx) => {
              const vid = selectedVariantMap[p.id] || p.variants[0].id;
              const v = p.variants.find((x) => x.id === vid) || p.variants[0];
              const isWished = mounted && wishlist.includes(p.id);
              return (
                <motion.div
                  layout
                  key={p.id}
                  initial={{ opacity: 0, y: 30, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.5, ease, delay: (idx % 5) * 0.05 }}
                  whileHover={{ y: -6 }}
                  className="group bg-white rounded-2xl border border-forest/10 overflow-hidden flex flex-col hover:shadow-xl hover:shadow-forest/10 transition-shadow"
                >
                  <div className="relative aspect-square overflow-hidden bg-ivory">
                    <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                    <span className={`absolute top-2 left-2 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full ${p.isVerified ? "bg-forest text-lime" : "bg-gold/90 text-forest"}`}>
                      {p.isVerified ? "Verified" : "Demo"}
                    </span>
                    {v.discountPriceLkr && (
                      <span className="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500 text-white">
                        -{Math.round((1 - v.discountPriceLkr / v.priceLkr) * 100)}%
                      </span>
                    )}
                    <div className="absolute top-2 right-2 flex flex-col gap-1.5 sm:translate-x-10 sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:opacity-100 transition duration-300">
                      <motion.button whileTap={{ scale: 0.75 }} onClick={() => toggleWishlist(p.id)} aria-label="Wishlist" className="p-1.5 rounded-full bg-white/95 hover:bg-white shadow-sm">
                        <Heart className={`w-3.5 h-3.5 transition ${isWished ? "fill-red-500 text-red-500" : "text-charcoal"}`} />
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.75 }} onClick={() => setQuickViewProduct(p)} aria-label="Quick View" className="p-1.5 rounded-full bg-white/95 hover:bg-white shadow-sm">
                        <Eye className="w-3.5 h-3.5 text-charcoal" />
                      </motion.button>
                    </div>
                  </div>
                  <div className="p-3 sm:p-3.5 flex flex-col flex-1">
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-organic font-semibold line-clamp-1">{p.categoryName}</span>
                    <Link href={`/product/${p.slug}`} className="font-semibold text-[13px] sm:text-sm text-forest hover:text-organic mt-0.5 line-clamp-2 leading-snug">
                      {p.name}
                    </Link>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {p.variants.map((vr) => (
                        <button
                          key={vr.id}
                          onClick={() => setSelectedVariantMap((m) => ({ ...m, [p.id]: vr.id }))}
                          className={`text-[10px] px-2 py-0.5 rounded-full border transition ${
                            v.id === vr.id ? "bg-forest text-ivory border-forest" : "border-forest/15 text-charcoal hover:border-organic"
                          }`}
                        >
                          {vr.label}
                        </button>
                      ))}
                    </div>
                    <div className="mt-auto pt-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-sm text-forest">LKR {v.discountPriceLkr ?? v.priceLkr}</span>
                        {v.discountPriceLkr && <span className="block sm:inline text-[10px] line-through text-charcoal/45 sm:ml-1">LKR {v.priceLkr}</span>}
                        <span className="block text-[10px] text-charcoal/60">{v.stockQty > 0 ? `${v.stockQty} in stock` : "Out of stock"}</span>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        whileHover={{ scale: 1.08 }}
                        onClick={() => handleAdd(p)}
                        disabled={v.stockQty <= 0}
                        aria-label={`Add ${p.name}`}
                        className="shrink-0 bg-organic hover:bg-forest text-ivory w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full text-xs font-semibold transition-colors disabled:opacity-40 inline-flex items-center justify-center gap-1"
                      >
                        <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> <span className="hidden sm:inline">Add</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
        {filteredProducts.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 text-sm text-charcoal/60">
            No products match your filters.{" "}
            <button className="text-organic font-semibold underline" onClick={() => { setActiveCategory("all"); setSearchQuery(""); setVerifiedOnly(false); setMaxPrice(2000); }}>
              Reset filters
            </button>
          </motion.div>
        )}
      </section>

      {/* Promotional Banners */}
      <section id="offers" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="mb-8">
          <SectionHeading eyebrow="Seasonal Picks" title="Offers & Collections" />
        </div>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} className="grid md:grid-cols-2 gap-4 sm:gap-5">
          {[
            { title: "Fresh From Nature", sub: "Organic greens & harvest produce (Demo)", img: "/images/promos/promo-fresh-from-nature.webp", cat: "fresh-vegetables" },
            { title: "Everyday Grocery Essentials", sub: "Verified Ceylonya pantry staples", img: "/images/promos/promo-everyday-essentials.webp", cat: "everyday-essentials" },
            { title: "Authentic Sri Lankan Flavours", sub: "Cumin, coriander, cinnamon & spices", img: "/images/promos/promo-authentic-flavours.webp", cat: "spices-condiments" },
            { title: "Seasonal Grocery Offers", sub: "Curated islandwide value hampers (Demo)", img: "/images/promos/promo-seasonal-offers.webp", cat: "all" },
          ].map((b, i) => (
            <motion.button
              key={i}
              variants={fadeUp}
              whileHover="hover"
              onClick={() => pickCategory(CATEGORIES.some((c) => c.slug === b.cat) ? b.cat : "all")}
              className="relative h-56 sm:h-64 lg:h-72 rounded-3xl overflow-hidden group text-left"
            >
              <motion.img
                variants={{ hover: { scale: 1.08 } }}
                transition={{ duration: 0.8, ease }}
                src={b.img}
                alt={b.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/35 to-transparent p-5 sm:p-7 flex flex-col justify-end text-ivory">
                <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold">{b.title}</h3>
                <p className="text-xs sm:text-sm text-ivory/85 mt-1">{b.sub}</p>
                <motion.span variants={{ hover: { x: 6 } }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-lime">
                  Shop collection <ArrowRight className="w-3.5 h-3.5" />
                </motion.span>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* About Ceylonya */}
      <section id="about" className="scroll-mt-20 relative bg-forest text-ivory py-16 sm:py-24 overflow-hidden">
        <div aria-hidden className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-organic/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-lime/10 blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div>
            <SectionHeading eyebrow={VERIFIED_BUSINESS.eyebrow} title={VERIFIED_BUSINESS.approachHeadline} light />
            <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-5">
              {VERIFIED_BUSINESS.approachBody.map((p, i) => (
                <motion.p variants={fadeUp} key={i} className="text-ivory/85 text-sm sm:text-base leading-relaxed mb-4">
                  {p}
                </motion.p>
              ))}
              <motion.p variants={fadeUp} className="text-gold font-serif italic text-lg">
                {VERIFIED_BUSINESS.closingTagline}
              </motion.p>
              <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3 sm:gap-4 mt-8">
                {[
                  { n: products.length, s: "+", l: "Products" },
                  { n: CATEGORIES.length, s: "", l: "Categories" },
                  { n: 25, s: "", l: "Districts served" },
                ].map((st) => (
                  <div key={st.l} className="rounded-2xl bg-ivory/5 border border-ivory/10 p-3 sm:p-4 text-center">
                    <p className="font-serif text-2xl sm:text-4xl font-bold text-lime">
                      <Counter to={st.n} suffix={st.s} />
                    </p>
                    <p className="text-[10px] sm:text-xs text-ivory/70 mt-1">{st.l}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { src: "/images/lifestyle/lifestyle-farmland.webp", alt: "Sri Lankan organic farmland", cls: "col-span-2 aspect-[16/9]" },
              { src: "/images/lifestyle/lifestyle-sorting-spices.webp", alt: "Traditional spice sorting", cls: "aspect-[4/3]" },
              { src: "/images/lifestyle/lifestyle-kitchen-table.webp", alt: "Sri Lankan kitchen table", cls: "aspect-[4/3]" },
            ].map((im, i) => (
              <motion.div
                key={im.src}
                initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                whileInView={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 1, ease, delay: i * 0.15 }}
                className={`rounded-2xl overflow-hidden ${im.cls}`}
              >
                <img src={im.src} alt={im.alt} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition duration-700" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="mb-8 text-center flex justify-center">
          <SectionHeading eyebrow="Why Ceylonya" title="Why Families Choose Us" />
        </div>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {[
            { icon: ShieldCheck, title: "Product Quality", desc: "Carefully selected spices, traditional sweets, and everyday essentials." },
            { icon: Sparkles, title: "Convenient Shopping", desc: "Simple browsing, instant search, and direct WhatsApp ordering." },
            { icon: Leaf, title: "Fresh Selections", desc: "Thoughtfully curated Sri Lankan pantry staples and produce." },
            { icon: Headphones, title: "Customer Service", desc: `Responsive support via WhatsApp on ${VERIFIED_BUSINESS.whatsappNumber}.` },
          ].map((item) => (
            <motion.div
              key={item.title}
              variants={fadeUp}
              whileHover={{ y: -8 }}
              className="group relative bg-white p-6 rounded-2xl border border-forest/10 overflow-hidden hover:shadow-xl hover:shadow-forest/10 transition-shadow"
            >
              <span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-lime to-organic scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
              <motion.span
                whileHover={{ rotate: 12, scale: 1.1 }}
                className="inline-flex w-12 h-12 rounded-xl bg-lime/20 text-organic items-center justify-center mb-4 group-hover:bg-organic group-hover:text-ivory transition-colors"
              >
                <item.icon className="w-6 h-6" />
              </motion.span>
              <h3 className="font-serif font-bold text-lg text-forest">{item.title}</h3>
              <p className="text-sm text-charcoal/75 mt-1.5 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Store & Contact */}
      <section id="contact" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease }}
          className="bg-white rounded-3xl border border-forest/10 p-5 sm:p-10 grid lg:grid-cols-2 gap-8 items-center shadow-sm"
        >
          <div>
            <SectionHeading eyebrow="Contact & Ordering" title="Order Directly with Ceylonya Foods" />
            <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="space-y-3 text-sm mt-5">
              {[
                { icon: MessageCircle, k: "WhatsApp", v: VERIFIED_BUSINESS.whatsappNumber, c: "text-organic" },
                { icon: Truck, k: "Delivery", v: VERIFIED_BUSINESS.deliveryNote, c: "text-organic" },
                { icon: MapPin, k: "Store Concept", v: VERIFIED_BUSINESS.demoStoreAddress, c: "text-gold" },
              ].map((r) => (
                <motion.p key={r.k} variants={fadeUp} className="flex items-start gap-3">
                  <span className="shrink-0 w-8 h-8 rounded-full bg-ivory flex items-center justify-center">
                    <r.icon className={`w-4 h-4 ${r.c}`} />
                  </span>
                  <span className="pt-1.5">
                    <strong>{r.k}:</strong> {r.v}
                  </span>
                </motion.p>
              ))}
            </motion.div>
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              href={VERIFIED_BUSINESS.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-2 bg-organic text-ivory px-6 py-3 rounded-full text-sm font-semibold hover:bg-forest transition-colors"
            >
              <Phone className="w-4 h-4" /> Chat on WhatsApp
            </motion.a>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <img src="/images/store/store-concept-1.webp" alt="Store concept interior" loading="lazy" className="rounded-2xl object-cover aspect-video col-span-2 hover:scale-[1.02] transition duration-500" />
            <img src="/images/store/store-concept-2.webp" alt="Produce concept display" loading="lazy" className="rounded-2xl object-cover aspect-video col-span-2 hover:scale-[1.02] transition duration-500" />
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal text-ivory/80 pt-12 pb-8 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img src="/images/brand/ceylonya-logo.webp" alt="Ceylonya Logo" className="w-10 h-10 rounded-full" />
              <div>
                <p className="font-serif text-base font-bold text-ivory">Ceylonya Foods</p>
                <p>Pure Organic Food Products</p>
              </div>
            </div>
            <p className="mt-4 leading-relaxed text-ivory/60 max-w-xs">{VERIFIED_BUSINESS.closingTagline}</p>
          </div>
          <div>
            <p className="font-semibold text-ivory text-sm mb-3">Quick Links</p>
            <ul className="grid grid-cols-2 gap-2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="hover:text-lime transition">{n.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-ivory text-sm mb-3">Get in Touch</p>
            <p className="flex items-center gap-2 mb-2"><MessageCircle className="w-4 h-4 text-lime" /> {VERIFIED_BUSINESS.whatsappNumber}</p>
            <p className="flex items-center gap-2"><Truck className="w-4 h-4 text-lime" /> {VERIFIED_BUSINESS.deliveryNote}</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-ivory/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-ivory/60">
          <p>© {new Date().getFullYear()} Ceylonya Foods. All rights reserved.</p>
          <p>Developed by <strong className="text-lime">Harsh Apex Digital Solutions</strong></p>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <motion.a
        href={VERIFIED_BUSINESS.whatsappUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.2, type: "spring" }}
        whileHover={{ scale: 1.1 }}
        className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl"
      >
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" />
        <MessageCircle className="relative w-6 h-6" />
      </motion.a>

      {/* Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div className="fixed inset-0 z-50 flex justify-end" initial="hidden" animate="show" exit="hidden">
            <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
            <motion.div
              variants={{ hidden: { x: "100%" }, show: { x: 0 } }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="relative bg-ivory w-full sm:max-w-md h-full p-5 sm:p-6 flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-forest/10">
                <h3 className="font-serif text-xl font-bold text-forest">Your Cart ({cartCount})</h3>
                <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="p-2 rounded-full hover:bg-forest/5"><X className="w-5 h-5" /></button>
              </div>
              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {cart.length === 0 ? (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
                    <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} className="inline-flex w-16 h-16 rounded-full bg-lime/20 items-center justify-center mb-4">
                      <ShoppingBag className="w-7 h-7 text-organic" />
                    </motion.div>
                    <p className="text-sm text-charcoal/60">Your cart is empty.</p>
                    <button onClick={() => { setCartOpen(false); goTo("#shop-catalog"); }} className="mt-4 text-sm font-semibold text-organic underline">Start shopping</button>
                  </motion.div>
                ) : (
                  <AnimatePresence initial={false}>
                    {cart.map((c) => (
                      <motion.div
                        layout
                        key={`${c.productId}-${c.variantId}`}
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 60, height: 0, marginTop: 0, padding: 0 }}
                        className="flex items-center gap-3 bg-white p-3 rounded-xl border border-forest/10"
                      >
                        <img src={c.image} alt={c.name} className="w-14 h-14 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-forest truncate">{c.name}</p>
                          <p className="text-xs text-charcoal/60">{c.variantLabel} • LKR {c.priceLkr}</p>
                          <button onClick={() => removeFromCart(c.productId, c.variantId)} className="text-[11px] text-red-500 inline-flex items-center gap-1 mt-1"><Trash2 className="w-3 h-3" /> Remove</button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <motion.button whileTap={{ scale: 0.8 }} onClick={() => updateCartQty(c.productId, c.variantId, c.qty - 1)} className="w-7 h-7 rounded-full bg-ivory flex items-center justify-center" aria-label="Decrease"><Minus className="w-3 h-3" /></motion.button>
                          <span className="text-xs font-bold w-5 text-center">{c.qty}</span>
                          <motion.button whileTap={{ scale: 0.8 }} onClick={() => updateCartQty(c.productId, c.variantId, c.qty + 1)} className="w-7 h-7 rounded-full bg-ivory flex items-center justify-center" aria-label="Increase"><Plus className="w-3 h-3" /></motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
              {cart.length > 0 && (
                <div className="pt-4 border-t border-forest/10 space-y-3 pb-[env(safe-area-inset-bottom)]">
                  <div className="flex justify-between font-bold text-forest">
                    <span>Total</span>
                    <span>LKR {cartTotal.toLocaleString()}</span>
                  </div>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => { setCartOpen(false); setCheckoutOpen(true); }} className="w-full bg-forest text-ivory py-3.5 rounded-full font-semibold hover:bg-organic transition-colors">
                    Proceed to Checkout
                  </motion.button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {checkoutOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" initial="hidden" animate="show" exit="hidden">
            <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => { setCheckoutOpen(false); setLastOrderId(null); }} />
            <motion.div
              variants={{ hidden: { opacity: 0, y: 60, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1 } }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative bg-ivory rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 space-y-4 max-h-[90svh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-serif text-xl font-bold text-forest">Checkout</h3>
                <button onClick={() => { setCheckoutOpen(false); setLastOrderId(null); }} aria-label="Close" className="p-2 rounded-full hover:bg-forest/5"><X className="w-5 h-5" /></button>
              </div>
              {lastOrderId ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-6 rounded-2xl border border-organic/30 text-center space-y-2">
                  <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.1 }}>
                    <CheckCircle2 className="w-14 h-14 text-organic mx-auto" />
                  </motion.div>
                  <p className="font-bold text-organic">Order Confirmed: {lastOrderId}</p>
                  <p className="text-sm text-charcoal/70">Thank you! We&apos;ll contact you shortly.</p>
                </motion.div>
              ) : (
                <>
                  <div className="relative flex gap-1 bg-white border border-forest/10 rounded-full p-1">
                    {(["DELIVERY", "STORE_PICKUP"] as const).map((f) => (
                      <button key={f} onClick={() => setFulfillment(f)} className={`relative flex-1 py-2 rounded-full text-xs font-semibold transition-colors ${fulfillment === f ? "text-ivory" : "text-forest"}`}>
                        {fulfillment === f && <motion.span layoutId="ful" className="absolute inset-0 bg-forest rounded-full" />}
                        <span className="relative">{f === "DELIVERY" ? "Islandwide Delivery" : "Store Pickup"}</span>
                      </button>
                    ))}
                  </div>
                  <input value={orderName} onChange={(e) => setOrderName(e.target.value)} placeholder="Full Name" className="w-full p-3 rounded-xl border border-forest/15 text-sm bg-white outline-none focus:border-organic focus:ring-2 focus:ring-organic/20" />
                  <input value={orderPhone} onChange={(e) => setOrderPhone(e.target.value)} placeholder="Phone / WhatsApp" inputMode="tel" className="w-full p-3 rounded-xl border border-forest/15 text-sm bg-white outline-none focus:border-organic focus:ring-2 focus:ring-organic/20" />
                  <AnimatePresence initial={false}>
                    {fulfillment === "DELIVERY" && (
                      <motion.input
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        value={orderAddress}
                        onChange={(e) => setOrderAddress(e.target.value)}
                        placeholder="Delivery Address"
                        className="w-full p-3 rounded-xl border border-forest/15 text-sm bg-white outline-none focus:border-organic focus:ring-2 focus:ring-organic/20"
                      />
                    )}
                  </AnimatePresence>
                  <div className="flex justify-between text-sm font-bold text-forest pt-1">
                    <span>Total</span>
                    <span>LKR {cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleCheckout("COD")} className="flex-1 bg-forest text-ivory py-3 rounded-full text-xs font-semibold">Cash on Delivery</motion.button>
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => handleCheckout("WHATSAPP")} className="flex-1 bg-[#25D366] text-white py-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"><MessageCircle className="w-4 h-4" /> Order via WhatsApp</motion.button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" initial="hidden" animate="show" exit="hidden">
            <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setQuickViewProduct(null)} />
            <motion.div
              variants={{ hidden: { opacity: 0, y: 60, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1 } }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative bg-ivory rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-6 grid sm:grid-cols-2 gap-5 max-h-[90svh] overflow-y-auto pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            >
              <button onClick={() => setQuickViewProduct(null)} aria-label="Close" className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 shadow"><X className="w-5 h-5" /></button>
              <div className="rounded-2xl overflow-hidden aspect-square">
                <motion.img initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 0.8, ease }} src={quickViewProduct.image} alt={quickViewProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-organic font-bold">{quickViewProduct.categoryName}</span>
                  <h3 className="font-serif text-2xl font-bold text-forest mt-1">{quickViewProduct.name}</h3>
                  <p className="text-sm text-charcoal/75 mt-2 leading-relaxed">{quickViewProduct.shortDescription}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {quickViewProduct.variants.map((vr) => {
                      const sel = (selectedVariantMap[quickViewProduct.id] || quickViewProduct.variants[0].id) === vr.id;
                      return (
                        <button
                          key={vr.id}
                          onClick={() => setSelectedVariantMap((m) => ({ ...m, [quickViewProduct.id]: vr.id }))}
                          className={`text-xs px-3 py-1.5 rounded-full border transition ${sel ? "bg-forest text-ivory border-forest" : "border-forest/20"}`}
                        >
                          {vr.label} · LKR {vr.discountPriceLkr ?? vr.priceLkr}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => { handleAdd(quickViewProduct); setQuickViewProduct(null); }} className="w-full bg-forest text-ivory py-3 rounded-full text-sm font-semibold hover:bg-organic transition-colors">
                    Add to Cart
                  </motion.button>
                  <Link href={`/product/${quickViewProduct.slug}`} className="text-center text-xs font-semibold text-organic underline">View full details</Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-ivory/95 backdrop-blur-xl border-t border-forest/10 flex justify-around pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-[10px] font-semibold text-forest">
        <button onClick={() => goTo("#top")} className="flex flex-col items-center gap-0.5 px-3"><Leaf className="w-5 h-5" />Home</button>
        <button onClick={() => goTo("#shop-catalog")} className="flex flex-col items-center gap-0.5 px-3"><Search className="w-5 h-5" />Shop</button>
        <button onClick={() => setCartOpen(true)} className="relative flex flex-col items-center gap-0.5 px-3">
          <ShoppingBag className="w-5 h-5" />Cart
          {cartCount > 0 && <span className="absolute -top-1 right-1 bg-organic text-ivory text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">{cartCount}</span>}
        </button>
        <Link href="/admin" className="flex flex-col items-center gap-0.5 px-3"><LayoutDashboard className="w-5 h-5" />POS</Link>
      </nav>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6 inset-x-0 mx-auto w-fit z-[55] bg-forest text-ivory px-4 py-2.5 rounded-full text-xs font-semibold shadow-xl inline-flex items-center gap-2 max-w-[90vw]"
          >
            <CheckCircle2 className="w-4 h-4 text-lime shrink-0" /> <span className="truncate">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
