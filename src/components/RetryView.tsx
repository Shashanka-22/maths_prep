import React from 'react';
import { ArrowLeft, CheckCircle2, Play, RotateCcw, Sparkles, TrendingUp, BookOpen } from 'lucide-react';
import { Question, UserProgress } from '../types/quiz';
import { getEffectiveQuestionById } from '../data/questions';
import { Mascot } from './Mascot';

interface RetryViewProps {
  progress: UserProgress;
  onStartRetry: (questions: Question[]) => void;
  onNavigatePractice: () => void;
  onNavigatePaperMap: () => void;
  onBack: () => void;
}

export const RetryView: React.FC<RetryViewProps> = ({
  progress,
  onStartRetry,
  onNavigatePractice,
  onNavigatePaperMap,
  onBack,
}) => {
  const retryableQuestions: Question[] = progress.wrongQuestionIds
    .map((id) => getEffectiveQuestionById(id) || progress.customWrongQuestions?.[id])
    .filter((q): q is Question => Boolean(q))
    .filter((q) => q.verified !== false);

  const masteredCount = progress.retriedMasteredIds.length;
  const improvementPercent =
    progress.totalIncorrectEver > 0
      ? Math.min(100, Math.round((masteredCount / progress.totalIncorrectEver) * 100))
      : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-6">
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
          Let’s Try Again! 💪
        </h1>
        <p className="text-slate-600 mt-1">
          Every mistake is a stepping stone to becoming a math superstar. Solve tricky questions again to master them!
        </p>
      </div>

      {/* Retry Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-orange-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-orange-700 flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" />
            <span>Questions to Retry</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {retryableQuestions.length}
          </div>
        </div>

        <div className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Mastered on Retry</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {masteredCount}
          </div>
        </div>

        <div className="bg-white border border-blue-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />
            <span>Comeback Improvement</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {improvementPercent}%
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      {retryableQuestions.length === 0 ? (
        <div className="bg-white border border-blue-100 rounded-3xl p-8 sm:p-10 shadow-sm text-center space-y-5">
          <div className="flex justify-center">
            <Mascot mood="celebrating" size={115} />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            All Caught Up, Superstar! 🌟
          </h2>
          <p className="text-slate-600 max-w-lg mx-auto leading-relaxed">
            {masteredCount > 0
              ? `You have mastered ${masteredCount} tricky question${masteredCount === 1 ? '' : 's'} already! Try a new level or generate fresh practice puzzles.`
              : 'You do not have any wrong questions to retry yet! Play a quiz from the question paper or try Practice More.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onNavigatePaperMap}
              className="tactile-btn inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold px-6 py-3 rounded-2xl shadow-[0_4px_0_#1e40af] cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore Paper Levels</span>
            </button>
            <button
              type="button"
              onClick={onNavigatePractice}
              className="tactile-btn inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-display font-bold px-6 py-3 rounded-2xl shadow-[0_4px_0_#5b21b6] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Practice More</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-orange-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Mascot mood="encouraging" size={82} />
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Ready for Your Comeback?
                </h2>
                <p className="text-slate-600 text-sm sm:text-base">
                  Get a question right here to graduate it into your Mastered list!
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {retryableQuestions.length > 5 && (
                <button
                  type="button"
                  onClick={() => onStartRetry(retryableQuestions.slice(0, 5))}
                  className="tactile-btn inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#b45309] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Quick 5 Retry</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartRetry(retryableQuestions)}
                className="tactile-btn inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-display font-bold px-6 py-3 rounded-2xl shadow-[0_4px_0_#c2410c] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry All ({retryableQuestions.length})</span>
              </button>
            </div>
          </div>

          {/* Preview of Questions Waiting */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-500">
              Questions waiting in your comeback list:
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {retryableQuestions.slice(0, 8).map((q) => (
                <div
                  key={q.id}
                  className="bg-orange-50/60 border border-orange-100 rounded-2xl p-3.5 text-sm"
                >
                  <div className="text-xs font-bold text-orange-700 mb-1">
                    {q.topic} {q.paperNumber ? `· Paper #${q.paperNumber}` : '· Practice'}
                  </div>
                  <p className="font-semibold text-slate-800 line-clamp-2">{q.text}</p>
                </div>
              ))}
            </div>
            {retryableQuestions.length > 8 && (
              <p className="text-xs font-bold text-slate-500 pt-1">
                + {retryableQuestions.length - 8} more waiting when you start!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
