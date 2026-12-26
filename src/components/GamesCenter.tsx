import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Lightbulb,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { ALPHABET_DATA, CVC_WORDS, SHOP_ITEMS } from '@/src/data/curriculum';
import {
  DOMAIN_QUIZ_BANKS,
  FIFTY_GAMES,
  type GameCategory,
  type GameDef,
} from '@/src/data/gamesCatalog';
import {
  playGentlePop,
  playSuccessChime,
  playTone,
  playTryAgainTone,
  speakText,
} from '@/src/lib/audio';
import { GlassCard, Segmented } from '@/src/components/UI';
import { ThreeDGamesHub, type ThreeDGameId } from '@/src/components/ThreeDGames';
import type { GameScore, LittleBloomState } from '@/src/types';

const CATEGORIES: GameCategory[] = [
  'All',
  'English',
  'Hindi',
  'Maths',
  'Science',
  'Brain',
  'Life & Real',
  'Creative',
];

export function GamesCenter({
  state,
  onSaveGameScore,
  onOpenCreativity,
}: {
  state: LittleBloomState;
  onSaveGameScore: (gameId: string, title: string, score: number, stars: number) => void;
  onOpenCreativity?: () => void;
}) {
  const muted = state.settings.soundMuted;
  const [cat, setCat] = useState<GameCategory>('All');
  const [activeGame, setActiveGame] = useState<GameDef | null>(null);
  const [active3DGame, setActive3DGame] = useState<ThreeDGameId | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'challenge'>('easy');
  const [showHint, setShowHint] = useState(false);

  const filtered = cat === 'All' ? FIFTY_GAMES : FIFTY_GAMES.filter((g) => g.category === cat);
  const totalGameStars = Object.values(state.gameScores as Record<string, GameScore>).reduce(
    (s, g) => s + g.starsEarned,
    0,
  );

  if (active3DGame) {
    return (
      <ThreeDGamesHub
        activeGameId={active3DGame}
        onSelectGame={setActive3DGame}
        muted={muted}
        onSaveGameScore={onSaveGameScore}
      />
    );
  }

  if (activeGame) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveGame(null);
              setShowHint(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4" />
            All {FIFTY_GAMES.length} Games
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Hint
            </button>
            <Segmented
              options={[
                { id: 'easy', label: 'Easy' },
                { id: 'medium', label: 'Normal' },
                { id: 'challenge', label: 'Challenge' },
              ]}
              value={difficulty}
              onChange={setDifficulty}
              layoutId="game-diff-50"
            />
          </div>
        </div>

        {showHint && (
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950">
            Hint: {activeGame.hint}
          </div>
        )}

        <GamePlayer
          game={activeGame}
          difficulty={difficulty}
          muted={muted}
          onWin={(score, stars) => onSaveGameScore(activeGame.id, activeGame.title, score, stars)}
          onOpenCreativity={onOpenCreativity}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">
            Playful Game Universe
          </h1>
          <p className="text-sm text-[var(--ink-3)]">
            {FIFTY_GAMES.length} fully playable offline mini-games with hints, voice clues, and star rewards.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-4 py-2 text-sm font-bold tabular-nums text-[var(--ink)]">
          <Trophy className="h-4 w-4 text-amber-500" />
          <span>{totalGameStars} game stars</span>
        </div>
      </div>

      <ThreeDGamesHub
        activeGameId={null}
        onSelectGame={setActive3DGame}
        muted={muted}
        onSaveGameScore={onSaveGameScore}
      />

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`whitespace-nowrap shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              cat === c
                ? 'bg-[var(--dock)] text-[var(--dock-ink)] shadow-sm'
                : 'border border-[var(--line)] bg-[var(--panel)] text-[var(--ink-2)] hover:text-[var(--ink)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((game) => {
          const scoreRec = state.gameScores[game.id];
          return (
            <motion.button
              key={game.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                playGentlePop(muted);
                setShowHint(false);
                setActiveGame(game);
              }}
              className="flex flex-col justify-between gap-3 rounded-[24px] border border-black/[0.06] p-4 text-left shadow-sm transition hover:shadow-md"
              style={{ backgroundColor: game.color, color: '#182018' }}
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80 text-2xl shadow-sm">
                    {game.emoji}
                  </span>
                  <span className="text-[11px] font-bold opacity-60">{game.category}</span>
                </div>
                <h2 className="mt-3 font-display text-lg font-medium leading-snug">{game.title}</h2>
                <p className="mt-1 text-xs leading-relaxed opacity-75">{game.desc}</p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="opacity-75">Play Now →</span>
                {scoreRec && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] tabular-nums">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                    {scoreRec.starsEarned}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function GamePlayer({
  game,
  difficulty,
  muted,
  onWin,
  onOpenCreativity,
}: {
  game: GameDef;
  difficulty: 'easy' | 'medium' | 'challenge';
  muted: boolean;
  onWin: (score: number, stars: number) => void;
  onOpenCreativity?: () => void;
}) {
  if (game.mode === 'drawlink') {
    return (
      <GlassCard className="mx-auto max-w-xl py-10 text-center">
        <div className="text-6xl">{game.emoji}</div>
        <h2 className="mt-3 font-display text-3xl font-medium text-[var(--ink)]">{game.title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-2)]">{game.desc}</p>
        <button
          type="button"
          onClick={() => onOpenCreativity?.()}
          className="mt-6 rounded-full bg-[var(--dock)] px-6 py-3 text-sm font-bold text-[var(--dock-ink)]"
        >
          Open Drawing & Colouring Studio →
        </button>
      </GlassCard>
    );
  }
  if (game.mode === 'memory') return <MemoryGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'math') return <MathGame game={game} difficulty={difficulty} muted={muted} onWin={onWin} />;
  if (game.mode === 'missing') return <MissingLetterGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'colour') return <OddColourGame game={game} difficulty={difficulty} muted={muted} onWin={onWin} />;
  if (game.mode === 'sequence') return <SequenceGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'shop') return <ShopGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'cook') return <CookingGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'sentence') return <SentenceGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'sort') return <SortingGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'plant') return <PlantSimGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'keyboard') return <KeyboardGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'rhythm') return <RhythmGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'maze') return <MazeGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'jigsaw') return <JigsawGame game={game} muted={muted} onWin={onWin} />;
  if (game.mode === 'listen') return <ListeningGame game={game} muted={muted} onWin={onWin} />;
  return <QuickQuizGame game={game} difficulty={difficulty} muted={muted} onWin={onWin} />;
}

/* 1. Memory Pair Matching */
function MemoryGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const icons = game.id === 'ocean-explorer'
    ? ['🐠', '🐋', '🦀', '🐙']
    : ['🍎', '🦋', '🌟', '🐱'];
  const [cards, setCards] = useState(() =>
    [...icons, ...icons].sort(() => Math.random() - 0.5).map((emoji, i) => ({ id: i, emoji, matched: false })),
  );
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const flip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || cards[idx].matched) return;
    playGentlePop(muted);
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          setCards((prev) => {
            const updated = prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
            if (updated.every((c) => c.matched) && !won) {
              setWon(true);
              playSuccessChime(muted);
              onWin(Math.max(10, 100 - moves * 5), 4);
            }
            return updated;
          });
          setFlipped([]);
        }, 320);
      } else {
        setTimeout(() => setFlipped([]), 620);
      }
    }
  };

  const reset = () => {
    setCards([...icons, ...icons].sort(() => Math.random() - 0.5).map((emoji, i) => ({ id: i, emoji, matched: false })));
    setFlipped([]);
    setMoves(0);
    setWon(false);
  };

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="text-xs text-[var(--ink-3)]">Moves: <strong className="tabular-nums">{moves}</strong></p>
      <div className="mt-5 grid grid-cols-4 gap-3">
        {cards.map((c, i) => {
          const open = flipped.includes(i) || c.matched;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => flip(i)}
              className={`flex h-20 items-center justify-center rounded-2xl text-3xl shadow-sm transition ${
                open ? 'bg-white text-[#182018]' : 'bg-[var(--dock)] text-[var(--dock-ink)] hover:scale-[1.03]'
              }`}
            >
              {open ? c.emoji : '✨'}
            </button>
          );
        })}
      </div>
      {won && (
        <div className="mt-5 space-y-2">
          <p className="text-sm font-bold text-emerald-700">Awesome memory! +4⭐</p>
          <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-5 py-2 text-xs font-bold text-[var(--dock-ink)]">
            <RotateCcw className="h-3.5 w-3.5" /> Play Again
          </button>
        </div>
      )}
    </GlassCard>
  );
}

/* 2. Visual Maths */
function MathGame({ game, difficulty, muted, onWin }: { game: GameDef; difficulty: 'easy' | 'medium' | 'challenge'; muted: boolean; onWin: (s: number, st: number) => void }) {
  const maxN = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 9;
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('');

  const { a, b, op, ans, options } = useMemo(() => {
    const isSub = game.id === 'sub-train' || (round % 2 === 1 && game.id === 'add-sub');
    const x = Math.floor(Math.random() * maxN) + 2;
    const y = Math.floor(Math.random() * (isSub ? x - 1 : maxN)) + 1;
    const res = isSub ? x - y : x + y;
    const opts = Array.from(new Set([res, res + 1, Math.max(0, res - 1), res + 2])).slice(0, 4).sort(() => Math.random() - 0.5);
    return { a: x, b: y, op: isSub ? '−' : '+', ans: res, options: opts };
  }, [game.id, maxN, round]);

  const pick = (val: number) => {
    if (val === ans) {
      playSuccessChime(muted);
      setScore((s) => s + 1);
      setMsg(`Wonderful effort! ${a} ${op} ${b} = ${ans} ⭐`);
      onWin(score + 1, 2);
      setTimeout(() => { setMsg(''); setRound((r) => r + 1); }, 850);
    } else {
      playTryAgainTone(muted);
      setMsg('Almost! Count gently one more time.');
    }
  };

  return (
    <GlassCard className="mx-auto max-w-xl text-center">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">{game.title} · Score {score}</div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-3xl">
        <span>{'🍎'.repeat(Math.min(a, 6))}</span>
        <span className="font-display text-4xl font-bold text-[var(--ink)]">{op}</span>
        <span>{'🍊'.repeat(Math.min(b, 6))}</span>
      </div>
      <div className="mt-2 font-display text-4xl font-semibold tabular-nums text-[var(--ink)]">{a} {op} {b} = ?</div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {options.map((o) => (
          <button key={o} type="button" onClick={() => pick(o)} className="rounded-2xl border border-[var(--line)] bg-white py-3.5 font-display text-2xl font-bold tabular-nums text-[#182018] shadow-sm hover:-translate-y-0.5">
            {o}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700 dark:text-emerald-400">{msg}</p>}
    </GlassCard>
  );
}

/* 3. Missing Vowel Spelling */
function MissingLetterGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const wordObj = CVC_WORDS[idx % CVC_WORDS.length];
  const hidden = wordObj.word[1];
  const opts = ['A', 'E', 'I', 'O', 'U'];

  const pick = (ch: string) => {
    if (ch === hidden) {
      playSuccessChime(muted);
      speakText(wordObj.word, 'en', { muted });
      setMsg(`Yes! ${wordObj.word}! +2⭐`);
      onWin(10, 2);
      setTimeout(() => { setMsg(''); setIdx((i) => i + 1); }, 900);
    } else {
      playTryAgainTone(muted);
      setMsg('Try another vowel friend!');
    }
  };

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">{game.title}</div>
      <div className="mt-3 text-6xl">{wordObj.emoji}</div>
      <div className="mt-2 font-display text-5xl font-bold tracking-[0.25em] text-[var(--ink)]">{wordObj.word[0]}_{wordObj.word[2]}</div>
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        {opts.map((v) => (
          <button key={v} type="button" onClick={() => pick(v)} className="h-14 w-14 rounded-2xl border border-[var(--line)] bg-white font-display text-2xl font-bold text-[#182018] shadow-sm hover:-translate-y-0.5">
            {v}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}

/* 4. Odd Colour Shade */
function OddColourGame({ game, difficulty, muted, onWin }: { game: GameDef; difficulty: 'easy' | 'medium' | 'challenge'; muted: boolean; onWin: (s: number, st: number) => void }) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const size = difficulty === 'easy' ? 4 : 9;
  const odd = useMemo(() => Math.floor(Math.random() * size), [round, size]);
  const hue = (round * 67 + 160) % 360;
  const base = `hsl(${hue}, 68%, 70%)`;
  const diff = `hsl(${hue}, 68%, ${difficulty === 'challenge' ? 58 : 50}%)`;

  return (
    <GlassCard className="mx-auto max-w-md text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="text-xs text-[var(--ink-3)]">Spot the slightly different tile · Score {score}</p>
      <div className={`mt-5 grid gap-3 ${size === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {Array.from({ length: size }).map((_, i) => (
          <button
            key={i}
            type="button"
            style={{ backgroundColor: i === odd ? diff : base }}
            onClick={() => {
              if (i === odd) {
                playSuccessChime(muted);
                setScore((s) => s + 1);
                onWin(score + 1, 2);
                setRound((r) => r + 1);
              } else {
                playTryAgainTone(muted);
              }
            }}
            className="h-24 rounded-2xl shadow-sm transition hover:scale-[1.03]"
            aria-label="Colour tile"
          />
        ))}
      </div>
    </GlassCard>
  );
}

/* 5. Pattern / Sequence / Coding / Calendar */
function SequenceGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const puzzles = game.id === 'coding-sequence'
    ? [
        { seq: ['⬆️', '➡️', '⬆️'], opts: ['➡️', '⬇️', '⬅️'], ans: '➡️' },
        { seq: ['➡️', '➡️', '⬇️', '➡️', '➡️'], opts: ['⬇️', '⬆️', '⬅️'], ans: '⬇️' },
      ]
    : game.id === 'calendar-games'
      ? [
          { seq: ['Mon', 'Tue', 'Wed'], opts: ['Thu', 'Sun', 'Sat'], ans: 'Thu' },
          { seq: ['Fri', 'Sat', '?'], opts: ['Sun', 'Tue', 'Wed'], ans: 'Sun' },
        ]
      : [
          { seq: ['🍎', '🍌', '🍎'], opts: ['🍌', '🍇', '⭐'], ans: '🍌' },
          { seq: ['1', '2', '3'], opts: ['4', '6', '9'], ans: '4' },
          { seq: ['🌱', '🌿', '🌸'], opts: ['🌻', '🪨', '📚'], ans: '🌻' },
        ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const p = puzzles[idx % puzzles.length];

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">{game.title}</div>
      <h2 className="mt-1 font-display text-2xl font-medium text-[var(--ink)]">What comes next?</h2>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-3xl font-bold">
        {p.seq.map((s, i) => (
          <span key={`${s}-${i}`} className="flex h-16 min-w-16 items-center justify-center rounded-2xl bg-white px-3 text-[#182018] shadow-sm">{s}</span>
        ))}
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-[var(--ink-3)] text-[var(--ink)]">?</span>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {p.opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o === p.ans) {
                playSuccessChime(muted);
                setMsg('Brilliant pattern thinking! +2⭐');
                onWin(10, 2);
                setTimeout(() => { setMsg(''); setIdx((i) => i + 1); }, 850);
              } else {
                playTryAgainTone(muted);
                setMsg('Peek closely at the repeat!');
              }
            }}
            className="min-w-20 rounded-2xl border border-[var(--line)] bg-white px-5 py-3 text-2xl font-bold text-[#182018] shadow-sm hover:-translate-y-0.5"
          >
            {o}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}

