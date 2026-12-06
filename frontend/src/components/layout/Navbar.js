import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiShoppingCart, FiHeart, FiUser, FiSearch, FiMenu, FiX,
  FiChevronDown, FiLogOut, FiPackage, FiSettings, FiTrendingUp
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import useCartStore from '../../store/cartStore';
import useWishlistStore from '../../store/wishlistStore';
import { getSearchSuggestions } from '../../api/wishlist';
import clsx from 'clsx';
import { handleImgError } from '../../utils/imageFallback';

const NAV_LINKS = [
  { to: '/',                         label: 'Home' },
  { to: '/shop',                     label: 'Shop' },
  { to: '/shop?category=electronics',label: 'Electronics' },
  { to: '/shop?category=gaming',     label: 'Gaming' },
  { to: '/shop?category=beauty',     label: 'Beauty' },
];

// ── Search bar with autocomplete ──────────────────────────────────────────────
function SearchBar({ onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isNavActive = (to) => {
    const [path, query = ''] = to.split('?');
    if (location.pathname !== path) return false;
    if (!query) return !location.search;
    return location.search === `?${query}`;
  };
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef(null);
  const debounceRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchSuggestions = useCallback((q) => {
    if (!q.trim() || q.length < 2) { setSuggestions([]); setOpen(false); return; }
    setLoading(true);
    getSearchSuggestions(q)
      .then((r) => { setSuggestions(r.data); setOpen(r.data.length > 0); })
      .catch(() => setSuggestions([]))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 280);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
    onClose?.();
  };

  const handleSuggestionClick = (slug) => {
    setOpen(false);
    setQuery('');
    navigate(`/product/${slug}`);
    onClose?.();
  };

  return (
    <div ref={wrapRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Search products, brands…"
          className="w-full pl-10 pr-4 py-2 text-sm rounded-full bg-white/5 border border-white/15 text-white placeholder-white/45 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]/60 transition-all"
          autoComplete="off"
          aria-label="Search"
        />
        {loading && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white/20 border-t-[#2DD4BF] animate-spin" />
        )}
      </form>

      {/* Dropdown */}
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#0B1524] rounded-2xl shadow-2xl border border-white/15 overflow-hidden z-50 animate-fade-in">
          <p className="px-4 py-2 text-xs text-white/50 font-medium border-b border-white/10 flex items-center gap-1.5">
            <FiTrendingUp size={11} /> Suggestions
          </p>
          {suggestions.map((s) => (
            <button
              key={s.id}
              onClick={() => handleSuggestionClick(s.slug)}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
            >
              {s.image_url && (
                <img src={s.image_url} onError={handleImgError} alt={s.name}
                  className="w-10 h-10 rounded-xl object-cover bg-black/30 shrink-0 border border-white/10" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{s.name}</p>
                {s.category && <p className="text-xs text-white/50">{s.category}</p>}
              </div>
              <p className="text-sm font-bold text-[#2DD4BF] shrink-0">${s.price.toFixed(2)}</p>
            </button>
          ))}
          <button
            onClick={handleSubmit}
            className="w-full px-4 py-2.5 text-sm text-[#2DD4BF] font-semibold hover:bg-white/5 transition-colors border-t border-white/10 flex items-center gap-2"
          >
            <FiSearch size={13} /> See all results for &ldquo;{query}&rdquo;
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main Navbar ────────────────────────────────────────────────────────────────
export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const totalItems = useCartStore((s) => s.totalItems());
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const navigate = useNavigate();
  const location = useLocation();

  const isNavActive = (to) => {
    const [path, query = ''] = to.split('?');
    if (location.pathname !== path) return false;
    if (!query) return !location.search;
    return location.search === `?${query}`;
  };

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className={clsx(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-white/10 text-white',
      scrolled ? 'bg-[#040B14]/95 backdrop-blur-xl shadow-2xl' : 'bg-[#040B14]/85 backdrop-blur-md'
    )}>
      <div className="container-page">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="shrink-0 flex items-center gap-2">
            <span className="w-7 h-7 rounded-full border border-white/25 flex items-center justify-center text-xs font-bold text-[#2DD4BF]">+</span>
            <span className="text-2xl font-serif italic font-bold text-white tracking-tight">ShopVibe</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 shrink-0 bg-white/5 border border-white/10 rounded-full p-1" aria-label="Main navigation">
            {NAV_LINKS.map((l) => (
              <Link key={l.to} to={l.to}
                className={clsx(
                  'px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap',
                  isNavActive(l.to) ? 'bg-[#2DD4BF] text-neutral-900 font-semibold' : 'text-white/75 hover:text-white hover:bg-white/5'
                )}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Search — desktop */}
          <div className="hidden md:block flex-1 max-w-sm lg:max-w-md">
            <SearchBar />
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Wishlist */}
            <Link to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative p-2 rounded-full bg-white/5 border border-white/10 text-white/80 hover:text-[#2DD4BF] hover:border-[#2DD4BF]/40 transition-colors">
              <FiHeart size={19} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#2DD4BF] text-neutral-900 text-xs font-bold rounded-full flex items-center justify-center">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart"
              aria-label={`Shopping cart (${totalItems} items)`}
              className="relative p-2 rounded-full bg-white/5 border border-white/10 text-white/80 hover:text-[#2DD4BF] hover:border-[#2DD4BF]/40 transition-colors">
              <FiShoppingCart size={19} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#2DD4BF] text-neutral-900 text-xs font-bold rounded-full flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* User menu */}
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full text-sm font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-[#2DD4BF] flex items-center justify-center text-neutral-900 font-bold text-xs shrink-0">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:block text-xs">{user?.name?.split(' ')[0]}</span>
                  <FiChevronDown size={14} className={clsx('transition-transform', userMenuOpen && 'rotate-180')} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-[#0B1524] rounded-2xl shadow-2xl border border-white/15 py-1 animate-fade-in z-50 text-white">
                    <div className="px-4 py-2 border-b border-white/10">
                      <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                      <p className="text-xs text-white/50 truncate">{user?.email}</p>
                    </div>
                    {[
                      { to: '/profile', icon: FiUser,    label: 'My Profile' },
                      { to: '/orders',  icon: FiPackage, label: 'My Orders' },
                      { to: '/wishlist',icon: FiHeart,   label: 'Wishlist' },
                    ].map(({ to, icon: Icon, label }) => (
                      <Link key={to} to={to} onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:bg-white/5 hover:text-white transition-colors">
                        <Icon size={15} /> {label}
                      </Link>
                    ))}
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#2DD4BF] hover:bg-white/5 transition-colors">
                        <FiSettings size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <div className="border-t border-white/10 mt-1">
                      <button onClick={() => { logout(); setUserMenuOpen(false); navigate('/'); }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                        <FiLogOut size={15} /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="px-4 py-1.5 rounded-full text-xs font-semibold text-white/85 hover:text-white border border-white/15 bg-white/5 transition-colors">Log In</Link>
                <Link to="/register" className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#2DD4BF] hover:bg-white text-neutral-900 transition-colors">Sign Up</Link>
              </div>
            )}

            {/* Mobile / Tablet toggle */}
            <button onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#07111E] border-t border-white/10 animate-slide-up">
          <div className="container-page py-4 flex flex-col gap-3">
            {/* Mobile search */}
            <div className="md:hidden">
              <SearchBar onClose={() => setMobileOpen(false)} />
            </div>

            {NAV_LINKS.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                className={clsx(
                  'py-2 px-3.5 rounded-full text-sm font-medium',
                  isNavActive(l.to) ? 'bg-[#2DD4BF] text-neutral-900 font-semibold' : 'text-white/80 hover:bg-white/5'
                )}>
                {l.label}
              </Link>
            ))}

            {!isAuthenticated && (
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-full text-xs font-semibold text-white border border-white/15 bg-white/5">Log In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 rounded-full text-xs font-semibold bg-[#2DD4BF] text-neutral-900">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
