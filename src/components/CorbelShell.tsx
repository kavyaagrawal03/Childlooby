import { useState, type ReactNode } from 'react';
import {
  AudioLines,
  BookOpen,
  ClipboardCheck,
  FileText,
  Gamepad2,
  Globe2,
  GraduationCap,
  Home,
  Lock,
  Moon,
  Network,
  Palette,
  PlayCircle,
  ShieldCheck,
  Smile,
  Sparkles,
  Sprout,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PillTabs } from '@/src/components/UI';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { OfflineIndicator } from '@/src/components/OfflineIndicator';
import { LittleBloomMark, LittleBloomWordmark } from '@/src/components/LittleBloomLogo';
import { VoiceControlBar, VoiceSettingsModal, useVoiceRuntime } from '@/src/components/VoiceStudio';
import { AVATAR_OPTIONS } from '@/src/data/curriculum';
import { t } from '@/src/lib/i18n';
import type { Language, NavTab, ThemeMode } from '@/src/types';

export function CorbelShell({
  activeTab,
  onSelectTab,
  childName,
  childAvatar,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
  muted,
  onToggleMute,
  onOpenWelcome,
  children,
}: {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  childName: string;
  childAvatar: string;
  language: Language;
  onToggleLanguage: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenWelcome: () => void;
  children: ReactNode;
}) {
  const avatarObj = AVATAR_OPTIONS.find((a) => a.id === childAvatar) ?? AVATAR_OPTIONS[0];
  const [voiceOpen, setVoiceOpen] = useState(false);
  const voiceRt = useVoiceRuntime();

  const primaryDock: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t(language, 'home'), icon: Home },
    { id: 'worlds', label: '20 Worlds', icon: Globe2 },
    { id: 'academy', label: t(language, 'academy'), icon: GraduationCap },
    { id: 'games', label: '50 Games', icon: Gamepad2 },
    { id: 'safety', label: 'My Safety World', icon: ShieldCheck },
    { id: 'avatar', label: '3D Avatar Studio', icon: Smile },
    { id: 'studio', label: 'Studio & Pet', icon: Palette },
    { id: 'videos', label: t(language, 'videos'), icon: PlayCircle },
    { id: 'library', label: t(language, 'library'), icon: BookOpen },
    { id: 'diagrams', label: t(language, 'diagrams'), icon: Network },
    { id: 'worksheets', label: t(language, 'worksheets'), icon: FileText },
    { id: 'tests', label: t(language, 'tests'), icon: ClipboardCheck },
    { id: 'garden', label: t(language, 'garden'), icon: Sprout },
    { id: 'bloom', label: 'Bloomy AI', icon: Sparkles },
  ];

  const topTabs: { id: NavTab; label: string }[] = [
    { id: 'home', label: t(language, 'home') },
    { id: 'worlds', label: 'Worlds' },
    { id: 'academy', label: t(language, 'academy') },
    { id: 'games', label: 'Games' },
    { id: 'safety', label: 'Safety' },
    { id: 'avatar', label: 'Avatar' },
    { id: 'bloom', label: 'Bloomy' },
  ];

  const mobileTabs = [
    { id: 'home' as NavTab, label: 'Home', icon: Home },
    { id: 'worlds' as NavTab, label: 'World', icon: Globe2 },
    { id: 'games' as NavTab, label: 'Games', icon: Gamepad2 },
    { id: 'academy' as NavTab, label: 'Study', icon: GraduationCap },
    { id: 'avatar' as NavTab, label: 'Me', icon: Smile },
  ];

  return (
    <div className="relative min-h-[100dvh] w-full">
      <div className="lb-mesh" aria-hidden="true" />

      <div className="relative z-10 flex min-h-[100dvh] w-full">
        {/* Desktop Floating Left Dark Pill Dock (Corbel) */}
        <aside className="no-print sticky top-0 hidden h-[100dvh] w-[82px] shrink-0 flex-col items-center py-5 md:flex">
          <div className="flex h-full w-[62px] flex-col items-center justify-between rounded-full bg-[var(--dock)] py-3.5 text-[var(--dock-ink)] shadow-xl">
            <button
              type="button"
              onClick={onOpenWelcome}
              title="Welcome Board"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fffaf2] shadow-sm transition hover:scale-105"
            >
              <LittleBloomMark size={36} />
            </button>

            <nav className="no-scrollbar flex flex-1 flex-col items-center gap-1.5 overflow-y-auto py-3">
              {primaryDock.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                      active
                        ? 'bg-[var(--dock-active)] text-[var(--dock-active-ink)] shadow-md scale-105'
                        : 'text-[var(--dock-muted)] hover:bg-white/10 hover:text-[var(--dock-ink)]'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => onSelectTab('parent')}
              title={t(language, 'parent')}
              aria-label={t(language, 'parent')}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                activeTab === 'parent'
                  ? 'bg-[var(--dock-active)] text-[var(--dock-active-ink)] shadow-md'
                  : 'text-[var(--dock-muted)] hover:bg-white/10 hover:text-[var(--dock-ink)]'
              }`}
            >
              <Lock className="h-[18px] w-[18px]" />
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Single-Row Top Bar */}
          <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3.5 backdrop-blur-md md:px-7">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="whitespace-nowrap shrink-0 flex items-center gap-2 text-left"
            >
              <LittleBloomMark size={34} className="md:hidden" />
              <LittleBloomWordmark />
            </button>

            <div className="hidden lg:flex">
              <PillTabs
                items={topTabs}
                value={topTabs.some((x) => x.id === activeTab) ? activeTab : 'academy'}
                onChange={onSelectTab}
                layoutId="top-pill-tabs"
              />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <PWAInstallButton compact />

              <button
                type="button"
                onClick={onOpenWelcome}
                className="hidden whitespace-nowrap shrink-0 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition hover:scale-[1.03] sm:inline-flex"
                aria-label="Open Welcome page"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#55447c]" />
                <span>Welcome</span>
              </button>

              <button
                type="button"
                onClick={onToggleLanguage}
                className="whitespace-nowrap shrink-0 rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition hover:scale-[1.03]"
                aria-label="Toggle language"
              >
                {language === 'en' ? 'EN' : 'हिंदी'}
              </button>

              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                title="Voice Studio (EN & HI voices, speed, mic)"
                aria-label="Open Voice Studio"
                className={`flex h-9 shrink-0 items-center gap-1 rounded-full border px-2.5 text-xs font-bold transition hover:scale-105 ${
                  voiceRt.speaking
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 shadow-sm'
                    : 'border-[var(--line)] bg-[var(--panel-strong)] text-[var(--ink)]'
                }`}
              >
                <AudioLines className={`h-4 w-4 ${voiceRt.speaking ? 'animate-pulse text-emerald-600' : ''}`} />
                <span className="hidden sm:inline">Voice</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                title={muted ? 'Unmute audio' : 'Mute audio'}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--panel-strong)] text-[var(--ink)] transition hover:scale-105"
              >
                {muted ? <VolumeX className="h-4 w-4 text-rose-500" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--panel-strong)] text-[var(--ink)] transition hover:scale-105"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('parent')}
                title={`${childName} · Parent Hub`}
                className="whitespace-nowrap shrink-0 flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel-strong)] py-1 pl-1 pr-3 transition hover:shadow-sm"
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-base"
                  style={{ backgroundColor: avatarObj.bg }}
                >
                  {avatarObj.emoji}
                </span>
                <span className="hidden text-xs font-bold text-[var(--ink)] sm:inline">
                  {childName}
                </span>
              </button>
            </div>
          </header>

          {/* Active Page View */}
          <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-24 pt-1 md:px-7 md:pb-10">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Pill Bar */}
      <nav className="no-print fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around rounded-full bg-[var(--dock)] px-2 py-2 text-[var(--dock-ink)] shadow-2xl md:hidden">
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
                active ? 'bg-[var(--dock-active)] text-[var(--dock-active-ink)]' : 'text-[var(--dock-muted)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
      <VoiceControlBar muted={muted} onOpenSettings={() => setVoiceOpen(true)} />
      <VoiceSettingsModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        childName={childName}
        language={language}
        muted={muted}
        onToggleMute={onToggleMute}
      />
    </div>
  );
}
