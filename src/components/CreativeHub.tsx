import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Calendar,
  Heart,
  MapPin,
  Mic,
  NotebookPen,
  Palette,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { ROOM_DECOR_ITEMS, TREASURE_ITEMS } from '@/src/data/worldsData';
import { playGentlePop, playSuccessChime, speakText } from '@/src/lib/audio';
import { GlassCard, PillTabs } from '@/src/components/UI';
import type {
  Language,
  LittleBloomState,
  NoteEntry,
  PetState,
  SavedStory,
  VocabEntry,
} from '@/src/types';

type StudioTab = 'pet' | 'room' | 'island' | 'colouring' | 'stories' | 'notebook' | 'speaking' | 'calendar';

const SWATCHES = ['#ffb8d2', '#a78bfa', '#6ee7b7', '#fde047', '#93c5fd', '#fb923c', '#f472b6', '#ffffff'];

export function CreativeHub({
  state,
  onUpdatePet,
  onUnlockDecor,
  onToggleDecor,
  onAddStory,
  onDeleteStory,
  onAddVocab,
  onDeleteVocab,
  onAddNote,
  onDeleteNote,
}: {
  state: LittleBloomState;
  onUpdatePet: (pet: Partial<PetState>) => void;
  onUnlockDecor: (id: string, cost: number) => void;
  onToggleDecor: (id: string) => void;
  onAddStory: (story: Omit<SavedStory, 'id' | 'createdAt'>) => void;
  onDeleteStory: (id: string) => void;
  onAddVocab: (entry: Omit<VocabEntry, 'id' | 'createdAt'>) => void;
  onDeleteVocab: (id: string) => void;
  onAddNote: (note: Omit<NoteEntry, 'id' | 'createdAt'>) => void;
  onDeleteNote: (id: string) => void;
}) {
  const [tab, setTab] = useState<StudioTab>('pet');
  const muted = state.settings.soundMuted;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">
            Interactive Studio & Rooms
          </h1>
          <p className="text-sm text-[var(--ink-3)]">
            Virtual pet, room decor, adventure island map, colouring book, stories, notebooks & speaking practice.
          </p>
        </div>
      </div>

      <PillTabs
        items={[
          { id: 'pet', label: 'Pet' },
          { id: 'room', label: 'My Room' },
          { id: 'island', label: 'Island Map' },
          { id: 'colouring', label: 'Colouring' },
          { id: 'stories', label: 'Story Maker' },
          { id: 'notebook', label: 'Notebooks' },
          { id: 'speaking', label: 'Speaking' },
          { id: 'calendar', label: 'Calendar' },
        ]}
        value={tab}
        onChange={setTab}
        layoutId="studio-tabs"
      />

      {tab === 'pet' && (
        <VirtualPetRoom pet={state.pet} muted={muted} onUpdatePet={onUpdatePet} />
      )}
      {tab === 'room' && (
        <RoomDecorator
          stars={state.stars}
          unlocked={state.unlockedRoomDecor}
          placed={state.placedRoomDecor}
          muted={muted}
          onUnlock={onUnlockDecor}
          onToggle={onToggleDecor}
        />
      )}
      {tab === 'island' && (
        <AdventureIslandMap stars={state.stars} treasures={state.treasures} muted={muted} />
      )}
      {tab === 'colouring' && <DigitalColouringBook muted={muted} />}
      {tab === 'stories' && (
        <StoryCreatorPanel
          stories={state.createdStories}
          muted={muted}
          onAdd={onAddStory}
          onDelete={onDeleteStory}
        />
      )}
      {tab === 'notebook' && (
        <NotebooksPanel
          vocab={state.vocabNotebook}
          notes={state.digitalNotes}
          muted={muted}
          onAddVocab={onAddVocab}
          onDeleteVocab={onDeleteVocab}
          onAddNote={onAddNote}
          onDeleteNote={onDeleteNote}
        />
      )}
      {tab === 'speaking' && <SpeakingRecorderPanel childName={state.profile.name} />}
      {tab === 'calendar' && (
        <LearningCalendarPanel
          dailyMinutesByDate={state.dailyMinutesByDate}
          drawings={state.drawings}
          stories={state.createdStories}
        />
      )}
    </div>
  );
}

