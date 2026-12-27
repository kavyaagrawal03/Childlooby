import { useEffect, useId, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Gamepad2,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { ASSETS, getHeroCharacterSrc } from '@/src/lib/assets';
import { LittleBloomMark } from '@/src/components/LittleBloomLogo';
import type { GenderOption, Language } from '@/src/types';

type PanelDef = {
  phi: number;
  arc: number;
  y: number;
  h: number;
  kind: 'card' | 'tile' | 'glass' | 'dark';
  title?: string;
  subtitle?: string;
  iconBg?: string;
  img?: string;
};

const ORBIT_PANELS: PanelDef[] = [
  { phi: -18.1, arc: 33.5, y: -34.3, h: 84.2, kind: 'card', title: 'Phonics', subtitle: 'Read with voice.', iconBg: 'linear-gradient(150deg,#e2fc94,#acdf40)', img: ASSETS.orbitCardReading },
  { phi: -4.9, arc: 29.2, y: 102, h: 74.5, kind: 'card', title: 'Stories', subtitle: 'EN & HI books.', iconBg: 'linear-gradient(150deg,#d2c3ff,#9c84f4)' },
  { phi: 47.3, arc: 38.9, y: 43.6, h: 74.1, kind: 'card', title: 'Maths', subtitle: 'Count & multiply.', iconBg: 'linear-gradient(150deg,#ffc996,#ff964a)' },
  { phi: -41.5, arc: 29.6, y: 86.4, h: 89.7, kind: 'tile', img: ASSETS.orbitCardMaths },
  { phi: 44.3, arc: 29, y: 157.6, h: 75.6, kind: 'tile', img: ASSETS.orbitCardScience },
  { phi: -103.8, arc: 24, y: -30, h: 92, kind: 'card', title: 'Hindi', subtitle: 'Swar & matra.', iconBg: 'linear-gradient(150deg,#bfdbfe,#60a5fa)' },
  { phi: 112.6, arc: 20.8, y: -22, h: 90, kind: 'dark' },
  { phi: -105.2, arc: 21, y: 90.9, h: 73, kind: 'tile', img: ASSETS.orbitCardReading },
  { phi: -127.3, arc: 16, y: 72.5, h: 78, kind: 'glass' },
  { phi: 115.5, arc: 25, y: 120, h: 70, kind: 'card', title: 'Safety', subtitle: 'Good touch & road.', iconBg: 'linear-gradient(150deg,#fecdd3,#fb7185)' },
  { phi: 150, arc: 22, y: -30, h: 92, kind: 'card', title: 'Calm', subtitle: 'Breathe & grow.', iconBg: 'linear-gradient(150deg,#a7f3d0,#34d399)' },
  { phi: 178, arc: 26, y: 70, h: 84, kind: 'tile', img: ASSETS.orbitCardMaths },
  { phi: -150, arc: 22, y: -25, h: 100, kind: 'glass' },
  { phi: -175, arc: 18, y: 150, h: 50, kind: 'glass' },
];

const HERO_RADIUS = 339;
const MAX_SLICE_DEG = 3.4;

const ORBIT_STYLES = `
:where(.lb-oh *){box-sizing:border-box}
.lb-oh{position:relative;width:100%;height:calc(981px * var(--oh-s,1));overflow:hidden;background:#fbfaf7}
.lb-oh-stage{position:absolute;left:0;top:0;width:1440px;height:981px;transform:scale(var(--oh-s,1));transform-origin:0 0;font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#111;-webkit-font-smoothing:antialiased}
.lb-oh .abs{position:absolute}
.lb-oh-scene{left:0;top:0;width:1440px;height:981px;perspective:1980px;perspective-origin:907px 747px;pointer-events:none}
.lb-oh-world{position:absolute;inset:0;transform-style:preserve-3d}
.lb-oh-ringwrap{position:absolute;left:729px;top:689px;width:0;height:0;transform-style:preserve-3d}
.lb-oh-orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(15.7deg) rotateZ(-2.8deg)}
.lb-oh-spin,.lb-oh-pnl{position:absolute;left:0;top:0;transform-style:preserve-3d}
.lb-oh-path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(30,30,30,.14);clip-path:inset(0 0 50% 0);pointer-events:none}
.lb-oh-st{position:absolute;overflow:hidden;transition:opacity .5s}
.lb-oh-pn{position:absolute;left:0;top:0;border-radius:14px;overflow:hidden}
.lb-oh-pn-glass{background:linear-gradient(100deg,#efefed,#f8f8f7 42%,#e3e3e1);box-shadow:inset 0 0 0 1px #fff,inset 0 -14px 24px rgba(0,0,0,.04)}
.lb-oh-pn-tile{background:#ebe8e1 center/cover no-repeat;box-shadow:inset 0 0 0 2px rgba(255,255,255,.65)}
.lb-oh-pn-dark{background:linear-gradient(90deg,#262333,#6d6882 65%,#dcd9e3)}
.lb-oh-pn-ct{position:absolute;inset:0;transition:opacity .35s}
.lb-oh-bk .lb-oh-pn-ct{opacity:0}
.lb-oh-bk .lb-oh-pn,.lb-oh-bk .lb-oh-pn-tile,.lb-oh-bk .lb-oh-pn-dark{background:#ebebe9!important;box-shadow:none}
.lb-oh-pulse{stroke:#7c6cf0;stroke-width:1.6;stroke-linecap:round;stroke-dasharray:28 600;animation:lb-oh-pulse 5.5s cubic-bezier(.45,0,.3,1) 1.2s infinite both}
.lb-oh-pulse.r{animation-delay:3.2s;stroke:#10b981}
.lb-oh-badge-spin{animation:lb-oh-spin 22s linear infinite}
.lb-oh-float-a{animation:lb-oh-floatA 6s ease-in-out infinite}
.lb-oh-float-b{animation:lb-oh-floatB 6.8s ease-in-out infinite}
.lb-oh-eq b{width:2.5px;border-radius:2px;background:#151515;animation:lb-oh-eq 1.2s ease-in-out infinite}
.lb-oh-eq b:nth-child(1){height:5px;animation-delay:-.2s}
.lb-oh-eq b:nth-child(2){height:11px;animation-delay:-.5s}
.lb-oh-eq b:nth-child(3){height:16px;animation-delay:-.1s}
.lb-oh-eq b:nth-child(4){height:11px;animation-delay:-.4s}
.lb-oh-eq b:nth-child(5){height:6px;animation-delay:-.6s}
.lb-oh-twinkle{animation:lb-oh-twinkle 4.2s ease-in-out infinite}
@keyframes lb-oh-pulse{0%{stroke-dashoffset:28;opacity:0}10%{opacity:1}58%{opacity:1}74%,100%{stroke-dashoffset:-330;opacity:0}}
@keyframes lb-oh-spin{to{transform:rotate(360deg)}}
@keyframes lb-oh-floatA{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -9px;rotate:-1.2deg}}
@keyframes lb-oh-floatB{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -8px;rotate:1.4deg}}
@keyframes lb-oh-eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}
@keyframes lb-oh-twinkle{0%,100%{transform:scale(1) rotate(0deg)}50%{transform:scale(.8) rotate(45deg)}}
@media (prefers-reduced-motion: reduce){
  .lb-oh-pulse,.lb-oh-badge-spin,.lb-oh-float-a,.lb-oh-float-b,.lb-oh-eq b,.lb-oh-twinkle{animation:none!important}
}
`;

export interface OrbitHeroProps {
  childName?: string;
  onChangeName?: (name: string) => void;
  favoriteColor?: string;
  onChangeFavoriteColor?: (color: string) => void;
  gender: GenderOption;
  onChangeGender: (gender: GenderOption) => void;
  language: Language;
  onToggleLanguage: () => void;
  onStartOnboarding: () => void;
  onEnterDashboard: () => void;
  onOpenParentSignIn?: () => void;
  ringSeconds?: number;
  embedded?: boolean;
  titleLine1?: string;
  titleLine2?: string;
  subtitleLine1?: string;
  subtitleLine2?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  showIntroBar?: boolean;
  showGenderToggle?: boolean;
  classBadge?: string;
  onOpenAvatarStudio?: () => void;
  bottomLeftLine1?: string;
  bottomLeftLine2?: string;
  bottomRightLine1?: string;
  bottomRightLine2?: string;
}

const WELCOME_COLORS = [
  { id: '#a78bfa', label: 'Lavender' },
  { id: '#34d399', label: 'Mint' },
  { id: '#60a5fa', label: 'Sky' },
  { id: '#f472b6', label: 'Pink' },
  { id: '#fbbf24', label: 'Sunny' },
  { id: '#fb923c', label: 'Peach' },
];

export function OrbitHero({
  childName = '',
  onChangeName,
  favoriteColor = '#a78bfa',
  onChangeFavoriteColor,
  gender,
  onChangeGender,
  language,
  onToggleLanguage,
  onStartOnboarding,
  onEnterDashboard,
  onOpenParentSignIn,
  ringSeconds = 46,
  embedded = false,
  titleLine1,
  titleLine2,
  subtitleLine1,
  subtitleLine2,
  primaryCtaLabel,
  secondaryCtaLabel,
  showIntroBar = true,
  showGenderToggle = false,
  classBadge,
  onOpenAvatarStudio,
  bottomLeftLine1 = 'Built for UKG to Class 3.',
  bottomLeftLine2 = 'Protected, ad-free & offline ready.',
  bottomRightLine1 = 'Safer screens.',
  bottomRightLine2 = 'Brighter minds.',
}: OrbitHeroProps) {
  const circId = `lb-oh-circ-${useId().replace(/:/g, '')}`;
  const desktopRootRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroSrc = getHeroCharacterSrc(gender);
  const isBoy = gender === 'boy';

  // Compute sliced geometry once in React JSX (zero innerHTML!).
  const panelGeometry = useMemo(() => {
    const rad = Math.PI / 180;
    return ORBIT_PANELS.map((p) => {
      const n = Math.ceil(p.arc / MAX_SLICE_DEG);
      const d = p.arc / n;
      const widthPx = HERO_RADIUS * p.arc * rad;
      const slicePx = widthPx / n;
      const chordPx = 2 * HERO_RADIUS * Math.sin((d * rad) / 2) + 1.2;
      const radiusZ = HERO_RADIUS * Math.cos((d * rad) / 2);
      const slices = Array.from({ length: n }, (_, i) => {
        const angle = p.phi - p.arc / 2 + d * (i + 0.5);
        return {
          key: i,
          angle,
          offsetX: -i * slicePx,
        };
      });
      return { ...p, widthPx, chordPx, radiusZ, slices };
    });
  }, []);

  // Scale 1440px editorial stage seamlessly across desktop widths.
  useLayoutEffect(() => {
    const el = desktopRootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) {
        el.style.setProperty('--oh-s', String(entry.contentRect.width / 1440));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Smooth GPU-composited ring rotation.
  useEffect(() => {
    const spinEl = spinRef.current;
    if (!spinEl) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const speedDegPerSec = 360 / ringSeconds;
    const backState = panelGeometry.map(() => false);

    const applyAngle = (angle: number) => {
      spinEl.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      panelGeometry.forEach((p, idx) => {
        const isBack = Math.cos(((p.phi + angle) * Math.PI) / 180) < 0.02;
        if (isBack !== backState[idx]) {
          backState[idx] = isBack;
          panelRefs.current[idx]?.classList.toggle('lb-oh-bk', isBack);
        }
      });
    };

    applyAngle(0);
    if (reduced) return;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      applyAngle(((now - start) / 1000) * speedDegPerSec);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [panelGeometry, ringSeconds]);

  const title1 = titleLine1 ?? (language === 'hi' ? 'छोटे मन।' : 'Little minds.');
  const title2 = titleLine2 ?? (language === 'hi' ? 'असीमित भविष्य।' : 'Limitless futures.');
  const subtitle1 =
    subtitleLine1 ??
    (language === 'hi'
      ? 'UKG से कक्षा 3 तक अंग्रेज़ी, हिंदी, गणित, विज्ञान और सुरक्षा —'
      : 'English, Hindi, Maths, Science, My Safety World, and 50+ games —');
  const subtitle2 =
    subtitleLine2 ??
    (language === 'hi'
      ? 'एक शांत, सुरक्षित और विज्ञापन-मुक्त सीखने की दुनिया।'
      : 'all inside one calm, safe, ad-free learning universe.');
  const primaryLabel = primaryCtaLabel ?? (language === 'hi' ? 'यात्रा शुरू करें' : 'Start Adventure');
  const secondaryLabel = secondaryCtaLabel ?? (language === 'hi' ? 'डैशबोर्ड देखें' : 'Open Dashboard');
  const secondaryLabelMobile = secondaryCtaLabel ?? (language === 'hi' ? 'डैशबोर्ड' : 'Explore App');

  const pathDim = 2 * (HERO_RADIUS + 3);

  return (
    <div className={`w-full bg-[#fbfaf7] text-[#141414] ${embedded ? '' : 'min-h-svh'}`}>
      {/* Mobile & Tablet Clean Editorial Hero (< 1024px) */}
      <div className={`flex flex-col px-5 pb-10 pt-5 lg:hidden ${embedded ? '' : 'min-h-svh'}`}>
        {!embedded && (
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LittleBloomMark size={30} />
            <span className="text-lg font-bold tracking-tight">LittleBloom</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-[#182018]"
            >
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
            <button
              type="button"
              onClick={onEnterDashboard}
              className="inline-flex items-center gap-1 rounded-full bg-[#151515] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              <span>Open</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>
        )}

        <div className="mt-8 text-center">
          <h1 className="font-display text-[44px] font-medium leading-[1.02] tracking-tight text-[#121212]">
            <span className="block">{title1}</span>
            <span className="block italic font-normal text-[#4f4273]">{title2}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#6b6a67]">
            {subtitle1} {subtitle2}
          </p>

          {/* Friendly First Questions Card (Mobile) */}
          {showIntroBar ? (
            <div className="mx-auto mt-5 max-w-sm rounded-3xl border border-black/[0.08] bg-white/90 p-4 text-left shadow-sm backdrop-blur">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#636f65]">
                {language === 'hi' ? 'आपका नाम क्या है?' : 'What is your name?'}
              </label>
              <input
                type="text"
                maxLength={32}
                value={childName}
                onChange={(e) => onChangeName?.(e.target.value)}
                placeholder={language === 'hi' ? 'अपना नाम लिखें...' : 'Type your name…'}
                className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#fbfaf7] px-3.5 py-2 text-sm font-semibold text-[#182018] outline-none focus:border-[#55447c]"
              />

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-full border border-black/10 bg-[#fbfaf7] p-0.5">
                  <button
                    type="button"
                    onClick={() => onChangeGender('girl')}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      !isBoy ? 'bg-[#55447c] text-white shadow-sm' : 'text-[#525252]'
                    }`}
                  >
                    Girl
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeGender('boy')}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      isBoy ? 'bg-emerald-600 text-white shadow-sm' : 'text-[#525252]'
                    }`}
                  >
                    Boy
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  {WELCOME_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Favourite colour ${c.label}`}
                      onClick={() => onChangeFavoriteColor?.(c.id)}
                      style={{ backgroundColor: c.id }}
                      className={`h-6 w-6 rounded-full border-2 transition ${
                        favoriteColor === c.id ? 'scale-110 border-[#182018]' : 'border-white shadow-sm'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            showGenderToggle && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {classBadge && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#171717]"
                    style={{ backgroundColor: `${favoriteColor}26` }}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: favoriteColor }} />
                    {classBadge}
                  </span>
                )}
                <div className="inline-flex rounded-full border border-black/10 bg-white p-0.5 shadow-sm">
                  <button
                    type="button"
                    onClick={() => onChangeGender('girl')}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      !isBoy ? 'bg-[#55447c] text-white shadow-sm' : 'text-[#525252]'
                    }`}
                  >
                    Girl
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeGender('boy')}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      isBoy ? 'bg-emerald-600 text-white shadow-sm' : 'text-[#525252]'
                    }`}
                  >
                    Boy
                  </button>
                </div>
              </div>
            )
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onStartOnboarding}
              className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-6 py-3 text-sm font-semibold text-white shadow-lg"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onEnterDashboard}
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-semibold text-[#182018]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{secondaryLabelMobile}</span>
            </button>
          </div>
        </div>

        {/* Center Character Portrait */}
        <div className="relative mx-auto mt-6 w-full max-w-xs">
          <div
            onClick={onOpenAvatarStudio}
            className={`overflow-hidden rounded-[32px] bg-[#fbfaf7] shadow-[0_24px_60px_-28px_rgba(20,20,20,0.28)] ring-1 ring-black/[0.06] ${onOpenAvatarStudio ? 'cursor-pointer' : ''}`}
          >
            <img
              key={heroSrc}
              src={heroSrc}
              alt={isBoy ? 'Smiling boy learner' : 'Smiling girl learner'}
              className="aspect-[3/4] w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -left-2 top-8 rounded-2xl bg-white/95 px-3 py-2 shadow-lg ring-1 ring-black/[0.05]">
            <div className="text-[11px] font-bold text-[#141414]">50+ Playable Games</div>
            <div className="text-[10px] text-[#7a7976]">EN · HI · Maths · Safety</div>
          </div>
          <div className="absolute -right-2 bottom-8 rounded-2xl bg-white/95 px-3 py-2 shadow-lg ring-1 ring-black/[0.05]">
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Protected &amp; Ad-Free
            </div>
            <div className="text-[10px] text-[#7a7976]">PIN-locked Parent Hub</div>
          </div>
        </div>

        {onOpenParentSignIn && (
          <button
            type="button"
            onClick={onOpenParentSignIn}
            className="mx-auto mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#526055]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Parent Hub Sign In (PIN)</span>
          </button>
        )}
      </div>

      {/* Desktop Full 3D Orbit Cards Hero (>= 1024px) */}
      <div className="hidden lg:block">
        <style>{ORBIT_STYLES}</style>
        <section ref={desktopRootRef} className="lb-oh">
          <div className="lb-oh-stage">
            {/* Top Bar */}
            {!embedded && (
            <>
            <button
              type="button"
              onClick={onEnterDashboard}
              className="abs flex items-center gap-2.5 bg-transparent text-left"
              style={{ left: 84, top: 27 }}
            >
              <LittleBloomMark size={30} />
              <span className="text-[22px] font-semibold tracking-[-0.035em] text-[#141414]">
                LittleBloom<sup className="ml-0.5 text-[10px] font-medium">°</sup>
              </span>
            </button>

            <nav
              className="abs flex h-[38px] items-center gap-1 rounded-full bg-[#fbfaf7] px-1.5"
              style={{
                left: 500,
                top: 26,
                width: 440,
                boxShadow: 'inset 0 0 0 1px #ebe9e4, 0 1px 2px rgba(0,0,0,0.03)',
              }}
            >
              <button
                type="button"
                onClick={onEnterDashboard}
                className="h-[30px] flex-1 rounded-full bg-white text-[13px] font-semibold text-[#181818]"
                style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 4px 10px -4px rgba(0,0,0,0.08)' }}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => onChangeGender('girl')}
                className={`h-[30px] rounded-full px-3.5 text-[13px] font-medium transition ${
                  !isBoy ? 'bg-[#ede9fe] text-[#433075]' : 'text-[#555] hover:bg-[#f1efea]'
                }`}
              >
                Girl
              </button>
              <button
                type="button"
                onClick={() => onChangeGender('boy')}
                className={`h-[30px] rounded-full px-3.5 text-[13px] font-medium transition ${
                  isBoy ? 'bg-[#dcf8ec] text-[#0c5c3e]' : 'text-[#555] hover:bg-[#f1efea]'
                }`}
              >
                Boy
              </button>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="h-[30px] rounded-full px-3 text-[13px] font-medium text-[#333] hover:bg-[#f1efea]"
              >
                {language === 'en' ? 'हिंदी' : 'EN'}
              </button>
              {onOpenParentSignIn && (
                <button
                  type="button"
                  onClick={onOpenParentSignIn}
                  className="h-[30px] rounded-full px-3 text-[13px] font-medium text-[#333] hover:bg-[#f1efea]"
                >
                  Parent PIN
                </button>
              )}
            </nav>

            <button
              type="button"
              onClick={onEnterDashboard}
              className="abs inline-flex h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#151515] px-5 text-[13.5px] font-medium text-white transition hover:bg-[#2a2a2a]"
              style={{ left: 1212, top: 26, width: 145 }}
            >
              <span>Open App</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            </>
            )}

            {/* Optional Compact Dashboard Class + Girl/Boy Pill */}
            {showGenderToggle && (
              <div
                className="abs flex items-center justify-center gap-2.5"
                style={{ left: 0, right: 0, top: embedded ? 44 : 78 }}
              >
                {classBadge && (
                  <span
                    className="inline-flex h-[32px] items-center gap-2 rounded-full border border-black/[0.06] bg-white/90 px-4 text-[12.5px] font-semibold text-[#181818] shadow-sm backdrop-blur"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: favoriteColor }} />
                    {classBadge}
                  </span>
                )}
                <div
                  className="inline-flex h-[32px] items-center gap-1 rounded-full bg-white/92 p-0.5 backdrop-blur"
                  style={{ boxShadow: 'inset 0 0 0 1px #ebe9e4, 0 2px 6px rgba(0,0,0,0.04)' }}
                >
                  <button
                    type="button"
                    onClick={() => onChangeGender('girl')}
                    className={`h-[26px] rounded-full px-3.5 text-[12px] font-semibold transition ${
                      !isBoy ? 'bg-[#141414] text-white shadow-sm' : 'text-[#555] hover:bg-[#f1efea]'
                    }`}
                  >
                    Girl
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeGender('boy')}
                    className={`h-[26px] rounded-full px-3.5 text-[12px] font-semibold transition ${
                      isBoy ? 'bg-emerald-600 text-white shadow-sm' : 'text-[#555] hover:bg-[#f1efea]'
                    }`}
                  >
                    Boy
                  </button>
                </div>
                {onOpenAvatarStudio && (
                  <button
                    type="button"
                    onClick={onOpenAvatarStudio}
                    className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-black/[0.06] bg-white/90 px-3.5 text-[12px] font-semibold text-[#4f4273] shadow-sm transition hover:bg-white"
                  >
                    <Sparkles className="h-3 w-3" />
                    Avatar
                  </button>
                )}
              </div>
            )}

            {/* Giant Editorial Serif Headline */}
            <h1
              className="abs font-display text-center text-[#121212]"
              style={{ left: 0, right: 0, top: embedded && showGenderToggle ? 100 : 124 }}
            >
              <span
                className="block font-medium"
                style={{ fontSize: 100, lineHeight: '90px', letterSpacing: '-0.05em' }}
              >
                {title1}
              </span>
              <span
                className={`block italic font-normal ${isBoy && showGenderToggle ? 'text-[#057a55]' : 'text-[#4f4273]'}`}
                style={{ fontSize: 96, lineHeight: '90px', letterSpacing: '-0.045em' }}
              >
                {title2}
              </span>
            </h1>

            <p
              className="abs text-center text-[#787773]"
              style={{ left: 0, right: 0, top: embedded && showGenderToggle ? 302 : 320, fontSize: 16.5, lineHeight: '22px' }}
            >
              {subtitle1}
              <br />
              {subtitle2}
            </p>

            {/* Primary & Secondary CTAs (flex-centered for any label length) */}
            <div
              className="abs flex items-center justify-center gap-3.5"
              style={{ left: 0, right: 0, top: embedded && showGenderToggle ? 372 : 386 }}
            >
              <button
                type="button"
                onClick={onStartOnboarding}
                className="inline-flex h-[48px] shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#141414] px-7 text-[15px] font-medium text-white transition hover:bg-[#2a2a2a]"
                style={{ boxShadow: '0 10px 24px -12px rgba(0,0,0,0.45)' }}
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onEnterDashboard}
                className="inline-flex h-[48px] shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#fdfcfa] px-6 text-[15px] font-medium text-[#141414] transition hover:bg-white"
                style={{
                  boxShadow: 'inset 0 0 0 1px #ebe9e4, 0 6px 18px -12px rgba(0,0,0,0.18)',
                }}
              >
                <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#141414] text-white">
                  <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                </span>
                <span>{secondaryLabel}</span>
              </button>
            </div>

            {/* Curved Connector Lines with Traveling Pulses */}
            <svg
              className="abs pointer-events-none"
              style={{ left: 0, top: 0, width: 1440, height: 981, overflow: 'visible' }}
              viewBox="0 0 1440 981"
            >
              <path d="M219 446C219 520 262 598 420 612" fill="none" stroke="#cfcdc8" strokeWidth="1.2" />
              <path d="M1216 548C1214 604 1176 646 1016 662" fill="none" stroke="#cfcdc8" strokeWidth="1.2" />
              <path className="lb-oh-pulse" d="M219 446C219 520 262 598 420 612" fill="none" />
              <path className="lb-oh-pulse r" d="M1216 548C1214 604 1176 646 1016 662" fill="none" />
            </svg>

            {/* 3D Orbiting Ring Around Dynamic Girl / Boy Character */}
            <div className="abs lb-oh-scene">
              <div className="lb-oh-world">
                {/* Soft blended radial frame around character so edges melt invisibly into #fbfaf7 */}
                <div
                  onClick={onOpenAvatarStudio}
                  role={onOpenAvatarStudio ? 'button' : undefined}
                  tabIndex={onOpenAvatarStudio ? 0 : undefined}
                  aria-label={onOpenAvatarStudio ? 'Open Avatar Studio' : undefined}
                  onKeyDown={
                    onOpenAvatarStudio
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onOpenAvatarStudio();
                          }
                        }
                      : undefined
                  }
                  className={`abs overflow-hidden rounded-t-[260px] ${onOpenAvatarStudio ? 'pointer-events-auto cursor-pointer' : ''}`}
                  style={{
                    left: 492,
                    top: 446,
                    width: 456,
                    height: 550,
                    transform: 'translateZ(0)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 72% 84% at 50% 48%, #000 56%, rgba(0,0,0,0.4) 76%, transparent 98%)',
                    maskImage:
                      'radial-gradient(ellipse 72% 84% at 50% 48%, #000 56%, rgba(0,0,0,0.4) 76%, transparent 98%)',
                  }}
                >
                  <img
                    key={heroSrc}
                    src={heroSrc}
                    alt={isBoy ? 'LittleBloom boy student' : 'LittleBloom girl student'}
                    className="h-full w-full object-cover object-top transition-opacity duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Tilted Cylindrical Ring */}
                <div className="lb-oh-ringwrap">
                  <div className="lb-oh-orb">
                    <div
                      className="lb-oh-path"
                      style={{
                        width: pathDim,
                        height: pathDim,
                        left: -pathDim / 2,
                        top: -pathDim / 2,
                        transform: 'translateY(-52px) rotateX(90deg)',
                      }}
                    />
                    <div className="lb-oh-spin" ref={spinRef}>
                      {panelGeometry.map((p, idx) => (
                        <div
                          key={idx}
                          className="lb-oh-pnl"
                          ref={(el) => {
                            panelRefs.current[idx] = el;
                          }}
                        >
                          {p.slices.map((s) => (
                            <div
                              key={s.key}
                              className="lb-oh-st"
                              style={{
                                width: p.chordPx.toFixed(2) + 'px',
                                height: p.h + 'px',
                                left: (-p.chordPx / 2).toFixed(2) + 'px',
                                top: p.y - p.h / 2 + 'px',
                                transform: `rotateY(${s.angle.toFixed(3)}deg) translateZ(${p.radiusZ.toFixed(2)}px)`,
                              }}
                            >
                              <div
                                className={
                                  p.kind === 'tile'
                                    ? 'lb-oh-pn lb-oh-pn-tile'
                                    : p.kind === 'dark'
                                      ? 'lb-oh-pn lb-oh-pn-dark'
                                      : 'lb-oh-pn lb-oh-pn-glass'
                                }
                                style={
                                  {
                                    width: p.widthPx.toFixed(2) + 'px',
                                    height: p.h + 'px',
                                    transform: `translateX(${s.offsetX.toFixed(2)}px)`,
                                    backgroundImage:
                                      p.kind === 'tile' && p.img
                                        ? `url(${p.img})`
                                        : p.kind === 'card' && p.img
                                          ? `linear-gradient(90deg, rgba(251,251,250,0.96) 44%, rgba(251,251,250,0.38)), url(${p.img})`
                                          : undefined,
                                    backgroundPosition: 'center',
                                    backgroundSize: 'cover',
                                  } as CSSProperties
                                }
                              >
                                {p.kind === 'card' && (
                                  <div className="lb-oh-pn-ct">
                                    <span
                                      className="abs flex h-[27px] w-[27px] items-center justify-center rounded-[8px]"
                                      style={{
                                        left: 18,
                                        top: '50%',
                                        marginTop: -13.5,
                                        background: p.iconBg,
                                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.65)',
                                      }}
                                    >
                                      <Sparkles className="h-3.5 w-3.5 text-white" />
                                    </span>
                                    <b
                                      className="abs text-[18px] font-semibold tracking-[-0.025em] text-[#191919]"
                                      style={{ left: 54, top: p.h / 2 - 17 }}
                                    >
                                      {p.title}
                                    </b>
                                    <small
                                      className="abs whitespace-nowrap text-[10.5px] text-[#6d6c68]"
                                      style={{ left: 54, top: p.h / 2 + 5 }}
                                    >
                                      {p.subtitle}
                                    </small>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Left Editorial Card */}
            <div
              className="abs rounded-[24px] bg-[#fdfdfc]"
              style={{
                left: 110,
                top: 264,
                width: 204,
                height: 196,
                transform: 'rotate(-6deg)',
                boxShadow: '0 1px 0 rgba(255,255,255,0.9) inset, 0 0 0 1px rgba(0,0,0,0.035), 0 22px 40px -22px rgba(40,35,25,0.28)',
              }}
            >
              <div className="lb-oh-float-a absolute inset-0 rounded-[24px] bg-[#fdfdfc] p-7">
                <div className="lb-oh-eq flex h-[34px] w-[34px] items-center justify-center gap-[2.5px] rounded-full bg-[#f0efec]">
                  <b /><b /><b /><b /><b />
                </div>
                <h4 className="mt-5 text-[17px] font-semibold leading-[20px] tracking-[-0.025em] text-[#151515]">
                  Voice-guided
                  <br />
                  learning joy.
                </h4>
                <p className="mt-2 text-[13px] leading-[17px] text-[#7c7b78]">
                  Listen, speak &amp;
                  <br />
                  grow every day.
                </p>
              </div>
            </div>

            {/* Floating Right Editorial Card */}
            <div
              className="abs rounded-[22px] bg-[#fdfdfc]"
              style={{
                left: 1134,
                top: 366,
                width: 194,
                height: 186,
                transform: 'rotate(8deg)',
                boxShadow: '0 1px 0 rgba(255,255,255,0.9) inset, 0 0 0 1px rgba(0,0,0,0.035), 0 22px 40px -22px rgba(40,35,25,0.28)',
              }}
            >
              <div className="lb-oh-float-b absolute inset-0 rounded-[22px] bg-[#fdfdfc] p-6">
                <div className="flex items-center -space-x-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ede9fe] text-[#55447c] ring-2 ring-[#fdfdfc]">
                    <BookOpen className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dcf8ec] text-[#047857] ring-2 ring-[#fdfdfc]">
                    <Gamepad2 className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff6cc] text-[#b45309] ring-2 ring-[#fdfdfc]">
                    <Palette className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-[#181818] shadow ring-2 ring-[#fdfdfc]">
                    +
                  </span>
                </div>
                <h4 className="mt-5 text-[17px] font-semibold leading-[20px] tracking-[-0.025em] text-[#151515]">
                  Switch Girl
                  <br />
                  or Boy anytime.
                </h4>
                <p className="mt-2 text-[13px] leading-[17px] text-[#7c7b78]">
                  Equal worlds &amp;
                  <br />
                  subjects for all.
                </p>
              </div>
            </div>

            {/* Rotating Circular Badge */}
            <div className="abs" style={{ left: 1265, top: embedded && showGenderToggle ? 110 : 158, width: 92, height: 92 }}>
              <svg className="lb-oh-badge-spin h-[92px] w-[92px]" viewBox="0 0 92 92">
                <defs>
                  <path id={circId} d="M46 46m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" />
                </defs>
                <text fill="#232323" fontSize="8.3" fontWeight="700" letterSpacing="0.2em">
                  <textPath href={`#${circId}`} startOffset="0" textLength="222">
                    PLAY • DISCOVER • LEARN • GROW •
                  </textPath>
                </text>
              </svg>
              <svg
                className="abs lb-oh-twinkle"
                style={{ left: 31, top: 31, width: 30, height: 30 }}
                viewBox="-15 -15 30 30"
              >
                <path d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z" fill="#141414" />
              </svg>
            </div>

            {/* Bottom Left Reassurance */}
            <span className="abs rounded bg-[#d9d7d2]" style={{ left: 84, top: 731, width: 29, height: 2 }} />
            <p className="abs text-[15px] leading-[20px] text-[#7c7b77]" style={{ left: 84, top: 747 }}>
              {bottomLeftLine1}
              <br />
              {bottomLeftLine2}
            </p>
            <div className="abs flex items-center -space-x-2" style={{ left: 84, top: 804 }}>
              <img
                src={ASSETS.heroGirlStudent}
                alt="Girl student badge"
                className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-[#fbfaf7]"
                referrerPolicy="no-referrer"
              />
              <img
                src={ASSETS.heroBoyStudent}
                alt="Boy student badge"
                className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-[#fbfaf7]"
                referrerPolicy="no-referrer"
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-2 ring-[#fbfaf7]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700 ring-2 ring-[#fbfaf7]">
                <Star className="h-4 w-4 fill-current" />
              </span>
            </div>

            {/* Bottom Right Quiet Tag */}
            <svg
              className="abs lb-oh-twinkle"
              style={{ left: 1271, top: 771, width: 22, height: 24 }}
              viewBox="-11 -12 22 24"
            >
              <path d="M0-12C.8-3.2 2.4-1.2 10 0C2.4 1.2.8 3.2 0 12C-.8 3.2-2.4 1.2-10 0C-2.4-1.2-.8-3.2 0-12Z" fill="#141414" />
            </svg>
            <span className="abs rounded bg-[#d9d7d2]" style={{ left: 1224, top: 814, width: 28, height: 2 }} />
            <p className="abs text-[15.5px] leading-[19px] text-[#7c7b77]" style={{ left: 1268, top: 808 }}>
              {bottomRightLine1}
              <br />
              {bottomRightLine2}
            </p>
            {/* Bottom Center Quick Intro Strip: Name · Girl/Boy · Favourite Colour */}
            {showIntroBar && (
              <div
                className="abs flex items-center justify-between gap-4 rounded-full border border-black/[0.08] bg-white/88 px-4 py-2.5 backdrop-blur-md"
                style={{
                  left: 380,
                  right: 380,
                  bottom: 26,
                  boxShadow: '0 20px 44px -22px rgba(24,32,24,0.28)',
                }}
              >
                <input
                  type="text"
                  maxLength={32}
                  value={childName}
                  onChange={(e) => onChangeName?.(e.target.value)}
                  placeholder={language === 'hi' ? 'आपका नाम?' : 'Your name?'}
                  aria-label="What is your name"
                  className="w-40 rounded-full border border-black/10 bg-[#fbfaf7] px-3.5 py-1.5 text-[13px] font-semibold text-[#182018] outline-none focus:border-[#55447c]"
                />
                <div className="flex items-center gap-1 rounded-full bg-[#fbfaf7] p-0.5 ring-1 ring-black/[0.06]">
                  <button
                    type="button"
                    onClick={() => onChangeGender('girl')}
                    className={`rounded-full px-3 py-1 text-[12px] font-bold transition ${
                      !isBoy ? 'bg-[#55447c] text-white' : 'text-[#555]'
                    }`}
                  >
                    Girl
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeGender('boy')}
                    className={`rounded-full px-3 py-1 text-[12px] font-bold transition ${
                      isBoy ? 'bg-emerald-600 text-white' : 'text-[#555]'
                    }`}
                  >
                    Boy
                  </button>
                </div>
                <div className="flex items-center gap-1.5" aria-label="Favourite colour">
                  {WELCOME_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      aria-label={`Favourite colour ${c.label}`}
                      onClick={() => onChangeFavoriteColor?.(c.id)}
                      style={{ backgroundColor: c.id }}
                      className={`h-5 w-5 rounded-full border-2 transition ${
                        favoriteColor === c.id ? 'scale-125 border-[#182018]' : 'border-white shadow-sm'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onEnterDashboard}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-[#141414] px-3.5 text-[12px] font-semibold text-white transition hover:bg-[#2a2a2a]"
                >
                  <span>Go</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default OrbitHero;
