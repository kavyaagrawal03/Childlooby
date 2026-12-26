export type Language = 'en' | 'hi';
export type LanguagePreference = 'en' | 'hi' | 'both';
export type LearningLevel = 'beginner' | 'growing' | 'confident';
export type ClassLevel = 'UKG' | 'Class 1' | 'Class 2' | 'Class 3';
export type GenderOption = 'boy' | 'girl' | 'prefer_not';
export type ThemeMode = 'light' | 'dark';
export type PaletteName = 'pastel' | 'ocean' | 'sage' | 'mono';

export interface AvatarConfig {
  avatarName: string;
  skinTone: string;
  hairStyle: 'short' | 'curly' | 'bob' | 'ponytail' | 'spiky';
  hairColor: string;
  outfit: 'casual' | 'uniform' | 'sporty' | 'explorer';
  outfitColor: string;
  shoesColor: string;
  glasses: 'none' | 'round' | 'star';
  hat: 'none' | 'cap' | 'bow' | 'crown';
  backpack: 'none' | 'mint' | 'sky' | 'lavender';
  expression: 'happy' | 'curious' | 'excited' | 'calm';
  animation: 'idle' | 'bounce' | 'wave';
}

export type NavTab =
  | 'home'
  | 'worlds'
  | 'academy'
  | 'games'
  | 'studio'
  | 'safety'
  | 'avatar'
  | 'videos'
  | 'library'
  | 'diagrams'
  | 'worksheets'
  | 'tests'
  | 'garden'
  | 'bloom'
  | 'parent';

export type AcademySubject =
  | 'english'
  | 'hindi'
  | 'maths'
  | 'science'
  | 'gk'
  | 'computer'
  | 'creativity'
  | 'lifeskills';

export type WorldSectionId =
  | 'english'
  | 'hindi'
  | 'maths'
  | 'science'
  | 'world'
  | 'tech'
  | 'creative'
  | 'lifeskills'
  | 'brain'
  | 'library'
  | 'comm'
  | 'future'
  | 'stories'
  | 'music'
  | 'art'
  | 'puzzles'
  | 'nature'
  | 'reallife'
  | 'revision'
  | 'museum';

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  className: string;
  currentClass: ClassLevel;
  gender?: GenderOption;
  favoriteColor?: string;
  avatar: string;
  avatarConfig?: AvatarConfig;
  mascot: string;
  level: LearningLevel;
  language: Language;
  languagePreference: LanguagePreference;
  dailyMinutesGoal: number;
  createdAt: string;
}

export interface ParentSettings {
  pin: string;
  aiEnabled: boolean;
  soundMuted: boolean;
  allowAllVideos: boolean;
  allowedVideoCategories: string[];
  class1Unlocked: boolean;
  theme: ThemeMode;
  palette: PaletteName;
  dailyLimitMinutes: number;
  breakReminderMinutes: number;
  routineBlockMinutes: number;
}

export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD
  subject: AcademySubject | 'games' | 'videos' | 'reading' | 'worksheets' | 'tests' | 'bloom' | 'garden' | 'studio' | 'future';
  title: string;
  minutes: number;
  stars: number;
  score?: number;
  total?: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  title: string;
  subject: AcademySubject | 'mixed';
  score: number;
  total: number;
  date: string;
}

export interface GameScore {
  gameId: string;
  highScore: number;
  starsEarned: number;
  plays: number;
  lastPlayed: string;
}

export interface SavedDrawing {
  id: string;
  title: string;
  dataUrl: string;
  createdAt: string;
}

export interface SavedStory {
  id: string;
  title: string;
  pages: string[];
  createdAt: string;
}

export interface VocabEntry {
  id: string;
  word: string;
  meaning: string;
  language: Language;
  createdAt: string;
}

