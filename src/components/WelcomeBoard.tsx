import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight, Play, ShieldCheck, Sparkles } from 'lucide-react';
import NavigationAndWalletHero from '@/src/sections/navigation-and-wallet-hero/App.jsx';
import '@/src/sections/navigation-and-wallet-hero/style.css';
import { SplitOnboardingPage } from '@/src/components/SplitOnboardingPage';
import { WelcomeShowcase } from '@/src/components/WelcomeShowcase';
import { OrbitHero } from '@/src/components/ui/orbit-cards-hero';
import SculptureHero from '@/src/components/ui/liquid-sculpture-hero';
import { ASSETS } from '@/src/lib/assets';
import { speakText } from '@/src/lib/audio';
import { hashPin, sanitizeText } from '@/src/lib/security';
import type {
  AcademySubject,
  ChildProfile,
  ClassLevel,
  GenderOption,
  Language,
  LearningLevel,
  NavTab,
} from '@/src/types';

const DRAGGABLE_3D_ITEMS = [
  { id: 'abc', label: 'A·B·C', sub: 'Phonics', bg: 'linear-gradient(145deg,#fef08a,#f59e0b)', color: '#451a03', rotate: -5 },
  { id: '123', label: '1·2·3', sub: 'Maths', bg: 'linear-gradient(145deg,#bfdbfe,#3b82f6)', color: '#ffffff', rotate: 4 },
  { id: 'art', label: '🎨', sub: 'Art', bg: 'linear-gradient(145deg,#fbcfe8,#ec4899)', color: '#ffffff', rotate: -3 },
  { id: 'sci', label: '🚀', sub: 'Space', bg: 'linear-gradient(145deg,#a7f3d0,#10b981)', color: '#064e3b', rotate: 5 },
];

