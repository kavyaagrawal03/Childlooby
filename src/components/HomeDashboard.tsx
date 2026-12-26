import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Coffee,
  FileText,
  Network,
  Play,
  Sparkles,
  Sprout,
  Star,
} from 'lucide-react';
import { ASSETS, getHeroCharacterLabel, getHeroCharacterSrc } from '@/src/lib/assets';
import { BADGE_DEFS, MASCOT_ACCESSORIES, MASCOT_OPTIONS } from '@/src/data/curriculum';
import { QUESTIONS_OF_THE_DAY } from '@/src/data/worldsData';
import { greetingForHour, t } from '@/src/lib/i18n';
import { todayKey } from '@/src/lib/db';
import { CountUp, GlassCard } from '@/src/components/UI';
import { FamilyArtBackdrop } from '@/src/components/FamilyArtBackdrop';
import type { AcademySubject, GenderOption, LittleBloomState, NavTab } from '@/src/types';

export function HomeDashboard({
  state,
  onNavigate,
  onOpenAcademySubject,
  onAnswerQotd,
  onChangeGender,
  onOpenOrbitView,
  onOpenExperience,
}: {
  state: LittleBloomState;
  onNavigate: (tab: NavTab) => void;
  onOpenAcademySubject: (subject: AcademySubject) => void;
  onAnswerQotd?: (date: string) => void;
  onChangeGender?: (gender: GenderOption) => void;
  onOpenOrbitView?: () => void;
  onOpenExperience?: (mode: 'orbit' | 'showcase' | 'sculpture' | 'welcome') => void;
}) {
  const [qotdMsg, setQotdMsg] = useState('');
  const [isMobileHero, setIsMobileHero] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );

  useEffect(() => {
    const onResize = () => setIsMobileHero(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const qotd = QUESTIONS_OF_THE_DAY[dayOfYear % QUESTIONS_OF_THE_DAY.length];
  const qotdDone = state.questionOfDayDate === todayKey();
  const lang = state.profile.language;
  const today = todayKey();
  const minutesToday = state.dailyMinutesByDate[today] ?? 0;
  const goalMinutes = state.profile.dailyMinutesGoal || 25;
  const goalPct = Math.min(100, Math.round((minutesToday / Math.max(1, goalMinutes)) * 100));
  const blockMinutes = state.settings.routineBlockMinutes || 5;
  const breakReminderDue = minutesToday >= (state.settings.breakReminderMinutes || 15);

  const mascotObj = MASCOT_OPTIONS.find((m) => m.id === state.profile.mascot) ?? MASCOT_OPTIONS[0];
  const equippedAcc = MASCOT_ACCESSORIES.find((a) => a.id === state.equippedAccessory) ?? MASCOT_ACCESSORIES[0];

  const totalCompleted =
    state.completedLessons.length +
    state.completedVideos.length +
    state.completedStories.length +
    state.completedWorksheets.length +
    state.completedDiagrams.length;

  const accuracy = useMemo(() => {
    if (state.quizAttempts.length === 0) return 0;
    const sum = state.quizAttempts.reduce((acc, q) => acc + (q.total > 0 ? q.score / q.total : 0), 0);
    return Math.round((sum / state.quizAttempts.length) * 100);
  }, [state.quizAttempts]);

  const weakTopicList = useMemo(
    () =>
      Object.entries(state.weakTopics)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3),
    [state.weakTopics],
  );

  const weekBars = useMemo(() => {
    const out: { label: string; minutes: number; date: string }[] = [];
    const now = new Date();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      out.push({ label: dayNames[d.getDay()], minutes: state.dailyMinutesByDate[key] ?? 0, date: key });
    }
    return out;
  }, [state.dailyMinutesByDate]);

  const maxWeekMin = Math.max(goalMinutes, ...weekBars.map((b) => b.minutes), 10);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const worlds = [
    { id: 'english', title: 'Alphabet Garden', titleHi: 'अक्षर बगीचा', desc: 'A–Z voice cards, phonics & CVC', img: ASSETS.worldAlphabetGarden, bg: '#dcf8ec', action: () => onOpenAcademySubject('english') },
    { id: 'maths', title: 'Number Kingdom', titleHi: 'संख्या राज्य', desc: 'Counting, clock, shopping & shapes', img: ASSETS.worldNumberKingdom, bg: '#fff6cc', action: () => onOpenAcademySubject('maths') },
    { id: 'science', title: 'Science Planet', titleHi: 'विज्ञान ग्रह', desc: 'Space, senses & safe experiments', img: ASSETS.worldSciencePlanet, bg: '#ede9fe', action: () => onOpenAcademySubject('science') },
    { id: 'reading', title: 'Reading Forest', titleHi: 'कहानी वन', desc: 'EN & HI read-aloud picture books', img: ASSETS.worldReadingForest, bg: '#dff0ff', action: () => onNavigate('library') },
    { id: 'creativity', title: 'Creativity Studio', titleHi: 'कला स्टूडियो', desc: 'Draw, connect dots & xylophone', img: ASSETS.worldCreativityStudio, bg: '#ffe4de', action: () => onOpenAcademySubject('creativity') },
    { id: 'discovery', title: 'Discovery World', titleHi: 'खोज संसार', desc: 'Hindi, India, computer & manners', img: '', bg: '#e0f2fe', action: () => onOpenAcademySubject('hindi') },
    { id: 'puzzle', title: 'Puzzle Island', titleHi: 'पहेली द्वीप', desc: '30 playful brain & memory games', img: '', bg: '#fef3c7', action: () => onNavigate('games') },
  ];

  const dailyRoutine = [
    { label: 'English & Phonics', mins: blockMinutes, done: state.completedLessons.some((id) => id.startsWith('alpha-')), action: () => onOpenAcademySubject('english') },
    { label: 'Hindi & Vocabulary', mins: blockMinutes, done: state.completedLessons.some((id) => id.startsWith('hi-')), action: () => onOpenAcademySubject('hindi') },
    { label: 'Maths & Practical Skills', mins: blockMinutes, done: state.completedLessons.includes('maths-apples'), action: () => onOpenAcademySubject('maths') },
    { label: 'Science & GK', mins: blockMinutes, done: state.completedDiagrams.length > 0 || state.completedLessons.some((id) => id.startsWith('gk-')), action: () => onOpenAcademySubject('science') },
    { label: 'Creativity & Life Skills', mins: blockMinutes, done: state.drawings.length > 0 || state.completedLessons.some((id) => id.startsWith('ls-')), action: () => onOpenAcademySubject('creativity') },
  ];

  const r = 68;
  const c = 2 * Math.PI * r;
  const arcLen = c * 0.72;
  const dashOffset = arcLen - (arcLen * goalPct) / 100;

  const isBoy = state.profile.gender === 'boy';
  const heroCharSrc = getHeroCharacterSrc(state.profile.gender);
  const favColor = state.profile.favoriteColor || (isBoy ? '#10b981' : '#a78bfa');

  return (
    <div className="space-y-6 pb-4">
      {/* Crisp Pure-White Family-Style Dashboard Hero (matching screenshot!) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[32px] border border-black/[0.07] bg-white px-5 py-9 shadow-[0_18px_50px_-30px_rgba(24,32,24,0.22)] sm:px-8 sm:py-11 dark:border-white/[0.1] dark:bg-white"
      >
        {/* Smiling animated Family cartoon characters on left & right edges */}
        <FamilyArtBackdrop
          scale={isMobileHero ? 0.42 : 0.68}
          topOffset={10}
          className={isMobileHero ? 'opacity-30' : 'opacity-95'}
        />

        {/* Soft center white halo so text, buttons & portrait stay ultra-crisp */}
        <div
          className="relative z-10 mx-auto flex max-w-xl flex-col items-center rounded-[32px] px-5 py-3 text-center"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.96) 56%, rgba(255,255,255,0) 100%)',
          }}
        >
          {/* Dynamic 3D Girl / Boy Portrait Badge (turns to Boy when Boy is selected!) */}
          <div className="pointer-events-auto relative mb-3.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('avatar')}
              className="group relative h-20 w-20 overflow-hidden rounded-full bg-[#fbfaf7] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.26)] ring-4 ring-white transition hover:scale-105 sm:h-24 sm:w-24"
              style={{ boxShadow: `0 12px 28px -10px rgba(0,0,0,0.25), 0 0 0 4px ${favColor}44` }}
              title={`Customise ${getHeroCharacterLabel(state.profile.gender)} in Avatar Studio`}
            >
              <img
                key={heroCharSrc}
                src={heroCharSrc}
                alt={isBoy ? 'Boy student character' : 'Girl student character'}
                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            </button>
            <motion.button
              type="button"
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.08 }}
              onClick={() => onNavigate('garden')}
              className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-black/5 bg-white text-lg shadow-md"
              title={`Visit ${mascotObj.name} in your Garden`}
            >
              <span>{mascotObj.emoji}</span>
              <span className="absolute -right-1 -top-1 text-[10px]">{equippedAcc.emoji}</span>
            </motion.button>
          </div>

          <div className="pointer-events-auto mb-2.5 flex flex-wrap items-center justify-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#171717]"
              style={{ backgroundColor: `${favColor}24` }}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: favColor }} />
              {state.profile.currentClass || state.profile.className} · {state.profile.age} yrs
            </span>
            {onChangeGender && (
              <div className="inline-flex items-center rounded-full border border-black/10 bg-[#f6f4f0] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeGender('girl')}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    !isBoy ? 'bg-[#171717] text-white' : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  Girl
                </button>
                <button
                  type="button"
                  onClick={() => onChangeGender('boy')}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    isBoy ? 'bg-emerald-600 text-white' : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  Boy
                </button>
              </div>
            )}
          </div>

          <h1 className="pointer-events-auto text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-[#2c2c2b] sm:text-5xl">
            {greetingForHour(lang)}, <span style={{ color: isBoy ? '#059669' : '#55447c' }}>{state.profile.name}.</span>
          </h1>
          <p className="pointer-events-auto mt-2.5 max-w-md text-sm font-medium leading-relaxed text-[#4f4e4b] sm:text-[15.5px]">
            {t(lang, 'tagline')} Explore lessons, play 50+ educational games, and grow with {mascotObj.name}.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAcademySubject('english')}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#171717] px-6 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:bg-[#2c2c2b]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{t(lang, 'continueLearning')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#f6f4f0] px-6 text-sm font-semibold text-[#171717] transition hover:-translate-y-0.5 hover:bg-[#ece9e2]"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: favColor }} />
              <span>Play 50+ Games</span>
            </button>
          </div>

          {(onOpenExperience || onOpenOrbitView) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[#525252]">
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-bold text-emerald-900 transition hover:bg-emerald-100"
              >
                <Sparkles className="h-3 w-3 text-emerald-600" />
                3D Games
              </button>
              <button
                type="button"
                onClick={() => (onOpenExperience ? onOpenExperience('orbit') : onOpenOrbitView?.())}
                className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/90 px-3 py-1 transition hover:bg-[#fbfaf7] hover:text-[#171717]"
              >
                <Sprout className="h-3 w-3 text-emerald-600" />
                3D Orbit
              </button>
              {onOpenExperience && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenExperience('showcase')}
                    className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/90 px-3 py-1 transition hover:bg-[#fbfaf7] hover:text-[#171717]"
                  >
                    <Star className="h-3 w-3 text-amber-500" />
                    3D Showcase
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenExperience('sculpture')}
                    className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/90 px-3 py-1 transition hover:bg-[#fbfaf7] hover:text-[#171717]"
                  >
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                    Liquid Magic
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Gentle Eye-Break Reminder Banner */}
      {breakReminderDue && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950 dark:bg-amber-950/35 dark:text-amber-100">
          <Coffee className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Wonderful focus, {state.profile.name}! Time for a gentle stretch, a sip of water, and resting your eyes for 2 minutes.
          </span>
        </div>
      )}

      {/* Corbel Pastel KPI Row + Dark Goal Gauge */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-4 lg:col-span-8">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[var(--r-lg)] p-5 shadow-sm" style={{ background: 'var(--tile-sky)', color: 'var(--tile-sky-ink)' }}>
            <div className="flex items-center justify-between text-xs font-semibold opacity-80">
              <span>{t(lang, 'starsEarned')}</span>
              <Star className="h-4 w-4 fill-current" style={{ color: 'var(--tile-sky-accent)' }} />
            </div>
            <div className="mt-2 font-display text-4xl font-semibold"><CountUp value={state.stars} /></div>
            <div className="mt-3 flex h-5 items-end gap-1 opacity-75">
              {[35, 55, 45, 70, 62, 85, Math.min(100, 30 + state.stars * 2)].map((h, i) => (
                <span key={i} className="flex-1 rounded-full" style={{ height: `${h}%`, backgroundColor: 'var(--tile-sky-accent)', opacity: 0.35 + i * 0.09 }} />
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-[var(--r-lg)] p-5 shadow-sm" style={{ background: 'var(--tile-mint)', color: 'var(--tile-mint-ink)' }}>
            <div className="flex items-center justify-between text-xs font-semibold opacity-80">
              <span>{t(lang, 'lessonsDone')}</span>
              <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--tile-mint-accent)' }} />
            </div>
            <div className="mt-2 font-display text-4xl font-semibold"><CountUp value={totalCompleted} /></div>
            <div className="mt-3 text-xs font-medium opacity-75">
              {state.gardenPlants.length} garden blooms · {state.completedStories.length} stories
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-[var(--r-lg)] p-5 shadow-sm" style={{ background: 'var(--tile-lemon)', color: 'var(--tile-lemon-ink)' }}>
            <div className="flex items-center justify-between text-xs font-semibold opacity-80">
              <span>{t(lang, 'minutesToday')}</span>
              <span className="tabular-nums font-bold">/ {goalMinutes}m</span>
            </div>
            <div className="mt-2 font-display text-4xl font-semibold"><CountUp value={minutesToday} suffix="m" /></div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/10">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${goalPct}%`, backgroundColor: 'var(--tile-lemon-accent)' }} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-[var(--r-lg)] p-5 shadow-sm" style={{ background: 'var(--tile-coral)', color: 'var(--tile-coral-ink)' }}>
            <div className="flex items-center justify-between text-xs font-semibold opacity-80">
              <span>{t(lang, 'quizAccuracy')}</span>
              <ClipboardCheck className="h-4 w-4" style={{ color: 'var(--tile-coral-accent)' }} />
            </div>
            <div className="mt-2 font-display text-4xl font-semibold">
              {state.quizAttempts.length === 0 ? '—' : <CountUp value={accuracy} suffix="%" />}
            </div>
            <div className="mt-3 text-xs font-medium opacity-75">
              {state.quizAttempts.length === 0 ? 'Try today’s mini quiz' : `${state.quizAttempts.length} quizzes done`}
            </div>
          </motion.div>
        </div>

        {/* Dark / Ocean Radial Daily Goal Gauge */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-between rounded-[var(--r-lg)] p-6 shadow-xl lg:col-span-4" style={{ background: 'var(--gauge-bg)', color: 'var(--gauge-ink)' }}>
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--gauge-muted)' }}>{t(lang, 'dailyGoal')}</span>
            <span className="text-xs font-bold tabular-nums">{goalMinutes} min</span>
          </div>
          <div className="relative my-2 flex h-44 w-44 items-center justify-center">
            <svg viewBox="0 0 180 180" className="h-full w-full -rotate-[220deg]">
              <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="14" strokeDasharray={`${arcLen} ${c}`} strokeLinecap="round" />
              <circle cx="90" cy="90" r={r} fill="none" stroke="#34d399" strokeWidth="14" strokeDasharray={`${arcLen} ${c}`} strokeDashoffset={dashOffset} strokeLinecap="round" className="transition-all duration-700" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-4xl font-semibold tabular-nums">{goalPct}%</span>
              <span className="text-xs" style={{ color: 'var(--gauge-muted)' }}>{minutesToday} of {goalMinutes}m</span>
            </div>
          </div>
          <button type="button" onClick={() => onNavigate('tests')} className="flex w-full items-center justify-center gap-2 rounded-full bg-white/12 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20">
            <span>Start Daily Mission</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      </div>

      {/* Smart Revision Recommendation Banner (from real missed quiz questions) */}
      {weakTopicList.length > 0 && (
        <GlassCard className="flex flex-wrap items-center justify-between gap-3 border-indigo-300/40 bg-indigo-50/50 dark:bg-indigo-950/20">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Gentle Revision Pick</div>
              <div className="text-xs text-[var(--ink-3)]">
                Let’s practice <strong className="capitalize">{weakTopicList[0][0]}</strong> together for 2 minutes!
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenAcademySubject(weakTopicList[0][0] as AcademySubject)}
            className="rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
          >
            Practice Now →
          </button>
        </GlassCard>
      )}

      {/* Super-App Feature Strip: 20 Worlds · 50 Games · Safety · Avatar Studio */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('worlds')}
          className="flex items-center justify-between rounded-3xl border border-indigo-200/80 bg-[#ede9fe] p-4 text-left text-[#231f42] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">20 Sections</div>
            <div className="font-display text-xl font-medium">Explore All Worlds</div>
            <div className="text-xs opacity-75">UKG to Class 3 Paths</div>
          </div>
          <span className="text-3xl">🌍</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('games')}
          className="flex items-center justify-between rounded-3xl border border-emerald-200/80 bg-[#dcf8ec] p-4 text-left text-[#16362b] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">Arcade</div>
            <div className="font-display text-xl font-medium">50 Mini-Games</div>
            <div className="text-xs opacity-75">Multiplication, Chef, Safari & More</div>
          </div>
          <span className="text-3xl">🎮</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('safety')}
          className="flex items-center justify-between rounded-3xl border border-rose-200/80 bg-[#ffe4de] p-4 text-left text-[#4a1c17] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">Life Safety</div>
            <div className="font-display text-xl font-medium">My Safety World</div>
            <div className="text-xs opacity-75">Body Safety, Road & Online</div>
          </div>
          <span className="text-3xl">🛡️</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('avatar')}
          className="flex items-center justify-between rounded-3xl border border-amber-200/80 bg-[#fff6cc] p-4 text-left text-[#3f3108] transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">Customise</div>
            <div className="font-display text-xl font-medium">3D Avatar Studio</div>
            <div className="text-xs opacity-75">Hair, Outfits, Hats & Pet</div>
          </div>
          <span className="text-3xl">🧑‍🚀</span>
        </button>
      </div>

      {/* Question of the Day */}
      <GlassCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Question of the Day
            </div>
            <h2 className="font-display text-xl font-medium text-[var(--ink)]">{qotd.q}</h2>
          </div>
          {qotdDone && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5" /> Answered today
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {qotd.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                if (idx === qotd.answer) {
                  setQotdMsg(`Wonderful! ${qotd.fun}`);
                  onAnswerQotd?.(todayKey());
                } else {
                  setQotdMsg('Nice try! Give another choice a tap.');
                }
              }}
              className="rounded-full border border-[var(--line)] bg-white/85 px-4 py-2 text-xs font-bold text-[#182018] transition hover:-translate-y-0.5 hover:bg-white"
            >
              {opt}
            </button>
          ))}
        </div>
        {qotdMsg && <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{qotdMsg}</p>}
      </GlassCard>

      {/* 7 Learning Worlds Map */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{t(lang, 'exploreWorlds')}</h2>
          <button type="button" onClick={() => onNavigate('worlds')} className="text-xs font-bold text-[var(--ink-3)] hover:text-[var(--ink)]">
            All 8 Academies →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {worlds.map((world, idx) => (
            <motion.button
              key={world.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.03 }}
              onClick={world.action}
              className="lb-glass group overflow-hidden rounded-[var(--r-lg)] p-2 text-left transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-28 w-full overflow-hidden rounded-[calc(var(--r-lg)-6px)]" style={{ backgroundColor: world.bg }}>
                {world.img ? (
                  <img src={world.img} alt={world.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                ) : world.id === 'discovery' ? (
                  <div className="flex h-full items-center justify-center gap-3 text-4xl">🇮🇳 💻 🦚</div>
                ) : (
                  <div className="flex h-full items-center justify-center gap-3 text-4xl">🏝️ 🧩 🏆</div>
                )}
              </div>
              <div className="flex items-center justify-between px-2 pb-1.5 pt-2.5">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-medium text-[var(--ink)]">
                    {lang === 'hi' ? world.titleHi : world.title}
                  </h3>
                  <p className="truncate text-[11px] text-[var(--ink-3)]">{world.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Weekly Rhythm Chart + 5 × 5-min Productive Routine */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-medium text-[var(--ink)]">{t(lang, 'weeklyActivity')}</h2>
              <p className="text-xs text-[var(--ink-3)]">Real learning minutes saved offline</p>
            </div>
            <span className="text-xs font-bold tabular-nums text-[var(--ink-2)]">Goal: {goalMinutes}m/day</span>
          </div>

          <div className="mt-6 flex h-44 items-end gap-2.5 px-1 sm:gap-4">
            {weekBars.map((bar, i) => {
              const pct = Math.max(8, Math.round((bar.minutes / maxWeekMin) * 100));
              const isToday = bar.date === today;
              const isHover = hoveredBar === i;
              return (
                <div key={bar.date} onMouseEnter={() => setHoveredBar(i)} onMouseLeave={() => setHoveredBar(null)} className="flex flex-1 flex-col items-center gap-2">
                  <div className="relative flex h-36 w-full items-end justify-center rounded-2xl bg-black/[0.03] p-1 dark:bg-white/[0.04]">
                    {(isHover || (isToday && hoveredBar === null)) && (
                      <div className="absolute -top-7 rounded-lg bg-[var(--dock)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--dock-ink)] shadow">
                        {bar.minutes}m
                      </div>
                    )}
                    <div className="w-full rounded-xl transition-all duration-300" style={{ height: `${pct}%`, background: isToday || isHover ? 'linear-gradient(180deg,#10b981 0%,#6366f1 100%)' : 'rgba(16,185,129,0.34)' }} />
                  </div>
                  <span className={`text-xs font-semibold ${isToday ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'}`}>{bar.label}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-5">
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">{t(lang, 'todaysPlan')}</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-3)]">5 balanced {blockMinutes}-min blocks · Pause & stretch anytime</p>
          <div className="mt-4 space-y-2">
            {dailyRoutine.map((step) => (
              <button key={step.label} type="button" onClick={step.action} className="flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-white/55 px-3.5 py-2.5 text-left transition hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className={`h-4 w-4 shrink-0 ${step.done ? 'text-emerald-600' : 'text-[var(--ink-soft)]'}`} />
                  <span className={`text-sm font-semibold ${step.done ? 'text-[var(--ink-3)] line-through' : 'text-[var(--ink)]'}`}>{step.label}</span>
                </div>
                <span className="text-xs font-bold tabular-nums text-[var(--ink-3)]">{step.mins}m</span>
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Quick Tools + Badges */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-3 gap-3 lg:col-span-5">
          <GlassCard onClick={() => onNavigate('diagrams')} className="p-4">
            <Network className="h-5 w-5 text-emerald-600" />
            <div className="mt-2 text-sm font-bold text-[var(--ink)]">Diagrams</div>
            <div className="text-[11px] text-[var(--ink-3)]">Tappable visuals</div>
          </GlassCard>
          <GlassCard onClick={() => onNavigate('worksheets')} className="p-4">
            <FileText className="h-5 w-5 text-indigo-600" />
            <div className="mt-2 text-sm font-bold text-[var(--ink)]">Worksheets</div>
            <div className="text-[11px] text-[var(--ink-3)]">Print & PDF</div>
          </GlassCard>
          <GlassCard onClick={() => onNavigate('garden')} className="p-4">
            <Award className="h-5 w-5 text-amber-600" />
            <div className="mt-2 text-sm font-bold text-[var(--ink)]">Certificates</div>
            <div className="text-[11px] text-[var(--ink-3)]">Garden & awards</div>
          </GlassCard>
        </div>

        <GlassCard className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[var(--ink)]">
              <Award className="h-5 w-5 text-amber-500" /> {t(lang, 'badgesTitle')}
            </h2>
            <span className="text-xs font-bold tabular-nums text-[var(--ink-3)]">{state.badges.length} / {BADGE_DEFS.length}</span>
          </div>
          <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
            {BADGE_DEFS.map((b) => {
              const unlocked = state.badges.includes(b.id);
              return (
                <div key={b.id} title={b.desc} className={`flex w-24 shrink-0 flex-col items-center rounded-2xl border p-2.5 text-center ${unlocked ? 'border-amber-300/60 bg-amber-50/70 dark:bg-amber-900/20' : 'border-[var(--line)] opacity-45 grayscale'}`}>
                  <span className="text-2xl">{b.emoji}</span>
                  <span className="mt-1 text-[11px] font-bold leading-tight text-[var(--ink)]">{lang === 'hi' ? b.titleHi : b.title}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Interactive 3D & Art Experience Gallery */}
      {onOpenExperience && (
        <section className="space-y-3">
          <div className="flex items-end justify-between px-1">
            <div>
              <h2 className="font-display text-2xl font-medium text-[var(--ink)]">
                {lang === 'hi' ? '3D और आर्ट अनुभव' : 'Interactive 3D & Art Studio'}
              </h2>
              <p className="text-xs text-[var(--ink-3)]">
                Open every interactive LittleBloom stage anytime
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                id: 'welcome' as const,
                title: 'Family Welcome',
                desc: 'Animated smiling character hero & 50/50 setup',
                img: heroCharSrc,
                bg: '#fbfaf7',
              },
              {
                id: 'orbit' as const,
                title: '3D Orbit Ring',
                desc: 'Spinning curved glass cards around your character',
                img: ASSETS.orbitCardMaths,
                bg: '#eef2ff',
              },
              {
                id: 'showcase' as const,
                title: '3D Drag Showcase',
                desc: 'Drag and tilt your interactive 3D world stage',
                img: ASSETS.orbitCardReading,
                bg: '#ecfdf5',
              },
              {
                id: 'sculpture' as const,
                title: 'Liquid Particle Magic',
                desc: 'Brush the picture into flowing liquid particles',
                img: ASSETS.welcomeHeroKid,
                bg: '#fef9c3',
              },
            ].map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenExperience(item.id)}
                className="group overflow-hidden rounded-[22px] border border-[var(--line)] bg-white p-2.5 text-left shadow-sm transition hover:shadow-md dark:bg-white/[0.04]"
              >
                <div className="relative h-28 overflow-hidden rounded-[16px]" style={{ background: item.bg }}>
                  <img
                    src={item.img}
                    alt={item.title}
                    className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex items-center justify-between px-1.5 pb-1 pt-2.5">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-semibold text-[var(--ink)]">
                      {item.title}
                    </h3>
                    <p className="truncate text-[11px] text-[var(--ink-3)]">{item.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-3)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
