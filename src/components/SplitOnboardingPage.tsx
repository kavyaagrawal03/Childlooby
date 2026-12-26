import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, Gamepad2, Sparkles, Star } from 'lucide-react';
import { LittleBloomLogo, LittleBloomMark } from '@/src/components/LittleBloomLogo';
import { ASSETS } from '@/src/lib/assets';
import { AVATAR_OPTIONS, MASCOT_OPTIONS } from '@/src/data/curriculum';
import { sanitizeText } from '@/src/lib/security';
import type { ClassLevel, GenderOption, Language, LearningLevel } from '@/src/types';

const FAV_COLOURS = [
  { id: '#a78bfa', label: 'Lavender' },
  { id: '#34d399', label: 'Mint' },
  { id: '#60a5fa', label: 'Sky' },
  { id: '#f472b6', label: 'Pink' },
  { id: '#fbbf24', label: 'Sunny' },
  { id: '#fb923c', label: 'Peach' },
];

export interface SplitOnboardingPageProps {
  name: string;
  onChangeName: (v: string) => void;
  age: number;
  onChangeAge: (v: number) => void;
  currentClass: ClassLevel;
  onChangeClass: (v: ClassLevel) => void;
  gender: GenderOption;
  onChangeGender: (v: GenderOption) => void;
  favoriteColor: string;
  onChangeFavoriteColor: (v: string) => void;
  language: Language;
  languagePreference: 'en' | 'hi' | 'both';
  onChangeLanguagePref: (pref: 'en' | 'hi' | 'both') => void;
  avatar: string;
  onChangeAvatar: (v: string) => void;
  mascot: string;
  onChangeMascot: (v: string) => void;
  level: LearningLevel;
  onChangeLevel: (v: LearningLevel) => void;
  pin: string;
  onChangePin: (v: string) => void;
  saving: boolean;
  celebrating: boolean;
  onBack: () => void;
  onFinish: () => void;
  onStartPlaying: () => void;
}

