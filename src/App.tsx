import { useEffect, useState } from 'react';
import {
  AppView,
  Question,
  QuizHistoryEntry,
  QuizMode,
  QuizSession,
  SubmittedAnswer,
  UserProgress,
} from './types/quiz';
import {
  appendHistoryEntry,
  clearProgress,
  evaluateBadges,
  loadProgress,
  saveProgress,
  updateStreak,
} from './utils/storage';
import { getTodaysChallengeQuestions } from './data/questions';
import { validateQuestion } from './utils/questionValidator';
import { playSound, stopSpeaking } from './utils/sound';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { PaperMapView } from './components/PaperMapView';
import { QuizView } from './components/QuizView';
import { CompletionView } from './components/CompletionView';
import { PracticeSetupView } from './components/PracticeSetupView';
import { RetryView } from './components/RetryView';
import { ProgressView } from './components/ProgressView';
import { ValidationAdminView } from './components/ValidationAdminView';

function isAdminRouteActive(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return window.location.hash === '#admin-validation' || params.get('admin') === '1';
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [currentView, setCurrentView] = useState<AppView>(() =>
    isAdminRouteActive() ? 'admin-validation' : 'home'
  );
  const [questionsVersion, setQuestionsVersion] = useState(0);
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);
  const [lastQuizConfig, setLastQuizConfig] = useState<{
    title: string;
    mode: QuizMode;
    questions: Question[];
  } | null>(null);
  const [lastCompletedResult, setLastCompletedResult] = useState<QuizHistoryEntry | null>(null);
  const [wrongInLastQuiz, setWrongInLastQuiz] = useState<Question[]>([]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const onHashChange = () => {
      if (isAdminRouteActive()) {
        setCurrentView('admin-validation');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (view: AppView) => {
    stopSpeaking();
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      if (view === 'admin-validation') {
        window.history.replaceState(null, '', '#admin-validation');
      } else if (window.location.hash === '#admin-validation') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  };

  const startQuiz = (title: string, mode: QuizMode, questions: Question[]) => {
    // Strictly block any unverified or validation-failed question from student quizzes
    const verifiedOnly = questions
      .filter((q) => q.verified !== false && validateQuestion(q).passed)
      .map((q) => ({
        ...q,
        options: [...q.options],
        verified: true,
      }));

    if (verifiedOnly.length === 0) return;

    const session: QuizSession = {
      id: `quiz-${Date.now()}`,
      title,
      mode,
      questions: verifiedOnly,
      currentIndex: 0,
      answers: {},
      startedAt: Date.now(),
    };
    setLastQuizConfig({ title, mode, questions: verifiedOnly });
    setActiveSession(session);
    navigateTo('quiz');
  };

  const handleStartTodaysChallenge = () => {
    const qs = getTodaysChallengeQuestions(10);
    startQuiz("Today's Space Math Mission", 'daily', qs);
  };

  const handleSubmitAnswer = (question: Question, selectedIndex: number): SubmittedAnswer => {
    if (activeSession?.answers[question.id]) {
      return activeSession.answers[question.id];
    }

    const isValidIndex = selectedIndex >= 0 && selectedIndex < question.options.length;
    const isCorrect = isValidIndex && selectedIndex === question.correctIndex;
    const marksEarned = isCorrect ? question.marks : 0; // Zero negative marking
    const answer: SubmittedAnswer = {
      questionId: question.id,
      selectedIndex,
      isCorrect,
      marksEarned,
    };

    setActiveSession((prev) => {
      if (!prev || prev.answers[question.id]) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: answer,
        },
      };
    });

    return answer;
  };

  const handleChangeIndex = (newIndex: number) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const clamped = Math.max(0, Math.min(prev.questions.length - 1, newIndex));
      return { ...prev, currentIndex: clamped };
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinishQuiz = () => {
    if (!activeSession || activeSession.completedAt) return;

    const totalMarks = activeSession.questions.reduce((acc, q) => acc + q.marks, 0);
    const answeredList = Object.values(activeSession.answers);
    const correctCount = answeredList.filter((a) => a.isCorrect).length;
    const wrongCount = answeredList.filter((a) => !a.isCorrect).length;
    const unansweredCount = Math.max(0, activeSession.questions.length - answeredList.length);
    const score = answeredList.reduce((acc, a) => acc + a.marksEarned, 0);
    const accuracy = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
    const starsEarned = correctCount;

    const wrongQs: Question[] = [];
    for (const q of activeSession.questions) {
      const ans = activeSession.answers[q.id];
      if (ans && !ans.isCorrect) {
        wrongQs.push(q);
      }
    }

    const historyEntry: QuizHistoryEntry = {
      id: activeSession.id,
      title: activeSession.title,
      mode: activeSession.mode,
      score,
      totalMarks,
      correctCount,
      wrongCount,
      unansweredCount,
      accuracy,
      starsEarned,
      completedAt: new Date().toISOString(),
    };

    setProgress((prev) => {
      const streak = updateStreak(prev);
      const completedPaperSet = new Set(prev.completedPaperIds);
      const wrongSet = new Set(prev.wrongQuestionIds);
      const masteredSet = new Set(prev.retriedMasteredIds);
      const customWrong = { ...(prev.customWrongQuestions || {}) };
      const topicStats = { ...prev.topicStats };
      let totalIncorrectEver = prev.totalIncorrectEver;

      for (const q of activeSession.questions) {
        const ans = activeSession.answers[q.id];
        if (!ans) continue;

        const prevTopicStat = topicStats[q.topic] || { attempted: 0, correct: 0 };
        topicStats[q.topic] = {
          attempted: prevTopicStat.attempted + 1,
          correct: prevTopicStat.correct + (ans.isCorrect ? 1 : 0),
        };

        if (ans.isCorrect) {
          if (!q.isPracticeGenerated) {
            completedPaperSet.add(q.id);
          }
          if (wrongSet.has(q.id)) {
            wrongSet.delete(q.id);
            delete customWrong[q.id];
            masteredSet.add(q.id);
          }
        } else {
          if (!wrongSet.has(q.id)) {
            wrongSet.add(q.id);
            totalIncorrectEver += 1;
          }
          if (q.isPracticeGenerated) {
            customWrong[q.id] = q;
          }
        }
      }

      const isBetter =
        totalMarks > 0 &&
        (accuracy > prev.bestScorePercent ||
          (accuracy === prev.bestScorePercent && score > 0));

      const nextProgress: UserProgress = {
        ...prev,
        totalStars: prev.totalStars + starsEarned,
        bestScorePercent: isBetter ? accuracy : prev.bestScorePercent,
        bestScoreLabel: isBetter ? `${score} / ${totalMarks}` : prev.bestScoreLabel,
        quizzesCompleted: prev.quizzesCompleted + 1,
        totalAttempted: prev.totalAttempted + answeredList.length,
        totalCorrect: prev.totalCorrect + correctCount,
        totalWrong: prev.totalWrong + wrongCount,
        streakDays: streak.streakDays,
        lastActiveDate: streak.lastActiveDate,
        completedPaperIds: Array.from(completedPaperSet),
        wrongQuestionIds: Array.from(wrongSet),
        retriedMasteredIds: Array.from(masteredSet),
        totalIncorrectEver,
        topicStats,
        customWrongQuestions: customWrong,
        history: appendHistoryEntry(prev.history, historyEntry),
      };

      nextProgress.unlockedBadges = evaluateBadges(nextProgress, accuracy);
      return nextProgress;
    });

    playSound('celebrate', progress.soundEnabled);
    setWrongInLastQuiz(wrongQs);
    setLastCompletedResult(historyEntry);
    setActiveSession(null);
    navigateTo('completion');
  };

  const handleExitQuiz = () => {
    stopSpeaking();
    setActiveSession(null);
    navigateTo('home');
  };

  const handleResetProgress = () => {
    const fresh = clearProgress();
    setProgress(fresh);
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <Navbar
        currentView={currentView}
        onNavigate={navigateTo}
        soundEnabled={progress.soundEnabled}
        onToggleSound={handleToggleSound}
        wrongCount={progress.wrongQuestionIds.length}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            key={`home-${questionsVersion}`}
            progress={progress}
            onStartTodaysChallenge={handleStartTodaysChallenge}
            onNavigate={navigateTo}
          />
        )}

        {currentView === 'paper-map' && (
          <PaperMapView
            key={`map-${questionsVersion}`}
            progress={progress}
            onStartQuiz={(title, mode, qs) => startQuiz(title, mode, qs)}
            onBack={() => navigateTo('home')}
          />
        )}

        {currentView === 'practice-setup' && (
          <PracticeSetupView
            progress={progress}
            onStartPractice={(title, qs) => startQuiz(title, 'practice', qs)}
            onBack={() => navigateTo('home')}
          />
        )}

        {currentView === 'retry' && (
          <RetryView
            key={`retry-${questionsVersion}`}
            progress={progress}
            onStartRetry={(qs) => startQuiz("Let's Try Again! 💪", 'retry', qs)}
            onNavigatePractice={() => navigateTo('practice-setup')}
            onNavigatePaperMap={() => navigateTo('paper-map')}
            onBack={() => navigateTo('home')}
          />
        )}

        {currentView === 'progress' && (
          <ProgressView
            progress={progress}
            onPracticeTopic={(title, qs) => startQuiz(title, 'practice', qs)}
            onResetProgress={handleResetProgress}
            onBack={() => navigateTo('home')}
          />
        )}

        {currentView === 'quiz' && activeSession && (
          <QuizView
            session={activeSession}
            soundEnabled={progress.soundEnabled}
            onSubmitAnswer={handleSubmitAnswer}
            onChangeIndex={handleChangeIndex}
            onFinishQuiz={handleFinishQuiz}
            onExitQuiz={handleExitQuiz}
          />
        )}

        {currentView === 'completion' && lastCompletedResult && (
          <CompletionView
            result={lastCompletedResult}
            progress={progress}
            wrongInThisQuizCount={wrongInLastQuiz.length}
            onPlayAgain={() => {
              if (lastQuizConfig) {
                startQuiz(lastQuizConfig.title, lastQuizConfig.mode, lastQuizConfig.questions);
              } else {
                handleStartTodaysChallenge();
              }
            }}
            onPracticeWrong={() => {
              if (wrongInLastQuiz.length > 0) {
                startQuiz("Practice Wrong Questions 💪", 'retry', wrongInLastQuiz);
              }
            }}
            onPracticeMore={() => navigateTo('practice-setup')}
            onHome={() => navigateTo('home')}
            onViewProgress={() => navigateTo('progress')}
          />
        )}

        {currentView === 'admin-validation' && (
          <ValidationAdminView
            onQuestionsUpdated={() => setQuestionsVersion((v) => v + 1)}
            onBack={() => navigateTo('home')}
          />
        )}
      </main>

      {currentView !== 'quiz' && currentView !== 'admin-validation' && (
        <footer className="pb-20 md:pb-6 pt-2 px-4 text-center">
          <button
            type="button"
            onClick={() => navigateTo('admin-validation')}
            className="text-xs font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            Developer Validation Mode
          </button>
        </footer>
      )}
    </div>
  );
}
