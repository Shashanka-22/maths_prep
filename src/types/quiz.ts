export type Difficulty = 'easy' | 'medium' | 'challenge';

export type Topic =
  | 'Addition'
  | 'Subtraction'
  | 'Multiplication'
  | 'Division'
  | 'Place Value & Numbers'
  | 'Patterns'
  | 'Time & Calendar'
  | 'Money'
  | 'Measurement'
  | 'Geometry & Symmetry'
  | 'Word Puzzles & Data';

export type VisualKind =
  | 'box-equation'
  | 'pencils-ruler'
  | 'doll-blocks'
  | 'number-line'
  | 'straight-lines-box'
  | 'diary-jan'
  | 'park-run'
  | 'calendar-jan-2005'
  | 'chunmun-park-fee'
  | 'balloons-boys'
  | 'class-table'
  | 'calendar-nov-2004'
  | 'balance-scale'
  | 'dot-groups'
  | 'block-flats'
  | 'crayon-boxes'
  | 'sweet-boxes'
  | 'start-finish-boxes'
  | 'balloons-subtraction'
  | 'abacus-31'
  | 'unit-test-card'
  | 'race-boys'
  | 'picture-grid-4x4'
  | 'kite-price'
  | 'squares-2x2'
  | 'stars-equation'
  | 'circles-in-box'
  | 'underlined-9587'
  | 'camp-map'
  | 'kids-circle'
  | 'grid-3x3-xyz'
  | 'symmetry-pictures'
  | 'sams-park-map'
  | 'symmetry-shapes'
  | 'left-hand'
  | 'mirror-l'
  | 'grid-shapes-4'
  | 'cricket-ball'
  | 'mangoes-grid'
  | 'heavy-items-1kg'
  | 'bottles-compare'
  | 'birthday-card'
  | 'utensils-1l'
  | 'fish-ruler'
  | 'utensils-1000l'
  | 'measure-meters'
  | 'spoons-groups'
  | 'cups-glass-mug'
  | 'joker-cap'
  | 'curved-shape'
  | 'jungle-animals'
  | 'max-water'
  | 'frog-steps'
  | 'three-vases'
  | 'milk-scales'
  | 'house-numbers'
  | 'heavy-items-10kg'
  | 'corner-shapes'
  | 'cotton-potato'
  | 'rabbit-jumps'
  | 'park-walk-sides'
  | 'tile-grid-x'
  | 'tile-grid-triangles'
  | 'button-packets'
  | 'items-ruler'
  | 'rat-cat-distance'
  | 'attendance-table'
  | 'price-table'
  | 'pots-water'
  | 'triangle-in-circle'
  | 'watermelon-seeds'
  | 'mirror-cup'
  | 'pictograph-fund'
  | 'ram-order-table'
  | 'clock-9'
  | 'kite-triangles';

export interface QuestionVisual {
  kind: VisualKind;
  data?: Record<string, unknown>;
}

export type AnswerType = 'exact' | 'estimated' | 'conceptual' | 'visual';

export interface Question {
  id: string;
  paperNumber?: number;
  page?: number;
  text: string;
  options: string[];
  correctIndex: number; // 0-based index into options
  correctAnswer?: string;
  answerType?: AnswerType;
  topic: Topic;
  difficulty: Difficulty;
  marks: number;
  explanation: string;
  hint?: string;
  funTip?: string;
  visual?: QuestionVisual;
  flaggedNote?: string;
  isPracticeGenerated?: boolean;
  verified?: boolean;
}

export type AppView =
  | 'home'
  | 'resume'
  | 'paper-map'
  | 'quiz'
  | 'completion'
  | 'practice-setup'
  | 'retry'
  | 'progress'
  | 'admin-validation';

export type ValidationIssueCode =
  | 'MISSING_ANSWER'
  | 'DUPLICATE_OPTIONS'
  | 'MULTIPLE_CORRECT_OPTIONS'
  | 'INCORRECT_ANSWER_KEY'
  | 'INCORRECT_EXPLANATION'
  | 'UNVERIFIED_OR_AMBIGUOUS'
  | 'MISSING_EXPLANATION';

export interface QuestionValidationResult {
  questionId: string;
  passed: boolean;
  markedAnswer: string;
  calculatedAnswer: string | null;
  explanationMatches: boolean;
  duplicateOptions: boolean;
  multipleCorrectOptions: boolean;
  missingAnswer: boolean;
  flaggedAmbiguous: boolean;
  issues: string[];
  issueCodes: ValidationIssueCode[];
}

export interface ValidationSummaryReport {
  totalQuestions: number;
  verifiedQuestions: number;
  failedQuestions: number;
  duplicateOptionsCount: number;
  multipleCorrectCount: number;
  incorrectExplanationCount: number;
  missingAnswerCount: number;
  results: QuestionValidationResult[];
  ranAt: string;
}

export type QuizMode =
  | 'daily'
  | 'paper-chapter'
  | 'paper-topic'
  | 'paper-difficulty'
  | 'practice'
  | 'retry';

export type QuizSessionStatus = 'active' | 'paused' | 'completed';

export interface SubmittedAnswer {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  marksEarned: number;
  submittedAt?: number;
  explanationShown?: boolean;
}

export interface QuizSession {
  id: string;
  title: string;
  mode: QuizMode;
  status: QuizSessionStatus;
  topicLabel?: string;
  difficultyLabel?: Difficulty | 'mixed';
  paperSetLabel?: string;
  questions: Question[];
  currentIndex: number;
  pendingSelectedIndex: number | null;
  answers: Record<string, SubmittedAnswer>;
  scoreEarned: number;
  totalPossibleMarks: number;
  completedQuestionIds: string[];
  talliedQuestionIds?: string[];
  startedAt: number;
  lastActiveAt: number;
  activeElapsedMs: number;
  completedAt?: number;
  totalTimeSeconds?: number;
}

export interface QuizHistoryEntry {
  id: string;
  sessionId?: string;
  title: string;
  mode: QuizMode;
  topic?: string;
  difficulty?: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  accuracy: number;
  starsEarned: number;
  totalTimeSeconds?: number;
  topicBreakdown?: Partial<Record<Topic, TopicStat>>;
  completedAt: string;
}

export interface TopicStat {
  attempted: number;
  correct: number;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
}

export interface PracticePreferences {
  difficulty: Difficulty | 'mixed';
  topic: Topic | 'random';
  count: number;
}

export interface UserPreferences {
  soundEnabled: boolean;
  practice: PracticePreferences;
}

export interface UserProgress {
  totalStars: number;
  bestScorePercent: number;
  bestScoreLabel: string;
  quizzesCompleted: number;
  totalAttempted: number;
  totalCorrect: number;
  totalWrong: number;
  streakDays: number;
  lastActiveDate: string | null;
  completedPaperIds: string[];
  wrongQuestionIds: string[];
  retriedMasteredIds: string[];
  totalIncorrectEver: number;
  unlockedBadges: string[];
  topicStats: Record<Topic, TopicStat>;
  history: QuizHistoryEntry[];
  soundEnabled: boolean;
  customWrongQuestions?: Record<string, Question>;
}

