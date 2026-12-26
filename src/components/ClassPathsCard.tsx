import { useState } from 'react';
import { CheckCircle2, GraduationCap, Lightbulb, Volume2 } from 'lucide-react';
import { playSuccessChime, playTryAgainTone, speakText } from '@/src/lib/audio';
import { GlassCard } from '@/src/components/UI';
import type { AcademySubject, ClassLevel, LittleBloomState } from '@/src/types';

interface PathLesson {
  id: string;
  subject: AcademySubject;
  topic: string;
  emoji: string;
  title: string;
  summary: string;
  example: string;
  question: string;
  options: string[];
  answer: number;
  hint: string;
}

const CLASS_CURRICULUM: Record<ClassLevel, PathLesson[]> = {
  UKG: [
    {
      id: 'ukg-math-groups',
      subject: 'maths',
      topic: 'Equal Groups',
      emoji: '🍎',
      title: 'Multiplication Fun (Equal Groups)',
      summary: 'Count 2 plates with 2 apples on each plate!',
      example: '2 plates × 2 apples = 2 + 2 = 4 apples',
      question: 'If there are 2 baskets with 3 mangoes each, how many mangoes?',
      options: ['6 mangoes', '4 mangoes', '5 mangoes'],
      answer: 0,
      hint: 'Count 3 + 3 on your fingers!',
    },
    {
      id: 'ukg-math-share',
      subject: 'maths',
      topic: 'Equal Sharing',
      emoji: '🍪',
      title: 'Division Fun (Fair Sharing)',
      summary: 'Share cookies equally between two happy friends.',
      example: '4 cookies shared by 2 friends = 2 cookies each',
      question: 'Share 6 strawberries equally between 2 friends:',
      options: ['3 each', '2 each', '4 each'],
      answer: 0,
      hint: 'Give one to each friend until none are left!',
    },
    {
      id: 'ukg-eng-opposites',
      subject: 'english',
      topic: 'Opposites',
      emoji: '🌞',
      title: 'Simple Opposites',
      summary: 'Words that mean the exact opposite help us describe our world.',
      example: 'Day ↔ Night · Big ↔ Small · Hot ↔ Cold',
      question: 'What is the opposite of "Big"?',
      options: ['Small', 'Tall', 'Blue'],
      answer: 0,
      hint: 'Think of an elephant and a tiny ant!',
    },
    {
      id: 'ukg-hi-swar',
      subject: 'hindi',
      topic: 'स्वर व व्यंजन',
      emoji: '🪷',
      title: 'स्वर पहचानें (Vowels)',
      summary: 'अ से अनार, आ से आम — बोलकर अभ्यास करें।',
      example: 'अ · आ · इ · ई · उ · ऊ',
      question: '"आम" किस अक्षर से शुरू होता है?',
      options: ['आ', 'क', 'म'],
      answer: 0,
      hint: 'लंबी "आ" की आवाज़ सुनें!',
    },
  ],
  'Class 1': [
    {
      id: 'c1-math-tables',
      subject: 'maths',
      topic: 'Tables & Add/Sub',
      emoji: '✖️',
      title: 'Skip Counting & Table of 2',
      summary: 'Jumping by 2s makes multiplication super easy!',
      example: '2, 4, 6, 8, 10 — so 2 × 4 = 8',
      question: 'What is 2 × 5?',
      options: ['10', '7', '12'],
      answer: 0,
      hint: 'Count 2 five times: 2, 4, 6, 8, ...',
    },
    {
      id: 'c1-math-half',
      subject: 'maths',
      topic: 'Fractions Intro',
      emoji: '🍕',
      title: 'One Half (1/2) & Shapes',
      summary: 'Cutting one whole roti or pizza into 2 equal pieces gives halves.',
      example: '1 whole = 2 equal halves (1/2 + 1/2)',
      question: 'A pizza is cut into 2 equal slices. Each slice is:',
      options: ['One half (1/2)', 'One whole', 'Three parts'],
      answer: 0,
      hint: 'Two equal parts = half!',
    },
    {
      id: 'c1-eng-nouns',
      subject: 'english',
      topic: 'Nouns & Articles',
      emoji: '📘',
      title: 'Naming Words & A / An',
      summary: 'Nouns name people, places, animals, or things. Use "an" before vowels!',
      example: 'a ball · an apple · an umbrella',
      question: 'Choose the right word: "I ate ___ orange."',
      options: ['an', 'a', 'the two'],
      answer: 0,
      hint: 'Orange starts with the vowel sound "o"!',
    },
    {
      id: 'c1-hi-matra',
      subject: 'hindi',
      topic: 'मात्राएँ व संज्ञा',
      emoji: '✨',
      title: 'आ (ा) और इ (ि) मात्राएँ',
      summary: 'मात्राएँ व्यंजन के साथ जुड़कर नए शब्द बनाती हैं।',
      example: 'क + ा + म = काम · द + ि + न = दिन',
      question: '"क + ा + र" मिलाकर क्या बनेगा?',
      options: ['कार', 'कर', 'किरा'],
      answer: 0,
      hint: 'क में आ की मात्रा लगाएं!',
    },
  ],
  'Class 2': [
    {
      id: 'c2-math-mul',
      subject: 'maths',
      topic: 'Tables 2–5 & Time',
      emoji: '🧮',
      title: 'Multiplication Tables & Clock',
      summary: 'Practice tables of 3, 4, and 5 plus reading half-past on a clock.',
      example: '3 × 4 = 12 · Short hand between 3 & 4 = 3:30',
      question: 'What is 4 × 3?',
      options: ['12', '7', '16'],
      answer: 0,
      hint: 'Add 4 + 4 + 4!',
    },
    {
      id: 'c2-math-div',
      subject: 'maths',
      topic: 'Simple Division',
      emoji: '🧁',
      title: 'Simple Division & Money ₹',
      summary: 'Division splits numbers into equal groups. ₹10 + ₹5 = ₹15.',
      example: '12 ÷ 3 = 4 because 3 × 4 = 12',
      question: 'What is 10 ÷ 2?',
      options: ['5', '4', '8'],
      answer: 0,
      hint: 'How many 2s fit inside 10?',
    },
    {
      id: 'c2-eng-verbs',
      subject: 'english',
      topic: 'Verbs & Plurals',
      emoji: '🏃',
      title: 'Action Words & Singular/Plural',
      summary: 'Verbs show action (run, jump). Plurals name more than one!',
      example: '1 book → 2 books · 1 box → 2 boxes',
      question: 'Which word is a verb (action word)?',
      options: ['Jump', 'Chair', 'Blue'],
      answer: 0,
      hint: 'Which one can you DO with your body?',
    },
    {
      id: 'c2-hi-grammar',
      subject: 'hindi',
      topic: 'बारहखड़ी व विलोम',
      emoji: '📖',
      title: 'बारहखड़ी व विलोम शब्द',
      summary: 'क से कः तक मात्रा अभ्यास और उल्टे अर्थ वाले शब्द।',
      example: 'दिन ↔ रात · बड़ा ↔ छोटा · ऊपर ↔ नीचे',
      question: '"सच्चा" का विलोम (opposite) शब्द क्या है?',
      options: ['झूठा', 'अच्छा', 'मीठा'],
      answer: 0,
      hint: 'जो सच न बोले उसे क्या कहते हैं?',
    },
  ],
  'Class 3': [
    {
      id: 'c3-math-frac',
      subject: 'maths',
      topic: 'Fractions & Word Problems',
      emoji: '🥧',
      title: 'Fractions (1/2, 1/3, 1/4) & Carry/Borrow',
      summary: 'Understand quarters and solve everyday ₹ shopping & distance problems.',
      example: '4 equal slices → 1 slice is 1/4 (one quarter)',
      question: 'Riya has 3 boxes with 6 pencils each. How many pencils?',
      options: ['18 pencils', '9 pencils', '15 pencils'],
      answer: 0,
      hint: 'Multiply 3 × 6!',
    },
    {
      id: 'c3-math-div-wp',
      subject: 'maths',
      topic: 'Division Word Problems',
      emoji: '🚦',
      title: 'Division & Time Mastery',
      summary: 'Use division to share fairly and check answers using multiplication.',
      example: '24 ÷ 4 = 6 (check: 6 × 4 = 24)',
      question: 'If 20 laddoos are shared equally among 5 kids, each gets:',
      options: ['4 laddoos', '5 laddoos', '3 laddoos'],
      answer: 0,
      hint: 'Think: 5 × ? = 20',
    },
    {
      id: 'c3-eng-adj',
      subject: 'english',
      topic: 'Pronouns & Adjectives',
      emoji: '📝',
      title: 'Pronouns & Describing Words',
      summary: 'Pronouns replace nouns (he, she, they). Adjectives describe nouns (bright, kind).',
      example: 'A bright sunflower · She loves reading books.',
      question: 'Find the adjective: "The brave puppy helped the kitten."',
      options: ['brave', 'puppy', 'kitten'],
      answer: 0,
      hint: 'Which word describes the puppy?',
    },
    {
      id: 'c3-hi-grammar',
      subject: 'hindi',
      topic: 'संज्ञा, सर्वनाम व पर्यायवाची',
      emoji: '🌺',
      title: 'सर्वनाम, क्रिया व पर्यायवाची',
      summary: 'समान अर्थ वाले शब्दों को पर्यायवाची कहते हैं।',
      example: 'सूरज = सूर्य, रवि · जल = पानी, नीर',
      question: '"जल" का पर्यायवाची शब्द कौन सा है?',
      options: ['पानी', 'आग', 'पेड़'],
      answer: 0,
      hint: 'जिसे हम रोज़ पीते हैं!',
    },
  ],
};

