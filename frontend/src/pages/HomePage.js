import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowLeft, FiShield, FiTruck, FiRefreshCw, FiHeadphones, FiShoppingCart } from 'react-icons/fi';
import {
  Laptop, Shirt, Home, Dumbbell, BookOpen,
  Sparkles, Gamepad2, ShoppingBasket
} from 'lucide-react';
import { getProducts, getCategories } from '../api/products';
import { useAuth } from '../context/AuthContext';
import useCartStore from '../store/cartStore';
import ProductCard from '../components/common/ProductCard';
import Spinner from '../components/common/Spinner';
import clsx from 'clsx';
import { FALLBACK_IMAGE, handleImgError } from '../utils/imageFallback';

const HERO_VIBES = [
  {
    bg: 'radial-gradient(circle at 52% 38%, #07325C 0%, #031326 68%, #020A14 100%)',
    orb1: 'radial-gradient(circle at 30% 30%, #60A5FA, #1E3A8A)',
    orb2: 'radial-gradient(circle at 30% 30%, #93C5FD, #1D4ED8)',
    tagline: 'Pure\nVibe',
    rightTitle: 'Effortlessly\nBold',
  },
  {
    bg: 'radial-gradient(circle at 52% 38%, #073E2E 0%, #031C15 68%, #010D0A 100%)',
    orb1: 'radial-gradient(circle at 30% 30%, #34D399, #065F46)',
    orb2: 'radial-gradient(circle at 30% 30%, #6EE7B7, #047857)',
    tagline: 'Crisp\nCraft',
    rightTitle: 'Tactile &\nRefined',
  },
  {
    bg: 'radial-gradient(circle at 52% 38%, #4A0E38 0%, #1E0517 68%, #0D020A 100%)',
    orb1: 'radial-gradient(circle at 30% 30%, #F472B6, #831843)',
    orb2: 'radial-gradient(circle at 30% 30%, #F9A8D4, #9D174D)',
    tagline: 'Daily\nGlow',
    rightTitle: 'Curated\nEssentials',
  },
];

