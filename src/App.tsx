import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  createInitialState,
  loadAppState,
  makeDefaultProfile,
  resetAppState,
  saveAppState,
  todayKey,
} from '@/src/lib/db';
import { WelcomeBoard } from '@/src/components/WelcomeBoard';
import { CorbelShell } from '@/src/components/CorbelShell';
import { HomeDashboard } from '@/src/components/HomeDashboard';
import { WorldsHub } from '@/src/components/WorldsHub';
import { AcademyView } from '@/src/components/AcademyView';
import { GamesCenter } from '@/src/components/GamesCenter';
import { CreativeHub } from '@/src/components/CreativeHub';
import { VideoCenter } from '@/src/components/VideoCenter';
import { VisualDiagrams } from '@/src/components/VisualDiagrams';
import { ReadingLibrary } from '@/src/components/ReadingLibrary';
import { WorksheetsCenter } from '@/src/components/WorksheetsCenter';
import { AssessmentCenter } from '@/src/components/AssessmentCenter';
import { GardenCertificateView } from '@/src/components/GardenCertificateView';
import { BloomAI } from '@/src/components/BloomAI';
import { ParentDashboard } from '@/src/components/ParentDashboard';
import { AvatarStudio } from '@/src/components/AvatarStudio';
import { SafetyAcademy } from '@/src/components/SafetyAcademy';
import Login03 from '@/src/components/ui/login-03';
import { OrbitHero } from '@/src/components/ui/orbit-cards-hero';
import { WelcomeShowcase } from '@/src/components/WelcomeShowcase';
import SculptureHero from '@/src/components/ui/liquid-sculpture-hero';
import { ASSETS } from '@/src/lib/assets';
import type {
  AcademySubject,
  AssessmentPack,
  AvatarConfig,
  BloomMessage,
  ChildProfile,
  ClassLevel,
  LittleBloomState,
  NavTab,
  NoteEntry,
  ParentSettings,
  PetState,
  SavedStory,
  VocabEntry,
} from '@/src/types';

function addMinutes(
  map: Record<string, number>,
  mins: number,
): Record<string, number> {
  const key = todayKey();
  return { ...map, [key]: (map[key] ?? 0) + mins };
}

function addBadge(badges: string[], badgeId: string): string[] {
  return badges.includes(badgeId) ? badges : [...badges, badgeId];
}

