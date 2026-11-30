import React, { useState } from 'react';
import { ArrowLeft, Rocket, Sparkles, Lightbulb, Shuffle } from 'lucide-react';
import { Difficulty, Question, Topic, UserProgress } from '../types/quiz';
import { ALL_TOPICS, getSmartTopicInsights, loadPreferences, savePreferences } from '../utils/storage';
import { generatePracticeQuestions } from '../data/practiceGenerator';

interface PracticeSetupViewProps {
  progress: UserProgress;
  onStartPractice: (
    title: string,
    questions: Question[],
    meta?: { topicLabel?: string; difficultyLabel?: Difficulty | 'mixed' }
  ) => void;
  onBack: () => void;
}

const TOPIC_EMOJIS: Record<Topic, string> = {
  Addition: '➕',
  Subtraction: '➖',
  Multiplication: '✖️',
  Division: '➗',
  'Place Value & Numbers': '🔢',
  Patterns: '🧩',
  'Time & Calendar': '⏰',
  Money: '🪙',
  Measurement: '📏',
  'Geometry & Symmetry': '🔺',
  'Word Puzzles & Data': '📊',
};

export const PracticeSetupView: React.FC<PracticeSetupViewProps> = ({
  progress,
  onStartPractice,
  onBack,
}) => {
  const initialPrefs = loadPreferences().practice;
  const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>(initialPrefs.difficulty);
  const [topic, setTopic] = useState<Topic | 'random'>(initialPrefs.topic);
  const [count, setCount] = useState<number>(initialPrefs.count);

  const updatePracticeSetting = (
    nextDiff: Difficulty | 'mixed',
    nextTopic: Topic | 'random',
    nextCount: number
  ) => {
    setDifficulty(nextDiff);
    setTopic(nextTopic);
    setCount(nextCount);
    const current = loadPreferences();
    savePreferences({
      ...current,
      practice: {
        difficulty: nextDiff,
        topic: nextTopic,
        count: nextCount,
      },
    });
  };

  const insights = getSmartTopicInsights(progress);
  const recommendedTopic = insights.practiceTopics[0];

  const handleStart = () => {
    const qs = generatePracticeQuestions({ count, difficulty, topic });
    const diffLabel =
      difficulty === 'mixed'
        ? 'Mixed'
        : difficulty === 'easy'
        ? 'Easy'
        : difficulty === 'medium'
        ? 'Medium'
        : 'Challenge';
    const topicLabel = topic === 'random' ? 'All Topics' : topic;
    onStartPractice(`Practice More: ${topicLabel} (${diffLabel})`, qs, {
      topicLabel,
      difficultyLabel: difficulty,
    });
  };

  const handleStartRecommended = (recTopic: Topic) => {
    const qs = generatePracticeQuestions({
      count: 10,
      difficulty: 'mixed',
      topic: recTopic,
    });
    onStartPractice(`Recommended Practice: ${recTopic}`, qs, {
      topicLabel: recTopic,
      difficultyLabel: 'mixed',
    });
  };

  const difficultyCards: {
    id: Difficulty | 'mixed';
    label: string;
    emoji: string;
    desc: string;
  }[] = [
    {
      id: 'mixed',
      label: 'Mixed Adventure',
      emoji: '🌈',
      desc: 'Starts easy and grows to fun challenges!',
    },
    {
      id: 'easy',
      label: 'Easy Practice',
      emoji: '🟢',
      desc: 'Friendly warm-up questions.',
    },
    {
      id: 'medium',
      label: 'Medium Practice',
      emoji: '🟡',
      desc: 'Great everyday Class 3 puzzles.',
    },
    {
      id: 'challenge',
      label: 'Challenge Mode',
      emoji: '🔵',
      desc: 'Brain-stretching math missions!',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Practice More! 🚀
        </h1>
        <p className="text-slate-600 mt-1">
          Create fresh, unlimited Class 3 math puzzles inspired by your question paper!
        </p>
      </div>

      {/* Smart Topic Recommendation */}
      {recommendedTopic && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-slate-900 text-lg">
                Pip’s Smart Practice Pick: {recommendedTopic}
              </div>
              <p className="text-sm text-slate-700">
                Let’s practice {recommendedTopic} a little more so you become unstoppable!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleStartRecommended(recommendedTopic)}
            className="tactile-btn inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-display font-bold px-5 py-2.5 rounded-xl shadow-[0_3px_0_#c2410c] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Practice {recommendedTopic}</span>
          </button>
        </div>
      )}

      {/* Main Builder Card */}
      <div className="bg-white border border-blue-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
        {/* Step 1: Difficulty */}
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            1. Choose Your Level
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {difficultyCards.map((card) => {
              const active = difficulty === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => updatePracticeSetting(card.id, topic, count)}
                  className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-200'
                      : 'bg-slate-50/70 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{card.emoji}</div>
                  <div className="font-display font-bold text-slate-900">{card.label}</div>
                  <div className="text-xs text-slate-600 mt-1">{card.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Topic */}
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            2. Pick a Math Topic
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => updatePracticeSetting(difficulty, 'random', count)}
              className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-2.5 font-bold text-sm transition-all cursor-pointer ${
                topic === 'random'
                  ? 'bg-purple-50 border-purple-600 text-purple-950 ring-2 ring-purple-200'
                  : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:border-purple-300'
              }`}
            >
              <Shuffle className="w-4 h-4 text-purple-600 shrink-0" />
              <span>Random Mix</span>
            </button>

            {ALL_TOPICS.map((t) => {
              const active = topic === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => updatePracticeSetting(difficulty, t, count)}
                  className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-2.5 font-bold text-sm transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-50 border-blue-600 text-blue-950 ring-2 ring-blue-200'
                      : 'bg-slate-50/70 border-slate-200 text-slate-800 hover:border-blue-300'
                  }`}
                >
                  <span className="text-lg shrink-0" aria-hidden="true">
                    {TOPIC_EMOJIS[t]}
                  </span>
                  <span className="leading-tight">{t}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Number of Questions */}
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            3. How Many Questions?
          </h2>
          <div className="flex flex-wrap gap-3">
            {[5, 10, 15, 20].map((num) => {
              const active = count === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => updatePracticeSetting(difficulty, topic, num)}
                  className={`px-6 py-3 rounded-2xl border-2 font-display font-bold text-base tabular-nums transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950 ring-2 ring-emerald-200'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  {num} Questions
                </button>
              );
            })}
          </div>
        </div>

        {/* Start Button */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-semibold text-slate-600">
            Zero negative marks · Instant explanations · Fresh numbers every time!
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="tactile-btn inline-flex items-center gap-2.5 bg-purple-600 hover:bg-purple-700 text-white font-display font-bold text-lg px-8 py-4 rounded-2xl shadow-[0_4px_0_#5b21b6] cursor-pointer"
          >
            <Rocket className="w-5 h-5" />
            <span>Start Practice Quiz!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
