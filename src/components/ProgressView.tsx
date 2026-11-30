import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart2,
  CheckCircle2,
  Clock,
  Flame,
  History,
  Lightbulb,
  Play,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Question, QuizSession, Topic, UserProgress } from '../types/quiz';
import {
  ALL_TOPICS,
  BADGE_DEFINITIONS,
  formatDurationSeconds,
  getSmartTopicInsights,
} from '../utils/storage';
import { generatePracticeQuestions } from '../data/practiceGenerator';

interface ProgressViewProps {
  progress: UserProgress;
  pausedSessions?: QuizSession[];
  onResumeSession?: (session: QuizSession) => void;
  onDeletePausedSession?: (sessionId: string) => void;
  onPracticeTopic: (title: string, questions: Question[]) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  pausedSessions = [],
  onResumeSession,
  onDeletePausedSession,
  onPracticeTopic,
  onResetProgress,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const accuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;

  const insights = getSmartTopicInsights(progress);
  const unlockedSet = new Set(progress.unlockedBadges);
  const recentChartEntries = progress.history.slice(0, 8).reverse();

  const handleQuickTopicPractice = (topic: Topic) => {
    const qs = generatePracticeQuestions({
      count: 10,
      difficulty: 'mixed',
      topic,
    });
    onPracticeTopic(`Topic Boost: ${topic}`, qs);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-8">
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
            Your Learning Journey 🚀
          </h1>
          <p className="text-slate-600 mt-1">
            All your stars, paused quizzes, topic mastery, and completed history are saved automatically!
          </p>
        </div>
      </div>

      {/* Top Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            <span>Quizzes Completed</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {progress.quizzesCompleted}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            Best score: {progress.bestScorePercent}% ({progress.bestScoreLabel})
          </div>
        </div>

        <div className="bg-white border border-amber-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>Total Stars</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {progress.totalStars}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span className="tabular-nums">{progress.streakDays} day streak</span>
          </div>
        </div>

        <div className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Questions Answered</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {progress.totalAttempted}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {progress.totalCorrect} correct · {progress.totalWrong} incorrect
          </div>
        </div>

        <div className="bg-white border border-purple-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-bold text-purple-700 flex items-center gap-1.5">
            <XCircle className="w-4 h-4" />
            <span>Overall Accuracy</span>
          </div>
          <div className="font-display text-3xl font-bold text-slate-900 tabular-nums mt-1">
            {accuracy}%
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            0 negative marks deducted
          </div>
        </div>
      </section>

      {/* Paused / Unfinished Sessions */}
      {pausedSessions.length > 0 && onResumeSession && (
        <section className="bg-white border border-emerald-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Unfinished & Paused Quizzes ⏸️
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Continue any unfinished quiz right from the exact question you stopped at!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pausedSessions.map((ps) => {
              const answered = Object.keys(ps.answers).length;
              const total = ps.questions.length;
              const remaining = Math.max(0, total - answered);
              const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
              return (
                <div
                  key={ps.id}
                  className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display font-bold text-slate-900 text-lg">
                        {ps.title}
                      </div>
                      <div className="text-xs font-semibold text-slate-600 mt-0.5 tabular-nums">
                        Score: {ps.scoreEarned}/{ps.totalPossibleMarks}
                        <span aria-hidden="true"> · </span>
                        Completed: {answered}/{total}
                        <span aria-hidden="true"> · </span>
                        Remaining: {remaining}
                      </div>
                    </div>
                    {onDeletePausedSession && (
                      <button
                        type="button"
                        onClick={() => onDeletePausedSession(ps.id)}
                        aria-label={`Remove paused quiz ${ps.title}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="h-2.5 bg-white border border-emerald-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${Math.max(pct, answered > 0 ? 5 : 0)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      Stopped at Question {ps.currentIndex + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onResumeSession(ps)}
                      className="tactile-btn inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm px-4 py-2 rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Continue Quiz</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Topics Mastered & Needs Practice */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-emerald-950 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Topics Mastered 🌟</span>
          </h2>
          {insights.strongTopics.length === 0 ? (
            <p className="text-sm text-emerald-900/80">
              Score 80% or more on at least 2 questions in a topic to see it shine here!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {insights.strongTopics.map((t) => (
                <span
                  key={t}
                  className="bg-white border border-emerald-200 text-emerald-900 font-bold text-sm px-4 py-2 rounded-xl shadow-xs"
                >
                  🏆 {t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-amber-950 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-600" />
            <span>Needs a Little Practice 💡</span>
          </h2>
          {insights.practiceTopics.length === 0 ? (
            <p className="text-sm text-amber-900/80">
              {progress.totalAttempted < 3
                ? 'Keep solving quizzes so Pip can spot which topics to boost!'
                : 'Great job! You do not have any weak topics right now!'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {insights.practiceTopics.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleQuickTopicPractice(t)}
                  className="tactile-btn inline-flex items-center gap-1.5 bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold text-sm px-4 py-2 rounded-xl cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  <span>Practice {t}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Accuracy Visual Chart */}
      {recentChartEntries.length > 0 && (
        <section className="bg-white border border-blue-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
                <BarChart2 className="w-6 h-6 text-blue-600" />
                <span>Recent Quiz Score Chart</span>
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Accuracy across your last {recentChartEntries.length} completed quizzes
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 items-end h-44 pt-4 border-b border-slate-100 pb-2">
            {recentChartEntries.map((entry, idx) => {
              const barColor =
                entry.accuracy >= 80
                  ? 'bg-emerald-500'
                  : entry.accuracy >= 50
                  ? 'bg-blue-500'
                  : 'bg-amber-500';
              return (
                <div key={entry.id} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-xs font-bold text-slate-700 tabular-nums">
                    {entry.accuracy}%
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100 rounded-t-xl overflow-hidden">
                    <div
                      className={`w-full ${barColor} rounded-t-xl transition-all duration-500`}
                      style={{ height: `${Math.max(8, entry.accuracy)}%` }}
                      title={`${entry.title}: ${entry.accuracy}%`}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                    Quiz {idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Topic Progress Bars */}
      <section className="bg-white border border-blue-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Topic Progress Explorer 📊
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Tap any topic button to launch a fresh 10-question practice boost!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALL_TOPICS.map((topic) => {
            const st = progress.topicStats[topic] || { attempted: 0, correct: 0 };
            const pct = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
            const barColor =
              pct >= 80
                ? 'bg-emerald-500'
                : pct >= 50
                ? 'bg-blue-500'
                : st.attempted > 0
                ? 'bg-amber-500'
                : 'bg-slate-200';

            return (
              <div
                key={topic}
                className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 text-sm sm:text-base">{topic}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-600 tabular-nums">
                      {st.attempted > 0 ? `${st.correct}/${st.attempted} (${pct}%)` : 'Not tried yet'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickTopicPractice(topic)}
                      className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
                    >
                      Practice
                    </button>
                  </div>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} rounded-full transition-all duration-500`}
                    style={{ width: `${st.attempted > 0 ? Math.max(6, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges Showcase */}
      <section className="bg-white border border-blue-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-500" />
              <span>Your Trophy Badges</span>
            </h2>
            <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
              Unlocked {progress.unlockedBadges.length} of {BADGE_DEFINITIONS.length} badges
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-4 border transition-all ${
                  unlocked
                    ? 'bg-gradient-to-br from-amber-50 to-white border-amber-200 shadow-xs'
                    : 'bg-slate-50 border-slate-200 opacity-65'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-3 ${
                    unlocked ? `bg-gradient-to-br ${badge.color} text-white shadow-sm` : 'bg-slate-200 grayscale'
                  }`}
                >
                  {badge.emoji}
                </div>
                <div className="font-display font-bold text-slate-900">{badge.title}</div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{badge.description}</p>
                <div className="text-[11px] font-bold mt-2.5 text-emerald-700">
                  {unlocked ? '✅ Unlocked!' : '🔒 Keep going to unlock'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Permanent Completed Quiz History */}
      <section className="bg-white border border-blue-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-6 h-6 text-blue-600" />
            <span>Completed Quiz History</span>
          </h2>
          {progress.history.length > 0 && (
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {progress.history.length} saved record{progress.history.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {progress.history.length === 0 ? (
          <p className="text-slate-600 text-sm">
            Finish your first quiz to see your scores, time taken, and stars permanently saved here!
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {progress.history.map((entry) => (
              <div
                key={entry.id}
                className="py-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900">{entry.title}</div>
                  <div className="text-xs text-slate-500 tabular-nums flex flex-wrap items-center gap-x-2">
                    <span>
                      {new Date(entry.completedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {entry.correctCount} correct, {entry.wrongCount} wrong
                      {entry.unansweredCount > 0 ? `, ${entry.unansweredCount} skipped` : ''}
                    </span>
                    {entry.totalTimeSeconds !== undefined && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDurationSeconds(entry.totalTimeSeconds)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 font-display font-bold text-sm tabular-nums">
                  <span className="text-blue-700">
                    Score: {entry.score}/{entry.totalMarks}
                  </span>
                  <span className="text-emerald-700">{entry.accuracy}%</span>
                  <span className="text-amber-700">+{entry.starsEarned} ⭐</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Safe Reset Progress Section */}
      <section className="pt-2">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Learning Progress</span>
          </button>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-bold text-red-900">
              Are you sure you want to clear all stars, badges, and quiz history?
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
              >
                Keep My Progress
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
