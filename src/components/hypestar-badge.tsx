// The Hype Star snippet exactly as issued: a plain <img> in the server HTML, hotlinked, with its own classes, rel and size.
export function HypeStarBadge({ tabIndex }: { tabIndex?: number }) {
  return (
    <a className="hypestar-badge hypestar-badge--auto" data-hypestar-theme="auto" href="https://hypestar.org/?utm_source=supporter_badge&utm_medium=referral&utm_campaign=hype_star_badge" target="_blank" rel="noopener nofollow" tabIndex={tabIndex}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hypestar-badge__image" src="https://hypestar.org/badges/support-hype-star-auto-v2.svg" alt="Verified" width="140" height="24" loading="lazy" decoding="async" />
    </a>
  );
}
