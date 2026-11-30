import React from 'react';
import {
  ArrowRight,
  Clock,
  Home,
  Play,
  PlusCircle,
  Star,
  Target,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { QuizSession } from '../types/quiz';
import { Mascot } from './Mascot';
import { formatDurationSeconds } from '../utils/storage';

interface ResumeQuizViewProps {
  activeSession: QuizSession;
  pausedSessions: QuizSession[];
  onContinueSession: (session: QuizSession) => void;
  onStartNewQuiz: () => void;
  onPauseAndGoHome: () => void;
  onDeletePausedSession: (sessionId: string) => void;
}

export const ResumeQuizView: React.FC<ResumeQuizViewProps> = ({
  activeSession,
  pausedSessions,
  onContinueSession,
  onStartNewQuiz,
  onPauseAndGoHome,
  onDeletePausedSession,
}) => {
  const totalQuestions = activeSession.questions.length;
  const completedCount = Object.keys(activeSession.answers).length;
  const remainingCount = Math.max(0, totalQuestions - completedCount);
  const progressPct = totalQuestions > 0 ? Math.round((completedCount / totalQuestions) * 100) : 0;
  const currentQuestionNum = activeSession.currentIndex + 1;
  const elapsedSeconds = Math.round(activeSession.activeElapsedMs / 1000);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="bg-white border border-blue-200 rounded-3xl p-6 sm:p-8 shadow-md space-y-6"
      >
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="shrink-0 flex justify-center">
            <Mascot mood="cheering" size={96} />
          </div>
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="text-xs sm:text-sm font-bold text-blue-700">
              Your unfinished quiz was safely saved
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Welcome Back! 😊
            </h1>
            <p className="text-slate-600 text-base sm:text-lg font-semibold">
              You were doing great! Pick up right where you stopped at{' '}
              <span className="text-blue-700 font-bold tabular-nums">
                Question {currentQuestionNum} of {totalQuestions}
              </span>
              .
            </p>
          </div>
        </div>

        {/* Active Quiz Summary Card */}
        <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                📚 {activeSession.title}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
                {activeSession.topicLabel || 'Mixed Topics'}
                <span aria-hidden="true"> · </span>
                <span className="capitalize">{activeSession.difficultyLabel || 'mixed'}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  Last saved{' '}
                  {new Date(activeSession.lastActiveAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </p>
            </div>
            <div className="text-xs font-bold text-slate-600 flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Time spent: {formatDurationSeconds(elapsedSeconds)}</span>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white border border-blue-100 rounded-xl p-4">
              <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>Current Score</span>
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                {activeSession.scoreEarned} / {activeSession.totalPossibleMarks}
              </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-4">
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Questions Completed</span>
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                {completedCount} / {totalQuestions}
              </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-xl p-4">
              <div className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                <span>Questions Remaining</span>
              </div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
                {remainingCount}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5 tabular-nums">
              <span>Quiz Progress</span>
              <span>{progressPct}% completed</span>
            </div>
            <div className="h-3 bg-white border border-blue-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all"
                style={{ width: `${Math.max(progressPct, completedCount > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onContinueSession(activeSession)}
              className="tactile-btn inline-flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base sm:text-lg px-7 py-3.5 rounded-2xl shadow-[0_4px_0_#047857] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Continue Quiz (Q{currentQuestionNum})</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onStartNewQuiz}
              className="tactile-btn inline-flex items-center gap-2 bg-white hover:bg-blue-50 border-2 border-blue-200 text-blue-800 font-display font-bold text-base px-5 py-3.5 rounded-2xl cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-5 h-5 text-blue-600" />
              <span>Start New Quiz</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onPauseAndGoHome}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Pause & Go Home</span>
          </button>
        </div>
      </motion.section>

      {/* Other Paused Sessions */}
      {pausedSessions.length > 0 && (
        <section className="bg-white border border-blue-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Other Paused Quizzes
            </h2>
            <p className="text-sm text-slate-600">
              Resume any earlier unfinished quiz without losing its answers or score.
            </p>
          </div>
          <div className="space-y-3">
            {pausedSessions.map((ps) => {
              const done = Object.keys(ps.answers).length;
              const tot = ps.questions.length;
              return (
                <div
                  key={ps.id}
                  className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-display font-bold text-slate-900 text-base">
                      {ps.title}
                    </div>
                    <div className="text-xs font-semibold text-slate-600 mt-0.5 tabular-nums">
                      Score: {ps.scoreEarned}/{ps.totalPossibleMarks}
                      <span aria-hidden="true"> · </span>
                      Completed: {done}/{tot}
                      <span aria-hidden="true"> · </span>
                      At Question {ps.currentIndex + 1}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onContinueSession(ps)}
                      className="tactile-btn inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-sm px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Resume</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePausedSession(ps.id)}
                      aria-label={`Remove paused session ${ps.title}`}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
