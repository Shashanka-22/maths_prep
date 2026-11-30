import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppView,
  Difficulty,
  Question,
  QuizHistoryEntry,
  QuizMode,
  QuizSession,
  SubmittedAnswer,
  Topic,
  TopicStat,
  UserProgress,
} from './types/quiz';
import {
  appendHistoryEntry,
  createInitialProgress,
  evaluateBadges,
  loadPreferences,
  savePreferences,
  updateStreak,
} from './utils/storage';
import {
  clearAllQuizData,
  deleteSessionRecord,
  hydrateQuizDatabase,
  saveHistoryRecord,
  saveProgressRecord,
  saveSessionRecord,
} from './utils/quizDb';
import { getTodaysChallengeQuestions } from './data/questions';
import { validateQuestion } from './utils/questionValidator';
import { playSound, stopSpeaking } from './utils/sound';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { ResumeQuizView } from './components/ResumeQuizView';
import { PaperMapView } from './components/PaperMapView';
import { QuizView } from './components/QuizView';
import { CompletionView } from './components/CompletionView';
import { PracticeSetupView } from './components/PracticeSetupView';
import { RetryView } from './components/RetryView';
import { ProgressView } from './components/ProgressView';
import { ValidationAdminView } from './components/ValidationAdminView';
import { Mascot } from './components/Mascot';

function isAdminRouteActive(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return window.location.hash === '#admin-validation' || params.get('admin') === '1';
}

interface PendingNewQuizConfig {
  title: string;
  mode: QuizMode;
  questions: Question[];
  meta?: {
    topicLabel?: string;
    difficultyLabel?: Difficulty | 'mixed';
    paperSetLabel?: string;
  };
}

