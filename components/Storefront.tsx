"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Car,
  Check,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Flower2,
  Gift,
  Globe,
  Heart,
  Home,
  MapPin,
  Menu,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  CAR_CAT_ID,
  catalog,
  categoryName,
  DIFFUSER_CAT_ID,
  effectivePrice,
  formatMnt,
  GIFT_SET_CAT_ID,
  giftSets,
  productUrl,
  REFILL_CAT_ID,
  seasonalDiffusers,
  topCategories,
  type Product,
} from "@/lib/catalog";
import { STORE } from "@/lib/store";

interface CartItem {
  product: Product;
  qty: number;
}

interface DemoReceipt {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  zoneLabel: string;
  paymentMethod: string;
  total: number;
  createdAt: string;
}

const SPACE_GUIDES = [
  { id: DIFFUSER_CAT_ID, icon: Home, title: "Тасалгааны үнэртүүлэгч", desc: "Зочны өрөө, унтлагын өрөө болон оффист" },
  { id: GIFT_SET_CAT_ID, icon: Gift, title: "Бэлгийн багц", desc: "Шинэ жил, төрсөн өдрийн тансаг бэлгийн сет" },
  { id: CAR_CAT_ID, icon: Car, title: "Машины үнэртүүлэгч", desc: "Замд тааламжтай, зөөлөн сэргэг үнэр" },
  { id: REFILL_CAT_ID, icon: Droplets, title: "Цэнэглэгч шингэн", desc: "Шилэн саваа дахин дүүргэх хэмнэлттэй сонголт" },
] as const;

