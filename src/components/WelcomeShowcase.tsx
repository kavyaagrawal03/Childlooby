import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Gamepad2,
  Globe,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import familyArt from '@/src/sections/navigation-and-wallet-hero/source-art.json';
import { LittleBloomMark } from '@/src/components/LittleBloomLogo';
import { ASSETS, getHeroCharacterSrc } from '@/src/lib/assets';
import type { AcademySubject, GenderOption, Language, NavTab } from '@/src/types';

const WELCOME_COLORS = [
  { id: '#a78bfa', label: 'Lavender' },
  { id: '#34d399', label: 'Mint' },
  { id: '#60a5fa', label: 'Sky' },
  { id: '#f472b6', label: 'Pink' },
  { id: '#fbbf24', label: 'Sunny' },
  { id: '#fb923c', label: 'Peach' },
];

type RingCardDef = {
  id: string;
  label: string;
  sub: string;
  angle: number;
  yOffset: number;
  accent: string;
  img?: string;
  action: 'games' | 'library' | 'safety' | 'english' | 'maths' | 'hindi' | 'science' | 'avatar';
};

const RING_CARDS: RingCardDef[] = [
  { id: 'english', label: 'Phonics', sub: 'A–Z & reading', angle: 0, yOffset: -26, accent: '#a78bfa', img: ASSETS.orbitCardReading, action: 'english' },
  { id: 'maths', label: 'Maths', sub: 'Count & multiply', angle: 45, yOffset: 38, accent: '#fb923c', img: ASSETS.orbitCardMaths, action: 'maths' },
  { id: 'games', label: '50+ Games', sub: 'Start playing!', angle: 90, yOffset: -18, accent: '#10b981', action: 'games' },
  { id: 'science', label: 'Science', sub: 'Space & nature', angle: 135, yOffset: 44, accent: '#38bdf8', img: ASSETS.orbitCardScience, action: 'science' },
  { id: 'hindi', label: 'हिंदी', sub: 'Swar & matra', angle: 180, yOffset: -22, accent: '#60a5fa', action: 'hindi' },
  { id: 'safety', label: 'Safety', sub: 'Road & body', angle: 225, yOffset: 36, accent: '#fb7185', action: 'safety' },
  { id: 'library', label: 'Stories', sub: 'EN & HI books', angle: 270, yOffset: -16, accent: '#c084fc', img: ASSETS.orbitCardReading, action: 'library' },
  { id: 'avatar', label: '3D Avatar', sub: 'Dress up!', angle: 315, yOffset: 32, accent: '#fbbf24', action: 'avatar' },
];