export default function App() {
  const [isHydrating, setIsHydrating] = useState(true);
  const [progress, setProgress] = useState<UserProgress>(() => createInitialProgress());
  const [currentView, setCurrentView] = useState<AppView>(() =>
    isAdminRouteActive() ? 'admin-validation' : 'home'
  );
  const [questionsVersion, setQuestionsVersion] = useState(0);
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);
  const [pausedSessions, setPausedSessions] = useState<QuizSession[]>([]);
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved'>('saved');
  const [pendingNewQuiz, setPendingNewQuiz] = useState<PendingNewQuizConfig | null>(null);
  const [lastQuizConfig, setLastQuizConfig] = useState<PendingNewQuizConfig | null>(null);
  const [lastCompletedResult, setLastCompletedResult] = useState<QuizHistoryEntry | null>(null);
  const [wrongInLastQuiz, setWrongInLastQuiz] = useState<Question[]>([]);

  const activeSessionRef = useRef<QuizSession | null>(null);
  const lastTickMsRef = useRef<number>(Date.now());
  const currentViewRef = useRef<AppView>(currentView);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  // Hydrate persistent state from IndexedDB on initial load / refresh / reopen
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const hydrated = await hydrateQuizDatabase();
      if (cancelled) return;
      setProgress(hydrated.progress);
      setActiveSession(hydrated.activeSession);
      setPausedSessions(hydrated.pausedSessions);
      activeSessionRef.current = hydrated.activeSession;

      if (isAdminRouteActive()) {
        setCurrentView('admin-validation');
      } else if (hydrated.activeSession) {
        lastTickMsRef.current = Date.now();
        setCurrentView('resume');
      } else {
        setCurrentView('home');
      }
      setIsHydrating(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const getElapsedSessionSnapshot = useCallback((session: QuizSession): QuizSession => {
    const now = Date.now();
    const delta = Math.max(0, now - lastTickMsRef.current);
    lastTickMsRef.current = now;
    return {
      ...session,
      lastActiveAt: now,
      activeElapsedMs: session.activeElapsedMs + delta,
    };
  }, []);

  const persistSessionToDb = useCallback(async (session: QuizSession) => {
    setSaveStatus('saving');
    await saveSessionRecord(session);
    setSaveStatus('saved');
  }, []);

  // Autosave on tab switch, page refresh, offline transition, or browser close
  useEffect(() => {
    const flushActiveSession = () => {
      const sess = activeSessionRef.current;
      if (!sess || sess.status === 'completed') return;
      const now = Date.now();
      const extra =
        currentViewRef.current === 'quiz' ? Math.max(0, now - lastTickMsRef.current) : 0;
      lastTickMsRef.current = now;
      const updated: QuizSession = {
        ...sess,
        lastActiveAt: now,
        activeElapsedMs: sess.activeElapsedMs + extra,
      };
      activeSessionRef.current = updated;
      void saveSessionRecord(updated);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushActiveSession();
      } else {
        lastTickMsRef.current = Date.now();
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', flushActiveSession);
    window.addEventListener('beforeunload', flushActiveSession);
    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', flushActiveSession);
      window.removeEventListener('beforeunload', flushActiveSession);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (isAdminRouteActive()) {
        setCurrentView('admin-validation');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const pauseCurrentActiveSession = useCallback(async () => {
    const sess = activeSessionRef.current;
    if (!sess || sess.status !== 'active') return;
    const paused: QuizSession = {
      ...getElapsedSessionSnapshot(sess),
      status: 'paused',
    };
    setActiveSession(null);
    activeSessionRef.current = null;
    setPausedSessions((prev) => [paused, ...prev.filter((p) => p.id !== paused.id)]);
    await persistSessionToDb(paused);
  }, [getElapsedSessionSnapshot, persistSessionToDb]);

  const navigateTo = (view: AppView) => {
    stopSpeaking();
    // If leaving active quiz via navbar links, preserve it cleanly as paused in IndexedDB
    if (currentView === 'quiz' && view !== 'quiz' && activeSessionRef.current) {
      void pauseCurrentActiveSession();
    }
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
    setProgress((prev) => {
      const nextSound = !prev.soundEnabled;
      const prefs = loadPreferences();
      savePreferences({ ...prefs, soundEnabled: nextSound });
      const next = { ...prev, soundEnabled: nextSound };
      void saveProgressRecord(next);
      return next;
    });
  };

  const createAndLaunchSession = async (config: PendingNewQuizConfig) => {
    const verifiedOnly = config.questions
      .filter((q) => q.verified !== false && validateQuestion(q).passed)
      .map((q) => ({
        ...q,
        options: [...q.options],
        verified: true,
      }));

    if (verifiedOnly.length === 0) return;

    const totalPossibleMarks = verifiedOnly.reduce((acc, q) => acc + q.marks, 0);
    const uniqueTopics = Array.from(new Set(verifiedOnly.map((q) => q.topic)));
    const uniqueDiffs = Array.from(new Set(verifiedOnly.map((q) => q.difficulty)));
    const now = Date.now();
    lastTickMsRef.current = now;

    const session: QuizSession = {
      id: `quiz-${now}-${Math.floor(Math.random() * 1000)}`,
      title: config.title,
      mode: config.mode,
      status: 'active',
      topicLabel:
        config.meta?.topicLabel || (uniqueTopics.length === 1 ? uniqueTopics[0] : 'Mixed Topics'),
      difficultyLabel:
        config.meta?.difficultyLabel || (uniqueDiffs.length === 1 ? uniqueDiffs[0] : 'mixed'),
      paperSetLabel: config.meta?.paperSetLabel,
      questions: verifiedOnly,
      currentIndex: 0,
      pendingSelectedIndex: null,
      answers: {},
      scoreEarned: 0,
      totalPossibleMarks,
      completedQuestionIds: [],
      talliedQuestionIds: [],
      startedAt: now,
      lastActiveAt: now,
      activeElapsedMs: 0,
    };

    setLastQuizConfig({ ...config, questions: verifiedOnly });
    setActiveSession(session);
    activeSessionRef.current = session;
    setCurrentView('quiz');
    await persistSessionToDb(session);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const startQuiz = (
    title: string,
    mode: QuizMode,
    questions: Question[],
    meta?: PendingNewQuizConfig['meta']
  ) => {
    const verifiedOnly = questions.filter(
      (q) => q.verified !== false && validateQuestion(q).passed
    );
    if (verifiedOnly.length === 0) return;

    const config: PendingNewQuizConfig = { title, mode, questions: verifiedOnly, meta };

    // If an unfinished active quiz session exists, ask for confirmation and preserve it
    if (activeSessionRef.current && activeSessionRef.current.status === 'active') {
      setPendingNewQuiz(config);
      return;
    }

    void createAndLaunchSession(config);
  };

  const handleConfirmPauseAndStartNew = async () => {
    const config = pendingNewQuiz;
    setPendingNewQuiz(null);
    if (!config) return;
    await pauseCurrentActiveSession();
    await createAndLaunchSession(config);
  };

  const handleResumeSession = async (session: QuizSession) => {
    // Pause any other currently active session if switching between sessions
    if (activeSessionRef.current && activeSessionRef.current.id !== session.id) {
      await pauseCurrentActiveSession();
    }

    const now = Date.now();
    lastTickMsRef.current = now;
    const resumed: QuizSession = {
      ...session,
      status: 'active',
      lastActiveAt: now,
    };

    setPausedSessions((prev) => prev.filter((p) => p.id !== resumed.id));
    setActiveSession(resumed);
    activeSessionRef.current = resumed;
    setLastQuizConfig({
      title: resumed.title,
      mode: resumed.mode,
      questions: resumed.questions,
      meta: {
        topicLabel: resumed.topicLabel,
        difficultyLabel: resumed.difficultyLabel,
        paperSetLabel: resumed.paperSetLabel,
      },
    });
    setCurrentView('quiz');
    await persistSessionToDb(resumed);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeletePausedSession = async (sessionId: string) => {
    setPausedSessions((prev) => prev.filter((p) => p.id !== sessionId));
    await deleteSessionRecord(sessionId);
  };

  const handleStartTodaysChallenge = () => {
    const qs = getTodaysChallengeQuestions(10);
    startQuiz("Today's Space Math Mission", 'daily', qs, {
      topicLabel: 'Mixed Topics',
      difficultyLabel: 'mixed',
      paperSetLabel: 'Daily Challenge',
    });
  };

  const handleSelectOption = (selectedIndex: number) => {
    const curr = activeSessionRef.current;
    if (!curr) return;
    const currentQ = curr.questions[curr.currentIndex];
    if (curr.answers[currentQ.id]) return;

    const updated: QuizSession = {
      ...getElapsedSessionSnapshot(curr),
      pendingSelectedIndex: selectedIndex,
    };
    setActiveSession(updated);
    activeSessionRef.current = updated;
    void persistSessionToDb(updated);
  };

  const handleSubmitAnswer = (question: Question, selectedIndex: number): SubmittedAnswer => {
    const curr = activeSessionRef.current;
    if (curr?.answers[question.id]) {
      return curr.answers[question.id];
    }

    const isValidIndex = selectedIndex >= 0 && selectedIndex < question.options.length;
    const isCorrect = isValidIndex && selectedIndex === question.correctIndex;
    const marksEarned = isCorrect ? question.marks : 0; // Zero negative marking
    const now = Date.now();
    const answer: SubmittedAnswer = {
      questionId: question.id,
      selectedIndex,
      isCorrect,
      marksEarned,
      submittedAt: now,
      explanationShown: true,
    };

    if (curr) {
      const nextAnswers = { ...curr.answers, [question.id]: answer };
      const nextScore = Object.values(nextAnswers).reduce((acc, a) => acc + a.marksEarned, 0);
      const nextCompletedIds = Array.from(new Set([...curr.completedQuestionIds, question.id]));
      const prevTallied = new Set(curr.talliedQuestionIds || []);
      const alreadyTallied = prevTallied.has(question.id);
      if (!alreadyTallied) {
        prevTallied.add(question.id);
      }

      const updatedSession: QuizSession = {
        ...getElapsedSessionSnapshot(curr),
        answers: nextAnswers,
        pendingSelectedIndex: selectedIndex,
        scoreEarned: nextScore,
        completedQuestionIds: nextCompletedIds,
        talliedQuestionIds: Array.from(prevTallied),
      };

      setActiveSession(updatedSession);
      activeSessionRef.current = updatedSession;
      void persistSessionToDb(updatedSession);

      // Persist incremental stars, streak, topic stats, and badges immediately
      if (!alreadyTallied) {
        setProgress((prev) => {
          const streak = updateStreak(prev);
          const completedPaperSet = new Set(prev.completedPaperIds);
          const wrongSet = new Set(prev.wrongQuestionIds);
          const masteredSet = new Set(prev.retriedMasteredIds);
          const customWrong = { ...(prev.customWrongQuestions || {}) };
          const topicStats = { ...prev.topicStats };
          let totalIncorrectEver = prev.totalIncorrectEver;

          const prevTopicStat = topicStats[question.topic] || { attempted: 0, correct: 0 };
          topicStats[question.topic] = {
            attempted: prevTopicStat.attempted + 1,
            correct: prevTopicStat.correct + (isCorrect ? 1 : 0),
          };

          if (isCorrect) {
            if (!question.isPracticeGenerated) {
              completedPaperSet.add(question.id);
            }
            if (wrongSet.has(question.id)) {
              wrongSet.delete(question.id);
              delete customWrong[question.id];
              masteredSet.add(question.id);
            }
          } else {
            if (!wrongSet.has(question.id)) {
              wrongSet.add(question.id);
              totalIncorrectEver += 1;
            }
            if (question.isPracticeGenerated) {
              customWrong[question.id] = question;
            }
          }

          const nextProgress: UserProgress = {
            ...prev,
            totalStars: prev.totalStars + (isCorrect ? 1 : 0),
            totalAttempted: prev.totalAttempted + 1,
            totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
            totalWrong: prev.totalWrong + (isCorrect ? 0 : 1),
            streakDays: streak.streakDays,
            lastActiveDate: streak.lastActiveDate,
            completedPaperIds: Array.from(completedPaperSet),
            wrongQuestionIds: Array.from(wrongSet),
            retriedMasteredIds: Array.from(masteredSet),
            totalIncorrectEver,
            topicStats,
            customWrongQuestions: customWrong,
          };
          nextProgress.unlockedBadges = evaluateBadges(nextProgress);
          void saveProgressRecord(nextProgress);
          return nextProgress;
        });
      }
    }

    return answer;
  };

  const handleChangeIndex = (newIndex: number) => {
    const curr = activeSessionRef.current;
    if (!curr) return;
    const clamped = Math.max(0, Math.min(curr.questions.length - 1, newIndex));
    const nextQ = curr.questions[clamped];
    const nextSubmitted = curr.answers[nextQ.id];
    const updated: QuizSession = {
      ...getElapsedSessionSnapshot(curr),
      currentIndex: clamped,
      pendingSelectedIndex: nextSubmitted ? nextSubmitted.selectedIndex : null,
    };
    setActiveSession(updated);
    activeSessionRef.current = updated;
    void persistSessionToDb(updated);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinishQuiz = () => {
    const curr = activeSessionRef.current;
    if (!curr || curr.status === 'completed') return;

    const snapped = getElapsedSessionSnapshot(curr);
    const totalTimeSeconds = Math.max(1, Math.round(snapped.activeElapsedMs / 1000));
    const totalMarks = snapped.questions.reduce((acc, q) => acc + q.marks, 0);
    const answeredList = Object.values(snapped.answers);
    const correctCount = answeredList.filter((a) => a.isCorrect).length;
    const wrongCount = answeredList.filter((a) => !a.isCorrect).length;
    const unansweredCount = Math.max(0, snapped.questions.length - answeredList.length);
    const score = answeredList.reduce((acc, a) => acc + a.marksEarned, 0);
    const accuracy = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
    const starsEarned = correctCount;

    const wrongQs: Question[] = [];
    const topicBreakdown: Partial<Record<Topic, TopicStat>> = {};
    for (const q of snapped.questions) {
      const ans = snapped.answers[q.id];
      if (!ans) continue;
      const tb = topicBreakdown[q.topic] || { attempted: 0, correct: 0 };
      topicBreakdown[q.topic] = {
        attempted: tb.attempted + 1,
        correct: tb.correct + (ans.isCorrect ? 1 : 0),
      };
      if (!ans.isCorrect) {
        wrongQs.push(q);
      }
    }

    const completedAtIso = new Date().toISOString();
    const historyEntry: QuizHistoryEntry = {
      id: `hist-${snapped.id}`,
      sessionId: snapped.id,
      title: snapped.title,
      mode: snapped.mode,
      topic: snapped.topicLabel,
      difficulty: snapped.difficultyLabel,
      score,
      totalMarks,
      correctCount,
      wrongCount,
      unansweredCount,
      accuracy,
      starsEarned,
      totalTimeSeconds,
      topicBreakdown,
      completedAt: completedAtIso,
    };

    const completedSession: QuizSession = {
      ...snapped,
      status: 'completed',
      completedAt: Date.now(),
      totalTimeSeconds,
    };

    void saveSessionRecord(completedSession);
    void saveHistoryRecord(historyEntry);

    setPausedSessions((prev) => prev.filter((p) => p.id !== completedSession.id));

    setProgress((prev) => {
      const streak = updateStreak(prev);
      const completedPaperSet = new Set(prev.completedPaperIds);
      const wrongSet = new Set(prev.wrongQuestionIds);
      const masteredSet = new Set(prev.retriedMasteredIds);
      const customWrong = { ...(prev.customWrongQuestions || {}) };
      const topicStats = { ...prev.topicStats };
      const talliedSet = new Set(snapped.talliedQuestionIds || []);
      let totalIncorrectEver = prev.totalIncorrectEver;
      let extraAttempted = 0;
      let extraCorrect = 0;
      let extraWrong = 0;
      let extraStars = 0;

      // Only tally any answers not already tallied progressively
      for (const q of snapped.questions) {
        const ans = snapped.answers[q.id];
        if (!ans || talliedSet.has(q.id)) continue;
        extraAttempted += 1;
        if (ans.isCorrect) {
          extraCorrect += 1;
          extraStars += 1;
        } else {
          extraWrong += 1;
        }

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
        totalStars: prev.totalStars + extraStars,
        bestScorePercent: isBetter ? accuracy : prev.bestScorePercent,
        bestScoreLabel: isBetter ? `${score} / ${totalMarks}` : prev.bestScoreLabel,
        quizzesCompleted: prev.quizzesCompleted + 1,
        totalAttempted: prev.totalAttempted + extraAttempted,
        totalCorrect: prev.totalCorrect + extraCorrect,
        totalWrong: prev.totalWrong + extraWrong,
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
      void saveProgressRecord(nextProgress);
      return nextProgress;
    });

    playSound('celebrate', progress.soundEnabled);
    setWrongInLastQuiz(wrongQs);
    setLastCompletedResult(historyEntry);
    setActiveSession(null);
    activeSessionRef.current = null;
    navigateTo('completion');
  };

  const handleExitQuiz = () => {
    stopSpeaking();
    void pauseCurrentActiveSession();
    navigateTo('home');
  };

  const handleResetProgress = () => {
    void (async () => {
      const fresh = await clearAllQuizData();
      fresh.soundEnabled = progress.soundEnabled;
      setProgress(fresh);
      setActiveSession(null);
      activeSessionRef.current = null;
      setPausedSessions([]);
    })();
  };

  if (isHydrating) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white border border-blue-100 rounded-3xl p-8 shadow-sm text-center space-y-3 max-w-sm w-full">
          <div className="flex justify-center">
            <Mascot mood="happy" size={88} />
          </div>
          <div className="font-display text-xl font-bold text-slate-900">
            Restoring Your Progress...
          </div>
          <p className="text-sm text-slate-600">
            Checking your saved quizzes, stars, and badges!
          </p>
        </div>
      </div>
    );
  }

  const allResumable = activeSession
    ? [activeSession, ...pausedSessions.filter((p) => p.id !== activeSession.id)]
    : pausedSessions;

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
        {currentView === 'resume' && activeSession && (
          <ResumeQuizView
            activeSession={activeSession}
            pausedSessions={pausedSessions.filter((p) => p.id !== activeSession.id)}
            onContinueSession={(sess) => void handleResumeSession(sess)}
            onStartNewQuiz={() => navigateTo('paper-map')}
            onPauseAndGoHome={handleExitQuiz}
            onDeletePausedSession={(id) => void handleDeletePausedSession(id)}
          />
        )}

        {currentView === 'home' && (
          <HomeView
            key={`home-${questionsVersion}`}
            progress={progress}
            resumableSessions={allResumable}
            onResumeSession={(sess) => void handleResumeSession(sess)}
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
            onStartPractice={(title, qs, meta) => startQuiz(title, 'practice', qs, meta)}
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
            pausedSessions={allResumable}
            onResumeSession={(sess) => void handleResumeSession(sess)}
            onDeletePausedSession={(id) => void handleDeletePausedSession(id)}
            onPracticeTopic={(title, qs) =>
              startQuiz(title, 'practice', qs, { topicLabel: qs[0]?.topic })
            }
            onResetProgress={handleResetProgress}
            onBack={() => navigateTo('home')}
          />
        )}

        {currentView === 'quiz' && activeSession && (
          <QuizView
            session={activeSession}
            soundEnabled={progress.soundEnabled}
            saveStatus={saveStatus}
            onSelectOption={handleSelectOption}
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
                startQuiz(
                  lastQuizConfig.title,
                  lastQuizConfig.mode,
                  lastQuizConfig.questions,
                  lastQuizConfig.meta
                );
              } else {
                handleStartTodaysChallenge();
              }
            }}
            onPracticeWrong={() => {
              if (wrongInLastQuiz.length > 0) {
                startQuiz('Practice Wrong Questions 💪', 'retry', wrongInLastQuiz);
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

      {/* Start New Quiz Confirmation Modal when an unfinished quiz is active */}
      {pendingNewQuiz && activeSession && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Start New Quiz Confirmation"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-xl border border-blue-100 space-y-4">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Start a New Quiz? 🤔
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              You still have an unfinished quiz:{' '}
              <strong className="text-slate-900">{activeSession.title}</strong> (
              {Object.keys(activeSession.answers).length}/{activeSession.questions.length} answered,
              Score {activeSession.scoreEarned}/{activeSession.totalPossibleMarks}).
            </p>
            <p className="text-xs sm:text-sm text-slate-600 bg-blue-50 border border-blue-100 rounded-2xl p-3">
              Starting a new quiz will safely pause and save your current session so you can resume
              it anytime. Your completed history and stars will not be deleted!
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPendingNewQuiz(null);
                  void handleResumeSession(activeSession);
                }}
                className="tactile-btn w-full bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold py-3 px-4 rounded-2xl shadow-[0_3px_0_#047857] cursor-pointer"
              >
                Continue Existing Quiz
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmPauseAndStartNew()}
                className="tactile-btn w-full bg-blue-600 hover:bg-blue-700 text-white font-display font-bold py-3 px-4 rounded-2xl shadow-[0_3px_0_#1e40af] cursor-pointer"
              >
                Pause Old & Start New Quiz
              </button>
              <button
                type="button"
                onClick={() => setPendingNewQuiz(null)}
                className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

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