/* 1. Virtual Pet Companion */
function VirtualPetRoom({
  pet,
  muted,
  onUpdatePet,
}: {
  pet: PetState;
  muted: boolean;
  onUpdatePet: (p: Partial<PetState>) => void;
}) {
  const [nameInput, setNameInput] = useState(pet.name);
  const [msg, setMsg] = useState('Hello! Tap Feed, Play, or Rest to care for me.');

  const act = (kind: 'feed' | 'play' | 'rest') => {
    playSuccessChime(muted);
    if (kind === 'feed') {
      onUpdatePet({ hunger: Math.min(100, pet.hunger + 18), mood: Math.min(100, pet.mood + 8) });
      setMsg(`Yum! ${pet.name} loved a sweet mango snack!`);
    } else if (kind === 'play') {
      onUpdatePet({ mood: Math.min(100, pet.mood + 18), energy: Math.max(20, pet.energy - 10) });
      setMsg(`Wheee! ${pet.name} loves chasing bubbles with you!`);
    } else {
      onUpdatePet({ energy: Math.min(100, pet.energy + 22), mood: Math.min(100, pet.mood + 6) });
      setMsg(`Cozy nap! ${pet.name} feels fresh and smiling.`);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <GlassCard className="flex flex-col items-center justify-center bg-[#dcf8ec]/60 py-10 text-center lg:col-span-6">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="text-[100px] leading-none"
        >
          {pet.mood >= 75 ? '🐰' : '😴'}
        </motion.div>
        <div className="mt-3 font-display text-3xl font-medium text-[var(--ink)]">{pet.name}</div>
        <p className="mt-1 max-w-xs text-sm font-medium text-[var(--ink-2)]">{msg}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={() => act('feed')} className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm">
            🍎 Feed
          </button>
          <button type="button" onClick={() => act('play')} className="rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm">
            🎈 Play
          </button>
          <button type="button" onClick={() => act('rest')} className="rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-[#182018] shadow-sm">
            🌙 Rest
          </button>
        </div>
      </GlassCard>

      <GlassCard className="space-y-4 lg:col-span-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[var(--ink)]">
          <Heart className="h-5 w-5 text-rose-500" /> Pet Care Status
        </h2>
        {[
          { label: 'Happiness', value: pet.mood, color: 'bg-pink-500' },
          { label: 'Full Tummy', value: pet.hunger, color: 'bg-emerald-500' },
          { label: 'Energy', value: pet.energy, color: 'bg-amber-400' },
        ].map((bar) => (
          <div key={bar.label} className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-[var(--ink-2)]">{bar.label}</span>
              <span className="tabular-nums text-[var(--ink)]">{bar.value}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-black/[0.06]">
              <div className={`h-full rounded-full transition-all ${bar.color}`} style={{ width: `${bar.value}%` }} />
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Pet name"
            className="flex-1 rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2 text-sm font-semibold text-[#182018]"
          />
          <button
            type="button"
            onClick={() => onUpdatePet({ name: nameInput.trim() || pet.name })}
            className="rounded-xl bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
          >
            Rename
          </button>
        </div>
      </GlassCard>
    </div>
  );
}

/* 2. Personal Room Decoration */
function RoomDecorator({
  stars,
  unlocked,
  placed,
  muted,
  onUnlock,
  onToggle,
}: {
  stars: number;
  unlocked: string[];
  placed: string[];
  muted: boolean;
  onUnlock: (id: string, cost: number) => void;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      <GlassCard className="relative overflow-hidden bg-gradient-to-b from-[#ede9fe] via-[#fff8ed] to-[#dcf8ec] p-8">
        <div className="text-center text-xs font-bold uppercase tracking-wider text-[#55447c]">
          My Cozy LittleBloom Room
        </div>
        <div className="mx-auto mt-6 flex min-h-40 max-w-2xl flex-wrap items-end justify-center gap-6 rounded-[28px] border border-white/80 bg-white/55 p-6 backdrop-blur-sm">
          {ROOM_DECOR_ITEMS.filter((i) => placed.includes(i.id)).map((item) => (
            <motion.div key={item.id} initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="flex flex-col items-center">
              <span className="text-5xl">{item.emoji}</span>
              <span className="mt-1 text-[10px] font-bold text-[#526055]">{item.name}</span>
            </motion.div>
          ))}
          {placed.length === 0 && <p className="text-sm text-[#526055]">Tap items below to decorate your room!</p>}
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ROOM_DECOR_ITEMS.map((item) => {
          const isUnlocked = unlocked.includes(item.id);
          const isPlaced = placed.includes(item.id);
          return (
            <GlassCard key={item.id} className="space-y-2 text-center">
              <div className="text-4xl">{item.emoji}</div>
              <div className="text-sm font-bold text-[var(--ink)]">{item.name}</div>
              {isUnlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    playGentlePop(muted);
                    onToggle(item.id);
                  }}
                  className={`w-full rounded-full py-1.5 text-xs font-bold ${
                    isPlaced ? 'bg-emerald-600 text-white' : 'bg-white/90 text-[#182018]'
                  }`}
                >
                  {isPlaced ? 'Placed ✓' : 'Place in Room'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={stars < item.cost}
                  onClick={() => {
                    playSuccessChime(muted);
                    onUnlock(item.id, item.cost);
                  }}
                  className="w-full rounded-full bg-[var(--dock)] py-1.5 text-xs font-bold text-[var(--dock-ink)] disabled:opacity-45"
                >
                  Unlock · {item.cost}⭐
                </button>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

/* 3. Adventure Island Map */
function AdventureIslandMap({
  stars,
  treasures,
  muted,
}: {
  stars: number;
  treasures: string[];
  muted: boolean;
}) {
  const nodes = [
    { name: 'Alphabet Cove', x: 14, y: 65, emoji: '🔤', tr: TREASURE_ITEMS[0] },
    { name: 'Number Kingdom', x: 32, y: 34, emoji: '🔢', tr: TREASURE_ITEMS[1] },
    { name: 'Science Planet', x: 52, y: 68, emoji: '🪐', tr: TREASURE_ITEMS[2] },
    { name: 'Reading Forest', x: 66, y: 28, emoji: '📚', tr: TREASURE_ITEMS[3] },
    { name: 'Art Studio', x: 82, y: 62, emoji: '🎨', tr: TREASURE_ITEMS[4] },
    { name: 'Puzzle Island', x: 88, y: 25, emoji: '🧩', tr: TREASURE_ITEMS[5] },
  ];

  return (
    <GlassCard className="space-y-4">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-emerald-600" />
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Adventure Island Map</h2>
      </div>
      <div className="relative h-72 w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#d7efff] via-[#dcf8ec] to-[#fff6cc]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path
            d="M 14 65 Q 24 48 32 34 T 52 68 T 66 28 T 82 62 T 88 25"
            fill="none"
            stroke="#2e6b53"
            strokeWidth="1.2"
            strokeDasharray="2 2"
            opacity="0.65"
          />
        </svg>
        {nodes.map((n) => {
          const unlocked = stars >= n.tr.unlockAt || treasures.includes(n.tr.id);
          return (
            <button
              key={n.name}
              type="button"
              onClick={() => {
                playGentlePop(muted);
                speakText(`${n.name}. ${unlocked ? `Treasure unlocked: ${n.tr.name}` : `Collect ${n.tr.unlockAt} stars to unlock!`}`, 'en', { muted });
              }}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition hover:scale-110"
            >
              <span className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-2xl shadow-md ${unlocked ? 'border-amber-300 bg-white' : 'border-slate-300 bg-white/70 opacity-70'}`}>
                {unlocked ? n.tr.emoji : n.emoji}
              </span>
              <span className="whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#182018] shadow-sm">
                {n.name}
              </span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

/* 4. Interactive Digital Colouring Book */
function DigitalColouringBook({ muted }: { muted: boolean }) {
  const [brush, setBrush] = useState(SWATCHES[0]);
  const [fills, setFills] = useState<Record<string, string>>({});

  const paint = (part: string) => {
    playGentlePop(muted);
    setFills((prev) => ({ ...prev, [part]: brush }));
  };

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-pink-500" />
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">Tap-to-Colour Flower Page</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setBrush(c)}
              style={{ backgroundColor: c }}
              className={`h-8 w-8 rounded-full border-2 transition ${brush === c ? 'scale-110 border-[#182018]' : 'border-black/15'}`}
              aria-label={`Paint colour ${c}`}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-3xl bg-[#fffaf2] p-6">
        <svg viewBox="0 0 240 240" className="h-72 w-72 cursor-pointer">
          <g stroke="#55447c" strokeWidth="3">
            <rect x="114" y="135" width="12" height="85" rx="6" fill={fills.stem ?? '#e8f5e9'} onClick={() => paint('stem')} />
            <ellipse cx="90" cy="182" rx="28" ry="13" transform="rotate(-22 90 182)" fill={fills.leafL ?? '#e8f5e9'} onClick={() => paint('leafL')} />
            <ellipse cx="150" cy="188" rx="28" ry="13" transform="rotate(22 150 188)" fill={fills.leafR ?? '#e8f5e9'} onClick={() => paint('leafR')} />
            <ellipse cx="120" cy="60" rx="22" ry="34" fill={fills.p1 ?? '#ffffff'} onClick={() => paint('p1')} />
            <ellipse cx="120" cy="150" rx="22" ry="34" fill={fills.p2 ?? '#ffffff'} onClick={() => paint('p2')} />
            <ellipse cx="75" cy="105" rx="34" ry="22" fill={fills.p3 ?? '#ffffff'} onClick={() => paint('p3')} />
            <ellipse cx="165" cy="105" rx="34" ry="22" fill={fills.p4 ?? '#ffffff'} onClick={() => paint('p4')} />
            <ellipse cx="88" cy="73" rx="20" ry="30" transform="rotate(-45 88 73)" fill={fills.p5 ?? '#ffffff'} onClick={() => paint('p5')} />
            <ellipse cx="152" cy="73" rx="20" ry="30" transform="rotate(45 152 73)" fill={fills.p6 ?? '#ffffff'} onClick={() => paint('p6')} />
            <circle cx="120" cy="105" r="28" fill={fills.center ?? '#fff6cc'} onClick={() => paint('center')} />
            <circle cx="111" cy="101" r="3" fill="#634B38" stroke="none" />
            <circle cx="129" cy="101" r="3" fill="#634B38" stroke="none" />
            <path d="M111 113 Q120 121 129 113" fill="none" stroke="#634B38" strokeLinecap="round" />
          </g>
        </svg>
        <button type="button" onClick={() => setFills({})} className="mt-3 rounded-full border border-[var(--line)] bg-white px-4 py-1.5 text-xs font-bold text-[#182018]">
          Clear Colours
        </button>
      </div>
    </GlassCard>
  );
}

/* 5. Story Creator */
function StoryCreatorPanel({
  stories,
  muted,
  onAdd,
  onDelete,
}: {
  stories: SavedStory[];
  muted: boolean;
  onAdd: (s: Omit<SavedStory, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [page1, setPage1] = useState('');
  const [page2, setPage2] = useState('');

  const save = () => {
    if (!title.trim() || !page1.trim()) return;
    onAdd({ title: title.trim(), pages: [page1.trim(), page2.trim()].filter(Boolean) });
    playSuccessChime(muted);
    setTitle('');
    setPage1('');
    setPage2('');
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <GlassCard className="space-y-3 lg:col-span-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[var(--ink)]">
          <BookOpen className="h-5 w-5 text-indigo-600" /> Write Your Own Story
        </h2>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Story title (e.g. Benny the Cloud)" className="w-full rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2 text-sm font-semibold text-[#182018]" />
        <textarea value={page1} onChange={(e) => setPage1(e.target.value)} rows={3} placeholder="Page 1: Once upon a sunny morning..." className="w-full rounded-xl border border-[var(--line)] bg-white/85 p-3 text-sm text-[#182018]" />
        <textarea value={page2} onChange={(e) => setPage2(e.target.value)} rows={3} placeholder="Page 2 (optional): And then a smiling butterfly..." className="w-full rounded-xl border border-[var(--line)] bg-white/85 p-3 text-sm text-[#182018]" />
        <button type="button" onClick={save} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-5 py-2.5 text-xs font-bold text-[var(--dock-ink)]">
          <Sparkles className="h-3.5 w-3.5" /> Save My Story (+3⭐)
        </button>
      </GlassCard>

      <GlassCard className="space-y-3 lg:col-span-6">
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">Saved Books ({stories.length})</h2>
        {stories.length === 0 ? (
          <p className="text-sm text-[var(--ink-3)]">Stories you write will appear here and can be read aloud!</p>
        ) : (
          stories.map((s) => (
            <div key={s.id} className="rounded-2xl border border-[var(--line)] bg-white/80 p-3.5 text-[#182018]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display text-lg font-medium">{s.title}</div>
                  {s.pages.map((p, i) => <p key={i} className="mt-1 text-xs text-[#526055]">{p}</p>)}
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => speakText(`${s.title}. ${s.pages.join(' ')}`, 'en', { muted })} className="rounded-full bg-emerald-100 p-1.5 text-emerald-900"><Volume2 className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => onDelete(s.id)} className="rounded-full bg-rose-50 p-1.5 text-rose-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </GlassCard>
    </div>
  );
}

/* 6. Vocabulary & Digital Notebooks */
function NotebooksPanel({
  vocab,
  notes,
  muted,
  onAddVocab,
  onDeleteVocab,
  onAddNote,
  onDeleteNote,
}: {
  vocab: VocabEntry[];
  notes: NoteEntry[];
  muted: boolean;
  onAddVocab: (v: Omit<VocabEntry, 'id' | 'createdAt'>) => void;
  onDeleteVocab: (id: string) => void;
  onAddNote: (n: Omit<NoteEntry, 'id' | 'createdAt'>) => void;
  onDeleteNote: (id: string) => void;
}) {
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [lang, setLang] = useState<Language>('en');
  const [nTitle, setNTitle] = useState('');
  const [nBody, setNBody] = useState('');

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <GlassCard className="space-y-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[var(--ink)]">
          <BookOpen className="h-5 w-5 text-emerald-600" /> Vocabulary Notebook
        </h2>
        <div className="flex gap-2">
          <input value={word} onChange={(e) => setWord(e.target.value)} placeholder="New word" className="w-1/3 rounded-xl border border-[var(--line)] bg-white/85 px-3 py-2 text-xs font-bold text-[#182018]" />
          <input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="Meaning" className="flex-1 rounded-xl border border-[var(--line)] bg-white/85 px-3 py-2 text-xs text-[#182018]" />
          <button
            type="button"
            onClick={() => {
              if (!word.trim()) return;
              onAddVocab({ word: word.trim(), meaning: meaning.trim() || 'Favourite word', language: lang });
              setWord(''); setMeaning('');
              playGentlePop(muted);
            }}
            className="rounded-xl bg-[var(--dock)] px-3 text-[var(--dock-ink)]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="flex gap-2 text-xs">
          <button type="button" onClick={() => setLang('en')} className={`rounded-full px-3 py-1 font-bold ${lang === 'en' ? 'bg-indigo-100 text-indigo-900' : 'bg-black/5'}`}>English</button>
          <button type="button" onClick={() => setLang('hi')} className={`rounded-full px-3 py-1 font-bold ${lang === 'hi' ? 'bg-amber-100 text-amber-900' : 'bg-black/5'}`}>Hindi</button>
        </div>
        <div className="space-y-2">
          {vocab.map((v) => (
            <div key={v.id} className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white/80 px-3 py-2 text-xs text-[#182018]">
              <div><strong>{v.word}</strong> — {v.meaning}</div>
              <div className="flex gap-1">
                <button type="button" onClick={() => speakText(v.word, v.language, { muted })} className="p-1 text-emerald-700"><Volume2 className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => onDeleteVocab(v.id)} className="p-1 text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="space-y-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[var(--ink)]">
          <NotebookPen className="h-5 w-5 text-indigo-600" /> Personal Digital Notebook
        </h2>
        <input value={nTitle} onChange={(e) => setNTitle(e.target.value)} placeholder="Note heading" className="w-full rounded-xl border border-[var(--line)] bg-white/85 px-3 py-2 text-xs font-bold text-[#182018]" />
        <textarea value={nBody} onChange={(e) => setNBody(e.target.value)} rows={2} placeholder="Write what you discovered today..." className="w-full rounded-xl border border-[var(--line)] bg-white/85 p-3 text-xs text-[#182018]" />
        <button
          type="button"
          onClick={() => {
            if (!nTitle.trim() && !nBody.trim()) return;
            onAddNote({ title: nTitle.trim() || 'My Note', body: nBody.trim() });
            setNTitle(''); setNBody('');
            playGentlePop(muted);
          }}
          className="rounded-full bg-[var(--dock)] px-4 py-1.5 text-xs font-bold text-[var(--dock-ink)]"
        >
          Save Note
        </button>
        <div className="space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="flex items-start justify-between rounded-xl border border-[var(--line)] bg-white/80 p-3 text-xs text-[#182018]">
              <div>
                <div className="font-bold">{n.title}</div>
                <p className="mt-0.5 text-[#526055]">{n.body}</p>
              </div>
              <button type="button" onClick={() => onDeleteNote(n.id)} className="text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

/* 7. Supervised Speaking Recorder (local browser playback only!) */
function SpeakingRecorderPanel({ childName }: { childName: string }) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('Tap Start to practice saying a sentence aloud! Audio stays privately on this device.');
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRef.current = mr;
      mr.start();
      setRecording(true);
      setStatus(`Listening to ${childName}... say: "Hello! My name is ${childName}."`);
    } catch {
      setStatus('Microphone permission is needed for speaking practice.');
    }
  };

  const stop = () => {
    mediaRef.current?.stop();
    setRecording(false);
    setStatus('Wonderful speaking! Tap play to hear your brave voice.');
  };

  return (
    <GlassCard className="mx-auto max-w-xl space-y-4 text-center">
      <Mic className={`mx-auto h-12 w-12 ${recording ? 'animate-pulse text-rose-500' : 'text-emerald-600'}`} />
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">Speaking Practice Studio</h2>
      <p className="text-xs leading-relaxed text-[var(--ink-2)]">{status}</p>
      <div className="flex justify-center gap-3">
        {!recording ? (
          <button type="button" onClick={start} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white">
            <Mic className="h-4 w-4" /> Start Speaking
          </button>
        ) : (
          <button type="button" onClick={stop} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-2.5 text-sm font-bold text-white">
            <Square className="h-4 w-4" /> Stop Recording
          </button>
        )}
      </div>
      {audioUrl && <audio controls src={audioUrl} className="mx-auto mt-3 w-full max-w-sm" />}
    </GlassCard>
  );
}

/* 8. Real Learning Calendar & Portfolio */
function LearningCalendarPanel({
  dailyMinutesByDate,
  drawings,
  stories,
}: {
  dailyMinutesByDate: Record<string, number>;
  drawings: LittleBloomState['drawings'];
  stories: SavedStory[];
}) {
  const days = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const total = new Date(y, m + 1, 0).getDate();
    return Array.from({ length: total }).map((_, i) => {
      const day = i + 1;
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { day, mins: dailyMinutesByDate[key] ?? 0 };
    });
  }, [dailyMinutesByDate]);

  return (
    <div className="space-y-5">
      <GlassCard>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-600" />
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">This Month’s Learning Calendar</h2>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-2">
          {days.map((d) => (
            <div
              key={d.day}
              className={`flex flex-col items-center justify-center rounded-xl border p-2 text-xs tabular-nums ${
                d.mins > 0
                  ? 'border-emerald-300 bg-emerald-100 font-bold text-emerald-950'
                  : 'border-[var(--line)] bg-white/50 text-[var(--ink-3)]'
              }`}
            >
              <span>{d.day}</span>
              {d.mins > 0 && <span className="text-[10px]">{d.mins}m</span>}
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <h2 className="font-display text-xl font-medium text-[var(--ink)]">My Creative Portfolio</h2>
        <p className="mt-1 text-xs text-[var(--ink-3)]">
          {drawings.length} saved drawings · {stories.length} original stories
        </p>
        {drawings.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {drawings.map((dr) => (
              <div key={dr.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-2">
                <img src={dr.dataUrl} alt={dr.title} className="h-24 w-full rounded-xl object-cover" />
                <div className="mt-1 truncate text-center text-xs font-bold text-[#182018]">{dr.title}</div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