export interface NoteEntry {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface WritingPracticeEntry {
  id: string;
  label: string;
  date: string;
}

export interface BloomMessage {
  id: string;
  role: 'user' | 'bloom';
  text: string;
  source?: 'ai' | 'offline';
  timestamp: string;
}

export interface PetState {
  name: string;
  mood: number; // 0-100
  hunger: number; // 0-100 (100 = full)
  energy: number; // 0-100
}

export interface LittleBloomState {
  hasCompletedOnboarding: boolean;
  profile: ChildProfile;
  profiles: ChildProfile[]; // multiple child profiles supported
  settings: ParentSettings;
  completedLessons: string[];
  completedVideos: string[];
  completedStories: string[];
  completedWorksheets: string[];
  completedDiagrams: string[];
  completedClass1Topics: string[];
  badges: string[];
  trophies: string[];
  treasures: string[];
  stars: number;
  activityLog: ActivityLog[];
  quizAttempts: QuizAttempt[];
  gameScores: Record<string, GameScore>;
  drawings: SavedDrawing[];
  createdStories: SavedStory[];
  vocabNotebook: VocabEntry[];
  digitalNotes: NoteEntry[];
  writingHistory: WritingPracticeEntry[];
  bloomChat: BloomMessage[];
  dailyMinutesByDate: Record<string, number>;
  weakTopics: Record<string, number>; // topic -> miss count
  gardenPlants: string[];
  unlockedAccessories: string[];
  equippedAccessory: string;
  unlockedRoomDecor: string[];
  placedRoomDecor: string[];
  pet: PetState;
  questionOfDayDate: string;
  downloadedContent: string[];
}

export interface AlphabetEntry {
  letter: string;
  word: string;
  wordHi: string;
  emoji: string;
  phonics: string;
  isVowel: boolean;
  sentence: string;
  sentenceHi: string;
  color: string;
  quizOptions: string[];
}

export interface HindiLetterEntry {
  char: string;
  roman: string;
  word: string;
  meaningEn: string;
  emoji: string;
  kind: 'swar' | 'vyanjan';
  sentence: string;
  color: string;
}

export interface VideoScene {
  heading: string;
  headingHi: string;
  narration: string;
  narrationHi: string;
  visualEmoji: string;
  accent: string;
  durationSec: number;
}

export interface VideoLesson {
  id: string;
  title: string;
  titleHi: string;
  category: 'English' | 'Phonics' | 'Hindi' | 'Maths' | 'Science' | 'GK' | 'Stories' | 'Rhymes' | 'Life Skills';
  minutes: number;
  level: LearningLevel;
  accent: string;
  coverEmoji: string;
  scenes: VideoScene[];
}

export interface StoryPage {
  text: string;
  textHi: string;
  illustration: string;
  vocab?: { word: string; meaning: string; meaningHi: string };
}

export interface StoryBook {
  id: string;
  title: string;
  titleHi: string;
  category: 'Alphabet' | 'Phonics' | 'Picture' | 'Moral' | 'Animal' | 'Hindi';
  language: Language;
  level: LearningLevel;
  coverEmoji: string;
  accent: string;
  pages: StoryPage[];
  quiz: {
    question: string;
    questionHi: string;
    options: string[];
    answerIndex: number;
  };
}

export interface DiagramHotspot {
  id: string;
  label: string;
  labelHi: string;
  x: number;
  y: number;
  description: string;
  descriptionHi: string;
  color: string;
}

export interface VisualDiagram {
  id: string;
  title: string;
  titleHi: string;
  category: 'Science' | 'Nature' | 'Space' | 'Body';
  accent: string;
  hotspots: DiagramHotspot[];
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
  };
}

export interface WorksheetItem {
  id: string;
  title: string;
  titleHi: string;
  category: 'Alphabet' | 'Phonics' | 'Vocabulary' | 'Numbers' | 'Maths' | 'Shapes' | 'Science' | 'GK' | 'Hindi';
  instructions: string;
  instructionsHi: string;
  kind: 'trace' | 'missing' | 'count' | 'add' | 'match';
  prompts: {
    prompt: string;
    hint?: string;
    answer: string;
    explanation: string;
  }[];
}

export interface QuizQuestion {
  id: string;
  subject: AcademySubject;
  question: string;
  questionHi: string;
  visual?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface AssessmentPack {
  id: string;
  title: string;
  titleHi: string;
  kind: 'daily' | 'weekly' | 'monthly' | 'subject';
  subject: AcademySubject | 'mixed';
  description: string;
  questions: QuizQuestion[];
}
