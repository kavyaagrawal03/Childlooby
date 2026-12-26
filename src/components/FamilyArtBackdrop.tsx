import { useEffect, useMemo, useRef } from 'react';
import familyArt from '@/src/sections/navigation-and-wallet-hero/source-art.json';

function sanitizeStaticSvg(rawSvg: string): string {
  if (typeof rawSvg !== 'string') return '';
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

/**
 * Renders the sanitized Family vector character artwork with gentle bobbing motion.
 * Used cleanly across both the Welcome Hero and the Home Dashboard hero card.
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
  const safeSvg = useMemo(() => sanitizeStaticSvg(familyArt.svg), []);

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
