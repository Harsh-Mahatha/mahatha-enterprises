/** Decorative stationery, scaled as a single illustration on wide screens. */
export function InvoiceArtwork() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 840" fill="none">
      <defs>
        <pattern id="rule" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M36 0H0V36" stroke="#86aac4" strokeOpacity=".16" />
        </pattern>
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <path d="M0 0V7" stroke="#142b40" strokeWidth="2" />
        </pattern>
        <linearGradient id="paper" x1="0" y1="0" x2=".25" y2="1">
          <stop stopColor="#bbcddd" />
          <stop offset=".16" stopColor="white" />
          <stop offset=".76" stopColor="#fafaf8" />
          <stop offset="1" stopColor="#beccda" />
        </linearGradient>
        <linearGradient id="curl">
          <stop stopColor="#beccda" />
          <stop offset=".26" stopColor="#fff" />
          <stop offset=".78" stopColor="#fafaf8" />
          <stop offset="1" stopColor="#d2dfe9" />
        </linearGradient>
        <path id="cross" d="M-14-1H-1V-14H1V-1H14V1H1V14H-1V1H-14Z" />
        <path id="sheet" d="M174 216H491C535 216 546 277 528 367L482 598Q473 651 430 651H115Q157 651 168 596L219 339Q243 216 174 216Z" />
      </defs>
      <path fill="url(#rule)" d="M-700-700H1400V1540H-700Z" />
      <circle cx="350" cy="424" r="284" stroke="#7492a9" strokeOpacity=".4" strokeDasharray="4 7" />
      <circle cx="350" cy="424" r="246" fill="#f47732" />
      <circle cx="350" cy="424" r="229" fill="url(#hatch)" opacity=".32" />
      <g transform="rotate(-12 350 420)">
        <use href="#sheet" fill="#081f33" opacity=".5" transform="translate(16 22)" />
        <path d="M174 216H463V304H117Q118 216 174 216Z" fill="#89a4b8" />
        <path d="M118 304Q123 246 202 248H299V304Z" fill="#526e85" />
        <use href="#sheet" fill="url(#paper)" />
        <g transform="matrix(1 0 -.2 1 256 300)">
          <path d="M0 0H265M0 104H265M0 220H265" stroke="#b0c3d1" strokeWidth="2" />
          <path d="M0 34H81M0 54H118M0 74H58M216 34H265M228 54H265" stroke="#92acbf" strokeWidth="8" />
          <path d="M0 132H119M0 162H87M0 192H134M217 132H265M230 162H265M208 192H265" stroke="#456278" strokeWidth="9" />
          <path d="M0 249H64M161 249H265" stroke="#142b40" strokeWidth="13" />
          <text x="0" y="-20" fontWeight="800" fontSize="38" letterSpacing="-1.5" fill="#142b40">Invoice</text>
          <path transform="translate(-18 0)" d="M223-55H265L236-29H261L254-19H211L242-45H217Z" fill="#f47732" />
        </g>
        <path d="M115 651C78 651 60 620 69 571H384C376 620 394 651 430 651Z" fill="url(#curl)" />
        <path d="M69 571H384" stroke="white" strokeWidth="3" />
      </g>
      <g transform="translate(506 527) rotate(12)">
        <circle r="74" cy="9" fill="#081e31" opacity=".45" />
        <circle r="74" fill="#142b40" stroke="#fafaf8" strokeWidth="5" />
        <circle r="60" stroke="#f47732" strokeWidth="2" strokeDasharray="3 5" />
        <path d="M-30 0L-9 21L31-20" stroke="#f47732" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <use href="#cross" x="146" y="200" fill="#fafaf8" />
      <use href="#cross" x="570" y="656" fill="#fafaf8" />
      <path d="M478 132L492 88M506 146L544 108M525 168L575 151" stroke="#f47732" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