/* 6. Pretend Shopping ₹ Coins */
function ShopGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const [target, setTarget] = useState(5);
  const [total, setTotal] = useState(0);
  const [msg, setMsg] = useState('');

  const add = (price: number) => {
    const next = total + price;
    setTotal(next);
    if (next === target) {
      playSuccessChime(muted);
      setMsg(`Perfect ₹${target} basket! +3⭐`);
      onWin(target * 10, 3);
      setTimeout(() => { setTotal(0); setTarget([4, 5, 6, 7][Math.floor(Math.random() * 4)]); setMsg(''); }, 1100);
    } else if (next > target) {
      playTryAgainTone(muted);
      setMsg(`Oops! ₹${next} is more than ₹${target}. Try again!`);
      setTimeout(() => { setTotal(0); setMsg(''); }, 1000);
    } else {
      playGentlePop(muted);
    }
  };

  return (
    <GlassCard className="mx-auto max-w-xl text-center">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">{game.title}</div>
      <h2 className="mt-1 font-display text-2xl font-medium text-[var(--ink)]">
        Pick items to make exactly <span className="text-emerald-700">₹{target}</span>
      </h2>
      <p className="mt-1 text-sm font-bold tabular-nums text-[var(--ink-2)]">Basket Total: ₹{total}</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {SHOP_ITEMS.map((item) => (
          <button key={item.id} type="button" onClick={() => add(item.price)} className="flex flex-col items-center gap-1 rounded-2xl border border-[var(--line)] bg-white p-3 text-[#182018] shadow-sm hover:-translate-y-0.5">
            <span className="text-3xl">{item.emoji}</span>
            <span className="text-xs font-bold">{item.name}</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">₹{item.price}</span>
          </button>
        ))}
      </div>
      {msg && <p className="mt-4 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}

/* 7. Pretend Cooking Fruit Bowl */
function CookingGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const items = [
    { name: 'Apple', emoji: '🍎' },
    { name: 'Banana', emoji: '🍌' },
    { name: 'Mango', emoji: '🥭' },
    { name: 'Berry', emoji: '🍓' },
    { name: 'Orange', emoji: '🍊' },
  ];
  const [bowl, setBowl] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const toggle = (em: string) => {
    if (done) return;
    playGentlePop(muted);
    const next = [...bowl, em];
    setBowl(next);
    if (next.length >= 3) {
      setDone(true);
      playSuccessChime(muted);
      speakText('Yummy healthy fruit bowl ready! Great chef!', 'en', { muted });
      onWin(30, 3);
    }
  };

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="text-xs text-[var(--ink-3)]">Tap 3 fresh fruits to mix your healthy bowl!</p>
      <div className="mx-auto mt-4 flex h-24 w-48 items-center justify-center gap-2 rounded-b-[48px] rounded-t-xl border-2 border-amber-300 bg-amber-50 text-4xl shadow-inner">
        {bowl.length > 0 ? bowl.map((b, i) => <span key={`${b}-${i}`}>{b}</span>) : <span className="text-sm text-amber-800/50">Empty bowl</span>}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        {items.map((it) => (
          <button key={it.name} type="button" onClick={() => toggle(it.emoji)} className="rounded-2xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-bold text-[#182018] shadow-sm hover:-translate-y-0.5">
            {it.emoji} {it.name}
          </button>
        ))}
      </div>
      {done && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-bold text-emerald-700">Yummy healthy salad! +3⭐</p>
          <button type="button" onClick={() => { setBowl([]); setDone(false); }} className="rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]">Cook Another Bowl</button>
        </div>
      )}
    </GlassCard>
  );
}