// ── Hero (Atmospheric Category-Driven Showcase) ───────────────────────────────
function Hero({ products }) {
  const { isAuthenticated } = useAuth();
  const addItem = useCartStore((s) => s.addItem);
  const [activeIdx, setActiveIdx] = useState(0);

  const spotlight = products.slice(0, 3);
  const activeProduct = spotlight[activeIdx] || null;
  const vibe = HERO_VIBES[activeIdx % HERO_VIBES.length];

  const cycle = (delta) => {
    if (!spotlight.length) return;
    setActiveIdx((i) => (i + delta + spotlight.length) % spotlight.length);
  };

  return (
    <section
      className="relative overflow-hidden text-white transition-all duration-500"
      style={{ background: vibe.bg }}
    >
      {/* Ambient floating orbs */}
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-35 pointer-events-none transition-all duration-500"
        style={{ background: vibe.orb1 }}
      />
      <div
        className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-500"
        style={{ background: vibe.orb2 }}
      />

      <div className="container-page relative z-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-4 space-y-5 animate-slide-up">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20 backdrop-blur-md">
              🔥 Curated Drops — Free Shipping $50+
            </span>
            <h1 className="text-5xl lg:text-6xl font-serif italic font-bold leading-[0.95] tracking-tight whitespace-pre-line">
              {vibe.tagline}
            </h1>
            <p className="text-sm lg:text-base text-white/75 leading-relaxed max-w-sm">
              Discover electronics, gaming gear, fashion, and everyday essentials — curated for quality and delivered fast.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-black hover:bg-neutral-900 text-white text-sm font-semibold border border-white/15 shadow-lg transition-transform active:scale-95"
              >
                <span>Shop Now</span>
                <span className="w-8 h-8 rounded-full bg-[#F9C6D7] text-neutral-900 flex items-center justify-center font-bold">
                  +
                </span>
              </Link>
              <Link
                to="/shop?featured=true"
                className="inline-flex items-center gap-2 border border-white/25 hover:border-white/60 text-white text-sm font-semibold px-5 py-2.5 rounded-full backdrop-blur-md bg-white/5 transition-all"
              >
                Featured Deals
              </Link>
            </div>
          </div>

          {/* Center Focal Product */}
          <div className="lg:col-span-4 flex justify-center">
            {activeProduct ? (
              <div className="w-full max-w-xs rounded-3xl bg-white/5 backdrop-blur-xl border border-white/15 p-4 shadow-2xl transition-all duration-300">
                <Link to={`/product/${activeProduct.slug}`} className="block aspect-square rounded-2xl overflow-hidden bg-black/25 mb-4">
                  <img
                    src={activeProduct.image_url || FALLBACK_IMAGE}
                    onError={handleImgError}
                    alt={activeProduct.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    {activeProduct.category && (
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#F9C6D7]">
                        {activeProduct.category.name}
                      </p>
                    )}
                    <Link to={`/product/${activeProduct.slug}`} className="block text-sm font-semibold text-white truncate hover:underline">
                      {activeProduct.name}
                    </Link>
                    <p className="text-base font-bold text-white mt-0.5">${activeProduct.price.toFixed(2)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addItem(activeProduct, 1, isAuthenticated)}
                    disabled={activeProduct.stock_quantity === 0}
                    aria-label={`Add ${activeProduct.name} to cart`}
                    className="w-10 h-10 rounded-full bg-[#F9C6D7] hover:bg-white text-neutral-900 flex items-center justify-center shrink-0 shadow transition-colors disabled:opacity-40"
                  >
                    <FiShoppingCart size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-xs h-80 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/15 flex items-center justify-center">
                <Spinner size="lg" />
              </div>
            )}
          </div>

          {/* Right Variant Selector + Secondary Headline */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-6">
            {spotlight.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-widest text-white/60 font-semibold">Spotlight Picks</p>
                <div className="space-y-2.5">
                  {spotlight.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={clsx(
                        'w-full rounded-2xl p-2.5 flex items-center gap-3 text-left transition-all border backdrop-blur-md',
                        idx === activeIdx
                          ? 'bg-white/10 border-[#F9C6D7]/70 shadow-lg'
                          : 'bg-white/5 border-white/15 hover:border-white/35'
                      )}
                    >
                      <img
                        src={p.image_url || FALLBACK_IMAGE}
                        onError={handleImgError}
                        alt={p.name}
                        className="w-12 h-12 rounded-xl object-cover bg-black/30 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                        <p className="text-xs text-white/70">${p.price.toFixed(2)}</p>
                      </div>
                    </button>
                  ))}
                </div>
                {spotlight.length > 1 && (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => cycle(-1)}
                      aria-label="Previous spotlight product"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors"
                    >
                      <FiArrowLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycle(1)}
                      aria-label="Next spotlight product"
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors"
                    >
                      <FiArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

            <p className="hidden lg:block text-right font-serif italic text-4xl font-bold leading-[0.95] text-white/95 whitespace-pre-line">
              {vibe.rightTitle}
            </p>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="border-t border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container-page py-4 grid grid-cols-3 gap-4 text-center">
          {[['50K+', 'Happy Customers'], ['10K+', 'Products'], ['99%', 'Satisfaction']].map(([num, label]) => (
            <div key={label}>
              <p className="text-xl font-bold text-white">{num}</p>
              <p className="text-xs text-white/65">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Categories ────────────────────────────────────────────────────────────────
function CategoriesSection({ categories }) {
  // Map category name → Lucide icon component + chip variant
  // Electronics/Gaming get purple chip (cooler tech tint), rest get brand-pink
  const catConfig = {
    'Electronics':    { Icon: Laptop,         chip: 'cat-icon-chip-purple' },
    'Apparel':        { Icon: Shirt,           chip: 'cat-icon-chip' },
    'Home & Garden':  { Icon: Home,            chip: 'cat-icon-chip' },
    'Sports':         { Icon: Dumbbell,        chip: 'cat-icon-chip' },
    'Books':          { Icon: BookOpen,        chip: 'cat-icon-chip' },
    'Beauty':         { Icon: Sparkles,        chip: 'cat-icon-chip' },
    'Gaming':         { Icon: Gamepad2,        chip: 'cat-icon-chip-purple' },
    'Food & Grocery': { Icon: ShoppingBasket,  chip: 'cat-icon-chip' },
  };

  return (
    <section className="py-16 bg-[#040B14] border-t border-white/10 text-white">
      <div className="container-page">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-serif italic font-bold text-white">Shop by Category</h2>
          <p className="text-sm text-white/60 mt-2">Browse our wide selection of curated collections</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((cat) => {
            const { Icon } = catConfig[cat.name] || { Icon: ShoppingBasket };
            return (
              <Link key={cat.id} to={`/shop?category=${cat.slug}`}
                className="group rounded-2xl bg-white/5 border border-white/10 hover:border-[#F9C6D7]/50 p-5 flex flex-col items-center text-center hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#F9C6D7] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Icon size={22} strokeWidth={1.75} />
                </div>
                <p className="font-semibold text-white/90 group-hover:text-[#F9C6D7] transition-colors text-xs leading-tight">
                  {cat.name}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Featured Products (with Live-Filter Shelf) ────────────────────────────────
function FeaturedSection({ products, categories, loading }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [filtering, setFiltering] = useState(false);

  useEffect(() => {
    if (selectedCat === 'all') {
      setFilteredProducts(products);
    }
  }, [products, selectedCat]);

  const handleFilter = (slug) => {
    setSelectedCat(slug);
    if (slug === 'all') {
      setFilteredProducts(products);
      return;
    }
    setFiltering(true);
    getProducts({ category: slug, per_page: 8 })
      .then((res) => setFilteredProducts(res.data.items))
      .catch(console.error)
      .finally(() => setFiltering(false));
  };

  return (
    <section className="py-16 bg-[#07111E] border-t border-white/10 text-white">
      <div className="container-page">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-serif italic font-bold text-white">Curated Drops</h2>
            <p className="text-sm text-white/60 mt-2">Hand-picked deals &amp; live category shelf</p>
          </div>
          <Link to="/shop?featured=true"
            className="hidden sm:flex items-center gap-1.5 text-[#F9C6D7] hover:text-white font-semibold text-sm transition-colors">
            View All <FiArrowRight size={16} />
          </Link>
        </div>

        {/* Live-filter pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              type="button"
              onClick={() => handleFilter('all')}
              className={clsx(
                'px-4 py-1.5 rounded-full text-xs font-semibold transition-all',
                selectedCat === 'all'
                  ? 'bg-[#F9C6D7] text-neutral-900 shadow-sm'
                  : 'bg-white/5 text-white/75 border border-white/15 hover:border-white/40'
              )}
            >
              Featured
            </button>
            {categories.slice(0, 6).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleFilter(cat.slug)}
                className={clsx(
                  'px-4 py-1.5 rounded-full text-xs font-semibold transition-all',
                  selectedCat === cat.slug
                    ? 'bg-[#F9C6D7] text-neutral-900 shadow-sm'
                    : 'bg-white/5 text-white/75 border border-white/15 hover:border-white/40'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {loading || filtering ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
        <div className="text-center mt-8 sm:hidden">
          <Link to="/shop?featured=true" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 text-white text-sm font-semibold">View All Featured</Link>
        </div>
      </div>
    </section>
  );
}

// ── Promo Banner ──────────────────────────────────────────────────────────────
function PromoBanner() {
  return (
    <section className="py-12 bg-[#040B14] border-t border-white/10">
      <div className="container-page">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#2B0C26] to-[#0D1A2D] border border-white/15 p-8 text-white flex flex-col justify-between min-h-40">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F9C6D7]">Limited Offer</p>
            <div>
              <h3 className="text-2xl font-serif italic font-bold mb-2">New Electronics Drop</h3>
              <Link to="/shop?category=electronics" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-[#F9C6D7] transition-colors">
                Shop Now <FiArrowRight size={14} />
              </Link>
            </div>
          </div>
          <div className="rounded-3xl bg-gradient-to-br from-[#0B2D25] to-[#081523] border border-white/15 p-8 text-white flex flex-col justify-between min-h-40">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">Free Shipping</p>
            <div>
              <h3 className="text-2xl font-serif italic font-bold mb-2">Orders Over $50</h3>
              <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-emerald-300 transition-colors">
                Start Shopping <FiArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Trust Badges ──────────────────────────────────────────────────────────────
function TrustSection() {
  const features = [
    { icon: FiTruck, title: 'Free Shipping', desc: 'On all orders over $50' },
    { icon: FiShield, title: 'Secure Payments', desc: '256-bit SSL encryption' },
    { icon: FiRefreshCw, title: 'Easy Returns', desc: '30-day hassle-free returns' },
    { icon: FiHeadphones, title: '24/7 Support', desc: 'Dedicated customer service' },
  ];

  return (
    <section className="py-14 bg-[#07111E] border-t border-white/10 text-white">
      <div className="container-page">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <Icon size={20} className="text-[#F9C6D7]" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{title}</p>
                <p className="text-xs text-white/60 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Newsletter ─────────────────────────────────────────────────────────────────
function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) { setSubmitted(true); }
  };

  return (
    <section className="py-16 bg-gradient-to-br from-[#07192E] via-[#040B14] to-[#1A0816] border-t border-white/10 text-white">
      <div className="container-page text-center max-w-xl mx-auto">
        <h2 className="text-3xl font-serif italic font-bold mb-3">Stay in the Loop</h2>
        <p className="text-white/65 mb-8 text-sm">
          Get exclusive deals, new arrivals, and style tips — straight to your inbox.
        </p>
        {submitted ? (
          <p className="text-lg font-semibold text-[#F9C6D7]">🎉 Thanks! You're on the list.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email" required
              className="flex-1 px-4 py-3 rounded-full bg-white/5 border border-white/15 text-white placeholder-white/45 text-sm focus:outline-none focus:ring-2 focus:ring-[#F9C6D7]/60" />
            <button type="submit" className="px-6 py-3 rounded-full bg-[#F9C6D7] hover:bg-white text-neutral-900 text-sm font-semibold shrink-0 transition-colors">Subscribe</button>
          </form>
        )}
      </div>
    </section>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getProducts({ featured: true, per_page: 8 }),
      getCategories(),
    ]).then(([prodRes, catRes]) => {
      setFeatured(prodRes.data.items);
      setCategories(catRes.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Hero products={featured} />
      <CategoriesSection categories={categories} />
      <FeaturedSection products={featured} categories={categories} loading={loading} />
      <PromoBanner />
      <TrustSection />
      <NewsletterSection />
    </>
  );
}