export default function Storefront() {
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [bannerIdx, setBannerIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedCat, setSelectedCat] = useState<number | "all" | "wishlist">("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [zoneId, setZoneId] = useState<string>(STORE.deliveryZones[0].id);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [demoReceipt, setDemoReceipt] = useState<DemoReceipt | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QPay (Демо загвар)");

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "day" || attr === "night") setTheme(attr);
      try {
        const rawCart = localStorage.getItem("cocodor-cart");
        if (rawCart) {
          const parsed = JSON.parse(rawCart) as { id: number; qty: number }[];
          const restored = parsed
            .map((item) => {
              const product = catalog.products.find((p) => p.id === item.id);
              return product ? { product, qty: Math.max(1, item.qty) } : null;
            })
            .filter((x): x is CartItem => Boolean(x));
          setCart(restored);
        }
        const rawWish = localStorage.getItem("cocodor-wish");
        if (rawWish) {
          const parsedW = JSON.parse(rawWish) as number[];
          if (Array.isArray(parsedW)) setWishlist(parsedW);
        }
      } catch {
        // ignore
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "cocodor-cart",
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem("cocodor-wish", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const t = window.setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % STORE.banners.length);
    }, 6200);
    return () => window.clearInterval(t);
  }, []);

  const toggleTheme = () => {
    const next = theme === "day" ? "night" : "day";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("cocodor-theme", next);
    } catch {
      // ignore
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2300);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      showToast(exists ? "Хадгалснаас хаслаа" : `«${product.name}» хадгаллаа`);
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast(`«${product.name}» сагсанд нэмэгдлээ`);
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setActiveImgIdx(0);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = catalog.products.filter((p) => {
      if (selectedCat === "wishlist") {
        if (!wishlist.includes(p.id)) return false;
      } else if (typeof selectedCat === "number") {
        const childIds = catalog.categories.filter((c) => c.parent === selectedCat).map((c) => c.id);
        const matchIds = new Set([selectedCat, ...childIds]);
        if (!p.categories.some((cid) => matchIds.has(cid))) return false;
      }
      if (q && !p.name.toLowerCase().includes(q) && !p.shortDescription.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    }
    return list;
  }, [selectedCat, search, sortBy, wishlist]);

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + effectivePrice(i.product) * i.qty, 0);
  const activeZone = STORE.deliveryZones.find((z) => z.id === zoneId) ?? STORE.deliveryZones[0];
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= STORE.freeDeliveryThreshold ? 0 : activeZone.fee;
  const grandTotal = subtotal + deliveryFee;
  const missingForFree = Math.max(0, STORE.freeDeliveryThreshold - subtotal);
  const freeProgress = Math.min(100, Math.round((subtotal / STORE.freeDeliveryThreshold) * 100));

  const activeBanner = STORE.banners[bannerIdx] ?? STORE.banners[0];

  const submitDemoCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      showToast("Нэр, утас, хаягаа бөглөнө үү");
      return;
    }
    const orderNum = `CC-DEMO-${1000 + ((grandTotal + totalItems * 31) % 8999)}`;
    setDemoReceipt({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      address: customerAddress.trim(),
      zoneLabel: activeZone.label,
      paymentMethod,
      total: grandTotal,
      createdAt: new Date().toLocaleString("mn-MN"),
    });
    setCart([]);
    setCheckoutOpen(false);
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Soft Botanical Ribbon */}
      <div
        style={{
          background: "var(--sage)",
          color: theme === "night" ? "#0d1812" : "#f4faf5",
          fontSize: "0.75rem",
          textAlign: "center",
          padding: "0.46rem 1rem",
          fontWeight: 600,
          letterSpacing: "0.06em",
        }}
      >
        COCODOR MONGOLIA · CENTRAL MALL 4 ДАВХАР &amp; EMERALD RESIDENCE · 250,000 ₮+ ХҮРГЭЛТ ҮНЭГҮЙ
      </div>

      {/* Airy Botanical Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(18px)",
          background: "var(--glass)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0.75rem 1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Цэс нээх"
              className="mobile-only btn-outline"
              style={{ width: 36, height: 36, borderRadius: "10px", alignItems: "center", justifyContent: "center" }}
            >
              <Menu size={18} />
            </button>
            <a href="#top" style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <img
                src={STORE.logo}
                alt={STORE.name}
                style={{
                  height: 36,
                  width: "auto",
                  objectFit: "contain",
                  filter: theme === "night" ? "invert(1) brightness(1.08)" : "none",
                }}
              />
            </a>
          </div>

          <nav aria-label="Үндсэн цэс" className="desktop-nav" style={{ fontSize: "0.88rem", fontWeight: 500 }}>
            <a href="#spaces">Орон зайгаар</a>
            <a href="#gifts">Бэлгийн багц</a>
            <a href="#catalog">Каталог ({catalog.products.length})</a>
            <a href="#branches">2 Салбар</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <button
              type="button"
              onClick={() => {
                setSelectedCat("wishlist");
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Хадгалсан"
              className="btn-outline"
              style={{ padding: "0.46rem 0.65rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.8rem" }}
            >
              <Heart size={15} fill={wishlist.length > 0 ? "var(--peony)" : "none"} color="var(--peony)" />
              {wishlist.length > 0 && <span>{wishlist.length}</span>}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "day" ? "Шөнийн горим" : "Өдрийн горим"}
              className="btn-outline"
              style={{ padding: "0.46rem 0.65rem", borderRadius: "999px", display: "inline-flex", alignItems: "center" }}
            >
              {theme === "day" ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-sage"
              style={{ padding: "0.5rem 0.95rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.42rem", fontSize: "0.84rem" }}
            >
              <ShoppingBag size={15} />
              <span>Сагс</span>
              {totalItems > 0 && (
                <span style={{ background: "rgba(255,255,255,0.22)", padding: "0.04rem 0.42rem", borderRadius: "999px", fontSize: "0.75rem" }}>
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Sunlit Botanical Carousel Hero */}
        <section style={{ maxWidth: 1280, margin: "0 auto", padding: "1.8rem 1.2rem 2.2rem" }}>
          <div className="botanical-stage">
            <div style={{ position: "relative", aspectRatio: "21 / 9", minHeight: 280, overflow: "hidden" }}>
              <img
                src={activeBanner.image}
                alt={activeBanner.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>

            <div
              style={{
                padding: "1.6rem 1.8rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1.4rem",
                borderTop: "1px solid var(--border)",
              }}
            >
              <div style={{ maxWidth: 640 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.74rem", fontWeight: 700, letterSpacing: "0.14em", color: "var(--sage)", marginBottom: "0.45rem" }}>
                  <Flower2 size={14} />
                  <span>{activeBanner.eyebrow}</span>
                </div>
                <h1 className="font-editorial" style={{ margin: "0 0 0.45rem", fontSize: "clamp(1.85rem, 3.6vw, 2.85rem)", fontWeight: 500, lineHeight: 1.1 }}>
                  {activeBanner.title}
                </h1>
                <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.94rem", lineHeight: 1.6 }}>
                  {activeBanner.subtitle}
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.85rem" }}>
                <a
                  href="#catalog"
                  className="btn-sage"
                  style={{ padding: "0.82rem 1.5rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.9rem" }}
                >
                  <span>Үнэрүүд үзэх</span>
                  <ArrowRight size={16} />
                </a>
                <div style={{ display: "flex", gap: "0.45rem" }}>
                  {STORE.banners.map((b, i) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBannerIdx(i)}
                      aria-label={`Слайд ${i + 1}`}
                      style={{
                        width: i === bannerIdx ? 28 : 10,
                        height: 8,
                        borderRadius: "999px",
                        border: "none",
                        cursor: "pointer",
                        background: i === bannerIdx ? "var(--sage)" : "var(--border-strong)",
                        transition: "width 0.25s ease, background-color 0.25s ease",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Space Selector ("Хаана ашиглах вэ?") */}
        <section id="spaces" style={{ maxWidth: 1280, margin: "0 auto", padding: "1.2rem 1.2rem 2.6rem" }}>
          <div style={{ marginBottom: "1.2rem" }}>
            <div style={{ fontSize: "0.74rem", letterSpacing: "0.14em", color: "var(--sage)", fontWeight: 700 }}>
              ОРОН ЗАЙН СОНГОЛТ
            </div>
            <h2 className="font-editorial" style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", fontWeight: 500, margin: "0.2rem 0 0" }}>
              Хаана үнэртүүлэхээ сонгоорой
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.95rem" }}>
            {SPACE_GUIDES.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setSelectedCat(sp.id);
                  document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="scent-card"
                style={{
                  textAlign: "left",
                  padding: "1.25rem",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: "12px", background: "var(--sage-soft)", display: "grid", placeItems: "center", color: "var(--sage)" }}>
                  <sp.icon size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.98rem" }}>{sp.title}</div>
                <div style={{ fontSize: "0.83rem", color: "var(--ink-muted)", lineHeight: 1.5 }}>{sp.desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Seasonal Diffusers Spotlight */}
        <section style={{ maxWidth: 1280, margin: "0 auto", padding: "1rem 1.2rem 3rem" }}>
          <div style={{ marginBottom: "1.4rem" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.74rem", letterSpacing: "0.14em", color: "var(--peony)", fontWeight: 700 }}>
              <Sparkles size={14} />
              <span>УЛИРЛЫН ОНЦЛОХ</span>
            </div>
            <h2 className="font-editorial" style={{ fontSize: "clamp(1.7rem, 3vw, 2.35rem)", fontWeight: 500, margin: "0.2rem 0 0" }}>
              Шинэ жилийн болон цэцэгт үнэртүүлэгчид
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(245px, 1fr))", gap: "1.1rem" }}>
            {seasonalDiffusers.map((p) => {
              const wished = wishlist.includes(p.id);
              return (
                <article key={p.id} className="scent-card" style={{ padding: "0.9rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
                  <div
                    onClick={() => openModal(p)}
                    style={{
                      position: "relative",
                      aspectRatio: "1 / 1",
                      background: "var(--bg-elevated)",
                      borderRadius: "12px",
                      padding: "0.45rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(p);
                      }}
                      aria-label="Хадгалах"
                      style={{ position: "absolute", top: 8, right: 8, width: 30, height: 30, borderRadius: "999px", background: "var(--glass)", border: "1px solid var(--border)", display: "grid", placeItems: "center", cursor: "pointer" }}
                    >
                      <Heart size={14} fill={wished ? "var(--peony)" : "none"} color="var(--peony)" />
                    </button>
                    {p.images[0] && (
                      <img src={p.images[0]} alt={p.name} loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.3rem", fontSize: "0.94rem", cursor: "pointer", lineHeight: 1.4 }}>{p.name}</h3>
                    <div style={{ fontWeight: 700, color: "var(--sage)", fontSize: "1.02rem" }}>{formatMnt(effectivePrice(p))}</div>
                  </div>
                  <button type="button" onClick={() => addToCart(p)} className="btn-sage" style={{ padding: "0.6rem", borderRadius: "10px", fontSize: "0.84rem" }}>
                    Сагсанд нэмэх
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Gift Sets Section */}
        {giftSets.length > 0 && (
          <section id="gifts" style={{ background: "var(--bg-elevated)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "3rem 1.2rem" }}>
            <div style={{ maxWidth: 1280, margin: "0 auto" }}>
              <div style={{ marginBottom: "1.4rem" }}>
                <div style={{ fontSize: "0.74rem", letterSpacing: "0.14em", color: "var(--amber)", fontWeight: 700 }}>
                  БЭЛГИЙН СОНГОЛТ
                </div>
                <h2 className="font-editorial" style={{ fontSize: "clamp(1.7rem, 3vw, 2.35rem)", fontWeight: 500, margin: "0.2rem 0 0" }}>
                  Үнэртний тансаг бэлгийн багцууд
                </h2>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(245px, 1fr))", gap: "1rem" }}>
                {giftSets.slice(0, 4).map((p) => (
                  <article key={p.id} className="scent-card" style={{ padding: "0.9rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    <div onClick={() => openModal(p)} style={{ aspectRatio: "1 / 1", background: "var(--bg)", borderRadius: "12px", padding: "0.45rem", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                      {p.images[0] && <img src={p.images[0]} alt={p.name} loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.93rem", cursor: "pointer" }}>{p.name}</h3>
                      <div style={{ fontWeight: 700, color: "var(--sage)" }}>{formatMnt(effectivePrice(p))}</div>
                    </div>
                    <button type="button" onClick={() => addToCart(p)} className="btn-outline" style={{ padding: "0.56rem", borderRadius: "9px", fontSize: "0.83rem", fontWeight: 600 }}>
                      Бэлэг болгон нэмэх
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Full 51-Product Catalog */}
        <section id="catalog" style={{ maxWidth: 1280, margin: "0 auto", padding: "3rem 1.2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1rem", marginBottom: "1.2rem" }}>
            <div>
              <div style={{ fontSize: "0.74rem", letterSpacing: "0.14em", color: "var(--sage)", fontWeight: 700 }}>
                БҮРЭН КАТАЛОГ
              </div>
              <h2 className="font-editorial" style={{ fontSize: "clamp(1.7rem, 3vw, 2.35rem)", fontWeight: 500, margin: "0.2rem 0 0" }}>
                Бүх үнэртэн ({filteredProducts.length})
              </h2>
            </div>

            <div style={{ display: "flex", gap: "0.42rem", flexWrap: "wrap" }}>
              <button type="button" onClick={() => setSelectedCat("all")} className={selectedCat === "all" ? "btn-sage" : "btn-outline"} style={{ padding: "0.42rem 0.85rem", borderRadius: "999px", fontSize: "0.8rem" }}>
                Бүгд ({catalog.products.length})
              </button>
              {topCategories.slice(0, 6).map((c) => (
                <button key={c.id} type="button" onClick={() => setSelectedCat(c.id)} className={selectedCat === c.id ? "btn-sage" : "btn-outline"} style={{ padding: "0.42rem 0.85rem", borderRadius: "999px", fontSize: "0.8rem" }}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "14px", padding: "0.85rem", marginBottom: "1.4rem", display: "flex", flexWrap: "wrap", gap: "0.7rem", alignItems: "center" }}>
            <div style={{ flex: "1 1 240px", display: "flex", alignItems: "center", gap: "0.5rem", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "10px", padding: "0.55rem 0.85rem" }}>
              <Search size={16} color="var(--ink-muted)" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Diffuser, лаа, машин, цэнэглэгч хайх..." style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "0.9rem" }} />
            </div>
            <select aria-label="Эрэмбэлэх" value={sortBy} onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")} style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "10px", padding: "0.58rem 0.85rem", fontSize: "0.86rem" }}>
              <option value="featured">Онцлох дараалал</option>
              <option value="price-asc">Үнэ: Бага → Их</option>
              <option value="price-desc">Үнэ: Их → Бага</option>
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(225px, 1fr))", gap: "1rem" }}>
            {filteredProducts.map((p) => {
              const wished = wishlist.includes(p.id);
              return (
                <article key={p.id} className="scent-card" style={{ padding: "0.85rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <div onClick={() => openModal(p)} style={{ position: "relative", aspectRatio: "1 / 1", background: "var(--bg-elevated)", borderRadius: "10px", padding: "0.45rem", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    <button type="button" onClick={(e) => { e.stopPropagation(); toggleWishlist(p); }} aria-label="Хадгалах" style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: "999px", background: "var(--glass)", border: "1px solid var(--border)", display: "grid", placeItems: "center", cursor: "pointer" }}>
                      <Heart size={13} fill={wished ? "var(--peony)" : "none"} color="var(--peony)" />
                    </button>
                    {p.images[0] ? (
                      <img src={p.images[0]} alt={p.name} loading="lazy" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    ) : (
                      <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>Зураггүй</span>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 onClick={() => openModal(p)} style={{ margin: "0 0 0.25rem", fontSize: "0.91rem", cursor: "pointer", lineHeight: 1.38 }}>{p.name}</h3>
                    <div style={{ fontWeight: 700, color: "var(--sage)" }}>{formatMnt(effectivePrice(p))}</div>
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button type="button" onClick={() => addToCart(p)} className="btn-sage" style={{ flex: 1, padding: "0.52rem", borderRadius: "9px", fontSize: "0.8rem" }}>Сагсанд</button>
                    <button type="button" onClick={() => openModal(p)} className="btn-outline" style={{ padding: "0.52rem 0.72rem", borderRadius: "9px", fontSize: "0.8rem" }}>Үзэх</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 2 Branches & Zone A/B Delivery */}
        <section id="branches" style={{ maxWidth: 1280, margin: "0 auto", padding: "1rem 1.2rem 4rem" }}>
          <div style={{ marginBottom: "1.3rem" }}>
            <div style={{ fontSize: "0.74rem", letterSpacing: "0.14em", color: "var(--sage)", fontWeight: 700 }}>
              САЛБАР ДЭЛГҮҮРҮҮД БА ХҮРГЭЛТ
            </div>
            <h2 className="font-editorial" style={{ fontSize: "clamp(1.7rem, 3vw, 2.35rem)", fontWeight: 500, margin: "0.2rem 0 0" }}>
              Үнэрээ биеэр шалгаж сонгоорой
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
            {STORE.branches.map((b) => (
              <div key={b.id} className="scent-card" style={{ padding: "1.4rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                <span style={{ alignSelf: "flex-start", fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "999px", background: "var(--sage-soft)", color: "var(--sage)" }}>
                  {b.badge}
                </span>
                <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>{b.name}</div>
                <div style={{ display: "flex", gap: "0.45rem", color: "var(--ink-muted)", fontSize: "0.88rem" }}>
                  <MapPin size={16} color="var(--sage)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{b.location}</span>
                </div>
                <a href={b.phoneHref} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, color: "var(--sage)", fontSize: "0.9rem", marginTop: 4 }}>
                  <Phone size={15} /><span>{b.phone}</span>
                </a>
              </div>
            ))}

            <div className="scent-card" style={{ padding: "1.4rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
              <span style={{ alignSelf: "flex-start", fontSize: "0.72rem", fontWeight: 700, padding: "0.2rem 0.6rem", borderRadius: "999px", background: "var(--sage-soft)", color: "var(--sage)" }}>
                ХҮРГЭЛТИЙН НӨХЦӨЛ
              </span>
              <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>А-бүс 8,000 ₮ · Б-бүс 10,000 ₮</div>
              <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.6 }}>
                <strong>250,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй.</strong> Орон нутгийн унаанд дайх бол{" "}
                <a href={STORE.phoneHref} style={{ color: "var(--sage)", fontWeight: 600 }}>{STORE.phone}</a> дугаарт холбогдоно уу.
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "2.2rem 1.2rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.4rem" }}>
          <div>
            <img src={STORE.logo} alt={STORE.name} style={{ height: 34, width: "auto", filter: theme === "night" ? "invert(1) brightness(1.08)" : "none" }} />
            <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)", marginTop: 6 }}>
              Утас: <a href={STORE.phoneHref}>{STORE.phone}</a> · Имэйл: {STORE.email}
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <a href={STORE.facebookUrl} target="_blank" rel="noreferrer" className="btn-outline" style={{ padding: "0.5rem 0.95rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}><Globe size={15} /><span>Facebook</span></a>
            <a href={STORE.instagramUrl} target="_blank" rel="noreferrer" className="btn-outline" style={{ padding: "0.5rem 0.95rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}><Globe size={15} /><span>Instagram</span></a>
            <a href={STORE.phoneHref} className="btn-sage" style={{ padding: "0.5rem 1.05rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}><Phone size={15} /><span>{STORE.phone}</span></a>
          </div>
        </div>
      </footer>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div role="dialog" aria-modal="true" onClick={() => setMobileMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15, 24, 19, 0.7)", backdropFilter: "blur(5px)", display: "flex" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "min(300px, 82vw)", height: "100%", background: "var(--surface)", padding: "1.4rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700 }}>Cocodor Mongolia</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Хаах" className="btn-outline" style={{ width: 32, height: 32, borderRadius: "999px", display: "grid", placeItems: "center" }}><X size={16} /></button>
            </div>
            {[
              { href: "#spaces", label: "Орон зайгаар сонгох" },
              { href: "#gifts", label: "Бэлгийн багц" },
              { href: "#catalog", label: `Бүх үнэртэн (${catalog.products.length})` },
              { href: "#branches", label: "2 Салбар & Хүргэлт" },
            ].map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)} style={{ padding: "0.65rem 0", borderBottom: "1px solid var(--border)", fontSize: "0.96rem" }}>{link.label}</a>
            ))}
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {activeProduct && (
        <div role="dialog" aria-modal="true" onClick={() => setActiveProduct(null)} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(15, 24, 19, 0.75)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "1rem" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", borderRadius: "20px", maxWidth: 760, width: "100%", padding: "1.4rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.4rem", position: "relative", maxHeight: "90vh", overflowY: "auto" }}>
            <button type="button" onClick={() => setActiveProduct(null)} aria-label="Хаах" className="btn-outline" style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}><X size={17} /></button>
            <div>
              <div style={{ aspectRatio: "1 / 1", background: "var(--bg-elevated)", borderRadius: "14px", padding: "0.6rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {activeProduct.images[activeImgIdx] && <img src={activeProduct.images[activeImgIdx]} alt={activeProduct.name} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />}
              </div>
              {activeProduct.images.length > 1 && (
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.6rem", overflowX: "auto" }}>
                  {activeProduct.images.slice(0, 8).map((img, i) => (
                    <button key={img} type="button" onClick={() => setActiveImgIdx(i)} style={{ width: 52, height: 52, borderRadius: "8px", padding: 2, border: `2px solid ${i === activeImgIdx ? "var(--sage)" : "var(--border)"}`, cursor: "pointer", background: "var(--bg-elevated)", flexShrink: 0 }}>
                      <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--sage)", fontWeight: 700 }}>{categoryName(activeProduct.categories[0]) || "Cocodor Mongolia"}</div>
                <h3 style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.25rem" }}>{activeProduct.name}</h3>
                <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--sage)", marginBottom: "0.8rem" }}>{formatMnt(effectivePrice(activeProduct))}</div>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.65 }}>
                  {activeProduct.shortDescription || "А-бүс 8,000 ₮, Б-бүс 10,000 ₮ · 250,000 ₮-өөс дээш захиалгад хүргэлт үнэгүй."}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <button type="button" onClick={() => { addToCart(activeProduct); setActiveProduct(null); }} className="btn-sage" style={{ padding: "0.82rem", borderRadius: "12px" }}>Сагсанд нэмэх</button>
                <a href={productUrl(activeProduct)} target="_blank" rel="noreferrer" className="btn-outline" style={{ padding: "0.72rem", borderRadius: "12px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.85rem" }}>
                  <span>cocodor.mn дээр үзэх</span><ExternalLink size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer with Zone A/B & 250,000 MNT Free-Delivery Progress */}
      {cartOpen && (
        <div role="dialog" aria-modal="true" onClick={() => setCartOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(15, 24, 19, 0.68)", backdropFilter: "blur(5px)", display: "flex", justifyContent: "flex-end" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "min(430px, 100vw)", height: "100%", background: "var(--surface)", borderLeft: "1px solid var(--border-strong)", display: "flex", flexDirection: "column", padding: "1.2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.9rem", borderBottom: "1px solid var(--border)" }}>
              <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>Миний сагс ({totalItems})</div>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Хаах" className="btn-outline" style={{ width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}><X size={17} /></button>
            </div>

            {cart.length > 0 && (
              <div style={{ marginTop: "0.85rem", padding: "0.75rem", borderRadius: "12px", background: "var(--bg-elevated)", fontSize: "0.8rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: 6 }}>
                  <Truck size={15} color="var(--sage)" />
                  {missingForFree > 0 ? (
                    <span>Үнэгүй хүргэлтэд <strong>{formatMnt(missingForFree)}</strong> дутуу байна</span>
                  ) : (
                    <span style={{ color: "var(--sage)", fontWeight: 700 }}>Таны хүргэлт ҮНЭГҮЙ боллоо!</span>
                  )}
                </div>
                <div style={{ height: 6, borderRadius: "999px", background: "var(--border)", overflow: "hidden" }}>
                  <div style={{ width: `${freeProgress}%`, height: "100%", background: "var(--sage)", transition: "width 0.3s ease" }} />
                </div>
              </div>
            )}

            <div style={{ flex: 1, overflowY: "auto", padding: "1rem 0", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", color: "var(--ink-muted)", marginTop: "3rem" }}>Сагс хоосон байна.</div>
              ) : (
                cart.map(({ product, qty }) => (
                  <div key={product.id} style={{ display: "flex", gap: "0.7rem", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "12px", padding: "0.7rem", alignItems: "center" }}>
                    {product.images[0] && <img src={product.images[0]} alt={product.name} style={{ width: 52, height: 52, borderRadius: "8px", objectFit: "contain" }} />}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{product.name}</div>
                      <div style={{ fontSize: "0.84rem", color: "var(--sage)", fontWeight: 700 }}>{formatMnt(effectivePrice(product))}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <button type="button" onClick={() => updateQty(product.id, -1)} className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}><Minus size={13} /></button>
                      <span style={{ minWidth: 18, textAlign: "center", fontWeight: 600, fontSize: "0.85rem" }}>{qty}</span>
                      <button type="button" onClick={() => updateQty(product.id, 1)} className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}><Plus size={13} /></button>
                      <button type="button" onClick={() => removeFromCart(product.id)} aria-label="Устгах" className="btn-outline" style={{ width: 26, height: 26, borderRadius: "7px", display: "grid", placeItems: "center" }}><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <select aria-label="Хүргэлтийн бүс" value={zoneId} onChange={(e) => setZoneId(e.target.value)} style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: "10px", padding: "0.52rem 0.75rem", fontSize: "0.84rem" }}>
                  {STORE.deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>{z.label} — {formatMnt(z.fee)}</option>
                  ))}
                </select>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--ink-muted)" }}><span>Барааны дүн</span><span>{formatMnt(subtotal)}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", color: "var(--ink-muted)" }}><span>Хүргэлт</span><span>{deliveryFee === 0 ? "Үнэгүй" : formatMnt(deliveryFee)}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.06rem" }}><span>Нийт дүн</span><span style={{ color: "var(--sage)" }}>{formatMnt(grandTotal)}</span></div>
                <button type="button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }} className="btn-sage" style={{ padding: "0.85rem", borderRadius: "12px", marginTop: 4 }}>Захиалга өгөх (Демо)</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Demo Checkout Modal */}
      {checkoutOpen && (
        <div role="dialog" aria-modal="true" onClick={() => setCheckoutOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 75, background: "rgba(15, 24, 19, 0.78)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "1rem" }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submitDemoCheckout} style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", borderRadius: "20px", maxWidth: 480, width: "100%", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.25rem" }}>Демо захиалга</h3>
              <button type="button" onClick={() => setCheckoutOpen(false)} className="btn-outline" style={{ width: 32, height: 32, borderRadius: "999px", display: "grid", placeItems: "center" }}><X size={16} /></button>
            </div>
            <div style={{ background: "var(--sage-soft)", border: "1px solid var(--border-strong)", borderRadius: "10px", padding: "0.65rem 0.85rem", fontSize: "0.8rem" }}>
              <strong>Демо загвар:</strong> Бодит QPay төлбөр болон И-Баримт үүсэхгүй.
            </div>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Таны нэр *</span>
              <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Б. Энхжин" style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Утас *</span>
              <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="89XX-XXXX" style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Хүргэлтийн хаяг ({activeZone.label}) *</span>
              <textarea required rows={2} value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Дүүрэг, хороо, байр..." style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.84rem" }}>
              <span>Төлбөр (Демо)</span>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ padding: "0.62rem 0.8rem", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--bg-elevated)" }}>
                <option value="QPay (Демо загвар)">QPay (Демо загвар)</option>
                <option value="Central Mall 4F-ээс авах (Демо)">Central Mall 4F-ээс авах (Демо)</option>
              </select>
            </label>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, paddingTop: 6, borderTop: "1px solid var(--border)" }}>
              <span>Нийт (Демо)</span><span style={{ color: "var(--sage)" }}>{formatMnt(grandTotal)}</span>
            </div>
            <button type="submit" className="btn-sage" style={{ padding: "0.85rem", borderRadius: "12px" }}>Демо захиалга илгээх</button>
          </form>
        </div>
      )}

      {/* Simulated Receipt Modal */}
      {demoReceipt && (
        <div role="dialog" aria-modal="true" onClick={() => setDemoReceipt(null)} style={{ position: "fixed", inset: 0, zIndex: 85, background: "rgba(15, 24, 19, 0.8)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", padding: "1rem" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", borderRadius: "20px", maxWidth: 460, width: "100%", padding: "1.6rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div style={{ textAlign: "center" }}>
              <CheckCircle2 size={42} color="var(--sage)" style={{ marginBottom: 6 }} />
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--amber)", letterSpacing: "0.08em" }}>СИМУЛЯЦИ · БОДИТ ТӨЛБӨР БИШ</div>
              <h3 style={{ margin: "0.3rem 0" }}>Демо захиалга баталгаажлаа</h3>
              <div style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>Дугаар: <strong>{demoReceipt.orderNumber}</strong></div>
            </div>
            <div style={{ background: "var(--bg-elevated)", borderRadius: "12px", padding: "0.9rem", fontSize: "0.84rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
              <div><strong>Хүлээн авагч:</strong> {demoReceipt.customerName} ({demoReceipt.phone})</div>
              <div><strong>Бүс &amp; Хаяг:</strong> {demoReceipt.zoneLabel} — {demoReceipt.address}</div>
              <div><strong>Төлбөр:</strong> {demoReceipt.paymentMethod}</div>
              <div style={{ borderTop: "1px solid var(--border)", marginTop: 6, paddingTop: 6, fontWeight: 700 }}>Нийт дүн: {formatMnt(demoReceipt.total)} (Демо)</div>
            </div>
            <button type="button" onClick={() => setDemoReceipt(null)} className="btn-sage" style={{ padding: "0.8rem", borderRadius: "12px" }}>Дэлгүүр рүү буцах</button>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" style={{ position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)", zIndex: 90, background: "var(--ink)", color: "var(--bg)", padding: "0.65rem 1.15rem", borderRadius: "999px", fontSize: "0.84rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
          <Check size={15} /><span>{toast}</span>
        </div>
      )}
    </div>
  );
}