/* 8. Sentence & Picture Story Builder */
function SentenceGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const bank = [['I', 'see', 'the', 'sun.'], ['The', 'cat', 'is', 'happy.'], ['My', 'bag', 'is', 'blue.']];
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const target = bank[idx % bank.length];
  const shuffled = useMemo(() => [...target].sort(() => Math.random() - 0.5), [idx]);

  const tap = (w: string) => {
    const next = [...picked, w];
    setPicked(next);
    playGentlePop(muted);
    if (next.length === target.length) {
      if (next.join(' ') === target.join(' ')) {
        playSuccessChime(muted);
        speakText(target.join(' '), 'en', { muted });
        setMsg(`Yay! "${target.join(' ')}" +3⭐`);
        onWin(10, 3);
        setTimeout(() => { setPicked([]); setMsg(''); setIdx((i) => i + 1); }, 1100);
      } else {
        playTryAgainTone(muted);
        setMsg('Almost! Start with the capital word.');
        setTimeout(() => { setPicked([]); setMsg(''); }, 900);
      }
    }
  };

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <div className="mt-4 min-h-14 rounded-2xl border-2 border-dashed border-[var(--line-strong)] bg-white/75 p-3 text-lg font-bold text-[#182018]">
        {picked.length ? picked.join(' ') : 'Tap words below in order...'}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2.5">
        {shuffled.map((w, i) => (
          <button key={`${w}-${i}`} type="button" onClick={() => tap(w)} className="rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[#182018] shadow-sm hover:bg-indigo-50">{w}</button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}

/* 9. Object Sorting */
function SortingGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const items = [
    { label: 'Mango', emoji: '🥭', cat: 'Fruit' },
    { label: 'Rabbit', emoji: '🐰', cat: 'Animal' },
    { label: 'Apple', emoji: '🍎', cat: 'Fruit' },
    { label: 'Lion', emoji: '🦁', cat: 'Animal' },
  ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const cur = items[idx % items.length];

  const choose = (bucket: string) => {
    if (bucket === cur.cat) {
      playSuccessChime(muted);
      setMsg(`Yes! ${cur.label} belongs in ${bucket}! +2⭐`);
      onWin(10, 2);
      setTimeout(() => { setMsg(''); setIdx((i) => i + 1); }, 800);
    } else {
      playTryAgainTone(muted);
      setMsg('Try the other basket!');
    }
  };

  return (
    <GlassCard className="mx-auto max-w-md text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <div className="mt-4 text-7xl">{cur.emoji}</div>
      <div className="mt-1 font-display text-2xl font-medium text-[var(--ink)]">{cur.label}</div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => choose('Fruit')} className="rounded-2xl bg-[#dcf8ec] py-4 text-sm font-bold text-[#16362b] shadow-sm">🧺 Fruit Basket</button>
        <button type="button" onClick={() => choose('Animal')} className="rounded-2xl bg-[#fff6cc] py-4 text-sm font-bold text-[#3f3108] shadow-sm">🐾 Animal Home</button>
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}

/* 10. Plant-Growing Simulation */
function PlantSimGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const [stage, setStage] = useState(0);
  const stages = [
    { emoji: '🌰', text: 'A tiny seed sits in soft soil. Add water!' },
    { emoji: '💧', text: 'Yum! Water wakes the seed. Give warm sunlight!' },
    { emoji: '🌱', text: 'A green sprout pops up! Add more sunshine & love!' },
    { emoji: '🌻', text: 'Your happy sunflower bloomed! +3⭐' },
  ];
  const cur = stages[Math.min(stage, 3)];

  const care = () => {
    if (stage >= 3) { setStage(0); return; }
    playGentlePop(muted);
    const next = stage + 1;
    setStage(next);
    if (next === 3) {
      playSuccessChime(muted);
      speakText('Your happy sunflower bloomed!', 'en', { muted });
      onWin(30, 3);
    }
  };

  return (
    <GlassCard className="mx-auto max-w-md text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <motion.div key={stage} initial={{ scale: 0.75 }} animate={{ scale: 1 }} className="mt-5 text-8xl">{cur.emoji}</motion.div>
      <p className="mt-3 text-sm font-semibold text-[var(--ink-2)]">{cur.text}</p>
      <div className="mt-5 flex justify-center gap-3">
        <button type="button" onClick={care} className="rounded-full bg-[var(--dock)] px-6 py-2.5 text-sm font-bold text-[var(--dock-ink)]">
          {stage === 0 ? '💧 Water Seed' : stage === 1 ? '☀️ Give Sunlight' : stage === 2 ? '🌱 Care More' : 'Plant Again'}
        </button>
      </div>
    </GlassCard>
  );
}

/* 11. Keyboard Letter Game */
function KeyboardGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const letters = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'];
  const [target, setTarget] = useState('A');
  const [score, setScore] = useState(0);

  const press = (ch: string) => {
    if (ch === target) {
      playSuccessChime(muted);
      setScore((s) => s + 1);
      onWin(score + 1, 1);
      setTarget(letters[Math.floor(Math.random() * letters.length)]);
    } else {
      playTryAgainTone(muted);
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (letters.includes(k)) press(k);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <GlassCard className="mx-auto max-w-xl text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="text-xs text-[var(--ink-3)]">Press or tap the glowing letter · Score {score}</p>
      <div className="mx-auto mt-4 flex h-24 w-24 items-center justify-center rounded-3xl bg-[#fff6cc] font-display text-5xl font-bold text-[#3f3108] shadow-md">
        {target}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {letters.map((l) => (
          <button key={l} type="button" onClick={() => press(l)} className="h-12 w-12 rounded-xl border border-[var(--line)] bg-white font-display text-lg font-bold text-[#182018] shadow-sm hover:-translate-y-0.5">
            {l}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

/* 12. Music Rhythm Repeater */
function RhythmGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const pads = [
    { id: 0, label: 'Do', freq: 261.63, color: '#fb7185' },
    { id: 1, label: 'Mi', freq: 329.63, color: '#facc15' },
    { id: 2, label: 'Sol', freq: 392.0, color: '#38bdf8' },
  ];
  const [pattern, setPattern] = useState([0, 2, 1]);
  const [input, setInput] = useState<number[]>([]);
  const [msg, setMsg] = useState('Tap "Play Tune" to hear the pattern!');

  const playPattern = () => {
    pattern.forEach((p, idx) => {
      setTimeout(() => playTone(pads[p].freq, 0.32, 'triangle', muted), idx * 450);
    });
    setInput([]);
    setMsg('Now repeat the tune by tapping the colour pads!');
  };

  const tapPad = (id: number) => {
    playTone(pads[id].freq, 0.3, 'triangle', muted);
    const next = [...input, id];
    setInput(next);
    if (next[next.length - 1] !== pattern[next.length - 1]) {
      playTryAgainTone(muted);
      setInput([]);
      setMsg('Good try! Tap Play Tune to listen again.');
      return;
    }
    if (next.length === pattern.length) {
      playSuccessChime(muted);
      setMsg('Lovely melody! You matched it! +3⭐');
      onWin(30, 3);
      setPattern([0, 1, 2].sort(() => Math.random() - 0.5));
      setInput([]);
    }
  };

  return (
    <GlassCard className="mx-auto max-w-md text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="mt-1 text-xs text-[var(--ink-2)]">{msg}</p>
      <button type="button" onClick={playPattern} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-5 py-2 text-xs font-bold text-[var(--dock-ink)]">
        <Volume2 className="h-3.5 w-3.5" /> Play Tune
      </button>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {pads.map((p) => (
          <button key={p.id} type="button" onClick={() => tapPad(p.id)} style={{ backgroundColor: p.color }} className="h-24 rounded-2xl text-lg font-extrabold text-[#182018] shadow-sm active:scale-95">
            {p.label}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

/* 13. Mini Tile Maze */
function MazeGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const walls = new Set(['1,0', '1,1', '3,2', '3,1']);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [won, setWon] = useState(false);

  const move = (dx: number, dy: number) => {
    if (won) return;
    const nx = Math.max(0, Math.min(3, pos.x + dx));
    const ny = Math.max(0, Math.min(3, pos.y + dy));
    if (walls.has(`${nx},${ny}`)) { playTryAgainTone(muted); return; }
    playGentlePop(muted);
    setPos({ x: nx, y: ny });
    if (nx === 3 && ny === 3) {
      setWon(true);
      playSuccessChime(muted);
      onWin(40, 3);
    }
  };

  return (
    <GlassCard className="mx-auto max-w-sm text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="text-xs text-[var(--ink-3)]">Guide 🌱 to the ⭐ goal!</p>
      <div className="mx-auto mt-4 grid w-56 grid-cols-4 gap-1.5">
        {Array.from({ length: 16 }).map((_, idx) => {
          const x = idx % 4;
          const y = Math.floor(idx / 4);
          const isWall = walls.has(`${x},${y}`);
          const isMe = pos.x === x && pos.y === y;
          const isGoal = x === 3 && y === 3;
          return (
            <div key={idx} className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${isWall ? 'bg-slate-400/50' : 'bg-white shadow-sm'}`}>
              {isMe ? '🌱' : isGoal ? '⭐' : isWall ? '🪨' : ''}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-col items-center gap-1.5">
        <button type="button" onClick={() => move(0, -1)} className="rounded-xl bg-[var(--dock)] p-2 text-[var(--dock-ink)]"><ArrowUp className="h-4 w-4" /></button>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1, 0)} className="rounded-xl bg-[var(--dock)] p-2 text-[var(--dock-ink)]"><ArrowLeft className="h-4 w-4" /></button>
          <button type="button" onClick={() => move(0, 1)} className="rounded-xl bg-[var(--dock)] p-2 text-[var(--dock-ink)]"><ArrowDown className="h-4 w-4" /></button>
          <button type="button" onClick={() => move(1, 0)} className="rounded-xl bg-[var(--dock)] p-2 text-[var(--dock-ink)]"><ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
      {won && (
        <div className="mt-3 space-y-1">
          <p className="text-sm font-bold text-emerald-700">Maze solved! +3⭐</p>
          <button type="button" onClick={() => { setPos({ x: 0, y: 0 }); setWon(false); }} className="rounded-full bg-white px-4 py-1 text-xs font-bold text-[#182018] shadow-sm">Play Again</button>
        </div>
      )}
    </GlassCard>
  );
}

/* 14. Swap-Tile Jigsaw Puzzle */
function JigsawGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const goal = ['🌱', '🌿', '🌷', '🌻'];
  const [tiles, setTiles] = useState(['🌷', '🌱', '🌻', '🌿']);
  const [sel, setSel] = useState<number | null>(null);
  const [won, setWon] = useState(false);

  const clickTile = (i: number) => {
    playGentlePop(muted);
    if (sel === null) { setSel(i); return; }
    const copy = [...tiles];
    [copy[sel], copy[i]] = [copy[i], copy[sel]];
    setTiles(copy);
    setSel(null);
    if (copy.join('') === goal.join('') && !won) {
      setWon(true);
      playSuccessChime(muted);
      onWin(40, 3);
    }
  };

  return (
    <GlassCard className="mx-auto max-w-md text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <p className="text-xs text-[var(--ink-3)]">Swap tiles to match: 🌱 → 🌿 → 🌷 → 🌻</p>
      <div className="mt-5 grid grid-cols-4 gap-3">
        {tiles.map((t, i) => (
          <button key={i} type="button" onClick={() => clickTile(i)} className={`flex h-20 items-center justify-center rounded-2xl border-2 text-4xl transition ${sel === i ? 'border-emerald-600 bg-emerald-50 scale-105' : 'border-[var(--line)] bg-white'}`}>
            {t}
          </button>
        ))}
      </div>
      {won && (
        <button type="button" onClick={() => { setTiles(['🌷', '🌱', '🌻', '🌿']); setWon(false); }} className="mt-4 rounded-full bg-[var(--dock)] px-5 py-2 text-xs font-bold text-[var(--dock-ink)]">
          Solved! +3⭐ Play Again
        </button>
      )}
    </GlassCard>
  );
}

/* 15. Listening Challenge */
function ListeningGame({ game, muted, onWin }: { game: GameDef; muted: boolean; onWin: (s: number, st: number) => void }) {
  const bank = [
    { prompt: 'Moo! I give fresh milk on the farm.', answer: 'Cow', opts: ['Cow', 'Duck', 'Lion'] },
    { prompt: 'Quack quack! I swim happily in a pond.', answer: 'Duck', opts: ['Duck', 'Cat', 'Elephant'] },
    { prompt: 'Roar! I am called the brave king of the jungle.', answer: 'Lion', opts: ['Lion', 'Rabbit', 'Fish'] },
  ];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const cur = bank[idx % bank.length];

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <h2 className="font-display text-2xl font-medium text-[var(--ink)]">{game.title}</h2>
      <button type="button" onClick={() => speakText(cur.prompt, 'en', { muted })} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--dock)] px-6 py-3 text-sm font-bold text-[var(--dock-ink)]">
        <Volume2 className="h-4 w-4" /> Tap to Listen
      </button>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {cur.opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o === cur.answer) {
                playSuccessChime(muted);
                setMsg(`Great listening! It is ${o}! +2⭐`);
                onWin(20, 2);
                setTimeout(() => { setMsg(''); setIdx((i) => i + 1); }, 900);
              } else {
                playTryAgainTone(muted);
                setMsg('Listen closely once more!');
              }
            }}
            className="rounded-2xl border border-[var(--line)] bg-white py-3 text-sm font-bold text-[#182018] shadow-sm"
          >
            {o}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}

/* 16. Domain-Specific Quick Quiz Engine */
function QuickQuizGame({ game, muted, onWin }: { game: GameDef; difficulty: string; muted: boolean; onWin: (s: number, st: number) => void }) {
  const customBank = DOMAIN_QUIZ_BANKS[game.id];
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');

  const item = customBank
    ? customBank[idx % customBank.length]
    : (() => {
        const entry = ALPHABET_DATA[idx % ALPHABET_DATA.length];
        return {
          q: `Which word begins with ${entry.letter}?`,
          visual: `${entry.letter} ${entry.emoji}`,
          options: entry.quizOptions,
          answer: entry.quizOptions.indexOf(entry.word),
        };
      })();

  return (
    <GlassCard className="mx-auto max-w-lg text-center">
      <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-3)]">{game.title}</div>
      {item.visual && <div className="mt-3 text-6xl">{item.visual}</div>}
      <h2 className="mt-2 font-display text-2xl font-medium text-[var(--ink)]">{item.q}</h2>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {item.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              if (i === item.answer) {
                playSuccessChime(muted);
                speakText(`${opt}! Wonderful!`, 'en', { muted });
                setMsg(`Yay! ${opt} is right! +2⭐`);
                onWin(10, 2);
                setTimeout(() => { setMsg(''); setIdx((x) => x + 1); }, 850);
              } else {
                playTryAgainTone(muted);
                setMsg('Almost! Peek at the hint or try again.');
              }
            }}
            className="rounded-2xl border border-[var(--line)] bg-white py-3 text-sm font-bold text-[#182018] shadow-sm transition hover:-translate-y-0.5"
          >
            {opt}
          </button>
        ))}
      </div>
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </GlassCard>
  );
}
