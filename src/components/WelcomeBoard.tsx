import { useEffect, useState } from 'react';
import NavigationAndWalletHero from '@/src/sections/navigation-and-wallet-hero/App.jsx';
import '@/src/sections/navigation-and-wallet-hero/style.css';
import { SplitOnboardingPage } from '@/src/components/SplitOnboardingPage';
import { speakText } from '@/src/lib/audio';
import { hashPin, sanitizeText } from '@/src/lib/security';
import type { AcademySubject, ChildProfile, ClassLevel, GenderOption, Language, LearningLevel, NavTab } from '@/src/types';

export function WelcomeBoard({
  initialProfile,
  onComplete,
  onPreview,
  onStartPlaying,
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
        onChangeName={(v) => {
          const safe = v.slice(0, 32);
          setName(safe);
          onChangeProfileQuick?.({ name: sanitizeText(safe, 32, 'Aarav') });
        }}
        age={age}
        onChangeAge={setAge}
        currentClass={currentClass}
        onChangeClass={setCurrentClass}
        gender={gender}
        onChangeGender={handleSelectGender}
        favoriteColor={favoriteColor}
        onChangeFavoriteColor={(col) => {
          setFavoriteColor(col);
          onChangeProfileQuick?.({ favoriteColor: col });
        }}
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
    <div className="navigation-and-wallet-hero-root">
      <NavigationAndWalletHero
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
        onGetStarted={() => setView('setup')}
        onEnterDashboard={onPreview}
        onStartPlaying={() => (onStartPlaying ? onStartPlaying() : onPreview())}
        onOpenParentSignIn={onOpenParentSignIn}
      />
    </div>
  );
}
