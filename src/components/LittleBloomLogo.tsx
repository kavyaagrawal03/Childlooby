import { useId } from 'react';
import { cn } from '@/src/lib/utils';

export function LittleBloomMark({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const petalId = `lb-petal-${uid}`;
  const leafId = `lb-leaf-${uid}`;

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0 drop-shadow-[0_6px_10px_rgba(167,139,250,0.22)]', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={petalId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFB8D2" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id={leafId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#A7F3D0" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>

      <circle cx="100" cy="100" r="88" fill="#FFF8ED" />

      <g fill={`url(#${petalId})`}>
        <ellipse cx="100" cy="59" rx="20" ry="29" />
        <ellipse cx="100" cy="141" rx="20" ry="29" />
        <ellipse cx="59" cy="100" rx="29" ry="20" />
        <ellipse cx="141" cy="100" rx="29" ry="20" />
        <ellipse cx="71" cy="71" rx="20" ry="29" transform="rotate(-45 71 71)" />
        <ellipse cx="129" cy="71" rx="20" ry="29" transform="rotate(45 129 71)" />
        <ellipse cx="71" cy="129" rx="20" ry="29" transform="rotate(45 71 129)" />
        <ellipse cx="129" cy="129" rx="20" ry="29" transform="rotate(-45 129 129)" />
      </g>

      <circle cx="100" cy="100" r="27" fill="#FFD76A" />
      <circle cx="91" cy="96" r="3" fill="#634B38" />
      <circle cx="109" cy="96" r="3" fill="#634B38" />
      <path
        d="M92 108 Q100 116 108 108"
        fill="none"
        stroke="#634B38"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path d="M100 145 Q100 165 100 175" stroke="#34B982" strokeWidth="7" strokeLinecap="round" />
      <path d="M99 160 Q70 139 66 158 Q78 175 99 160" fill={`url(#${leafId})`} />
      <path d="M101 168 Q126 143 140 158 Q130 177 101 168" fill={`url(#${leafId})`} />
    </svg>
  );
}

export function LittleBloomWordmark({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <span
      className={cn(
        'font-sans text-xl font-extrabold tracking-[-0.04em]',
        onDark ? 'text-[#ede9fe]' : 'text-[#55447c] dark:text-[#e9e3ff]',
        className,
      )}
    >
      Little<span className="text-[#E88CAF]">Bloom</span>
    </span>
  );
}

export function LittleBloomLogo({
  size = 132,
  showCard = true,
  className,
}: {
  size?: number;
  showCard?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'inline-flex flex-col items-center justify-center font-sans',
        showCard && 'rounded-[28px] bg-[#fffaf2] p-6 shadow-sm',
        className,
      )}
    >
      <LittleBloomMark size={size} className="drop-shadow-[0_8px_12px_rgba(167,139,250,0.22)]" />
      <div className="mt-2 text-[34px] font-extrabold leading-none tracking-[-1.6px] text-[#55447c]">
        Little<span className="text-[#E88CAF]">Bloom</span>
      </div>
      <div className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[3px] text-[#8C83A5]">
        LEARN • PLAY • GROW
      </div>
    </div>
  );
}
