import React, { useEffect, useState } from 'react';
import { RotateCcw, Rocket, Home, BarChart3, Lightbulb, Star, CheckCircle2, XCircle, HelpCircle, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { QuizHistoryEntry, UserProgress } from '../types/quiz';
import { Mascot } from './Mascot';
import { ConfettiBurst } from './ConfettiBurst';
import { formatDurationSeconds, getSmartTopicInsights } from '../utils/storage';

interface CompletionViewProps {
  result: QuizHistoryEntry;
  progress: UserProgress;
  wrongInThisQuizCount: number;
  onPlayAgain: () => void;
  onPracticeWrong: () => void;
  onPracticeMore: () => void;
  onHome: () => void;
  onViewProgress: () => void;
}

export const CompletionView: React.FC<CompletionViewProps> = ({
  result,
  progress,
  wrongInThisQuizCount,
  onPlayAgain,
  onPracticeWrong,
  onPracticeMore,
  onHome,
  onViewProgress,
}) => {
  const [burst, setBurst] = useState(true);
  const insights = getSmartTopicInsights(progress);

  useEffect(() => {
    const t = setTimeout(() => setBurst(false), 2600);
    return () => clearTimeout(t);
  }, []);

  const getMessage = (acc: number) => {
    if (acc === 100) return 'Wow! Perfect Score! You are a Quiz Champion! 🏆';
    if (acc >= 80) return 'Fantastic work! You are learning so much! 🌟';
    if (acc >= 50) return "Good job! Keep practicing and you'll become even better! 💪";
    return "Every try makes you smarter! Let's learn and practice together! ❤️";
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-12">
      <ConfettiBurst active={burst} durationMs={2600} />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="bg-white border border-blue-100 rounded-3xl p-6 sm:p-10 shadow-md text-center space-y-6"
      >
        <div className="flex justify-center">
          <Mascot mood={result.accuracy >= 50 ? 'celebrating' : 'encouraging'} size={120} />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold text-blue-600">
            {result.title}
            {result.totalTimeSeconds !== undefined && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDurationSeconds(result.totalTimeSeconds)}
                </span>
              </>
            )}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            🎉 Amazing Work, Super Learner!
          </h1>
          <p className="text-lg font-bold text-purple-700">{getMessage(result.accuracy)}</p>
        </div>

        {/* Score Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-left">
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-blue-700">🏆 Your Score</div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {result.score} / {result.totalMarks}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-amber-800 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>Stars Earned</span>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              +{result.starsEarned}
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-purple-800">📊 Accuracy</div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {result.accuracy}%
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-emerald-800 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Correct</span>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {result.correctCount}
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-orange-800 flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" />
              <span>Wrong (0 deducted)</span>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {result.wrongCount}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="text-xs font-bold text-slate-600 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Unanswered</span>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {result.unansweredCount}
            </div>
          </div>
        </div>

        {/* Smart Learning Tip */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-sm sm:text-base font-bold text-amber-950 flex items-center justify-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{insights.message}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="tactile-btn inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#1e40af] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          {wrongInThisQuizCount > 0 && (
            <button
              type="button"
              onClick={onPracticeWrong}
              className="tactile-btn inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#c2410c] cursor-pointer"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Practice Wrong Questions</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPracticeMore}
            className="tactile-btn inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#5b21b6] cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Practice More</span>
          </button>

          <button
            type="button"
            onClick={onViewProgress}
            className="tactile-btn inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#047857] cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" />
            <span>View My Progress</span>
          </button>

          <button
            type="button"
            onClick={onHome}
            className="tactile-btn inline-flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-display font-bold px-5 py-3 rounded-2xl cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
