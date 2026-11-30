import { Difficulty, Question, Topic } from '../types/quiz';
import { BANK_PART_1 } from './bankPart1';
import { BANK_PART_2 } from './bankPart2';
import { BANK_PART_3 } from './bankPart3';
import { BANK_PART_4 } from './bankPart4';
import {
  independentlyCalculateAnswer,
  loadQuestionOverrides,
  validateQuestion,
} from '../utils/questionValidator';

function enrichQuestion(q: Question): Question {
  const { answerType } = independentlyCalculateAnswer(q);
  const validIndex = q.correctIndex >= 0 && q.correctIndex < q.options.length;
  const derivedCorrectAnswer = validIndex ? q.options[q.correctIndex] : q.correctAnswer ?? '';
  const base: Question = {
    ...q,
    correctAnswer: q.correctAnswer ?? derivedCorrectAnswer,
    answerType: q.answerType ?? answerType,
    hint: q.hint ?? q.funTip,
  };
  const validation = validateQuestion({
    ...base,
    verified: q.verified === false ? false : undefined,
  });
  return {
    ...base,
    verified: q.verified === false ? false : validation.passed,
  };
}

const RAW_PAPER_QUESTIONS: Question[] = [
  ...BANK_PART_1,
  ...BANK_PART_2,
  ...BANK_PART_3,
  ...BANK_PART_4,
];

export const PAPER_QUESTIONS: Question[] = RAW_PAPER_QUESTIONS.map(enrichQuestion);

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  PAPER_QUESTIONS.map((q) => [q.id, q])
);

export function getEffectivePaperQuestions(): Question[] {
  const overrides = loadQuestionOverrides();
  return RAW_PAPER_QUESTIONS.map((q) => {
    const overridden = overrides[q.id];
    return enrichQuestion(overridden ? overridden : q);
  });
}

export function getVerifiedPaperQuestions(): Question[] {
  return getEffectivePaperQuestions().filter((q) => q.verified === true);
}

export function getEffectiveQuestionById(id: string): Question | undefined {
  const overrides = loadQuestionOverrides();
  if (overrides[id]) {
    return enrichQuestion(overrides[id]);
  }
  return QUESTION_BY_ID[id];
}

export interface PaperChapter {
  index: number;
  title: string;
  subtitle: string;
  questions: Question[];
  emoji: string;
}

const CHAPTER_THEMES = [
  { title: 'Sunny Meadow Warm-Up', emoji: '🌻' },
  { title: 'Number Bridge Crossing', emoji: '🌉' },
  { title: 'Starlight Market', emoji: '🛒' },
  { title: 'Rocket Multiplication', emoji: '🚀' },
  { title: 'Crystal Division Cave', emoji: '💎' },
  { title: 'Pattern Island', emoji: '🏝️' },
  { title: 'Clockwork Castle', emoji: '🕰️' },
  { title: 'Coin & Rupee Lagoon', emoji: '🪙' },
  { title: 'Ruler & Scale Valley', emoji: '📏' },
  { title: 'Shape Explorer Peak', emoji: '🔺' },
  { title: 'Puzzle Jungle', emoji: '🦁' },
  { title: 'Rainbow Abacus', emoji: '🧮' },
  { title: 'Treasure Map Trail', emoji: '🗺️' },
  { title: 'Balloon Festival', emoji: '🎈' },
  { title: 'Garden of Numbers', emoji: '🌷' },
  { title: 'Mountain Climber', emoji: '⛰️' },
  { title: 'Picnic Basket Math', emoji: '🧺' },
  { title: 'Butterfly Mirror Lake', emoji: '🦋' },
  { title: 'Watermelon Cove', emoji: '🍉' },
  { title: 'Milk & Honey Fair', emoji: '🥛' },
  { title: 'Rabbit Jump Track', emoji: '🐇' },
  { title: 'Tile Magic Studio', emoji: '🧩' },
  { title: 'Library Bookworm', emoji: '📚' },
  { title: 'School Bell Express', emoji: '🔔' },
  { title: 'Kite Flying Hill', emoji: '🪁' },
  { title: 'Grand Champion Summit', emoji: '🏆' },
];

export function getPaperChapters(chunkSize = 20): PaperChapter[] {
  const verifiedQuestions = getVerifiedPaperQuestions();
  const chapters: PaperChapter[] = [];
  for (let i = 0; i < verifiedQuestions.length; i += chunkSize) {
    const slice = verifiedQuestions.slice(i, i + chunkSize);
    const idx = chapters.length;
    const theme = CHAPTER_THEMES[idx % CHAPTER_THEMES.length];
    const startNum = slice[0]?.paperNumber ?? i + 1;
    const endNum = slice[slice.length - 1]?.paperNumber ?? i + slice.length;
    chapters.push({
      index: idx + 1,
      title: `Level ${idx + 1}: ${theme.title}`,
      subtitle: `Paper Questions #${startNum}–#${endNum} (${slice.length} Qs)`,
      questions: slice,
      emoji: theme.emoji,
    });
  }
  return chapters;
}

export function getTodaysChallengeQuestions(count = 10): Question[] {
  // Deterministic daily selection seeded by current date so Today's Challenge stays consistent all day
  const now = new Date();
  const daySeed =
    now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();

  const verifiedQuestions = getVerifiedPaperQuestions();
  // Pick a balanced mix of easy, medium, and challenge from verified paper questions
  const easyPool = verifiedQuestions.filter((q) => q.difficulty === 'easy');
  const medPool = verifiedQuestions.filter((q) => q.difficulty === 'medium');
  const chalPool = verifiedQuestions.filter((q) => q.difficulty === 'challenge');

  const pickFrom = (pool: Question[], n: number, offset: number): Question[] => {
    const picked: Question[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < n && i < pool.length; i++) {
      const idx = (daySeed * (i + 7) + offset * 31) % pool.length;
      let candidate = pool[idx];
      let step = 1;
      while (seen.has(candidate.id) && step < pool.length) {
        candidate = pool[(idx + step) % pool.length];
        step++;
      }
      seen.add(candidate.id);
      picked.push(candidate);
    }
    return picked;
  };

  // Gradual progression: Easy -> Medium -> Challenge
  return [
    ...pickFrom(easyPool, Math.min(4, count), 1),
    ...pickFrom(medPool, Math.min(4, Math.max(0, count - 4)), 2),
    ...pickFrom(chalPool, Math.max(0, count - 8), 3),
  ];
}

export function getPaperQuestionsByTopic(topic: Topic): Question[] {
  return getVerifiedPaperQuestions().filter((q) => q.topic === topic);
}

export function getPaperQuestionsByDifficulty(difficulty: Difficulty): Question[] {
  return getVerifiedPaperQuestions().filter((q) => q.difficulty === difficulty);
}
