'use client';

/**
 * Pure CSS/SVG pleated silk ribbon artwork rendered immediately on load and on
 * low-power / reduced-motion devices so the Atelier showcase card is never blank.
 */
export function PrismDrapeArtwork({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-full w-full select-none overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_28%,rgba(111,167,210,0.34),transparent_58%),radial-gradient(circle_at_78%_76%,rgba(240,146,110,0.30),transparent_56%)]" />
      <svg
        viewBox="0 0 400 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="vvSilkBlue" x1="12" y1="30" x2="388" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B3651" stopOpacity="0.88" />
            <stop offset="48%" stopColor="#6FA7D2" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#F5EFE6" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="vvSilkPeach" x1="25" y1="190" x2="380" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0926E" stopOpacity="0.78" />
            <stop offset="52%" stopColor="#F7D4C4" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#274D6E" stopOpacity="0.68" />
          </linearGradient>
        </defs>

        <path
          d="M-24 148 C 68 72, 146 184, 232 104 C 304 38, 368 118, 430 62 L 430 132 C 362 184, 294 114, 224 176 C 142 246, 60 144, -24 206 Z"
          fill="url(#vvSilkBlue)"
        />
        <path
          d="M-20 198 C 82 142, 162 232, 254 152 C 322 92, 372 162, 428 120 L 428 178 C 366 226, 304 166, 240 218 C 150 288, 66 200, -20 248 Z"
          fill="url(#vvSilkPeach)"
        />
        <path
          d="M-12 150 C 74 88, 150 186, 232 114 C 304 50, 366 122, 420 74"
          stroke="#FFFFFF"
          strokeOpacity="0.52"
          strokeWidth="1.2"
        />
        <path
          d="M-8 198 C 84 148, 164 226, 252 156 C 320 102, 372 166, 422 128"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
