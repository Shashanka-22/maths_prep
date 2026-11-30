import {
  BadgeDef,
  QuizHistoryEntry,
  Topic,
  TopicStat,
  UserPreferences,
  UserProgress,
} from '../types/quiz';

export const LEGACY_PROGRESS_KEY = 'mathquest_class3_progress_v1';
const PREFERENCES_KEY = 'mathquest_class3_prefs_v1';

export const ALL_TOPICS: Topic[] = [
  'Addition',
  'Subtraction',
  'Multiplication',
  'Division',
  'Place Value & Numbers',
  'Patterns',
  'Time & Calendar',
  'Money',
  'Measurement',
  'Geometry & Symmetry',
  'Word Puzzles & Data',
];

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'first-question',
    title: 'First Question!',
    description: 'Solved your very first math question!',
    emoji: '🌱',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    id: 'five-questions',
    title: '5 Questions Completed!',
    description: 'Completed 5 questions like a true explorer!',
    emoji: '⭐',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'super-learner',
    title: 'Super Learner!',
    description: 'Earned 25 stars across your quizzes!',
    emoji: '🌟',
    color: 'from-sky-400 to-blue-600',
  },
  {
    id: 'perfect-score',
    title: 'Perfect Score!',
    description: 'Scored 100% on a complete quiz!',
    emoji: '🏆',
    color: 'from-yellow-400 to-amber-500',
  },
  {
    id: 'math-champion',
    title: 'Math Champion!',
    description: 'Answered 50 questions correctly!',
    emoji: '👑',
    color: 'from-purple-500 to-indigo-600',
  },
  {
    id: 'knowledge-explorer',
    title: 'Knowledge Explorer!',
    description: 'Tried questions in at least 5 different math topics!',
    emoji: '🧭',
    color: 'from-pink-500 to-rose-500',
  },
  {
    id: 'quiz-master',
    title: 'Quiz Master!',
    description: 'Completed 5 full quizzes or practice rounds!',
    emoji: '🚀',
    color: 'from-indigo-500 to-violet-600',
  },
  {
    id: 'comeback-kid',
    title: 'Comeback Champion!',
    description: 'Retried and mastered 3 tricky questions!',
    emoji: '💪',
    color: 'from-orange-400 to-red-500',
  },
];

function createEmptyTopicStats(): Record<Topic, TopicStat> {
  const stats = {} as Record<Topic, TopicStat>;
  for (const t of ALL_TOPICS) {
    stats[t] = { attempted: 0, correct: 0 };
  }
  return stats;
}

export function createInitialProgress(): UserProgress {
  return {
    totalStars: 0,
    bestScorePercent: 0,
    bestScoreLabel: '0 / 0',
    quizzesCompleted: 0,
    totalAttempted: 0,
    totalCorrect: 0,
    totalWrong: 0,
    streakDays: 0,
    lastActiveDate: null,
    completedPaperIds: [],
    wrongQuestionIds: [],
    retriedMasteredIds: [],
    totalIncorrectEver: 0,
    unlockedBadges: [],
    topicStats: createEmptyTopicStats(),
    history: [],
    soundEnabled: true,
    customWrongQuestions: {},
  };
}

export function normalizeProgress(parsed?: Partial<UserProgress> | null): UserProgress {
  const base = createInitialProgress();
  if (!parsed) return base;
  return {
    ...base,
    ...parsed,
    topicStats: {
      ...base.topicStats,
      ...(parsed.topicStats || {}),
    },
    completedPaperIds: Array.isArray(parsed.completedPaperIds) ? parsed.completedPaperIds : [],
    wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
    retriedMasteredIds: Array.isArray(parsed.retriedMasteredIds) ? parsed.retriedMasteredIds : [],
    unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    history: Array.isArray(parsed.history) ? parsed.history : [],
    customWrongQuestions:
      parsed.customWrongQuestions && typeof parsed.customWrongQuestions === 'object'
        ? parsed.customWrongQuestions
        : {},
  };
}

export function createDefaultPreferences(): UserPreferences {
  return {
    soundEnabled: true,
    practice: {
      difficulty: 'mixed',
      topic: 'random',
      count: 10,
    },
  };
}

export function loadPreferences(): UserPreferences {
  const defaults = createDefaultPreferences();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      practice: {
        difficulty: parsed.practice?.difficulty ?? defaults.practice.difficulty,
        topic: parsed.practice?.topic ?? defaults.practice.topic,
        count: typeof parsed.practice?.count === 'number' ? parsed.practice.count : defaults.practice.count,
      },
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
  } catch {
    // ignore quota errors
  }
}

export function readLegacyLocalProgress(): UserProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return normalizeProgress(parsed);
  } catch {
    return null;
  }
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function evaluateBadges(progress: UserProgress, latestAccuracy?: number): string[] {
  const unlocked = new Set(progress.unlockedBadges);

  if (progress.totalAttempted >= 1) unlocked.add('first-question');
  if (progress.totalAttempted >= 5) unlocked.add('five-questions');
  if (progress.totalStars >= 25) unlocked.add('super-learner');
  if (latestAccuracy === 100) unlocked.add('perfect-score');
  if (progress.totalCorrect >= 50) unlocked.add('math-champion');

  const topicsExplored = ALL_TOPICS.filter((t) => progress.topicStats[t]?.attempted > 0).length;
  if (topicsExplored >= 5) unlocked.add('knowledge-explorer');

  if (progress.quizzesCompleted >= 5) unlocked.add('quiz-master');
  if (progress.retriedMasteredIds.length >= 3) unlocked.add('comeback-kid');

  return Array.from(unlocked);
}

export function updateStreak(progress: UserProgress): { streakDays: number; lastActiveDate: string } {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  if (progress.lastActiveDate === today) {
    return { streakDays: Math.max(1, progress.streakDays), lastActiveDate: today };
  }
  if (progress.lastActiveDate === yesterday) {
    return { streakDays: progress.streakDays + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

export function getSmartTopicInsights(progress: UserProgress): {
  strongTopics: Topic[];
  practiceTopics: Topic[];
  message: string;
} {
  const attemptedTopics = ALL_TOPICS.filter((t) => (progress.topicStats[t]?.attempted || 0) >= 2);
  const strongTopics: Topic[] = [];
  const practiceTopics: Topic[] = [];

  for (const t of attemptedTopics) {
    const st = progress.topicStats[t];
    const acc = st.attempted > 0 ? (st.correct / st.attempted) * 100 : 0;
    if (acc >= 80) {
      strongTopics.push(t);
    } else if (acc < 70) {
      practiceTopics.push(t);
    }
  }

  let message = 'Solve a few questions so Pip can learn your superpowers!';
  if (practiceTopics.length > 0) {
    message = `Let's practice ${practiceTopics[0]} a little more! You are getting closer every day!`;
  } else if (strongTopics.length > 0) {
    message = `Wow! You are becoming a ${strongTopics[0]} champion!`;
  }

  return { strongTopics, practiceTopics, message };
}

export function appendHistoryEntry(
  history: QuizHistoryEntry[],
  entry: QuizHistoryEntry
): QuizHistoryEntry[] {
  const withoutDup = history.filter((h) => h.id !== entry.id);
  return [entry, ...withoutDup];
}

export function formatDurationSeconds(seconds?: number): string {
  if (seconds === undefined || seconds === null || Number.isNaN(seconds)) {
    return '—';
  }
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}
