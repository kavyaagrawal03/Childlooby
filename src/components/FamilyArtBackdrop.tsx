import { useEffect, useId, useMemo, useRef } from 'react';
import familyArt from '@/src/sections/navigation-and-wallet-hero/source-art.json';
import { sanitizeAndScopeSvg } from '@/src/lib/sanitizeSvg';

/**
 * Renders the sanitized, ID-scoped Family vector character artwork with gentle bobbing motion.
 * Safe to mount multiple times across the app without SVG clip/filter ID collisions.
 */
export function FamilyArtBackdrop({
  className = '',
  scale = 1,
  topOffset = 0,
}: {
  className?: string;
  scale?: number;
  topOffset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId();
  const safeSvg = useMemo(() => sanitizeAndScopeSvg(familyArt.svg, `fam-bg-${uid}`), [uid]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...el.querySelectorAll('g[class*=GroupContainer]')].map((g, i) => {
      const node = g as SVGGElement;
      node.style.transformBox = 'fill-box';
      node.style.transformOrigin = 'center';
      return node.animate(
        [
          { transform: 'translateY(-2px) rotate(-.8deg)' },
          { transform: 'translateY(2.5px) rotate(1deg)' },
          { transform: 'translateY(-2px) rotate(-.8deg)' },
        ],
        {
          duration: 3200 + (i % 7) * 230,
          delay: -i * 137,
          iterations: Infinity,
          easing: 'ease-in-out',
        },
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 select-none ${className}`}
      style={{
        top: topOffset,
        width: 2400,
        transform: `translateX(-50%) scale(${scale})`,
        transformOrigin: 'top center',
      }}
      dangerouslySetInnerHTML={{ __html: safeSvg }}
    />
  );
}
