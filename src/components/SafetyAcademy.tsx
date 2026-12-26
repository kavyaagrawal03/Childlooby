import { useState } from 'react';
import { CheckCircle2, HeartHandshake, PhoneCall, ShieldCheck, Volume2 } from 'lucide-react';
import { playGentlePop, playSuccessChime, playTryAgainTone, speakText } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { LittleBloomState } from '@/src/types';

const SAFETY_LESSONS = [
  {
    id: 'safe-touch',
    title: 'Good Touch & Bad Touch',
    emoji: '🤗',
    color: '#dcf8ec',
    summary: 'A good touch makes you feel warm, loved, and safe — like a hug from Mum, Dad, or a gentle high-five from a friend.',
    rule: 'If any touch makes you feel uncomfortable, scared, or confused, that is NOT okay. Your body belongs to YOU.',
  },
  {
    id: 'safe-private',
    title: 'Private Body Parts Rule',
    emoji: '🛡️',
    color: '#ede9fe',
    summary: 'The parts of your body covered by your swimsuit or underwear are PRIVATE.',
    rule: 'No one should look at, touch, or take photos of your private parts — except Mum, Dad, or a doctor WITH Mum or Dad right there.',
  },
  {
    id: 'safe-no',
    title: 'Say NO, Move Away, Tell!',
    emoji: '✋',
    color: '#ffe4de',
    summary: 'You are always allowed to say "NO!" loudly — even to someone older or someone you know.',
    rule: 'Step 1: Say NO!  Step 2: Move away to a safe place.  Step 3: Tell a trusted adult right away!',
  },
  {
    id: 'safe-secrets',
    title: 'Safe vs Unsafe Secrets',
    emoji: '🤫',
    color: '#fff6cc',
    summary: 'Safe secrets are happy surprises like a birthday cake or gift that come out soon.',
    rule: 'An UNSAFE secret makes you feel worried or asks you to hide an uncomfortable touch. NEVER keep unsafe secrets!',
  },
  {
    id: 'safe-fault',
    title: 'It Is NEVER Your Fault',
    emoji: '💛',
    color: '#dff0ff',
    summary: 'If someone ever crosses your boundaries or asks you to do something uncomfortable, you did NOTHING wrong.',
    rule: 'You are brave for speaking up. Keep telling a trusted adult until someone listens and helps you.',
  },
  {
    id: 'safe-online',
    title: 'Online Privacy & Strangers',
    emoji: '🔒',
    color: '#dcf8ec',
    summary: 'On phones and tablets, never share your real name, home address, school name, photos, or passwords.',
    rule: 'In parks or malls, never walk away with strangers or accept gifts without asking your trusted adult.',
  },
  {
    id: 'safe-road',
    title: 'Road, Fire & Emergency Safety',
    emoji: '🚦',
    color: '#ffe4de',
    summary: 'Hold a grown-up’s hand when crossing roads. Stop on RED, look carefully on YELLOW, walk on GREEN.',
    rule: 'Never play with matches, stoves, or plugs. In an emergency, move away and call a trusted adult immediately.',
  },
  {
    id: 'safe-bullying',
    title: 'Kindness, Boundaries & Respect',
    emoji: '🤝',
    color: '#ede9fe',
    summary: 'Respect other people’s "NO" too! Never push, tease, or exclude friends at school or the playground.',
    rule: 'If someone bullies you or hurts your feelings, walk away calmly and tell your teacher or parents.',
  },
];

const SAFETY_QUIZ = [
  {
    q: 'If a touch makes you feel uncomfortable, what should you do?',
    opts: ['Say NO, move away, and tell a trusted adult', 'Keep it a secret', 'Stay quiet alone'],
    ans: 0,
  },
  {
    q: 'Who should see your passwords or home address online?',
    opts: ['Only Mum & Dad (never strangers!)', 'Anyone in a game', 'A stranger on a phone'],
    ans: 0,
  },
  {
    q: 'When someone crosses your body boundaries, whose fault is it?',
    opts: ['NEVER your fault — always tell a trusted adult', 'Your fault'],
    ans: 0,
  },
];

