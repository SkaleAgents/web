import { directoryBadgeEntries, directoryLinks } from "@/components/footer-badges-data";
import { HypeStarBadge } from "@/components/hypestar-badge";

export function FooterBadgesFallback() {
  return (
    <div className="min-w-0 border-t border-line py-5">
      <div className="mb-3 text-xs text-ink-muted">
        <p className="font-medium">Find us on</p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-ink-muted">
        {directoryBadgeEntries.map((badge) => badge.variant === "hypestar" ? <HypeStarBadge key={badge.href} /> : (
          <a key={badge.href} href={badge.href} target="_blank" rel={badge.rel} title={badge.title} aria-label={badge.ariaLabel}>
            {/* Real <img> in the served HTML for directory crawlers; <noscript> stops browsers fetching ~180 images that stall the first navigation. */}
            {/* eslint-disable @next/next/no-img-element */}
            {badge.src && badge.plain ? <img src={badge.src} alt={badge.alt ?? `Listed on ${badge.name}`} width={badge.width} height={badge.height} decoding="async" style={{ height: 24, width: "auto" }} /> : null}
            {badge.src && !badge.plain ? <noscript><img src={badge.src} alt={badge.alt ?? `Listed on ${badge.name}`} width={badge.width} height={badge.height} loading="lazy" decoding="async" style={{ height: 24, width: "auto" }} /></noscript> : null}
            {/* eslint-enable @next/next/no-img-element */}
            {badge.src ? null : badge.name}
            {badge.src ? <span className="sr-only">{badge.alt ?? `Listed on ${badge.name}`}</span> : null}
          </a>
        ))}
        {directoryLinks.map(([name, href, rel = "noopener noreferrer", title]) => (
          <a key={href} href={href} target="_blank" rel={rel || undefined} title={title}>
            {name}
          </a>
        ))}
      </div>
    </div>
  );
}
