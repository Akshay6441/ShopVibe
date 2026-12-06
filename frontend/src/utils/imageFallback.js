// Inline SVG fallback so product images never show a broken-image icon
export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#f3f4f6"/>
      <g fill="none" stroke="#9ca3af" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(140,140)">
        <rect x="0" y="16" width="120" height="88" rx="14"/>
        <circle cx="38" cy="48" r="10"/>
        <path d="M12 92l30-28 24 22 18-16 24 22"/>
      </g>
    </svg>`
  );

export function handleImgError(e) {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMAGE;
}