export function WelcomeBoard({
  initialProfile,
  onComplete,
  onPreview,
  onStartPlaying,
  onJumpToTab,
  onJumpToSubject,
  onChangeGender,
  onChangeProfileQuick,
  onOpenParentSignIn,
}: {
  initialProfile: ChildProfile;
  onComplete: (profile: ChildProfile, hashedPin: string) => void;
  onPreview: () => void;
  onStartPlaying?: () => void;
  onJumpToTab?: (tab: NavTab) => void;
  onJumpToSubject?: (subject: AcademySubject) => void;
  onChangeGender?: (gender: GenderOption) => void;
  onChangeProfileQuick?: (partial: Partial<ChildProfile>) => void;
  onOpenParentSignIn?: () => void;
  onOpenExperience?: (mode: 'orbit' | 'showcase' | 'sculpture') => void;
}) {
  const [view, setView] = useState<'welcome' | 'setup'>('welcome');
  const [name, setName] = useState(initialProfile.name || '');
  const [age, setAge] = useState(initialProfile.age || 5);
  const [currentClass, setCurrentClass] = useState<ClassLevel>(initialProfile.currentClass || 'UKG');
  const [gender, setGender] = useState<GenderOption>(initialProfile.gender || 'girl');
  const [favoriteColor, setFavoriteColor] = useState(initialProfile.favoriteColor || '#a78bfa');
  const [language, setLanguage] = useState<Language>(initialProfile.language || 'en');
  const [languagePreference, setLanguagePreference] = useState<'en' | 'hi' | 'both'>(
    initialProfile.languagePreference || 'both',
  );
  const [mascot, setMascot] = useState(initialProfile.mascot || 'Bloomy');
  const [avatar, setAvatar] = useState(initialProfile.avatar || 'Sprout');
  const [level, setLevel] = useState<LearningLevel>(initialProfile.level || 'beginner');
  const [pin, setPin] = useState('1234');
  const [saving, setSaving] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (initialProfile.gender) {
      setGender(initialProfile.gender);
    }
  }, [initialProfile.gender]);

  const handleSelectGender = (next: GenderOption) => {
    setGender(next);
    onChangeGender?.(next);
  };

  const handleQuickName = (v: string) => {
    const safe = v.slice(0, 32);
    setName(safe);
    onChangeProfileQuick?.({ name: sanitizeText(safe, 32, 'Aarav') });
  };

  const handleQuickColor = (col: string) => {
    setFavoriteColor(col);
    onChangeProfileQuick?.({ favoriteColor: col });
  };

  const handleToggleLanguage = () => {
    const next: Language = language === 'en' ? 'hi' : 'en';
    setLanguage(next);
    onChangeProfileQuick?.({ language: next });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFinish = async () => {
    if (saving) return;
    setSaving(true);
    const cleanName = sanitizeText(name, 32, 'Aarav');
    const cleanPin = /^\d{4}$/.test(pin) ? pin : '1234';
    const hashed = await hashPin(cleanPin);

    setCelebrating(true);
    speakText(
      language === 'hi'
        ? `नमस्ते ${cleanName}! लिटिलब्लूम 3D दुनिया में आपका स्वागत है।`
        : `Hello ${cleanName}! Welcome to your LittleBloom learning universe!`,
      language,
    );
    window.setTimeout(() => {
      setCelebrating(false);
      setSaving(false);
      onComplete(
        {
          ...initialProfile,
          name: cleanName,
          age,
          className: currentClass,
          currentClass,
          gender,
          favoriteColor,
          language,
          languagePreference,
          mascot,
          avatar,
          level,
          dailyMinutesGoal: initialProfile.dailyMinutesGoal || 25,
        },
        hashed,
      );
    }, 900);
  };

  if (view === 'setup') {
    return (
      <SplitOnboardingPage
        name={name}
        onChangeName={handleQuickName}
        age={age}
        onChangeAge={setAge}
        currentClass={currentClass}
        onChangeClass={setCurrentClass}
        gender={gender}
        onChangeGender={handleSelectGender}
        favoriteColor={favoriteColor}
        onChangeFavoriteColor={handleQuickColor}
        language={language}
        languagePreference={languagePreference}
        onChangeLanguagePref={(pref) => {
          setLanguagePreference(pref);
          setLanguage(pref === 'hi' ? 'hi' : 'en');
        }}
        avatar={avatar}
        onChangeAvatar={setAvatar}
        mascot={mascot}
        onChangeMascot={setMascot}
        level={level}
        onChangeLevel={setLevel}
        pin={pin}
        onChangePin={setPin}
        saving={saving}
        celebrating={celebrating}
        onBack={() => setView('welcome')}
        onFinish={() => void handleFinish()}
        onStartPlaying={() => (onStartPlaying ? onStartPlaying() : onPreview())}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white">
      {/* 1. EXACT FAMILY HERO (Pure White, Cartoon Characters, Animated Get Started) + Draggable 3D Stickers */}
      <div className="relative bg-white">
        <div className="navigation-and-wallet-hero-root">
          <NavigationAndWalletHero
            language={language}
            onToggleLanguage={handleToggleLanguage}
            onGetStarted={() => setView('setup')}
            onEnterDashboard={onPreview}
            onStartPlaying={() => (onStartPlaying ? onStartPlaying() : onPreview())}
            onOpenParentSignIn={onOpenParentSignIn}
            onOpenExperience={(mode: 'orbit' | 'showcase' | 'sculpture') => {
              if (mode === 'showcase') scrollToSection('lb-welcome-showcase');
              else if (mode === 'orbit') scrollToSection('lb-welcome-orbit');
              else scrollToSection('lb-welcome-liquid');
            }}
          />
        </div>

        {/* Real Draggable 3D Moveable Blocks Tray (zero overlap with Family cartoon characters!) */}
        <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center gap-4 px-5 pb-8 pt-2">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {DRAGGABLE_3D_ITEMS.map((item, idx) => (
              <motion.div
                key={item.id}
                drag
                dragElastic={0.25}
                dragSnapToOrigin
                initial={{ opacity: 0, y: 12, rotate: item.rotate }}
                animate={{
                  opacity: 1,
                  y: [0, -5, 0],
                  rotate: [item.rotate, item.rotate + 2.5, item.rotate],
                }}
                transition={{
                  opacity: { duration: 0.4, delay: 0.08 * idx },
                  y: { duration: 3.2 + idx * 0.35, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 4.0 + idx * 0.3, repeat: Infinity, ease: 'easeInOut' },
                }}
                whileHover={{ scale: 1.1, rotate: 0 }}
                whileDrag={{ scale: 1.16, cursor: 'grabbing', zIndex: 40 }}
                style={{
                  background: item.bg,
                  color: item.color,
                  boxShadow: '0 14px 28px -12px rgba(0,0,0,0.28), inset 0 2px 2px rgba(255,255,255,0.65)',
                }}
                className="flex min-w-[88px] cursor-grab select-none flex-col items-center justify-center rounded-2xl border border-white/70 px-4 py-2.5 text-center"
                title="Drag & bounce me!"
              >
                <span className="text-base font-extrabold leading-none tracking-tight sm:text-lg">{item.label}</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider opacity-85">{item.sub}</span>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSection('lb-welcome-showcase')}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#2c2c2b] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f6f4f0]"
            >
              <span>3D Showcase</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('lb-welcome-orbit')}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#2c2c2b] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f6f4f0]"
            >
              <span>3D Orbit Ring</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('lb-welcome-liquid')}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#2c2c2b] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f6f4f0]"
            >
              <span>Liquid Magic</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('lb-welcome-buddies')}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#2c2c2b] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#f6f4f0]"
            >
              <span>Boy &amp; Girl</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. INTERACTIVE 3D DRAG & TILT SHOWCASE (Live Name, Boy/Girl Switcher, Favourite Colour & Spinning Ring) */}
      <section id="lb-welcome-showcase" className="scroll-mt-4 border-t border-black/[0.06] bg-[#fbfaf7]">
        <WelcomeShowcase
          embedded
          childName={name}
          onChangeName={handleQuickName}
          gender={gender}
          onChangeGender={handleSelectGender}
          favoriteColor={favoriteColor}
          onChangeFavoriteColor={handleQuickColor}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onStartOnboarding={() => setView('setup')}
          onStartPlaying={() => (onStartPlaying ? onStartPlaying() : onPreview())}
          onEnterDashboard={onPreview}
          onJumpToTab={(tab) => (onJumpToTab ? onJumpToTab(tab) : onPreview())}
          onJumpToSubject={(subj) => (onJumpToSubject ? onJumpToSubject(subj) : onPreview())}
          onOpenParentSignIn={onOpenParentSignIn}
        />
      </section>

      {/* 3. 3D CURVED CYLINDRICAL ORBIT RING */}
      <section id="lb-welcome-orbit" className="scroll-mt-4 border-t border-black/[0.06] bg-[#fbfaf7]">
        <OrbitHero
          embedded
          childName={name}
          onChangeName={handleQuickName}
          favoriteColor={favoriteColor}
          onChangeFavoriteColor={handleQuickColor}
          gender={gender}
          onChangeGender={handleSelectGender}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onStartOnboarding={() => setView('setup')}
          onEnterDashboard={onPreview}
          onOpenParentSignIn={onOpenParentSignIn}
        />
      </section>

      {/* 4. WEBGL2 LIQUID PARTICLE MAGIC CANVAS */}
      <section id="lb-welcome-liquid" className="scroll-mt-4 border-t border-black/[0.06] bg-[#fbfaf7]">
        <SculptureHero
          embedded
          height="90svh"
          src={ASSETS.welcomeHeroKid}
          imageAlt="LittleBloom liquid particle explorer illustration"
          eyebrow={`${currentClass} · Interactive Particle Magic`}
          headline={`Hello, ${name || 'Friend'}.\nBrush the magic.`}
          headlineAccent="Brush the magic."
          body="Swipe or drag across the artwork to turn it into flowing liquid particles, then watch it come smoothly back together."
          primaryCta={{
            label: 'Get Started',
            onClick: () => setView('setup'),
          }}
          secondaryCta={{
            label: 'Open Dashboard',
            onClick: onPreview,
          }}
        />
      </section>

      {/* 5. BOY & GIRL TOGETHER + FINAL CALL TO ACTION */}
      <section id="lb-welcome-buddies" className="scroll-mt-4 relative overflow-hidden border-t border-black/[0.06] bg-white px-5 py-16 sm:px-8 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background: `radial-gradient(circle at 22% 50%, ${favoriteColor}22, transparent 40%), radial-gradient(circle at 78% 50%, rgba(16,185,129,0.16), transparent 40%)`,
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
          {/* Draggable 3D Boy & Girl Together */}
          <div className="relative flex min-h-[300px] items-center justify-center sm:min-h-[340px]">
            <motion.button
              type="button"
              drag
              dragConstraints={{ left: -40, right: 40, top: -30, bottom: 30 }}
              whileHover={{ scale: 1.05, y: -6 }}
              whileDrag={{ scale: 1.09, cursor: 'grabbing' }}
              onClick={() => handleSelectGender('girl')}
              animate={{ y: [0, -8, 0] }}
              transition={{ y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' } }}
              className={`relative -mr-6 h-52 w-44 cursor-grab overflow-hidden rounded-[28px] border-4 bg-[#fbfaf7] shadow-2xl transition sm:h-64 sm:w-52 ${
                gender === 'girl' ? 'z-20 border-[#55447c] scale-105' : 'z-10 border-white opacity-95'
              }`}
              title="Tap to choose Girl · Drag to move!"
            >
              <img
                src={ASSETS.heroGirlStudent}
                alt="Girl student character"
                draggable={false}
                className="h-full w-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[#171717]/85 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                Girl
              </span>
            </motion.button>

            <motion.button
              type="button"
              drag
              dragConstraints={{ left: -40, right: 40, top: -30, bottom: 30 }}
              whileHover={{ scale: 1.05, y: -6 }}
              whileDrag={{ scale: 1.09, cursor: 'grabbing' }}
              onClick={() => handleSelectGender('boy')}
              animate={{ y: [0, 8, 0] }}
              transition={{ y: { duration: 4.6, repeat: Infinity, ease: 'easeInOut' } }}
              className={`relative -ml-6 mt-8 h-52 w-44 cursor-grab overflow-hidden rounded-[28px] border-4 bg-[#fbfaf7] shadow-2xl transition sm:h-64 sm:w-52 ${
                gender === 'boy' ? 'z-20 border-emerald-600 scale-105' : 'z-10 border-white opacity-95'
              }`}
              title="Tap to choose Boy · Drag to move!"
            >
              <img
                src={ASSETS.heroBoyStudent}
                alt="Boy student character"
                draggable={false}
                className="h-full w-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-emerald-700/90 px-3 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                Boy
              </span>
            </motion.button>
          </div>

          {/* Right Summary & Actions */}
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f6f4f0] px-3.5 py-1 text-xs font-bold text-[#2c2c2b]">
              <Sparkles className="h-3.5 w-3.5" style={{ color: favoriteColor }} />
              UKG to Class 3 · Equal for Everyone
            </span>
            <h2 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#171717] sm:text-5xl">
              Meet your buddy &amp; start playing.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#525252] sm:text-base lg:mx-0">
              Drag Boy or Girl above, tap to pick who joins your dashboard, or jump into our full 50/50 setup screen to personalize your name, colour, class, pet, and secure Parent PIN.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={() => setView('setup')}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#171717] px-7 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#2c2c2b]"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => (onStartPlaying ? onStartPlaying() : onPreview())}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#f6f4f0] px-6 text-sm font-semibold text-[#171717] transition hover:-translate-y-0.5 hover:bg-[#ece9e2]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Play 3D Games</span>
              </button>
              {onOpenParentSignIn && (
                <button
                  type="button"
                  onClick={onOpenParentSignIn}
                  className="inline-flex h-12 items-center gap-1.5 rounded-full border border-black/10 bg-white px-5 text-sm font-semibold text-[#2c2c2b] transition hover:bg-[#fbfaf7]"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Parent PIN</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