// Sanitize static bundled SVG before rendering.
function sanitizeStaticSvg(rawSvg: string): string {
  if (typeof rawSvg !== 'string') return '';
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

const WELCOME_ANIM_CSS = `
@keyframes lb-w-eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.4)}}
@keyframes lb-w-bob-a{0%,100%{transform:translate3d(0,0,50px) rotateZ(-4deg)}50%{transform:translate3d(0,-12px,50px) rotateZ(-1.5deg)}}
@keyframes lb-w-bob-b{0%,100%{transform:translate3d(0,0,60px) rotateZ(4deg)}50%{transform:translate3d(0,-10px,60px) rotateZ(1.5deg)}}
@keyframes lb-w-bob-orb{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes lb-w-spin{to{transform:rotate(360deg)}}
@keyframes lb-w-word{from{opacity:0;transform:translateY(28px) rotateX(-25deg)}to{opacity:1;transform:none}}
.lb-w-eq b{width:3px;border-radius:3px;background:#141414;animation:lb-w-eq 1.15s ease-in-out infinite}
.lb-w-eq b:nth-child(1){height:7px;animation-delay:-.1s}
.lb-w-eq b:nth-child(2){height:14px;animation-delay:-.45s}
.lb-w-eq b:nth-child(3){height:19px;animation-delay:-.2s}
.lb-w-eq b:nth-child(4){height:13px;animation-delay:-.55s}
.lb-w-eq b:nth-child(5){height:8px;animation-delay:-.3s}
.lb-w-bob-a{animation:lb-w-bob-a 5.6s ease-in-out infinite}
.lb-w-bob-b{animation:lb-w-bob-b 6.2s ease-in-out infinite}
.lb-w-orb-float{animation:lb-w-bob-orb 5s ease-in-out infinite}
.lb-w-badge-spin{animation:lb-w-spin 20s linear infinite}
.lb-w-headline span{display:inline-block;animation:lb-w-word .7s cubic-bezier(.2,.75,.2,1) both}
.lb-w-headline span:nth-child(2){animation-delay:80ms}
.lb-w-headline span:nth-child(3){animation-delay:160ms}
.lb-w-headline span:nth-child(4){animation-delay:240ms}
@media (prefers-reduced-motion: reduce){
  .lb-w-eq b,.lb-w-bob-a,.lb-w-bob-b,.lb-w-orb-float,.lb-w-badge-spin,.lb-w-headline span{animation:none!important}
}
`;

export interface WelcomeShowcaseProps {
  childName: string;
  onChangeName: (name: string) => void;
  gender: GenderOption;
  onChangeGender: (gender: GenderOption) => void;
  favoriteColor: string;
  onChangeFavoriteColor: (color: string) => void;
  language: Language;
  onToggleLanguage: () => void;
  onStartOnboarding: () => void;
  onStartPlaying: () => void;
  onEnterDashboard: () => void;
  onJumpToTab: (tab: NavTab) => void;
  onJumpToSubject: (subject: AcademySubject) => void;
  onOpenParentSignIn?: () => void;
  embedded?: boolean;
}

export function WelcomeShowcase({
  childName,
  onChangeName,
  gender,
  onChangeGender,
  favoriteColor,
  onChangeFavoriteColor,
  language,
  onToggleLanguage,
  onStartOnboarding,
  onStartPlaying,
  onEnterDashboard,
  onJumpToTab,
  onJumpToSubject,
  onOpenParentSignIn,
  embedded = false,
}: WelcomeShowcaseProps) {
  const [menu, setMenu] = useState<'worlds' | 'parents' | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [ringAngle, setRingAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const dragRef = useRef({ active: false, startX: 0, startAngle: 0, velocity: 0, lastX: 0, lastTime: 0 });
  const angleRef = useRef(0);
  const bgArtRef = useRef<HTMLDivElement>(null);

  const isBoy = gender === 'boy';
  const heroSrc = getHeroCharacterSrc(gender);
  const safeBgSvg = useMemo(() => sanitizeStaticSvg(familyArt.svg), []);

  // Gentle floating animation on the background Family vector stickers.
  useEffect(() => {
    const el = bgArtRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const animations = [...el.querySelectorAll('g[class*=GroupContainer]')].map((g, i) => {
      const node = g as SVGGElement;
      node.style.transformBox = 'fill-box';
      node.style.transformOrigin = 'center';
      return node.animate(
        [
          { transform: 'translateY(-3px) rotate(-1deg)' },
          { transform: 'translateY(4px) rotate(1.2deg)' },
          { transform: 'translateY(-3px) rotate(-1deg)' },
        ],
        {
          duration: 3400 + (i % 7) * 260,
          delay: -i * 150,
          iterations: Infinity,
          easing: 'ease-in-out',
        },
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);

  // Continuous smooth 3D orbit animation + inertia after user drag!
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragRef.current.active) {
        // Decay drag momentum back into calm auto-rotation
        if (Math.abs(dragRef.current.velocity) > 0.2) {
          angleRef.current += dragRef.current.velocity * dt;
          dragRef.current.velocity *= Math.pow(0.06, dt);
        } else {
          angleRef.current += 8.5 * dt; // calm 3D spin
        }
        setRingAngle(angleRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });

    if (dragRef.current.active) {
      const now = performance.now();
      const dx = e.clientX - dragRef.current.startX;
      const nextAngle = dragRef.current.startAngle + dx * 0.42;
      const stepDt = Math.max(8, now - dragRef.current.lastTime);
      dragRef.current.velocity = ((e.clientX - dragRef.current.lastX) * 0.42) / (stepDt / 1000);
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastTime = now;
      angleRef.current = nextAngle;
      setRingAngle(nextAngle);
    }
  };

  const handleRingPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startAngle: angleRef.current,
      velocity: 0,
      lastX: e.clientX,
      lastTime: performance.now(),
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRingPointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const runCardAction = (action: RingCardDef['action']) => {
    if (action === 'games') onStartPlaying();
    else if (action === 'library' || action === 'safety' || action === 'avatar') onJumpToTab(action);
    else onJumpToSubject(action);
  };

  return (
    <div className={`relative w-full overflow-x-clip bg-[#fbfaf7] text-[#141414] ${embedded ? 'py-10' : 'min-h-svh'}`}>
      <style>{WELCOME_ANIM_CSS}</style>

      {/* Soft Personalized Favourite-Colour Aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none inset-0 z-0 opacity-45 transition-all duration-700 ${embedded ? 'absolute' : 'fixed'}`}
        style={{
          background: `radial-gradient(52% 48% at 50% 42%, ${favoriteColor}2a 0%, transparent 72%), radial-gradient(40% 35% at 12% 84%, ${isBoy ? '#6ee7b738' : '#c4b5fd38'} 0%, transparent 70%), radial-gradient(38% 36% at 88% 18%, #fde68a30 0%, transparent 72%)`,
        }}
      />

      {/* Sanitized Floating Family Vector Sticker Backdrop */}
      <div
        ref={bgArtRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-4 z-0 w-[2200px] -translate-x-1/2 opacity-35 sm:opacity-45 lg:opacity-55"
        dangerouslySetInnerHTML={{ __html: safeBgSvg }}
      />

      {/* Top Navigation Bar (Family-inspired crisp rounded nav) */}
      {!embedded && (
      <header className="relative z-30 mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <button
          type="button"
          onClick={onEnterDashboard}
          className="inline-flex items-center gap-2.5 text-left"
        >
          <LittleBloomMark size={34} />
          <span className="font-display text-xl font-semibold tracking-tight text-[#141414]">
            LittleBloom
          </span>
        </button>

        <nav className="hidden items-center gap-1 rounded-full border border-black/[0.07] bg-white/85 p-1 shadow-sm backdrop-blur-md md:flex">
          <div
            className="relative"
            onMouseEnter={() => setMenu('worlds')}
            onMouseLeave={() => setMenu(null)}
          >
            <button
              type="button"
              onClick={() => setMenu((m) => (m === 'worlds' ? null : 'worlds'))}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#181818] transition hover:bg-black/[0.04]"
            >
              <span>Worlds</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {menu === 'worlds' && (
              <div className="absolute left-0 top-10 w-64 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => onJumpToSubject('english')}
                  className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-[#fbfaf7]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ede9fe] text-[#55447c]">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#141414]">Academies (UKG–Class 3)</div>
                    <div className="text-[11px] text-[#737373]">English, Hindi, Maths &amp; Science</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onStartPlaying}
                  className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-[#fbfaf7]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#dcf8ec] text-[#059669]">
                    <Gamepad2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#141414]">50+ Educational Games</div>
                    <div className="text-[11px] text-[#737373]">Maths Race, Safari &amp; Safety Quiz</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onStartPlaying}
            className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#181818] transition hover:bg-black/[0.04]"
          >
            Play Games
          </button>

          <button
            type="button"
            onClick={() => onJumpToTab('avatar')}
            className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#181818] transition hover:bg-black/[0.04]"
          >
            Avatar Studio
          </button>

          <div
            className="relative"
            onMouseEnter={() => setMenu('parents')}
            onMouseLeave={() => setMenu(null)}
          >
            <button
              type="button"
              onClick={() => setMenu((m) => (m === 'parents' ? null : 'parents'))}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#181818] transition hover:bg-black/[0.04]"
            >
              <span>Parents</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {menu === 'parents' && (
              <div className="absolute left-0 top-10 w-52 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl">
                <button
                  type="button"
                  onClick={onOpenParentSignIn}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#141414] hover:bg-[#fbfaf7]"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Parent Hub (PIN)</span>
                </button>
                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#141414] hover:bg-[#fbfaf7]"
                >
                  <Sparkles className="h-4 w-4 text-[#55447c]" />
                  <span>Full Setup Wizard</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-[#181818] transition hover:bg-black/[0.04]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-black/10 bg-white/90 px-3 text-xs font-bold md:hidden"
          >
            <Globe className="h-3.5 w-3.5" />
            {language === 'en' ? 'हिंदी' : 'EN'}
          </button>
          {onOpenParentSignIn && (
            <button
              type="button"
              onClick={onOpenParentSignIn}
              className="hidden h-9 items-center rounded-full border border-black/10 bg-white/90 px-4 text-xs font-bold text-[#181818] shadow-sm transition hover:bg-white sm:inline-flex"
            >
              Parent PIN
            </button>
          )}
          <button
            type="button"
            onClick={onStartPlaying}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#141414] px-4 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#2a2a2a]"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Start Playing</span>
          </button>
        </div>
      </header>
      )}

      {/* Main Interactive 3D Hero Stage */}
      <main
        className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-6"
        onPointerMove={handleStagePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      >
        {/* Rotating Editorial Seal Badge (Desktop) */}
        <div className="pointer-events-none absolute right-8 top-4 hidden h-24 w-24 lg:block">
          <svg className="lb-w-badge-spin h-full w-full" viewBox="0 0 96 96">
            <defs>
              <path id="lb-seal-path" d="M48 48m-37 0a37 37 0 1 1 74 0a37 37 0 1 1 -74 0" />
            </defs>
            <text fill="#262626" fontSize="8.2" fontWeight="700" letterSpacing="0.18em">
              <textPath href="#lb-seal-path" startOffset="0" textLength="228">
                PLAY • DISCOVER • LEARN • GROW •
              </textPath>
            </text>
          </svg>
          <Star
            className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 fill-current"
            style={{ color: favoriteColor }}
          />
        </div>

        {/* Hero Headline & Action Buttons */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="lb-w-headline font-display text-[44px] font-medium leading-[1.03] tracking-tight text-[#121212] sm:text-6xl lg:text-[74px]">
            <span>{language === 'hi' ? 'छोटे' : 'Little'}</span>{' '}
            <span>{language === 'hi' ? 'मन।' : 'minds.'}</span>{' '}
            <span className="italic font-normal" style={{ color: isBoy ? '#047857' : '#55447c' }}>
              {language === 'hi' ? 'असीमित' : 'Limitless'}
            </span>{' '}
            <span className="italic font-normal" style={{ color: isBoy ? '#047857' : '#55447c' }}>
              {language === 'hi' ? 'भविष्य।' : 'futures.'}
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-[#5e5d5a] sm:text-base">
            {language === 'hi'
              ? '3D घूमते कार्ड को घुमाएँ, अपना नाम, लड़की या लड़का और पसंदीदा रंग चुनें — और खेलते-खेलते सीखें!'
              : 'Spin the 3D cards around your character, choose your name, Girl or Boy look, and favourite colour — then jump right in and play!'}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onStartPlaying}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#141414] px-7 text-sm font-bold text-white shadow-[0_14px_28px_-12px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-[#2a2a2a]"
            >
              <Gamepad2 className="h-4 w-4" />
              <span>{language === 'hi' ? 'खेलना शुरू करें' : 'Start Playing'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
              style={{ backgroundColor: isBoy ? '#059669' : '#55447c' }}
            >
              <Sparkles className="h-4 w-4" />
              <span>{language === 'hi' ? 'मेरा प्रोफ़ाइल बनाएँ' : 'Start Adventure'}</span>
            </button>

            <button
              type="button"
              onClick={onEnterDashboard}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-black/10 bg-white/90 px-6 text-sm font-bold text-[#141414] shadow-sm transition hover:-translate-y-0.5 hover:bg-white"
            >
              <span>{language === 'hi' ? 'डैशबोर्ड खोलें' : 'Explore Dashboard'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Moveable 3D Orbit Stage */}
        <div
          className="relative mx-auto mt-4 flex h-[390px] w-full max-w-5xl select-none items-center justify-center sm:h-[440px]"
          style={{ perspective: '1300px', touchAction: 'pan-y' }}
          onPointerDown={handleRingPointerDown}
          onPointerUp={handleRingPointerUp}
          onPointerCancel={handleRingPointerUp}
          title="Drag left or right to spin the 3D world cards!"
        >
          {/* Floating 3D Pastel Clay Orbs */}
          <div
            aria-hidden="true"
            className="lb-w-orb-float pointer-events-none absolute left-[12%] top-[12%] h-10 w-10 rounded-full shadow-lg"
            style={{
              background: `radial-gradient(circle at 30% 30%, #ffffff, ${favoriteColor})`,
              transform: `translate3d(${tilt.ry * 1.4}px, ${tilt.rx * 1.2}px, 30px)`,
            }}
          />
          <div
            aria-hidden="true"
            className="lb-w-orb-float pointer-events-none absolute bottom-[18%] right-[14%] h-12 w-12 rounded-full shadow-lg"
            style={{
              animationDelay: '-2.2s',
              background: `radial-gradient(circle at 30% 30%, #ffffff, ${isBoy ? '#34d399' : '#f472b6'})`,
              transform: `translate3d(${-tilt.ry * 1.6}px, ${-tilt.rx * 1.1}px, 40px)`,
            }}
          />
          <div
            aria-hidden="true"
            className="lb-w-orb-float pointer-events-none absolute right-[20%] top-[16%] h-7 w-7 rounded-full shadow-md"
            style={{
              animationDelay: '-1.1s',
              background: 'radial-gradient(circle at 30% 30%, #ffffff, #fbbf24)',
              transform: `translate3d(${tilt.ry * 2}px, ${tilt.rx * 1.4}px, 20px)`,
            }}
          />

          {/* Tilting 3D World Container */}
          <div
            className="relative flex h-full w-full items-center justify-center transition-transform duration-150 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
              cursor: isDragging ? 'grabbing' : 'grab',
            }}
          >
            {/* Dynamic 3D Center Character Portrait (Girl ↔ Boy instantly!) */}
            <div
              className="relative z-10 overflow-hidden rounded-[38px] border-4 border-white bg-[#fbfaf7] shadow-[0_32px_70px_-24px_rgba(24,32,24,0.34)] transition-all duration-500"
              style={{
                width: 'min(238px, 56vw)',
                height: 'min(308px, 70vw)',
                transform: 'translateZ(20px)',
                boxShadow: `0 32px 70px -24px rgba(24,32,24,0.32), 0 0 0 5px ${favoriteColor}28`,
              }}
            >
              <img
                key={heroSrc}
                src={heroSrc}
                alt={isBoy ? 'LittleBloom boy character' : 'LittleBloom girl character'}
                draggable={false}
                className="h-full w-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2.5 text-white"
                style={{ background: 'linear-gradient(to top, rgba(20,20,20,0.62), transparent)' }}
              >
                <span className="text-xs font-bold">
                  {childName.trim() || (isBoy ? 'Boy Explorer' : 'Girl Explorer')}
                </span>
                <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                  {isBoy ? 'Boy' : 'Girl'}
                </span>
              </div>
            </div>

            {/* Subtle Orbital Path Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-[520px] w-[520px] rounded-full border border-dashed border-black/15 sm:h-[600px] sm:w-[600px]"
              style={{ transform: 'rotateX(76deg) translateZ(-20px)' }}
            />

            {/* Draggable 3D Ring of Clickable World Cards */}
            {RING_CARDS.map((card) => {
              const deg = card.angle + ringAngle;
              const rad = (deg * Math.PI) / 180;
              const radiusX = isCompact ? 154 : 300;
              const radiusZ = isCompact ? 115 : 210;
              const x = Math.sin(rad) * radiusX;
              const z = Math.cos(rad) * radiusZ;
              const y = card.yOffset + Math.cos(rad * 1.5) * 10;
              const depth = (z + radiusZ) / (2 * radiusZ); // 0 = back, 1 = front
              const scale = 0.68 + depth * 0.36;
              const opacity = 0.38 + depth * 0.62;
              const isFront = z > 10;

              return (
                <button
                  key={card.id}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    runCardAction(card.action);
                  }}
                  className="group absolute flex w-[132px] items-center gap-2.5 rounded-2xl border border-white/90 bg-white/92 p-2.5 text-left backdrop-blur-md transition-shadow hover:shadow-2xl sm:w-[152px]"
                  style={
                    {
                      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`,
                      opacity: opacity.toFixed(2),
                      zIndex: isFront ? 20 : 4,
                      boxShadow: isFront
                        ? `0 18px 34px -16px rgba(24,32,24,0.28), 0 0 0 1px ${card.accent}35`
                        : '0 8px 20px -12px rgba(24,32,24,0.16)',
                    } as CSSProperties
                  }
                >
                  {card.img ? (
                    <img
                      src={card.img}
                      alt={card.label}
                      draggable={false}
                      className="h-9 w-9 shrink-0 rounded-xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-inner"
                      style={{ backgroundColor: card.accent }}
                    >
                      {card.action === 'games' ? (
                        <Gamepad2 className="h-4 w-4" />
                      ) : card.action === 'safety' ? (
                        <ShieldCheck className="h-4 w-4" />
                      ) : card.action === 'avatar' ? (
                        <Palette className="h-4 w-4" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#141414]">{card.label}</div>
                    <div className="truncate text-[10px] text-[#737373]">{card.sub}</div>
                  </div>
                </button>
              );
            })}

            {/* Desktop Floating Interactive Callout Cards */}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onStartPlaying}
              className="lb-w-bob-a absolute left-2 top-8 z-20 hidden w-48 rounded-3xl border border-black/[0.06] bg-white/95 p-4 text-left shadow-xl backdrop-blur lg:block"
            >
              <div className="lb-w-eq flex h-9 w-9 items-center justify-center gap-[2.5px] rounded-full bg-[#f3f1ec]">
                <b /><b /><b /><b /><b />
              </div>
              <div className="mt-3 text-sm font-bold text-[#141414]">Voice &amp; Play Arcade</div>
              <div className="mt-0.5 text-xs text-[#737373]">Tap to launch 50+ fun games right away!</div>
            </button>

            <div className="lb-w-bob-b absolute right-2 top-16 z-20 hidden w-48 rounded-3xl border border-black/[0.06] bg-white/95 p-4 text-left shadow-xl backdrop-blur lg:block">
              <div className="flex items-center -space-x-2">
                <img src={ASSETS.heroGirlStudent} alt="Girl" className="h-8 w-8 rounded-full object-cover object-top ring-2 ring-white" referrerPolicy="no-referrer" />
                <img src={ASSETS.heroBoyStudent} alt="Boy" className="h-8 w-8 rounded-full object-cover object-top ring-2 ring-white" referrerPolicy="no-referrer" />
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-2 ring-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 text-sm font-bold text-[#141414]">Equal &amp; Protected</div>
              <div className="mt-0.5 text-xs text-[#737373]">Switch Girl or Boy anytime. Zero ads.</div>
            </div>
          </div>

          <span className="pointer-events-none absolute bottom-1 rounded-full bg-white/80 px-3 py-1 text-[10.5px] font-semibold text-[#6b6a67] shadow-sm backdrop-blur">
            Drag left / right to spin the 3D worlds
          </span>
        </div>

        {/* All-in-One Welcome First Questions Dock: Name · Girl / Boy · Favourite Colour · Start Playing */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto mt-3 max-w-4xl rounded-[28px] border border-black/[0.07] bg-white/92 p-4 shadow-[0_24px_60px_-28px_rgba(24,32,24,0.28)] backdrop-blur-xl sm:p-5"
          style={{ boxShadow: `0 24px 60px -28px rgba(24,32,24,0.26), 0 0 0 2px ${favoriteColor}22` }}
        >
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            {/* 1. Name */}
            <div className="md:col-span-4">
              <label htmlFor="lb-hero-name" className="block text-[10.5px] font-bold uppercase tracking-wider text-[#6e6d6a]">
                {language === 'hi' ? '1. आपका नाम क्या है?' : '1. What is your name?'}
              </label>
              <input
                id="lb-hero-name"
                type="text"
                maxLength={32}
                value={childName}
                onChange={(e) => onChangeName(e.target.value)}
                placeholder={language === 'hi' ? 'अपना नाम लिखें...' : 'Type your name…'}
                className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#fbfaf7] px-3.5 py-2.5 text-sm font-bold text-[#141414] outline-none transition focus:border-[#55447c]"
              />
            </div>

            {/* 2. Girl / Boy Switch */}
            <div className="md:col-span-3">
              <span className="block text-[10.5px] font-bold uppercase tracking-wider text-[#6e6d6a]">
                {language === 'hi' ? '2. लड़की या लड़का?' : '2. Girl or Boy?'}
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-2xl border border-black/10 bg-[#fbfaf7] p-1">
                <button
                  type="button"
                  onClick={() => onChangeGender('girl')}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    !isBoy ? 'bg-[#55447c] text-white shadow-sm' : 'text-[#525252] hover:bg-white'
                  }`}
                >
                  Girl
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGender('boy')}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    isBoy ? 'bg-emerald-600 text-white shadow-sm' : 'text-[#525252] hover:bg-white'
                  }`}
                >
                  Boy
                </button>
              </div>
            </div>

            {/* 3. Favourite Colour */}
            <div className="md:col-span-3">
              <span className="block text-[10.5px] font-bold uppercase tracking-wider text-[#6e6d6a]">
                {language === 'hi' ? '3. पसंदीदा रंग?' : '3. Favourite colour?'}
              </span>
              <div className="mt-2 flex items-center gap-2">
                {WELCOME_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    aria-label={`Favourite colour ${c.label}`}
                    onClick={() => onChangeFavoriteColor(c.id)}
                    style={{ backgroundColor: c.id }}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      favoriteColor === c.id ? 'scale-125 border-[#141414] shadow-md' : 'border-white shadow-sm hover:scale-110'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Instant Launch CTA */}
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={onStartPlaying}
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-[#141414] px-4 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#2a2a2a]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Play Now</span>
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default WelcomeShowcase;