export function ClassPathsCard({
  state,
  onMarkLessonDone,
  onRecordMistake,
}: {
  state: LittleBloomState;
  onMarkLessonDone: (id: string, subj: AcademySubject, title: string, stars?: number, mins?: number) => void;
  onRecordMistake: (subject: string) => void;
}) {
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(state.profile.currentClass || 'UKG');
  const [openHint, setOpenHint] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const muted = state.settings.soundMuted;

  const lessons = CLASS_CURRICULUM[selectedClass];

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            <GraduationCap className="h-3.5 w-3.5" /> Class-Wise Curriculum Paths
          </div>
          <h2 className="font-display text-2xl font-medium text-[var(--ink)]">
            {selectedClass} Learning Path — Maths, English &amp; Hindi
          </h2>
          <p className="text-xs text-[var(--ink-3)]">
            Choose any class level freely: equal groups &amp; sharing in UKG, tables, fractions &amp; grammar up to Class 3.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['UKG', 'Class 1', 'Class 2', 'Class 3'] as ClassLevel[]).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setSelectedClass(cls)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedClass === cls
                  ? 'bg-[#55447c] text-white shadow-sm'
                  : 'border border-[var(--line)] bg-white/85 text-[#182018]'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {lessons.map((lesson) => {
          const done = state.completedLessons.includes(lesson.id);
          const fb = feedback[lesson.id];
          return (
            <div
              key={lesson.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--line)] bg-white/70 p-4 dark:bg-white/[0.04]"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{lesson.emoji}</span>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                        {lesson.subject} · {lesson.topic}
                      </div>
                      <h3 className="font-display text-lg font-medium text-[var(--ink)]">{lesson.title}</h3>
                    </div>
                  </div>
                  {done && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                </div>
                <p className="text-xs text-[var(--ink-2)]">{lesson.summary}</p>
                <div className="rounded-xl bg-black/[0.04] px-3 py-1.5 text-xs font-bold text-[var(--ink)] dark:bg-white/[0.08]">
                  {lesson.example}
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <p className="text-xs font-bold text-[var(--ink)]">{lesson.question}</p>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => speakText(`${lesson.title}. ${lesson.question}`, lesson.subject === 'hindi' ? 'hi' : 'en', { muted })}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#182018] shadow-sm"
                      aria-label="Listen"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenHint(openHint === lesson.id ? null : lesson.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900"
                    >
                      <Lightbulb className="h-3 w-3" /> Hint
                    </button>
                  </div>
                </div>
                {openHint === lesson.id && (
                  <p className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950">
                    {lesson.hint}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1.5">
                  {lesson.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (idx === lesson.answer) {
                          playSuccessChime(muted);
                          setFeedback((prev) => ({ ...prev, [lesson.id]: { ok: true, msg: `Awesome! ${opt} is right ⭐` } }));
                          onMarkLessonDone(lesson.id, lesson.subject, `${selectedClass}: ${lesson.title}`, 3, 2);
                        } else {
                          playTryAgainTone(muted);
                          onRecordMistake(lesson.subject);
                          setFeedback((prev) => ({ ...prev, [lesson.id]: { ok: false, msg: `Try again! Hint: ${lesson.hint}` } }));
                        }
                      }}
                      className="rounded-xl border border-[var(--line)] bg-white px-2 py-2 text-[11px] font-bold text-[#182018] transition hover:bg-emerald-50"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {fb && (
                  <p className={`text-[11px] font-bold ${fb.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                    {fb.msg}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
