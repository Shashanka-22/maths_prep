import React from 'react';
import { Play, Sparkles, BarChart3, RotateCcw, Rocket, Flame, Star, Trophy, CheckCircle2, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import { AppView, QuizSession, UserProgress } from '../types/quiz';
import { Mascot } from './Mascot';
import { getPaperChapters, getVerifiedPaperQuestions } from '../data/questions';
import { getSmartTopicInsights } from '../utils/storage';

interface HomeViewProps {
  progress: UserProgress;
  resumableSessions?: QuizSession[];
  onResumeSession?: (session: QuizSession) => void;
  onStartTodaysChallenge: () => void;
  onNavigate: (view: AppView) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  resumableSessions = [],
  onResumeSession,
  onStartTodaysChallenge,
  onNavigate,
}) => {
  const insights = getSmartTopicInsights(progress);
  const completedCount = progress.completedPaperIds.length;
  const totalPaperCount = getVerifiedPaperQuestions().length;
  const totalChaptersCount = getPaperChapters(20).length;
  const latestUnfinished = resumableSessions[0] ?? null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-8">
      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white p-6 sm:p-10 shadow-lg"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-sky-200 font-bold text-sm sm:text-base">
              Class 3 Mathematics Adventure · {totalPaperCount} Question Bank Challenges
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-balance">
              Hey, Super Learner! 🌟
            </h1>
            <p className="text-blue-50 text-base sm:text-lg max-w-2xl leading-relaxed">
              Every question you solve makes you smarter! 🚀 Explore fun puzzles from your Class 3 question paper, earn shiny stars, and learn step by step with zero negative marks.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('paper-map')}
                className="tactile-btn inline-flex items-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base sm:text-lg px-6 py-3.5 rounded-2xl shadow-[0_4px_0_#b45309] cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>Start Quiz</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('practice-setup')}
                className="tactile-btn inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-blue-800 font-display font-bold text-base px-5 py-3.5 rounded-2xl shadow-[0_4px_0_#cbd5e1] cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span>Practice More</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="tactile-btn inline-flex items-center gap-2 bg-blue-500/40 hover:bg-blue-500/60 border border-white/30 text-white font-display font-bold text-base px-5 py-3.5 rounded-2xl cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-5 h-5" />
                <span>My Progress</span>
              </button>
            </div>
          </div>

          {/* Mascot Guide */}
          <div className="lg:col-span-4 flex flex-col items-center text-center">
            <div className="bg-white/15 backdrop-blur-sm border border-white/25 rounded-3xl p-5 w-full max-w-xs">
              <Mascot mood={progress.totalStars >= 10 ? 'cheering' : 'happy'} size={120} />
              <div className="mt-2 bg-white text-slate-800 rounded-2xl px-4 py-2.5 text-sm font-bold shadow-sm">
                “Hi! I’m Pip the Owl. Ready for a math adventure?”
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Unfinished Quiz Resume Banner */}
      {latestUnfinished && onResumeSession && (
        <section className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-emerald-800">
              Unfinished Quiz Saved · Question {latestUnfinished.currentIndex + 1} of{' '}
              {latestUnfinished.questions.length}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Continue: {latestUnfinished.title}
            </h2>
            <p className="text-sm font-semibold text-slate-700 tabular-nums">
              Score: {latestUnfinished.scoreEarned}/{latestUnfinished.totalPossibleMarks}
              <span aria-hidden="true"> · </span>
              Completed: {Object.keys(latestUnfinished.answers).length}/
              {latestUnfinished.questions.length}
              <span aria-hidden="true"> · </span>
              Remaining:{' '}
              {Math.max(
                0,
                latestUnfinished.questions.length - Object.keys(latestUnfinished.answers).length
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onResumeSession(latestUnfinished)}
              className="tactile-btn inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold px-6 py-3 rounded-2xl shadow-[0_4px_0_#047857] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Continue Quiz</span>
            </button>
          </div>
        </section>
      )}

      {/* 4-Column Stats Row */}
      <section aria-label="Your Quick Stats" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">Learning Streak</div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {progress.streakDays} {progress.streakDays === 1 ? 'Day' : 'Days'}
            </div>
          </div>
        </div>

        <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">Total Stars</div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {progress.totalStars}
            </div>
          </div>
        </div>

        <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">Best Score</div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {progress.bestScorePercent}%
            </div>
          </div>
        </div>

        <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">Questions Done</div>
            <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {progress.totalAttempted}
            </div>
          </div>
        </div>
      </section>

      {/* Today's Challenge & Smart Learning Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Today's Challenge */}
        <div className="lg:col-span-7 bg-white border border-blue-100 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-sm font-bold text-blue-600 flex items-center gap-2">
              <Rocket className="w-4 h-4" />
              <span>Today’s Challenge · 10 Questions from the Paper</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Daily Space Math Mission
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Start with easy warm-up puzzles, climb through medium questions, and finish with exciting brain-teaser challenges. You get 1 star for every right answer and 0 negative marks!
            </p>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 mt-6">
            <div className="text-sm font-semibold text-slate-600">
              Paper Progress: <span className="font-bold text-slate-900 tabular-nums">{completedCount} / {totalPaperCount}</span> solved
            </div>
            <button
              type="button"
              onClick={onStartTodaysChallenge}
              className="tactile-btn inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold px-6 py-3 rounded-2xl shadow-[0_4px_0_#1e40af] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Play Today’s Challenge</span>
            </button>
          </div>
        </div>

        {/* Smart Learning & Retry Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-sm font-bold text-amber-800 flex items-center gap-2">
              <Compass className="w-4 h-4" />
              <span>Pip’s Smart Tip</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {progress.wrongQuestionIds.length > 0
                ? "Let's Try Again! 💪"
                : 'Keep Exploring New Levels!'}
            </h2>
            <p className="text-slate-700 text-base leading-relaxed">
              {insights.message}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-amber-200/70 flex flex-wrap gap-3">
            {progress.wrongQuestionIds.length > 0 ? (
              <button
                type="button"
                onClick={() => onNavigate('retry')}
                className="tactile-btn inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#c2410c] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry {progress.wrongQuestionIds.length} Question{progress.wrongQuestionIds.length === 1 ? '' : 's'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('paper-map')}
                className="tactile-btn inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold px-5 py-3 rounded-2xl shadow-[0_4px_0_#047857] cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4" />
                <span>Explore {totalChaptersCount} Paper Levels</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
