import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiStar, FiHeart } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import useCartStore from '../../store/cartStore';
import useWishlistStore from '../../store/wishlistStore';
import clsx from 'clsx';
import { FALLBACK_IMAGE, handleImgError } from '../../utils/imageFallback';

// Backdrop glows (no pink). Picked per product so the grid has variety; cutouts sit on top.
const GLOWS = ['#14B8A6', '#0EA5E9', '#6366F1', '#10B981', '#F59E0B', '#06B6D4'];
const glowFor = (p) => {
  if (p.glow) return p.glow;
  const key = String(p.slug || p.id || '');
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return GLOWS[h % GLOWS.length];
};
// Transparent cutouts (png/webp) float on the glow; ordinary photos fill the frame.
const isCutout = (url) => /\.(webp|png)(\?|$)/i.test(url || '');

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const addItem = useCartStore((s) => s.addItem);
  const toggle = useWishlistStore((s) => s.toggle);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product.id));

  const cutout = isCutout(product.image_url);
  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null;

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(product, 1, isAuthenticated);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggle(product, isAuthenticated);
  };

  return (
    <div
      className={clsx(
        'group relative text-white animate-fade-in'
      )}>
      {/* Image */}
      <div
        className={clsx(
          'relative aspect-square isolate',
          // Cutouts float freely on a soft glow (no box); plain photos keep a clipped frame.
          !cutout && 'overflow-hidden rounded-2xl'
        )}
        style={{
          '--glow': glowFor(product),
          ...(cutout ? {} : {
            background: 'radial-gradient(circle at 50% 42%, var(--glow), color-mix(in srgb, var(--glow) 38%, #070B14) 42%, #070B14 78%)',
          }),
        }}
      >
        {cutout && (
          <div
            aria-hidden="true"
            className="absolute inset-[-8%] translate-y-[10%] -z-10 rounded-full opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-90"
            style={{ background: 'radial-gradient(closest-side, var(--glow), transparent 100%)' }}
          />
        )}

        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image_url || FALLBACK_IMAGE}
            onError={handleImgError}
            alt={product.name}
            className={clsx(
              'w-full h-full transition-transform duration-500 group-hover:scale-105',
              cutout ? 'object-contain p-4 drop-shadow-[0_14px_14px_rgba(0,0,0,0.45)]' : 'object-cover'
            )}
            loading="lazy"
          />
        </Link>
        {/* Badges — single pill top-left, no stacking */}
        <div className="absolute top-3 left-3">
          {product.stock_quantity === 0 ? (
            <span className="badge bg-gray-500/90 text-white backdrop-blur-sm">Out of Stock</span>
          ) : discount && product.is_featured ? (
            // Both: show combined single pill in orange
            <span className="badge text-white" style={{ background: 'var(--brand-secondary)' }}>
              ★ -{discount}%
            </span>
          ) : discount ? (
            <span className="badge text-white" style={{ background: 'var(--brand-secondary)' }}>
              -{discount}%
            </span>
          ) : product.is_featured ? (
            // Featured only: subtle border-glow instead of pill — handled on card outline
            null
          ) : null}
        </div>
        {/* Wishlist */}
        <button
          type="button"
          onClick={handleWishlist}
          className={clsx(
            'absolute top-3 right-3 w-8 h-8 rounded-full shadow flex items-center justify-center transition-all',
            isWishlisted
              ? 'bg-red-500 text-white opacity-100'
              : 'bg-white text-gray-400 hover:text-red-500 opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
          )}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <FiHeart size={15} className={isWishlisted ? 'fill-white' : ''} />
        </button>
      </div>

      {/* Info */}
      <div className="pt-3 px-1">
        {product.category && (
          <p className="text-xs text-[#2DD4BF] font-semibold uppercase tracking-wider mb-1">
            {product.category.name}
          </p>
        )}
        <Link to={`/product/${product.slug}`}>
          <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug group-hover:text-[#2DD4BF] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-2">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((s) => (
              <FiStar key={s} size={12}
                className={clsx(s <= Math.round(product.rating)
                  ? 'text-amber-400 fill-amber-400' : 'text-white/20')} />
            ))}
          </div>
          <span className="text-xs text-white/45">({product.review_count})</span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-lg font-bold text-white">${product.price.toFixed(2)}</span>
            {product.original_price && (
              <span className="text-xs text-white/45 line-through ml-1.5">
                ${product.original_price.toFixed(2)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0}
            className={clsx(
              'p-2.5 rounded-full transition-all duration-200',
              product.stock_quantity === 0
                ? 'bg-white/5 text-white/25 cursor-not-allowed'
                : 'bg-[#2DD4BF] hover:bg-white text-neutral-900 shadow-sm'
            )}
            aria-label={`Add ${product.name} to cart`}
          >
            <FiShoppingCart size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
