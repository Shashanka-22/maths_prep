import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Layers, Filter } from 'lucide-react';
import { Difficulty, Question, Topic, UserProgress } from '../types/quiz';
import {
  getPaperChapters,
  getPaperQuestionsByDifficulty,
  getPaperQuestionsByTopic,
  getVerifiedPaperQuestions,
} from '../data/questions';
import { ALL_TOPICS } from '../utils/storage';

interface PaperMapViewProps {
  progress: UserProgress;
  onStartQuiz: (title: string, mode: 'paper-chapter' | 'paper-topic' | 'paper-difficulty', questions: Question[]) => void;
  onBack: () => void;
}

export const PaperMapView: React.FC<PaperMapViewProps> = ({
  progress,
  onStartQuiz,
  onBack,
}) => {
  const [tab, setTab] = useState<'levels' | 'topics' | 'difficulty'>('levels');
  const chapters = getPaperChapters(20);
  const verifiedQuestions = getVerifiedPaperQuestions();
  const completedSet = new Set(progress.completedPaperIds);

  const difficulties: { id: Difficulty; label: string; emoji: string; desc: string; border: string; bg: string }[] = [
    {
      id: 'easy',
      label: 'Easy Adventure',
      emoji: '🟢',
      desc: 'Great warm-up questions to build confidence!',
      border: 'border-emerald-200',
      bg: 'bg-emerald-50/70',
    },
    {
      id: 'medium',
      label: 'Medium Quest',
      emoji: '🟡',
      desc: 'Fun multi-step math & word problems!',
      border: 'border-amber-200',
      bg: 'bg-amber-50/70',
    },
    {
      id: 'challenge',
      label: 'Challenge Summit',
      emoji: '🔵',
      desc: 'Brain-stretching puzzles for math champions!',
      border: 'border-blue-200',
      bg: 'bg-blue-50/70',
    },
  ];

  const startTopicQuiz = (topic: Topic) => {
    const qs = getPaperQuestionsByTopic(topic);
    const ordered = [
      ...qs.filter((q) => q.difficulty === 'easy'),
      ...qs.filter((q) => q.difficulty === 'medium'),
      ...qs.filter((q) => q.difficulty === 'challenge'),
    ].slice(0, 20);
    onStartQuiz(`Paper Topic: ${topic}`, 'paper-topic', ordered);
  };

  const startDifficultyQuiz = (diff: Difficulty, label: string) => {
    const qs = getPaperQuestionsByDifficulty(diff).slice(0, 20);
    onStartQuiz(`Paper ${label}`, 'paper-difficulty', qs);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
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
            Class 3 Question Paper Adventure 🗺️
          </h1>
          <p className="text-slate-600 mt-1">
            {verifiedQuestions.length} verified questions from your uploaded Class 3 Maths worksheet, organized into {chapters.length} fun levels!
          </p>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="flex items-center gap-1 p-1.5 bg-white border border-blue-100 rounded-2xl shadow-sm">
          <button
            type="button"
            onClick={() => setTab('levels')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'levels' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{chapters.length} Levels</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('topics')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'topics' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>By Topic</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('difficulty')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'difficulty' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>By Difficulty</span>
          </button>
        </div>
      </div>

      {/* Levels Grid */}
      {tab === 'levels' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {chapters.map((chap) => {
            const solvedInChap = chap.questions.filter((q) => completedSet.has(q.id)).length;
            const isComplete = solvedInChap === chap.questions.length;
            const pct = Math.round((solvedInChap / chap.questions.length) * 100);

            return (
              <div
                key={chap.index}
                className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:border-blue-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-3xl" aria-hidden="true">{chap.emoji}</span>
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Done!
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
                    {chap.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    {chap.subtitle}
                  </p>

                  {/* Mini Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1 tabular-nums">
                      <span>{solvedInChap} / {chap.questions.length} solved</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartQuiz(chap.title, 'paper-chapter', chap.questions)}
                  className="tactile-btn mt-5 w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold py-2.5 px-4 rounded-xl shadow-[0_3px_0_#1e40af] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{solvedInChap > 0 ? 'Play Level Again' : 'Play Level'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Topics Grid */}
      {tab === 'topics' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_TOPICS.map((topic) => {
            const qs = getPaperQuestionsByTopic(topic);
            const solved = qs.filter((q) => completedSet.has(q.id)).length;
            return (
              <div
                key={topic}
                className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">{topic}</h3>
                  <p className="text-sm text-slate-600 mt-1 tabular-nums">
                    {qs.length} Paper Questions · {solved} solved
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startTopicQuiz(topic)}
                  className="tactile-btn mt-5 w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold py-2.5 px-4 rounded-xl shadow-[0_3px_0_#3730a3] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Quiz {Math.min(20, qs.length)} Questions</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Difficulty Grid */}
      {tab === 'difficulty' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {difficulties.map((d) => {
            const count = getPaperQuestionsByDifficulty(d.id).length;
            return (
              <div
                key={d.id}
                className={`${d.bg} border ${d.border} rounded-3xl p-6 shadow-sm flex flex-col justify-between`}
              >
                <div>
                  <div className="text-4xl">{d.emoji}</div>
                  <h3 className="font-display text-2xl font-bold text-slate-900 mt-3">{d.label}</h3>
                  <p className="text-slate-700 mt-2">{d.desc}</p>
                  <p className="text-xs font-bold text-slate-500 mt-3 tabular-nums">
                    {count} questions available in the paper
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startDifficultyQuiz(d.id, d.label)}
                  className="tactile-btn mt-6 w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-display font-bold py-3 px-4 rounded-xl cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>Start 20-Question Quiz</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
