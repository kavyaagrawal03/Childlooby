import * as React from 'react';
import { ArrowRight, ChevronLeft, KeyRound, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { LittleBloomMark, LittleBloomWordmark } from '@/src/components/LittleBloomLogo';
import { AVATAR_OPTIONS } from '@/src/data/curriculum';
import {
  clearPinLockout,
  getPinLockoutStatus,
  recordPinFailure,
  verifyPin,
} from '@/src/lib/security';

const jitter = (i: number) => {
  const value = Math.sin(i + 1) * 10_000;
  return value - Math.floor(value);
};

export const FloatingPaths = ({ position, colorClass = 'text-emerald-600' }: { position: number; colorClass?: string }) => {
  const reduceMotion = useReducedMotion();
  const paths = React.useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        d: `M-${380 - i * 6 * position} -${189 + i * 7}C-${380 - i * 6 * position} -${189 + i * 7} -${312 - i * 6 * position} ${216 - i * 6} ${152 - i * 6 * position} ${343 - i * 6}C${616 - i * 6 * position} ${470 - i * 6} ${684 - i * 6 * position} ${875 - i * 6} ${684 - i * 6 * position} ${875 - i * 6}`,
        width: 0.65 + i * 0.035,
      })),
    [position],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg className={cn('h-full w-full', colorClass)} fill="none" viewBox="0 0 696 316" preserveAspectRatio="xMidYMid slice">
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            initial={{ pathLength: 0.35 }}
            animate={reduceMotion ? undefined : { pathLength: 1, pathOffset: [0, 1, 0] }}
            stroke="currentColor"
            className="opacity-55"
            strokeOpacity={0.08 + path.id * 0.025}
            strokeWidth={path.width}
            transition={{
              duration: 22 + jitter(path.id) * 12,
              repeat: Number.POSITIVE_INFINITY,
              ease: 'linear',
            }}
          />
        ))}
      </svg>
    </div>
  );
};

export interface Login03Props {
  mode?: 'parent' | 'child';
  childName?: string;
  childAvatar?: string;
  expectedPin?: string;
  title?: string;
  subtitle?: string;
  quote?: string;
  quoteHighlight?: string;
  quoteAuthor?: string;
  quoteSub?: string;
  onBack?: () => void;
  onSuccess?: () => void;
  onOpenDashboard?: () => void;
}