export function SplitOnboardingPage({
  name,
  onChangeName,
  age,
  onChangeAge,
  currentClass,
  onChangeClass,
  gender,
  onChangeGender,
  favoriteColor,
  onChangeFavoriteColor,
  language,
  languagePreference,
  onChangeLanguagePref,
  avatar,
  onChangeAvatar,
  mascot,
  onChangeMascot,
  level,
  onChangeLevel,
  pin,
  onChangePin,
  saving,
  celebrating,
  onBack,
  onFinish,
  onStartPlaying,
}: SplitOnboardingPageProps) {
  const [formStep, setFormStep] = useState<1 | 2>(1);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [orbitDeg, setOrbitDeg] = useState(0);
  const [dragging, setDragging] = useState(false);

  const dragRef = useRef({ active: false, startX: 0, startDeg: 0, velocity: 0, lastX: 0, lastTime: 0 });
  const degRef = useRef(0);

  const isBoy = gender === 'boy';
  const mascotObj = MASCOT_OPTIONS.find((m) => m.id === mascot) ?? MASCOT_OPTIONS[0];

  // Smooth continuous subtle sway + inertia after dragging the 3D Boy & Girl stage!
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragRef.current.active) {
        if (Math.abs(dragRef.current.velocity) > 0.25) {
          degRef.current += dragRef.current.velocity * dt;
          dragRef.current.velocity *= Math.pow(0.08, dt);
        } else {
          // Gentle relaxing wave so both Boy & Girl always stay visible face-on
          degRef.current = Math.sin(now / 2600) * 14;
        }
        setOrbitDeg(degRef.current);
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
    setTilt({ rx: -ny * 12, ry: nx * 16 });

    if (dragRef.current.active) {
      const now = performance.now();
      const dx = e.clientX - dragRef.current.startX;
      const next = Math.max(-42, Math.min(42, dragRef.current.startDeg + dx * 0.22));
      const dt = Math.max(8, now - dragRef.current.lastTime);
      dragRef.current.velocity = ((e.clientX - dragRef.current.lastX) * 0.22) / (dt / 1000);
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastTime = now;
      degRef.current = next;
      setOrbitDeg(next);
    }
  };

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startDeg: degRef.current,
      velocity: 0,
      lastX: e.clientX,
      lastTime: performance.now(),
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerUp = () => {
    dragRef.current.active = false;
    setDragging(false);
  };

  return (
    <section className="grid min-h-svh w-full grid-cols-1 bg-[#fbfaf7] text-[#141414] lg:grid-cols-2">
      {/* LEFT HALF: Friendly Questions Form */}
      <div className="relative flex flex-col justify-between px-6 py-6 sm:px-10 lg:px-14 lg:py-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-bold text-[#141414] shadow-sm transition hover:bg-black/[0.03]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <LittleBloomMark size={28} />
            <span className="font-display text-lg font-semibold">LittleBloom</span>
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-6">
          {celebrating ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 rounded-[32px] border border-black/[0.06] bg-white p-10 text-center shadow-xl"
            >
              <div className="flex justify-center">
                <LittleBloomLogo size={92} showCard={false} />
              </div>
              <h2 className="font-display text-3xl font-medium">
                Hello {sanitizeText(name, 32, 'Aarav')}! {mascotObj.emoji}
              </h2>
              <p className="text-sm font-semibold text-emerald-700">
                Welcome to your {currentClass} learning garden!
              </p>
            </motion.div>
          ) : (
            <>
              <div className="mb-5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
                  style={{ backgroundColor: `${favoriteColor}26`, color: '#182018' }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: favoriteColor }} />
                  Step {formStep} of 2
                </span>
                <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#121212] sm:text-4xl">
                  {formStep === 1
                    ? language === 'hi'
                      ? 'अपने बारे में बताएँ!'
                      : 'Tell us about you!'
                    : language === 'hi'
                      ? 'अपना साथी और लेवल चुनें'
                      : 'Buddy, level & PIN'}
                </h1>
                <p className="mt-1 text-sm text-[#6b6a67]">
                  {formStep === 1
                    ? 'Watch the 3D Boy & Girl friends react as you pick!'
                    : 'Every world, game & colour works equally for everyone.'}
                </p>
              </div>

              {formStep === 1 ? (
                <div className="space-y-4 rounded-[28px] border border-black/[0.07] bg-white p-5 shadow-[0_18px_40px_-24px_rgba(24,32,24,0.2)] sm:p-6">
                  <div>
                    <label htmlFor="split-name" className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">
                      {language === 'hi' ? 'आपका नाम क्या है?' : 'What is your name?'}
                    </label>
                    <input
                      id="split-name"
                      type="text"
                      maxLength={32}
                      value={name}
                      onChange={(e) => onChangeName(e.target.value)}
                      placeholder="e.g. Aarav, Diya, Kabir"
                      className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#fbfaf7] px-4 py-3 text-base font-bold text-[#141414] outline-none transition focus:border-[#55447c]"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">
                      {language === 'hi' ? 'लड़की या लड़का?' : 'Are you a Girl or Boy?'}
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {[
                        { id: 'girl' as const, label: 'Girl' },
                        { id: 'boy' as const, label: 'Boy' },
                        { id: 'prefer_not' as const, label: 'Both / Skip' },
                      ].map((g) => {
                        const active = gender === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => onChangeGender(g.id)}
                            className={`rounded-2xl border py-2.5 text-xs font-bold transition ${
                              active
                                ? g.id === 'boy'
                                  ? 'scale-[1.03] border-emerald-600 bg-emerald-600 text-white shadow-md'
                                  : 'scale-[1.03] border-[#55447c] bg-[#55447c] text-white shadow-md'
                                : 'border-black/10 bg-[#fbfaf7] text-[#343433] hover:bg-white'
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">
                      {language === 'hi' ? 'आपका पसंदीदा रंग?' : 'Favourite colour'}
                    </span>
                    <div className="mt-2 flex items-center gap-2.5">
                      {FAV_COLOURS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.label}
                          aria-label={`Favourite colour ${c.label}`}
                          onClick={() => onChangeFavoriteColor(c.id)}
                          style={{ backgroundColor: c.id }}
                          className={`h-9 w-9 rounded-full border-2 transition ${
                            favoriteColor === c.id
                              ? 'scale-115 border-[#141414] shadow-md'
                              : 'border-white shadow-sm hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">Age</span>
                      <div className="mt-1.5 grid grid-cols-4 gap-1">
                        {[4, 5, 6, 7].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => onChangeAge(n)}
                            className={`rounded-xl border py-2 text-xs font-bold ${
                              age === n ? 'border-[#141414] bg-[#141414] text-white' : 'border-black/10 bg-[#fbfaf7]'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="split-class" className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">
                        Class
                      </label>
                      <select
                        id="split-class"
                        value={currentClass}
                        onChange={(e) => onChangeClass(e.target.value as ClassLevel)}
                        className="mt-1.5 w-full rounded-xl border border-black/12 bg-[#fbfaf7] px-3 py-2 text-sm font-bold text-[#141414]"
                      >
                        <option value="UKG">UKG</option>
                        <option value="Class 1">Class 1</option>
                        <option value="Class 2">Class 2</option>
                        <option value="Class 3">Class 3</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">Language</span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {[
                        { id: 'en' as const, label: 'English' },
                        { id: 'hi' as const, label: 'हिंदी' },
                        { id: 'both' as const, label: 'Both' },
                      ].map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => onChangeLanguagePref(l.id)}
                          className={`rounded-xl border py-2 text-xs font-bold ${
                            languagePreference === l.id
                              ? 'border-[#141414] bg-[#141414] text-white'
                              : 'border-black/10 bg-[#fbfaf7]'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setFormStep(2)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#141414] py-3.5 text-sm font-bold text-white shadow-lg"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="h-4 w-4" />
                    </motion.button>
                    <button
                      type="button"
                      onClick={onStartPlaying}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#fbfaf7] px-4 py-3 text-xs font-bold text-[#141414]"
                    >
                      <Gamepad2 className="h-4 w-4 text-emerald-600" />
                      <span>Play</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded-[28px] border border-black/[0.07] bg-white p-5 shadow-[0_18px_40px_-24px_rgba(24,32,24,0.2)] sm:p-6">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">Avatar Badge</span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {AVATAR_OPTIONS.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onChangeAvatar(a.id)}
                          className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2.5 ${
                            avatar === a.id ? 'border-[#55447c] bg-[#fbfaf7] shadow-sm' : 'border-transparent bg-black/[0.03]'
                          }`}
                        >
                          <span className="text-2xl">{a.emoji}</span>
                          <span className="text-xs font-bold">{a.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">Pet Companion</span>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {MASCOT_OPTIONS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onChangeMascot(m.id)}
                          className={`flex items-center gap-2 rounded-2xl border-2 p-2.5 text-left ${
                            mascot === m.id ? 'border-[#55447c] bg-[#fbfaf7] shadow-sm' : 'border-transparent bg-black/[0.03]'
                          }`}
                        >
                          <span className="text-xl">{m.emoji}</span>
                          <div>
                            <div className="text-xs font-bold">{m.name}</div>
                            <div className="text-[10px] text-[#6b6a67]">{m.motto}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">Starting Level</span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {[
                        { id: 'beginner' as const, label: 'Beginner' },
                        { id: 'growing' as const, label: 'Growing' },
                        { id: 'confident' as const, label: 'Explorer' },
                      ].map((lv) => (
                        <button
                          key={lv.id}
                          type="button"
                          onClick={() => onChangeLevel(lv.id)}
                          className={`rounded-xl border py-2 text-xs font-bold ${
                            level === lv.id ? 'border-[#141414] bg-[#141414] text-white' : 'border-black/10 bg-[#fbfaf7]'
                          }`}
                        >
                          {lv.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="split-pin" className="block text-xs font-bold uppercase tracking-wider text-[#636f65]">
                      Parent Hub 4-Digit PIN (Encrypted)
                    </label>
                    <input
                      id="split-pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pin}
                      onChange={(e) => onChangePin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="1234"
                      className="mt-1.5 w-full rounded-2xl border border-black/12 bg-[#fbfaf7] px-4 py-2.5 text-base font-bold tracking-[0.35em]"
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setFormStep(1)}
                      className="rounded-full border border-black/15 px-5 py-3 text-sm font-bold"
                    >
                      Back
                    </button>
                    <motion.button
                      type="button"
                      disabled={saving}
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onFinish}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{saving ? 'Launching…' : 'Start Learning!'}</span>
                    </motion.button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <p className="text-center text-xs text-[#7a7976] lg:text-left">
          100% ad-free · Both Girl &amp; Boy characters share the exact same learning universe
        </p>
      </div>

      {/* RIGHT HALF: Moveable 3D Animation Stage with BOTH Boy & Girl TOGETHER! */}
      <div
        className="relative flex min-h-[460px] select-none flex-col items-center justify-center overflow-hidden border-t border-black/[0.06] px-6 py-10 lg:min-h-svh lg:border-l lg:border-t-0"
        style={{
          background: `radial-gradient(65% 60% at 50% 45%, ${favoriteColor}30 0%, #ede9fe55 48%, #dcf8ec66 100%)`,
          perspective: '1300px',
          touchAction: 'pan-y',
          cursor: dragging ? 'grabbing' : 'grab',
        }}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
      >
        {/* Floating 3D Pastel Clay Orbs */}
        <motion.div
          animate={{ y: [0, -16, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute left-10 top-14 h-12 w-12 rounded-full shadow-lg"
          style={{
            background: `radial-gradient(circle at 30% 30%, #ffffff, ${favoriteColor})`,
            transform: `translate3d(${tilt.ry * 1.5}px, ${tilt.rx * 1.4}px, 0)`,
          }}
        />
        <motion.div
          animate={{ y: [0, 14, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-20 right-12 h-14 w-14 rounded-full shadow-lg"
          style={{
            background: 'radial-gradient(circle at 30% 30%, #ffffff, #34d399)',
            transform: `translate3d(${-tilt.ry * 1.6}px, ${-tilt.rx * 1.2}px, 0)`,
          }}
        />
        <motion.div
          animate={{ y: [0, -10, 0], rotate: [0, 20, 0] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute right-14 top-16 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-amber-400 shadow-lg"
        >
          <Star className="h-6 w-6 fill-current" />
        </motion.div>

        {/* Orbital Floor Ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border-2 border-dashed border-black/10 sm:h-[520px] sm:w-[520px]"
          style={{
            transform: `rotateX(74deg) rotateZ(${orbitDeg * 1.4}deg)`,
          }}
        />

        {/* Moveable 3D Pair: GIRL + BOY TOGETHER */}
        <div
          className="relative flex items-center justify-center gap-4 transition-transform duration-150 ease-out sm:gap-6"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${(tilt.ry + orbitDeg).toFixed(2)}deg)`,
          }}
        >
          {/* 3D GIRL CHARACTER */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onChangeGender('girl')}
            className="relative cursor-pointer overflow-hidden rounded-[34px] border-4 bg-[#fbfaf7] transition-all duration-500"
            style={{
              width: 'clamp(146px, 21vw, 224px)',
              height: 'clamp(196px, 28vw, 296px)',
              borderColor: !isBoy ? '#ffffff' : 'rgba(255,255,255,0.75)',
              transform: !isBoy && gender !== 'prefer_not'
                ? 'translateZ(48px) rotateY(8deg) scale(1.06)'
                : 'translateZ(16px) rotateY(10deg) scale(0.98)',
              boxShadow: !isBoy && gender !== 'prefer_not'
                ? `0 30px 60px -18px rgba(85,68,124,0.42), 0 0 0 5px ${favoriteColor}45`
                : '0 22px 44px -20px rgba(24,32,24,0.28)',
            }}
          >
            <img
              src={ASSETS.heroGirlStudent}
              alt="LittleBloom 3D girl student"
              draggable={false}
              className="h-full w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
            <div
              className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2 text-white"
              style={{ background: 'linear-gradient(to top, rgba(32,24,52,0.72), transparent)' }}
            >
              <span className="text-xs font-bold">
                {gender === 'girl' && name.trim() ? name.trim() : 'Girl'}
              </span>
              {gender === 'girl' && (
                <span className="rounded-full bg-[#a78bfa] px-2 py-0.5 text-[10px] font-bold">Selected</span>
              )}
            </div>
          </motion.div>

          {/* 3D BOY CHARACTER */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onChangeGender('boy')}
            className="relative cursor-pointer overflow-hidden rounded-[34px] border-4 bg-[#fbfaf7] transition-all duration-500"
            style={{
              width: 'clamp(146px, 21vw, 224px)',
              height: 'clamp(196px, 28vw, 296px)',
              borderColor: isBoy ? '#ffffff' : 'rgba(255,255,255,0.75)',
              transform: isBoy
                ? 'translateZ(48px) rotateY(-8deg) scale(1.06)'
                : 'translateZ(16px) rotateY(-10deg) scale(0.98)',
              boxShadow: isBoy
                ? `0 30px 60px -18px rgba(5,150,105,0.42), 0 0 0 5px ${favoriteColor}45`
                : '0 22px 44px -20px rgba(24,32,24,0.28)',
            }}
          >
            <img
              src={ASSETS.heroBoyStudent}
              alt="LittleBloom 3D boy student"
              draggable={false}
              className="h-full w-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
            <div
              className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2 text-white"
              style={{ background: 'linear-gradient(to top, rgba(6,58,42,0.72), transparent)' }}
            >
              <span className="text-xs font-bold">
                {gender === 'boy' && name.trim() ? name.trim() : 'Boy'}
              </span>
              {gender === 'boy' && (
                <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-[#053323]">Selected</span>
              )}
            </div>
          </motion.div>

          {/* Floating 3D Mini Cards */}
          <div
            className="pointer-events-none absolute -top-10 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white bg-white/95 px-4 py-1.5 text-xs font-bold text-[#141414] shadow-lg"
            style={{ transform: 'translate(-50%, 0) translateZ(72px)' }}
          >
            <span>{mascotObj.emoji}</span>
            <span>{name.trim() ? `Hi, ${name.trim()}!` : 'Hi, Explorer!'}</span>
          </div>

          <img
            src={ASSETS.orbitCardMaths}
            alt="Maths blocks"
            draggable={false}
            className="pointer-events-none absolute -bottom-8 -left-6 hidden h-16 w-16 rounded-2xl border-2 border-white object-cover shadow-xl sm:block"
            style={{ transform: 'translateZ(68px) rotateZ(-8deg)' }}
            referrerPolicy="no-referrer"
          />
          <img
            src={ASSETS.orbitCardScience}
            alt="Science planet"
            draggable={false}
            className="pointer-events-none absolute -bottom-8 -right-6 hidden h-16 w-16 rounded-2xl border-2 border-white object-cover shadow-xl sm:block"
            style={{ transform: 'translateZ(68px) rotateZ(8deg)' }}
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="mt-12 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs font-semibold text-[#525252] shadow-sm backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" style={{ color: favoriteColor }} />
          <span>Move or drag to rotate Boy &amp; Girl in 3D · Tap either character to select</span>
        </div>
      </div>
    </section>
  );
}
