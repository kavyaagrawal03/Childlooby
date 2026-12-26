import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  HardDrive,
  Lock,
  Moon,
  RotateCcw,
  Save,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import Login03 from '@/src/components/ui/login-03';
import { createInitialState, estimateStorageUsageMB } from '@/src/lib/db';
import { SECURITY_SAFEGUARDS, hashPin, validateAndSanitizeBackup } from '@/src/lib/security';
import { GlassCard } from '@/src/components/UI';
import type { ClassLevel, LittleBloomState, PaletteName, ParentSettings, ChildProfile } from '@/src/types';

const PALETTES: { id: PaletteName; label: string; swatch: string }[] = [
  { id: 'pastel', label: 'Pastel', swatch: 'linear-gradient(135deg,#dcf8ec,#ede9fe,#fff6cc)' },
  { id: 'ocean', label: 'Ocean', swatch: 'linear-gradient(135deg,#d7efff,#d2f6f0,#e7efff)' },
  { id: 'sage', label: 'Sage', swatch: 'linear-gradient(135deg,#e3eee7,#eef2de,#f9f0d8)' },
  { id: 'mono', label: 'Mono', swatch: 'linear-gradient(135deg,#f3f3f1,#d4d4d8,#a1a1aa)' },
];

export function ParentDashboard({
  state,
  onUpdateProfile,
  onUpdateSettings,
  onSwitchProfile,
  onAddProfile,
  onImportState,
  onResetAll,
  onBackHome,
}: {
  state: LittleBloomState;
  onUpdateProfile: (profile: Partial<ChildProfile>) => void;
  onUpdateSettings: (settings: Partial<ParentSettings>) => void;
  onSwitchProfile?: (profileId: string) => void;
  onAddProfile?: (name: string, currentClass: ClassLevel) => void;
  onImportState: (incoming: LittleBloomState) => void;
  onResetAll: () => void;
  onBackHome: () => void;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [storageMB, setStorageMB] = useState('0.12');
  const [childName, setChildName] = useState(state.profile.name);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileClass, setNewProfileClass] = useState<ClassLevel>('UKG');
  const [graphRange, setGraphRange] = useState<'week' | 'month'>('week');
  const [newPin, setNewPin] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const rangeBars = useMemo(() => {
    const count = graphRange === 'week' ? 7 : 30;
    const now = new Date();
    return Array.from({ length: count }).map((_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (count - 1 - idx));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return {
        label: graphRange === 'week' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] : String(d.getDate()),
        mins: state.dailyMinutesByDate[key] ?? 0,
      };
    });
  }, [graphRange, state.dailyMinutesByDate]);
  const maxRangeMins = Math.max(...rangeBars.map((b) => b.mins), 10);

  useEffect(() => {
    void estimateStorageUsageMB().then(setStorageMB);
  }, [state]);

  // Real activity distribution computed from IndexedDB logs
  const subjectTotals = useMemo(() => {
    const map: Record<string, number> = {
      English: 0,
      Hindi: 0,
      Maths: 0,
      Science: 0,
      GK: 0,
      Computer: 0,
      Creativity: 0,
      Stories: 0,
    };
    state.activityLog.forEach((entry) => {
      if (entry.subject === 'english') map.English += entry.minutes;
      else if (entry.subject === 'hindi') map.Hindi += entry.minutes;
      else if (entry.subject === 'maths') map.Maths += entry.minutes;
      else if (entry.subject === 'science') map.Science += entry.minutes;
      else if (entry.subject === 'computer') map.Computer += entry.minutes;
      else if (entry.subject === 'gk' || entry.subject === 'lifeskills') map.GK += entry.minutes;
      else if (entry.subject === 'creativity') map.Creativity += entry.minutes;
      else if (entry.subject === 'reading') map.Stories += entry.minutes;
    });
    return Object.entries(map).map(([label, mins]) => ({ label, mins }));
  }, [state.activityLog]);

  const revisionTopics = useMemo(
    () =>
      Object.entries(state.weakTopics)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]),
    [state.weakTopics],
  );

  const totalLoggedMins = subjectTotals.reduce((s, x) => s + x.mins, 0);
  const maxSubjMins = Math.max(...subjectTotals.map((x) => x.mins), 5);

  // Split Login03 Gate (adapted seamlessly to LittleBloom palette!)
  if (!unlocked) {
    return (
      <div className="-mx-4 -mt-1 md:-mx-7">
        <Login03
          mode="parent"
          childName={state.profile.name}
          childAvatar={state.profile.avatar}
          expectedPin={state.settings.pin}
          onBack={onBackHome}
          onSuccess={() => setUnlocked(true)}
        />
      </div>
    );
  }

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `littlebloom-backup-${state.profile.name.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Backup JSON downloaded.');
  };

  const handleImport = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5_000_000) {
      setNotice('Backup file is too large (max 5 MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const check = validateAndSanitizeBackup(String(reader.result ?? ''), createInitialState());
      if (check.ok) {
        onImportState(check.state);
        setNotice('Backup verified and restored safely!');
      } else {
        setNotice(check.error);
      }
    };
    reader.readAsText(file);
  };

  // Real quiz average
  const avgAccuracy =
    state.quizAttempts.length > 0
      ? Math.round(
          (state.quizAttempts.reduce((s, q) => s + (q.total > 0 ? q.score / q.total : 0), 0) /
            state.quizAttempts.length) *
            100,
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium text-[var(--ink)]">Parent Hub</h1>
          <p className="text-sm text-[var(--ink-3)]">
            Real learning progress, controls, appearance themes, and offline backup.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--panel-strong)] px-4 py-2 text-xs font-bold text-[var(--ink)]"
        >
          <Lock className="h-3.5 w-3.5" />
          Lock Hub
        </button>
      </div>

      {notice && (
        <div className="rounded-2xl border border-emerald-300/60 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
          {notice}
        </div>
      )}

      {/* Real Analytics Row (Corbel Style) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-medium text-[var(--ink)]">Time by Subject</h2>
              <p className="text-xs text-[var(--ink-3)]">Measured from saved sessions on this device</p>
            </div>
            <span className="text-xs font-bold tabular-nums text-[var(--ink)]">{totalLoggedMins} min total</span>
          </div>

          <div className="mt-5 space-y-3">
            {subjectTotals.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[var(--ink-2)]">{row.label}</span>
                  <span className="tabular-nums text-[var(--ink)]">{row.mins} min</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-500"
                    style={{ width: `${row.mins === 0 ? 0 : Math.max(6, (row.mins / maxSubjMins) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="grid grid-cols-2 gap-3 lg:col-span-5">
          <div className="rounded-2xl p-4" style={{ background: 'var(--tile-sky)', color: 'var(--tile-sky-ink)' }}>
            <div className="text-xs font-semibold opacity-75">Total Stars</div>
            <div className="mt-1 font-display text-3xl font-semibold tabular-nums">{state.stars}</div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: 'var(--tile-mint)', color: 'var(--tile-mint-ink)' }}>
            <div className="text-xs font-semibold opacity-75">Avg Quiz Score</div>
            <div className="mt-1 font-display text-3xl font-semibold tabular-nums">
              {state.quizAttempts.length > 0 ? `${avgAccuracy}%` : '—'}
            </div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: 'var(--tile-lemon)', color: 'var(--tile-lemon-ink)' }}>
            <div className="text-xs font-semibold opacity-75">Saved Drawings</div>
            <div className="mt-1 font-display text-3xl font-semibold tabular-nums">{state.drawings.length}</div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: 'var(--tile-coral)', color: 'var(--tile-coral-ink)' }}>
            <div className="text-xs font-semibold opacity-75">Stories Read</div>
            <div className="mt-1 font-display text-3xl font-semibold tabular-nums">{state.completedStories.length}</div>
          </div>
        </GlassCard>
      </div>

      {/* Real Weekly / Monthly Learning Graph + Multiple Child Profiles */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium text-[var(--ink)]">
                {graphRange === 'week' ? 'Weekly' : 'Monthly'} Learning Time
              </h2>
              <p className="text-xs text-[var(--ink-3)]">Actual saved minutes — zero fabricated numbers</p>
            </div>
            <div className="flex gap-1.5">
              {(['week', 'month'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setGraphRange(r)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    graphRange === r ? 'bg-[var(--dock)] text-[var(--dock-ink)]' : 'border border-[var(--line)] bg-white text-[#182018]'
                  }`}
                >
                  {r === 'week' ? '7 Days' : '30 Days'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex h-36 items-end gap-1.5">
            {rangeBars.map((b, i) => (
              <div key={`${b.label}-${i}`} className="flex flex-1 flex-col items-center gap-1" title={`${b.label}: ${b.mins} min`}>
                <div
                  className={`w-full rounded-t-md transition-all ${b.mins > 0 ? 'bg-emerald-500' : 'bg-black/[0.08] dark:bg-white/[0.1]'}`}
                  style={{ height: `${b.mins === 0 ? 8 : Math.max(14, (b.mins / maxRangeMins) * 100)}%` }}
                />
                {(graphRange === 'week' || i % 5 === 0) && (
                  <span className="text-[10px] font-semibold text-[var(--ink-3)]">{b.label}</span>
                )}
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="space-y-3 lg:col-span-5">
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">Child Profiles ({state.profiles.length})</h2>
          <div className="flex flex-wrap gap-2">
            {state.profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSwitchProfile?.(p.id);
                  setChildName(p.name);
                  setNotice(`Switched active learner to ${p.name}.`);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  p.id === state.profile.id ? 'bg-[var(--dock)] text-[var(--dock-ink)]' : 'border border-[var(--line)] bg-white text-[#182018]'
                }`}
              >
                {p.name} ({p.currentClass})
              </button>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="Add another child"
              className="flex-1 rounded-xl border border-[var(--line)] bg-white/85 px-3 py-2 text-xs font-semibold text-[#182018]"
            />
            <select
              value={newProfileClass}
              onChange={(e) => setNewProfileClass(e.target.value as ClassLevel)}
              className="rounded-xl border border-[var(--line)] bg-white px-2 py-2 text-xs font-bold text-[#182018]"
            >
              <option value="UKG">UKG</option>
              <option value="Class 1">Class 1</option>
              <option value="Class 2">Class 2</option>
              <option value="Class 3">Class 3</option>
            </select>
            <button
              type="button"
              onClick={() => {
                if (!newProfileName.trim()) return;
                onAddProfile?.(newProfileName, newProfileClass);
                setChildName(newProfileName.trim());
                setNewProfileName('');
                setNotice('Added new child profile!');
              }}
              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
            >
              Add
            </button>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white/50 p-3 text-xs text-[var(--ink-2)] dark:bg-white/[0.04]">
            <strong>Offline Content Cached:</strong> {state.downloadedContent.join(' · ')}
            <br />
            <strong>Class 1 Skills Completed:</strong> {state.completedClass1Topics.length}
            <br />
            <strong>Original Stories Saved:</strong> {state.createdStories.length} · <strong>Vocab Words:</strong> {state.vocabNotebook.length}
          </div>
        </GlassCard>
      </div>

      {/* Gentle Revision Topics (auto-tracked from quiz mistakes) */}
      {revisionTopics.length > 0 && (
        <GlassCard>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-medium text-[var(--ink)]">Topics for Gentle Revision</h2>
              <p className="text-xs text-[var(--ink-3)]">
                Based on recent quiz answers — revisit playfully with zero pressure.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {revisionTopics.map(([topic, count]) => (
              <div
                key={topic}
                className="inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-900"
              >
                <span className="capitalize">{topic}</span>
                <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] tabular-nums">
                  {count}×
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <GlassCard className="space-y-4">
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">Child Profile & Controls</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              className="flex-1 rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2 text-sm font-semibold text-[#182018]"
              placeholder="Child nickname"
            />
            <button
              type="button"
              onClick={() => {
                onUpdateProfile({ name: childName.trim() || state.profile.name });
                setNotice('Child name updated.');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
            >
              <Save className="h-3.5 w-3.5" /> Save
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 dark:bg-white/[0.04]">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Active Class Level</div>
              <div className="text-xs text-[var(--ink-3)]">Switch between UKG and Class 3 anytime</div>
            </div>
            <select
              value={state.profile.currentClass}
              onChange={(e) => {
                const cls = e.target.value as ClassLevel;
                onUpdateProfile({ currentClass: cls, className: cls });
                setNotice(`Updated class level to ${cls}.`);
              }}
              className="rounded-xl border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-bold text-[#182018]"
            >
              <option value="UKG">UKG</option>
              <option value="Class 1">Class 1</option>
              <option value="Class 2">Class 2</option>
              <option value="Class 3">Class 3</option>
            </select>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 dark:bg-white/[0.04]">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Bloomy AI Teacher</div>
              <div className="text-xs text-[var(--ink-3)]">Allow guided voice & text Q&A</div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ aiEnabled: !state.settings.aiEnabled })}
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                state.settings.aiEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-800'
              }`}
            >
              {state.settings.aiEnabled ? 'Enabled' : 'Paused'}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 dark:bg-white/[0.04]">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Future Class (Class 1 Prep)</div>
              <div className="text-xs text-[var(--ink-3)]">Unlock Class 1 readiness lessons when ready</div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ class1Unlocked: !state.settings.class1Unlocked })}
              className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                state.settings.class1Unlocked ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-800'
              }`}
            >
              {state.settings.class1Unlocked ? 'Unlocked' : 'Locked'}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 dark:bg-white/[0.04]">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Daily Learning Goal</div>
              <div className="text-xs text-[var(--ink-3)]">Minutes per day</div>
            </div>
            <div className="flex gap-1.5">
              {[15, 20, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onUpdateProfile({ dailyMinutesGoal: m });
                    onUpdateSettings({ dailyLimitMinutes: m });
                  }}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                    state.profile.dailyMinutesGoal === m
                      ? 'bg-[var(--dock)] text-[var(--dock-ink)]'
                      : 'border border-[var(--line)] bg-white text-[#182018]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 dark:bg-white/[0.04]">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Eye-Break Reminder</div>
              <div className="text-xs text-[var(--ink-3)]">Gentle stretch nudge during play</div>
            </div>
            <div className="flex gap-1.5">
              {[10, 15, 20].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ breakReminderMinutes: m });
                    setNotice(`Eye-break reminder set to every ${m} minutes.`);
                  }}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                    state.settings.breakReminderMinutes === m
                      ? 'bg-[var(--dock)] text-[var(--dock-ink)]'
                      : 'border border-[var(--line)] bg-white text-[#182018]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 dark:bg-white/[0.04]">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">Routine Block Length</div>
              <div className="text-xs text-[var(--ink-3)]">Minutes per daily mission step</div>
            </div>
            <div className="flex gap-1.5">
              {[3, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ routineBlockMinutes: m });
                    setNotice(`Daily routine blocks set to ${m} minutes.`);
                  }}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-bold tabular-nums ${
                    state.settings.routineBlockMinutes === m
                      ? 'bg-[var(--dock)] text-[var(--dock-ink)]'
                      : 'border border-[var(--line)] bg-white text-[#182018]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="New 4-digit PIN"
              className="flex-1 rounded-xl border border-[var(--line)] bg-white/85 px-3.5 py-2 text-sm font-bold tracking-widest text-[#182018]"
            />
            <button
              type="button"
              onClick={() => {
                if (newPin.length === 4) {
                  void hashPin(newPin).then((hashed) => {
                    onUpdateSettings({ pin: hashed });
                    setNewPin('');
                    setNotice('Parent PIN updated and encrypted safely.');
                  });
                } else {
                  setNotice('Please enter exactly 4 digits for the new PIN.');
                }
              }}
              className="rounded-xl border border-[var(--line-strong)] bg-white px-4 py-2 text-xs font-bold text-[#182018]"
            >
              Update PIN
            </button>
          </div>
        </GlassCard>

        {/* Appearance & Offline Storage */}
        <GlassCard className="space-y-4">
          <h2 className="font-display text-xl font-medium text-[var(--ink)]">Appearance & Offline Data</h2>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--ink-2)]">Color Theme</span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: state.settings.theme === 'light' ? 'dark' : 'light' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-white px-4 py-1.5 text-xs font-bold text-[#182018]"
            >
              {state.settings.theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              {state.settings.theme === 'light' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold text-[var(--ink-2)]">Dashboard Palette</div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdateSettings({ palette: p.id })}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2 transition ${
                    state.settings.palette === p.id ? 'border-[var(--ink)] bg-white/80 dark:bg-white/10' : 'border-transparent bg-black/[0.03]'
                  }`}
                >
                  <span className="h-8 w-full rounded-xl" style={{ background: p.swatch }} />
                  <span className="text-xs font-bold text-[var(--ink)]">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/50 px-4 py-3 text-xs dark:bg-white/[0.04]">
            <span className="inline-flex items-center gap-2 font-semibold text-[var(--ink-2)]">
              <HardDrive className="h-4 w-4 text-emerald-600" />
              Offline IndexedDB Usage
            </span>
            <span className="font-bold tabular-nums text-[var(--ink)]">{storageMB} MB</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportBackup}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dock)] px-4 py-2 text-xs font-bold text-[var(--dock-ink)]"
            >
              <Download className="h-3.5 w-3.5" /> Export Backup
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-white px-4 py-2 text-xs font-bold text-[#182018]">
              <Upload className="h-3.5 w-3.5" /> Import JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => handleImport(e.target.files?.[0])}
              />
            </label>
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 4000);
                } else {
                  onResetAll();
                  setConfirmReset(false);
                  setNotice('All learning progress reset.');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset ? 'Tap again to confirm' : 'Reset Data'}
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Security & Child Safety Shield Overview */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-medium text-[var(--ink)]">Security &amp; Child Privacy Shield</h2>
              <p className="text-xs text-[var(--ink-3)]">Active protections keeping your child’s data and sessions safe</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            5 Safeguards Active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {SECURITY_SAFEGUARDS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--line)] bg-white/75 p-4 dark:bg-white/[0.04]"
            >
              <div className="text-sm font-bold text-[var(--ink)]">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-3)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
