import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { motion } from 'motion/react';

export function CountUp({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const from = 0;
    const dur = 580;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function PillTabs<T extends string>({
  items,
  value,
  onChange,
  layoutId = 'pill-tab',
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  layoutId?: string;
}) {
  return (
    <div
      role="tablist"
      className="no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-[var(--line)] bg-[var(--panel)] p-1 backdrop-blur-md"
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`relative whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors md:text-[13px] ${
              active ? 'text-[var(--dock-active-ink)] dark:text-[var(--dock-ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-full bg-[var(--panel-solid)] shadow-sm dark:bg-white/15"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  layoutId = 'seg',
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  layoutId?: string;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-black/[0.04] p-0.5 dark:bg-white/[0.06]">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              active ? 'text-[var(--ink)]' : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 480, damping: 35 }}
                className="absolute inset-0 rounded-full bg-[var(--panel-solid)] shadow-sm"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function GlassCard({
  children,
  className = '',
  style,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={style}
        className={`lb-glass w-full rounded-[var(--r-lg)] p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 ${className}`}
      >
        {children}
      </button>
    );
  }
  return (
    <div style={style} className={`lb-glass rounded-[var(--r-lg)] p-5 ${className}`}>
      {children}
    </div>
  );
}