export function Login03({
  mode = 'parent',
  childName = 'Aarav',
  childAvatar = 'Sprout',
  expectedPin = '1234',
  title,
  subtitle,
  quote = 'Small curious steps every day grow into confident, joyful minds that love to',
  quoteHighlight = 'discover the world',
  quoteAuthor = 'LittleBloom Philosophy',
  quoteSub = 'Ages 4–8 · UKG–Class 3',
  onBack,
  onSuccess,
  onOpenDashboard,
}: Login03Props) {
  const [pin, setPin] = React.useState('');
  const [error, setError] = React.useState('');
  const [entering, setEntering] = React.useState(false);
  const [checking, setChecking] = React.useState(false);
  const [lockSeconds, setLockSeconds] = React.useState(() => getPinLockoutStatus().remainingSec);
  const avatarObj = AVATAR_OPTIONS.find((a) => a.id === childAvatar) ?? AVATAR_OPTIONS[0];

  React.useEffect(() => {
    if (lockSeconds <= 0) return;
    const id = window.setInterval(() => {
      const next = getPinLockoutStatus().remainingSec;
      setLockSeconds(next);
      if (next === 0) setError('');
    }, 500);
    return () => window.clearInterval(id);
  }, [lockSeconds]);

  const heading = title ?? (mode === 'parent' ? 'Parent Hub Lock.' : `Welcome back, ${childName}.`);
  const desc =
    subtitle ??
    (mode === 'parent'
      ? 'Enter your 4-digit parent PIN to manage controls, safety, and daily limits. (Default PIN: 1234)'
      : 'Tap below to step right back into your calm learning garden.');

  const submitPin = async (value: string) => {
    if (checking || entering) return;
    const status = getPinLockoutStatus();
    if (status.locked) {
      setLockSeconds(status.remainingSec);
      setError(`Too many tries. Please wait ${status.remainingSec}s before trying again.`);
      setPin('');
      return;
    }

    setChecking(true);
    const matched = await verifyPin(value, expectedPin);
    setChecking(false);

    if (matched) {
      clearPinLockout();
      setError('');
      setEntering(true);
      window.setTimeout(() => {
        setEntering(false);
        onSuccess?.();
      }, 240);
    } else {
      const fail = recordPinFailure();
      if (fail.locked) {
        setLockSeconds(fail.remainingSec);
        setError(`Locked for ${fail.remainingSec}s after 5 incorrect tries.`);
      } else {
        setError(`That PIN did not match. ${fail.attemptsLeft} ${fail.attemptsLeft === 1 ? 'try' : 'tries'} left.`);
      }
      setPin('');
    }
  };

  return (
    <section
      data-slot="login"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#fbfaf7] text-[#182018] lg:grid lg:grid-cols-2 dark:bg-[#111614] dark:text-[#f3f4f0]"
    >
      {/* Left Split Animated Aside */}
      <aside
        data-slot="login-aside"
        className="relative hidden h-full flex-col overflow-hidden border-r border-black/[0.08] p-10 lg:flex dark:border-white/[0.08]"
        style={{
          background:
            'linear-gradient(155deg, rgba(220,248,236,0.68) 0%, rgba(237,233,254,0.62) 52%, rgba(255,246,204,0.55) 100%)',
        }}
      >
        <div className="absolute inset-0 dark:opacity-35">
          <FloatingPaths position={1} colorClass="text-emerald-700" />
          <FloatingPaths position={-1} colorClass="text-indigo-500" />
        </div>

        <div className="relative z-10 flex items-center gap-2.5">
          <LittleBloomMark size={38} />
          <LittleBloomWordmark className="text-[22px]" />
        </div>

        <motion.figure
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mt-auto flex max-w-md flex-col gap-3 rounded-[28px] border border-white/75 bg-white/65 p-6 backdrop-blur-md"
        >
          <blockquote className="font-display text-2xl leading-[1.28] tracking-tight text-[#182018] md:text-[27px]">
            “{quote}{' '}
            <span className="italic text-[#2e6b53]">{quoteHighlight}</span>.”
          </blockquote>
          <figcaption className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526055]">
            <span>{quoteAuthor}</span>
            <span aria-hidden="true" className="opacity-40">|</span>
            <span>{quoteSub}</span>
          </figcaption>
        </motion.figure>
      </aside>

      {/* Right Interactive Sign-In / Parent Gate Panel */}
      <div
        data-slot="login-main"
        className="relative flex min-h-[100dvh] flex-col justify-center px-6 py-10 sm:px-10 lg:min-h-0"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            background:
              'radial-gradient(65% 60% at 88% 12%, rgba(220,248,236,0.75) 0%, transparent 60%), radial-gradient(50% 50% at 15% 88%, rgba(237,233,254,0.65) 0%, transparent 65%)',
          }}
        />

        {onBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="absolute left-5 top-6 z-10 gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto w-full max-w-sm space-y-6"
        >
          <div className="flex items-center gap-2.5 lg:hidden">
            <LittleBloomMark size={36} />
            <LittleBloomWordmark className="text-[22px]" />
          </div>

          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl shadow-sm"
              style={{ backgroundColor: avatarObj.bg }}
            >
              {mode === 'parent' ? '🛡️' : avatarObj.emoji}
            </span>
            <div className="text-xs font-semibold text-[var(--ink-3)]">
              <div className="text-[var(--ink)]">{mode === 'parent' ? 'Grown-Ups Only' : `${childName} · UKG`}</div>
              <div>{mode === 'parent' ? 'Safe controls & progress' : 'Offline-ready garden'}</div>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl font-medium tracking-tight text-[var(--ink)] sm:text-[42px]">
              {heading}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink-3)]">{desc}</p>
          </div>

          {mode === 'parent' ? (
            <div className="space-y-4">
              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex h-13 w-13 items-center justify-center rounded-2xl border-2 font-display text-2xl font-bold transition',
                      pin.length > i
                        ? 'border-emerald-600 bg-emerald-50 text-[#182018] dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-[var(--line-strong)] bg-white/80 text-[var(--ink-soft)] dark:bg-white/[0.04]',
                    )}
                  >
                    {pin.length > i ? '•' : ''}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'OK'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    disabled={lockSeconds > 0 || checking}
                    onClick={() => {
                      if (lockSeconds > 0 || checking) return;
                      if (key === 'Clear') {
                        setPin('');
                        setError('');
                      } else if (key === 'OK') {
                        void submitPin(pin);
                      } else if (pin.length < 4) {
                        const next = pin + key;
                        setPin(next);
                        setError('');
                        if (next.length === 4) void submitPin(next);
                      }
                    }}
                    className={cn(
                      'rounded-2xl border py-3.5 text-sm font-bold tabular-nums transition active:scale-95 disabled:opacity-45',
                      key === 'OK'
                        ? 'border-transparent bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border-[var(--line)] bg-white/85 text-[#182018] shadow-sm hover:bg-white dark:bg-white/[0.06] dark:text-[var(--ink)]',
                    )}
                  >
                    {key}
                  </button>
                ))}
              </div>

              {error && (
                <p className="flex items-center gap-1.5 rounded-2xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <Button
                variant="default"
                size="lg"
                disabled={entering || checking || lockSeconds > 0 || pin.length < 4}
                onClick={() => void submitPin(pin)}
                className="w-full"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {lockSeconds > 0
                    ? `Try again in ${lockSeconds}s`
                    : checking
                      ? 'Checking PIN…'
                      : entering
                        ? 'Unlocking Parent Hub…'
                        : 'Unlock Parent Hub'}
                </span>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Button
                variant="default"
                size="lg"
                onClick={onOpenDashboard ?? onSuccess}
                className="w-full"
              >
                <Sparkles className="h-4 w-4" />
                <span>Continue Learning as {childName}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={onBack}
                className="w-full"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Back to Welcome</span>
              </Button>
            </div>
          )}

          <p className="text-center text-xs text-[var(--ink-3)]">
            All child progress stays safely stored on this device · Zero ads, zero tracking.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export default Login03;