export function SafetyAcademy({
  state,
  onCompleteLesson,
}: {
  state: LittleBloomState;
  onCompleteLesson: (id: string, title: string) => void;
}) {
  const muted = state.settings.soundMuted;
  const [qIdx, setQIdx] = useState(0);
  const [qMsg, setQMsg] = useState('');
  const quiz = SAFETY_QUIZ[qIdx % SAFETY_QUIZ.length];

  return (
    <div className="space-y-6">
      {/* Warm Reassuring Hero Banner */}
      <div className="rounded-[28px] bg-gradient-to-r from-[#dcf8ec] via-[#ede9fe] to-[#fff6cc] p-6 text-[#182018] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" /> My Safety World · Gentle &amp; Age-Appropriate
            </div>
            <h1 className="mt-2 font-display text-3xl font-medium">
              Your Body, Your Voice, Your Safety
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#526055]">
              Learn simple, empowering safety rules about good touch &amp; bad touch, private parts, safe secrets, road rules, online privacy, and kindness.
            </p>
          </div>
          <button
            type="button"
            onClick={() => speakText('Your body belongs to you. Always say no, move away, and tell a trusted adult if anything feels unsafe. It is never your fault.', 'en', { muted })}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#182018] px-5 py-2.5 text-xs font-bold text-white"
          >
            <Volume2 className="h-4 w-4" /> Listen to Safety Promise
          </button>
        </div>
      </div>

      {/* Interactive Safety Lesson Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SAFETY_LESSONS.map((lesson) => {
          const done = state.completedLessons.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              className="flex flex-col justify-between gap-3 rounded-[24px] border border-black/[0.06] p-5 text-[#182018] shadow-sm"
              style={{ backgroundColor: lesson.color }}
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-4xl">{lesson.emoji}</span>
                  {done && <CheckCircle2 className="h-5 w-5 text-emerald-700" />}
                </div>
                <h2 className="mt-2 font-display text-xl font-medium">{lesson.title}</h2>
                <p className="mt-1 text-sm leading-relaxed opacity-85">{lesson.summary}</p>
                <p className="mt-2 rounded-2xl bg-white/75 px-3.5 py-2 text-xs font-bold leading-relaxed">
                  {lesson.rule}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playGentlePop(muted);
                    speakText(`${lesson.title}. ${lesson.summary} ${lesson.rule}`, 'en', { muted });
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white/90 py-2 text-xs font-bold text-[#182018]"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Read Aloud
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSuccessChime(muted);
                    onCompleteLesson(lesson.id, `Safety: ${lesson.title}`);
                  }}
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-[#182018] py-2 text-xs font-bold text-white"
                >
                  {done ? 'Learned ✓' : 'I Understand +2⭐'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trusted Adults Help Screen + Safety Quiz */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="space-y-3 lg:col-span-5">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-xl font-medium text-[var(--ink)]">My Trusted Adults Circle</h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-2)]">
            If you ever feel scared, confused, or uncomfortable, tell one of these safe grown-ups right away. If the first adult doesn’t listen, keep telling until someone helps you!
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {['👩 Mum', '👨 Dad', '👵 Grandparents', '👩‍🏫 School Teacher'].map((who) => (
              <div key={who} className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-emerald-950">
                {who}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-sky-50 px-3.5 py-2.5 text-xs font-bold text-sky-950">
            <PhoneCall className="h-4 w-4 shrink-0 text-sky-700" />
            <span>Child Helpline (India): 1098 · Emergency: 112 (with an adult)</span>
          </div>
        </GlassCard>

        <GlassCard className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">Body Safety Quick Quiz</h2>
          <p className="text-base font-semibold text-[var(--ink)]">{quiz.q}</p>
          <div className="grid grid-cols-1 gap-2.5">
            {quiz.opts.map((o, idx) => (
              <button
                key={o}
                type="button"
                onClick={() => {
                  if (idx === quiz.ans) {
                    playSuccessChime(muted);
                    setQMsg('Smart, brave choice! You learned an important safety rule ⭐');
                    onCompleteLesson(`safe-quiz-${qIdx}`, 'Safety Quiz');
                    setTimeout(() => {
                      setQMsg('');
                      setQIdx((i) => i + 1);
                    }, 1200);
                  } else {
                    playTryAgainTone(muted);
                    setQMsg('Remember: never keep unsafe secrets — tell a trusted adult!');
                  }
                }}
                className="rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 text-left text-sm font-bold text-[#182018] transition hover:bg-white"
              >
                {o}
              </button>
            ))}
          </div>
          {qMsg && <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{qMsg}</p>}
        </GlassCard>
      </div>
    </div>
  );
}