export default function App() {
  const [state, setState] = useState<LittleBloomState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<'welcome' | 'login' | 'orbit' | 'showcase' | 'sculpture' | 'app'>('welcome');
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [academySubject, setAcademySubject] = useState<AcademySubject>('english');

  useEffect(() => {
    void loadAppState().then((loaded) => {
      setState(loaded);
      if (loaded.hasCompletedOnboarding) {
        setScreen('app');
      }
      setHydrated(true);
    });
  }, []);

  // Persist to IndexedDB (+ localStorage fallback) after hydration
  useEffect(() => {
    if (!hydrated) return;
    void saveAppState(state);
  }, [state, hydrated]);

  // Sync Tailwind dark mode + Corbel palette attribute on root element
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-palette', state.settings.palette);
  }, [state.settings.theme, state.settings.palette]);

  const handleCompleteOnboarding = useCallback((profile: ChildProfile, pin: string) => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      profile,
      profiles: prev.profiles.some((p) => p.id === profile.id)
        ? prev.profiles.map((p) => (p.id === profile.id ? profile : p))
        : [...prev.profiles, profile],
      settings: {
        ...prev.settings,
        pin,
        dailyLimitMinutes: profile.dailyMinutesGoal,
      },
    }));
    setActiveTab('home');
    setScreen('app');
  }, []);

  const handleMarkLessonDone = useCallback(
    (lessonId: string, subject: AcademySubject, title: string, stars = 2, mins = 2) => {
      setState((prev) => {
        const already = prev.completedLessons.includes(lessonId);
        const completedLessons = already ? prev.completedLessons : [...prev.completedLessons, lessonId];
        let badges = prev.badges;
        if (completedLessons.filter((id) => id.startsWith('alpha-')).length >= 5) {
          badges = addBadge(badges, 'alpha_friend');
        }
        if (subject === 'maths') {
          badges = addBadge(badges, 'math_star');
        }
        return {
          ...prev,
          completedLessons,
          badges,
          stars: prev.stars + (already ? 0 : stars),
          dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, mins),
          activityLog: [
            ...prev.activityLog,
            { id: `act-${Date.now()}`, date: todayKey(), subject, title, minutes: mins, stars: already ? 0 : stars },
          ],
        };
      });
    },
    [],
  );

  const handleSaveDrawing = useCallback((title: string, dataUrl: string) => {
    setState((prev) => ({
      ...prev,
      drawings: [
        { id: `draw-${Date.now()}`, title, dataUrl, createdAt: todayKey() },
        ...prev.drawings.slice(0, 11),
      ],
      stars: prev.stars + 3,
      badges: addBadge(prev.badges, 'artist_badge'),
      dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 3),
      activityLog: [
        ...prev.activityLog,
        { id: `act-${Date.now()}`, date: todayKey(), subject: 'creativity', title: `Drawing: ${title}`, minutes: 3, stars: 3 },
      ],
    }));
  }, []);

  const handleDeleteDrawing = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      drawings: prev.drawings.filter((d) => d.id !== id),
    }));
  }, []);

  const handleSaveGameScore = useCallback((gameId: string, title: string, score: number, stars: number) => {
    setState((prev) => {
      const existing = prev.gameScores[gameId];
      return {
        ...prev,
        stars: prev.stars + stars,
        badges: addBadge(prev.badges, 'game_champ'),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 3),
        gameScores: {
          ...prev.gameScores,
          [gameId]: {
            gameId,
            highScore: Math.max(existing?.highScore ?? 0, score),
            starsEarned: (existing?.starsEarned ?? 0) + stars,
            plays: (existing?.plays ?? 0) + 1,
            lastPlayed: todayKey(),
          },
        },
        activityLog: [
          ...prev.activityLog,
          { id: `act-${Date.now()}`, date: todayKey(), subject: 'games', title, minutes: 3, stars },
        ],
      };
    });
  }, []);

  const handleMarkVideoDone = useCallback((videoId: string, title: string, mins: number) => {
    setState((prev) => {
      const already = prev.completedVideos.includes(videoId);
      return {
        ...prev,
        completedVideos: already ? prev.completedVideos : [...prev.completedVideos, videoId],
        stars: prev.stars + (already ? 0 : 2),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, mins),
        activityLog: [
          ...prev.activityLog,
          { id: `act-${Date.now()}`, date: todayKey(), subject: 'videos', title, minutes: mins, stars: already ? 0 : 2 },
        ],
      };
    });
  }, []);

  const handleMarkDiagramDone = useCallback((diagramId: string, title: string) => {
    setState((prev) => {
      const already = prev.completedDiagrams.includes(diagramId);
      return {
        ...prev,
        completedDiagrams: already ? prev.completedDiagrams : [...prev.completedDiagrams, diagramId],
        badges: addBadge(prev.badges, 'science_scout'),
        stars: prev.stars + (already ? 0 : 2),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 2),
        activityLog: [
          ...prev.activityLog,
          { id: `act-${Date.now()}`, date: todayKey(), subject: 'science', title, minutes: 2, stars: already ? 0 : 2 },
        ],
      };
    });
  }, []);

  const handleMarkStoryDone = useCallback((storyId: string, title: string) => {
    setState((prev) => {
      const already = prev.completedStories.includes(storyId);
      return {
        ...prev,
        completedStories: already ? prev.completedStories : [...prev.completedStories, storyId],
        badges: addBadge(prev.badges, 'story_lover'),
        stars: prev.stars + (already ? 0 : 3),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 4),
        activityLog: [
          ...prev.activityLog,
          { id: `act-${Date.now()}`, date: todayKey(), subject: 'reading', title, minutes: 4, stars: already ? 0 : 3 },
        ],
      };
    });
  }, []);

  const handleMarkWorksheetDone = useCallback((wsId: string, title: string) => {
    setState((prev) => {
      const already = prev.completedWorksheets.includes(wsId);
      return {
        ...prev,
        completedWorksheets: already ? prev.completedWorksheets : [...prev.completedWorksheets, wsId],
        stars: prev.stars + (already ? 0 : 3),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 4),
        activityLog: [
          ...prev.activityLog,
          { id: `act-${Date.now()}`, date: todayKey(), subject: 'worksheets', title, minutes: 4, stars: already ? 0 : 3 },
        ],
      };
    });
  }, []);

  const handleSaveQuizAttempt = useCallback(
    (quizId: string, title: string, subject: AssessmentPack['subject'], score: number, total: number) => {
      setState((prev) => ({
        ...prev,
        stars: prev.stars + Math.max(1, score),
        badges: addBadge(prev.badges, 'quiz_hero'),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 3),
        quizAttempts: [
          ...prev.quizAttempts,
          { id: `quiz-${Date.now()}`, quizId, title, subject, score, total, date: todayKey() },
        ],
        activityLog: [
          ...prev.activityLog,
          {
            id: `act-${Date.now()}`,
            date: todayKey(),
            subject: 'tests',
            title,
            minutes: 3,
            stars: Math.max(1, score),
            score,
            total,
          },
        ],
      }));
    },
    [],
  );

  const handleAppendChat = useCallback((msg: BloomMessage) => {
    setState((prev) => ({
      ...prev,
      bloomChat: [...prev.bloomChat.slice(-29), msg],
      dailyMinutesByDate: msg.role === 'user' ? addMinutes(prev.dailyMinutesByDate, 1) : prev.dailyMinutesByDate,
    }));
  }, []);

  const handleUpdateProfile = useCallback((partial: Partial<ChildProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...partial } }));
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<ParentSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  }, []);

  const handleRecordMistake = useCallback((subject: string) => {
    setState((prev) => ({
      ...prev,
      weakTopics: {
        ...prev.weakTopics,
        [subject]: (prev.weakTopics[subject] ?? 0) + 1,
      },
    }));
  }, []);

  const handleUnlockPlant = useCallback((plantId: string, cost: number) => {
    setState((prev) => {
      if (prev.gardenPlants.includes(plantId) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        gardenPlants: [...prev.gardenPlants, plantId],
      };
    });
  }, []);

  const handleUnlockAccessory = useCallback((accId: string, cost: number) => {
    setState((prev) => {
      if (prev.unlockedAccessories.includes(accId) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedAccessories: [...prev.unlockedAccessories, accId],
        equippedAccessory: accId,
      };
    });
  }, []);

  const handleEquipAccessory = useCallback((accId: string) => {
    setState((prev) => ({ ...prev, equippedAccessory: accId }));
  }, []);

  const handleCompleteClass1Topic = useCallback((topicId: string, title: string) => {
    setState((prev) => {
      const already = prev.completedClass1Topics.includes(topicId);
      return {
        ...prev,
        completedClass1Topics: already ? prev.completedClass1Topics : [...prev.completedClass1Topics, topicId],
        stars: prev.stars + (already ? 0 : 3),
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 2),
        activityLog: [
          ...prev.activityLog,
          { id: `act-${Date.now()}`, date: todayKey(), subject: 'future', title, minutes: 2, stars: already ? 0 : 3 },
        ],
      };
    });
  }, []);

  const handleUpdatePet = useCallback((partial: Partial<PetState>) => {
    setState((prev) => ({ ...prev, pet: { ...prev.pet, ...partial } }));
  }, []);

  const handleUnlockDecor = useCallback((id: string, cost: number) => {
    setState((prev) => {
      if (prev.unlockedRoomDecor.includes(id) || prev.stars < cost) return prev;
      return {
        ...prev,
        stars: prev.stars - cost,
        unlockedRoomDecor: [...prev.unlockedRoomDecor, id],
        placedRoomDecor: [...prev.placedRoomDecor, id],
      };
    });
  }, []);

  const handleToggleDecor = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      placedRoomDecor: prev.placedRoomDecor.includes(id)
        ? prev.placedRoomDecor.filter((x) => x !== id)
        : [...prev.placedRoomDecor, id],
    }));
  }, []);

  const handleAddStory = useCallback((story: Omit<SavedStory, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      stars: prev.stars + 3,
      createdStories: [
        { id: `st-${Date.now()}`, createdAt: todayKey(), ...story },
        ...prev.createdStories,
      ],
      activityLog: [
        ...prev.activityLog,
        { id: `act-${Date.now()}`, date: todayKey(), subject: 'studio', title: `Story: ${story.title}`, minutes: 3, stars: 3 },
      ],
    }));
  }, []);

  const handleDeleteStory = useCallback((id: string) => {
    setState((prev) => ({ ...prev, createdStories: prev.createdStories.filter((s) => s.id !== id) }));
  }, []);

  const handleAddVocab = useCallback((entry: Omit<VocabEntry, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      vocabNotebook: [{ id: `voc-${Date.now()}`, createdAt: todayKey(), ...entry }, ...prev.vocabNotebook],
    }));
  }, []);

  const handleDeleteVocab = useCallback((id: string) => {
    setState((prev) => ({ ...prev, vocabNotebook: prev.vocabNotebook.filter((v) => v.id !== id) }));
  }, []);

  const handleAddNote = useCallback((note: Omit<NoteEntry, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      digitalNotes: [{ id: `note-${Date.now()}`, createdAt: todayKey(), ...note }, ...prev.digitalNotes],
    }));
  }, []);

  const handleDeleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, digitalNotes: prev.digitalNotes.filter((n) => n.id !== id) }));
  }, []);

  const handleAnswerQotd = useCallback((date: string) => {
    setState((prev) => {
      if (prev.questionOfDayDate === date) return prev;
      return {
        ...prev,
        questionOfDayDate: date,
        stars: prev.stars + 2,
        dailyMinutesByDate: addMinutes(prev.dailyMinutesByDate, 1),
      };
    });
  }, []);

  const handleSwitchProfile = useCallback((profileId: string) => {
    setState((prev) => {
      const target = prev.profiles.find((p) => p.id === profileId);
      if (!target) return prev;
      return { ...prev, profile: target };
    });
  }, []);

  const handleAddProfile = useCallback((name: string, currentClass: ClassLevel) => {
    const newProf = makeDefaultProfile(`child-${Date.now()}`, name.trim() || 'Little Friend');
    newProf.currentClass = currentClass;
    newProf.className = currentClass;
    setState((prev) => ({
      ...prev,
      profile: newProf,
      profiles: [...prev.profiles, newProf],
    }));
  }, []);

  const handleSaveAvatar = useCallback((avatarConfig: AvatarConfig, mascot: string) => {
    setState((prev) => {
      const updated = { ...prev.profile, avatarConfig, mascot };
      return {
        ...prev,
        profile: updated,
        profiles: prev.profiles.map((p) => (p.id === updated.id ? updated : p)),
      };
    });
  }, []);

  const handleChangeGender = useCallback((gender: ChildProfile['gender']) => {
    setState((prev) => {
      const updated = { ...prev.profile, gender };
      return {
        ...prev,
        profile: updated,
        profiles: prev.profiles.map((p) => (p.id === updated.id ? updated : p)),
      };
    });
  }, []);

  const handleResetAll = useCallback(() => {
    void resetAppState().then((fresh) => {
      setState(fresh);
      setActiveTab('home');
      setScreen('welcome');
    });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      {screen === 'welcome' && (
        <WelcomeBoard
          initialProfile={state.profile}
          onComplete={handleCompleteOnboarding}
          onChangeGender={handleChangeGender}
          onChangeProfileQuick={handleUpdateProfile}
          onStartPlaying={() => {
            setActiveTab('games');
            setScreen('app');
          }}
          onJumpToTab={(tab) => {
            setActiveTab(tab);
            setScreen('app');
          }}
          onJumpToSubject={(subj) => {
            setAcademySubject(subj);
            setActiveTab('academy');
            setScreen('app');
          }}
          onPreview={() => {
            setActiveTab('home');
            setScreen('app');
          }}
          onOpenParentSignIn={() => setScreen('login')}
          onOpenExperience={(mode) => setScreen(mode)}
        />
      )}

      {screen === 'login' && (
        <Login03
          mode="parent"
          childName={state.profile.name}
          childAvatar={state.profile.avatar}
          expectedPin={state.settings.pin}
          onBack={() => setScreen('welcome')}
          onSuccess={() => {
            setActiveTab('parent');
            setScreen('app');
          }}
        />
      )}

      {screen === 'orbit' && (
        <div className="relative min-h-screen bg-[#fbfaf7]">
          <OrbitHero
            childName={state.profile.name}
            onChangeName={(name) => handleUpdateProfile({ name })}
            favoriteColor={state.profile.favoriteColor}
            onChangeFavoriteColor={(favoriteColor) => handleUpdateProfile({ favoriteColor })}
            gender={state.profile.gender ?? 'girl'}
            onChangeGender={handleChangeGender}
            language={state.profile.language}
            onToggleLanguage={() =>
              handleUpdateProfile({ language: state.profile.language === 'en' ? 'hi' : 'en' })
            }
            onStartOnboarding={() => setScreen('welcome')}
            onEnterDashboard={() => {
              setActiveTab('home');
              setScreen('app');
            }}
            onOpenParentSignIn={() => setScreen('login')}
          />
          <ExperienceSwitcherBar current="orbit" onSelect={setScreen} />
        </div>
      )}

      {screen === 'showcase' && (
        <div className="relative min-h-screen bg-[#ffffff]">
          <WelcomeShowcase
            childName={state.profile.name}
            onChangeName={(name) => handleUpdateProfile({ name })}
            gender={state.profile.gender ?? 'girl'}
            onChangeGender={handleChangeGender}
            favoriteColor={state.profile.favoriteColor || '#a78bfa'}
            onChangeFavoriteColor={(favoriteColor) => handleUpdateProfile({ favoriteColor })}
            language={state.profile.language}
            onToggleLanguage={() =>
              handleUpdateProfile({ language: state.profile.language === 'en' ? 'hi' : 'en' })
            }
            onStartOnboarding={() => setScreen('welcome')}
            onStartPlaying={() => {
              setActiveTab('games');
              setScreen('app');
            }}
            onEnterDashboard={() => {
              setActiveTab('home');
              setScreen('app');
            }}
            onJumpToTab={(tab) => {
              setActiveTab(tab);
              setScreen('app');
            }}
            onJumpToSubject={(subj) => {
              setAcademySubject(subj);
              setActiveTab('academy');
              setScreen('app');
            }}
            onOpenParentSignIn={() => setScreen('login')}
          />
          <ExperienceSwitcherBar current="showcase" onSelect={setScreen} />
        </div>
      )}

      {screen === 'sculpture' && (
        <div className="relative min-h-screen bg-[#fbfaf7]">
          <SculptureHero
            src={ASSETS.welcomeHeroKid}
            imageAlt="LittleBloom liquid particle explorer illustration"
            eyebrow={`${state.profile.currentClass || state.profile.className} · Interactive Particle Canvas`}
            headline={`Hello, ${state.profile.name || 'Friend'}.\nBrush the magic.`}
            headlineAccent="Brush the magic."
            body="Drag your finger or mouse across the artwork to swirl it into flowing liquid particles, then watch it gently come back together."
            languageLabel={state.profile.language === 'en' ? 'हिं' : 'EN'}
            onToggleLanguage={() =>
              handleUpdateProfile({ language: state.profile.language === 'en' ? 'hi' : 'en' })
            }
            primaryCta={{
              label: 'Open Dashboard',
              onClick: () => {
                setActiveTab('home');
                setScreen('app');
              },
            }}
            secondaryCta={{
              label: 'Start Setup',
              onClick: () => setScreen('welcome'),
            }}
            parentCta={{
              label: 'Parent Hub',
              onClick: () => setScreen('login'),
            }}
          />
          <ExperienceSwitcherBar current="sculpture" onSelect={setScreen} />
        </div>
      )}

      {screen === 'app' && (
        <CorbelShell
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          childName={state.profile.name}
          childAvatar={state.profile.avatar}
          language={state.profile.language}
          onToggleLanguage={() =>
            handleUpdateProfile({ language: state.profile.language === 'en' ? 'hi' : 'en' })
          }
          theme={state.settings.theme}
          onToggleTheme={() =>
            handleUpdateSettings({ theme: state.settings.theme === 'light' ? 'dark' : 'light' })
          }
          muted={state.settings.soundMuted}
          onToggleMute={() => handleUpdateSettings({ soundMuted: !state.settings.soundMuted })}
          onOpenWelcome={() => setScreen('welcome')}
        >
          {activeTab === 'home' && (
            <HomeDashboard
              state={state}
              onNavigate={setActiveTab}
              onOpenAcademySubject={(subj) => {
                setAcademySubject(subj);
                setActiveTab('academy');
              }}
              onAnswerQotd={handleAnswerQotd}
              onChangeGender={handleChangeGender}
              onOpenOrbitView={() => setScreen('orbit')}
              onOpenExperience={(mode) => setScreen(mode)}
            />
          )}

          {activeTab === 'worlds' && (
            <WorldsHub
              state={state}
              onNavigate={setActiveTab}
              onOpenAcademySubject={(subj) => {
                setAcademySubject(subj);
                setActiveTab('academy');
              }}
              onMarkLessonDone={handleMarkLessonDone}
              onCompleteClass1Topic={handleCompleteClass1Topic}
              onRecordMistake={handleRecordMistake}
            />
          )}

          {activeTab === 'academy' && (
            <AcademyView
              state={state}
              subject={academySubject}
              onChangeSubject={setAcademySubject}
              onMarkLessonDone={handleMarkLessonDone}
              onSaveDrawing={handleSaveDrawing}
              onDeleteDrawing={handleDeleteDrawing}
            />
          )}

          {activeTab === 'games' && (
            <GamesCenter
              state={state}
              onSaveGameScore={handleSaveGameScore}
              onOpenCreativity={() => setActiveTab('studio')}
            />
          )}

          {activeTab === 'studio' && (
            <CreativeHub
              state={state}
              onUpdatePet={handleUpdatePet}
              onUnlockDecor={handleUnlockDecor}
              onToggleDecor={handleToggleDecor}
              onAddStory={handleAddStory}
              onDeleteStory={handleDeleteStory}
              onAddVocab={handleAddVocab}
              onDeleteVocab={handleDeleteVocab}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'videos' && (
            <VideoCenter state={state} onMarkVideoDone={handleMarkVideoDone} />
          )}

          {activeTab === 'diagrams' && (
            <VisualDiagrams state={state} onMarkDiagramDone={handleMarkDiagramDone} />
          )}

          {activeTab === 'library' && (
            <ReadingLibrary state={state} onMarkStoryDone={handleMarkStoryDone} />
          )}

          {activeTab === 'worksheets' && (
            <WorksheetsCenter state={state} onMarkWorksheetDone={handleMarkWorksheetDone} />
          )}

          {activeTab === 'tests' && (
            <AssessmentCenter
              state={state}
              onSaveQuizAttempt={handleSaveQuizAttempt}
              onRecordMistake={handleRecordMistake}
            />
          )}

          {activeTab === 'garden' && (
            <GardenCertificateView
              state={state}
              onUnlockPlant={handleUnlockPlant}
              onUnlockAccessory={handleUnlockAccessory}
              onEquipAccessory={handleEquipAccessory}
            />
          )}

          {activeTab === 'bloom' && (
            <BloomAI state={state} onAppendChat={handleAppendChat} />
          )}

          {activeTab === 'avatar' && (
            <AvatarStudio
              profile={state.profile}
              muted={state.settings.soundMuted}
              onSaveAvatar={handleSaveAvatar}
              onChangeGender={handleChangeGender}
            />
          )}

          {activeTab === 'safety' && (
            <SafetyAcademy
              state={state}
              onCompleteLesson={(id, title) => handleMarkLessonDone(id, 'lifeskills', title, 2, 2)}
            />
          )}

          {activeTab === 'parent' && (
            <ParentDashboard
              state={state}
              onUpdateProfile={handleUpdateProfile}
              onUpdateSettings={handleUpdateSettings}
              onSwitchProfile={handleSwitchProfile}
              onAddProfile={handleAddProfile}
              onImportState={(incoming) => setState(incoming)}
              onResetAll={handleResetAll}
              onBackHome={() => setActiveTab('home')}
            />
          )}
        </CorbelShell>
      )}
    </MotionConfig>
  );
}

function ExperienceSwitcherBar({
  current,
  onSelect,
}: {
  current: 'orbit' | 'showcase' | 'sculpture';
  onSelect: (screen: 'welcome' | 'orbit' | 'showcase' | 'sculpture' | 'app') => void;
}) {
  const items: { id: 'welcome' | 'orbit' | 'showcase' | 'sculpture' | 'app'; label: string }[] = [
    { id: 'welcome', label: 'Welcome' },
    { id: 'orbit', label: '3D Orbit' },
    { id: 'showcase', label: '3D Showcase' },
    { id: 'sculpture', label: 'Liquid Magic' },
    { id: 'app', label: 'Dashboard' },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-black/10 bg-white/92 p-1.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.28)] backdrop-blur-md">
      {items.map((item) => {
        const active = item.id === current;
        const isDash = item.id === 'app';
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              active
                ? 'bg-[#171717] text-white'
                : isDash
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'text-[#4f4e4b] hover:bg-black/[0.05] hover:text-[#171717]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

