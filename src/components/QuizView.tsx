import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  AlertCircle,
  Flag,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, QuizSession, SubmittedAnswer } from '../types/quiz';
import { QuestionVisual } from './QuestionVisual';
import { Mascot } from './Mascot';
import { ConfettiBurst } from './ConfettiBurst';
import { playSound, speakQuestion, stopSpeaking } from '../utils/sound';

interface QuizViewProps {
  session: QuizSession;
  soundEnabled: boolean;
  saveStatus: 'saving' | 'saved';
  onSelectOption: (selectedIndex: number) => void;
  onSubmitAnswer: (question: Question, selectedIndex: number) => SubmittedAnswer;
  onChangeIndex: (newIndex: number) => void;
  onFinishQuiz: () => void;
  onExitQuiz: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const CORRECT_PRAISES = [
  'Super! You got it right! 🌟',
  'Brilliant thinking! Keep going! 🚀',
  'Woohoo! You nailed it! ⭐',
  'Math superstar in action! 🎉',
];

const WRONG_ENCOURAGEMENTS = [
  "That's okay! Mistakes help us learn. Let's try another one! 😊",
  'Nice try! Every puzzle teaches us something new! 💡',
  "Don't worry! Look at the steps below and you'll get the next one! 💪",
];

export const QuizView: React.FC<QuizViewProps> = ({
  session,
  soundEnabled,
  saveStatus,
  onSelectOption,
  onSubmitAnswer,
  onChangeIndex,
  onFinishQuiz,
  onExitQuiz,
}) => {
  const currentQuestion = session.questions[session.currentIndex];
  const submitted = session.answers[currentQuestion.id];

  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    submitted ? submitted.selectedIndex : session.pendingSelectedIndex ?? null
  );
  const [showHint, setShowHint] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const submittingQuestionIdRef = useRef<string | null>(null);

  // Sync selected option and reset transient UI state when moving between questions
  useEffect(() => {
    const existing = session.answers[currentQuestion.id];
    setSelectedIndex(existing ? existing.selectedIndex : session.pendingSelectedIndex ?? null);
    setShowHint(false);
    setShowConfetti(false);
    submittingQuestionIdRef.current = existing ? currentQuestion.id : null;
    stopSpeaking();
    setIsSpeaking(false);
  }, [currentQuestion.id, session.answers, session.pendingSelectedIndex]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const totalQuestions = session.questions.length;
  const answeredCount = Object.keys(session.answers).length;
  const currentScore = Object.values(session.answers).reduce((acc, a) => acc + a.marksEarned, 0);
  const totalPossibleMarks = session.questions.reduce((acc, q) => acc + q.marks, 0);
  const progressPercent = Math.round(((session.currentIndex + 1) / totalQuestions) * 100);

  const handleSelectOption = (idx: number) => {
    if (submitted) return; // locked once submitted
    playSound('click', soundEnabled);
    setSelectedIndex(idx);
    onSelectOption(idx);
  };

  const handleSubmit = () => {
    if (selectedIndex === null || submitted) return;
    if (submittingQuestionIdRef.current === currentQuestion.id) return;
    submittingQuestionIdRef.current = currentQuestion.id;

    const result = onSubmitAnswer(currentQuestion, selectedIndex);
    if (result.isCorrect) {
      playSound('correct', soundEnabled);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
    } else {
      playSound('wrong', soundEnabled);
    }
  };

  const handleReadAloud = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const ok = speakQuestion(
      `${currentQuestion.text}. Options: ${currentQuestion.options
        .map((opt, i) => `${OPTION_LETTERS[i]}, ${opt}`)
        .join('. ')}`
    );
    if (ok) {
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 6000);
    }
  };

  const diffMeta =
    currentQuestion.difficulty === 'easy'
      ? { label: '🟢 Easy', color: 'text-emerald-700' }
      : currentQuestion.difficulty === 'medium'
      ? { label: '🟡 Medium', color: 'text-amber-700' }
      : { label: '🔵 Challenge', color: 'text-blue-700' };

  const isLastQuestion = session.currentIndex === totalQuestions - 1;
  const praiseIndex = session.currentIndex % CORRECT_PRAISES.length;
  const encourageIndex = session.currentIndex % WRONG_ENCOURAGEMENTS.length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-5">
      <ConfettiBurst active={showConfetti} />

      {/* Top Quiz Header & Score Bar */}
      <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitQuiz}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-700 px-2.5 py-1.5 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Pause & Save</span>
            </button>
            <div>
              <div className="font-display font-bold text-slate-900 text-base sm:text-lg leading-tight">
                {session.title}
              </div>
              <div className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-x-2">
                <span>Zero negative marking</span>
                <span aria-hidden="true">·</span>
                <span className={saveStatus === 'saved' ? 'text-emerald-700' : 'text-blue-600'}>
                  {saveStatus === 'saved' ? 'Progress saved ✓' : 'Saving progress...'}
                </span>
              </div>
            </div>
          </div>

          {/* Animated Score & Stars */}
          <div className="flex items-center gap-4 font-display font-bold tabular-nums">
            <motion.div
              key={currentScore}
              initial={{ scale: 1.18 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-sm"
            >
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{currentScore} Stars</span>
            </motion.div>
            <div className="flex items-center gap-1.5 text-blue-800 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl text-sm">
              <Trophy className="w-4 h-4 text-blue-600" />
              <span>
                {currentScore} / {totalPossibleMarks}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5 tabular-nums">
            <span>
              Question {session.currentIndex + 1} of {totalQuestions}
            </span>
            <span>
              {answeredCount} of {totalQuestions} answered
            </span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Single Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.2 }}
          className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-8 shadow-sm space-y-5"
        >
          {/* Question Kicker & Read Aloud */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-600">
              <span className="text-blue-700">
                Question {session.currentIndex + 1} of {totalQuestions}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.topic}</span>
              <span aria-hidden="true">·</span>
              <span className={diffMeta.color}>{diffMeta.label}</span>
              {currentQuestion.paperNumber && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-400">Paper #{currentQuestion.paperNumber}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!submitted && currentQuestion.hint && (
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer border ${
                    showHint
                      ? 'bg-amber-400 text-slate-950 border-amber-500'
                      : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleReadAloud}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer border ${
                  isSpeaking
                    ? 'bg-purple-600 text-white border-purple-700'
                    : 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>{isSpeaking ? 'Reading...' : 'Read Aloud'}</span>
              </button>
            </div>
          </div>

          {/* Question Text */}
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {currentQuestion.text}
          </h2>

          {/* Optional Hint Box (never reveals the answer) */}
          {showHint && !submitted && currentQuestion.hint && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm font-semibold text-amber-900 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Hint:</strong> {currentQuestion.hint}
              </span>
            </div>
          )}

          {/* Optional Diagram / Picture */}
          {currentQuestion.visual && <QuestionVisual visual={currentQuestion.visual} />}

          {/* Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedIndex === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;

              let cardClass =
                'bg-slate-50/70 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 text-slate-900';
              let badgeClass = 'bg-white border-slate-300 text-slate-700';

              if (!submitted && isSelected) {
                cardClass = 'bg-blue-50 border-blue-600 ring-2 ring-blue-200 text-blue-950';
                badgeClass = 'bg-blue-600 border-blue-600 text-white';
              }

              if (submitted) {
                if (isCorrectOption) {
                  cardClass = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 text-emerald-950';
                  badgeClass = 'bg-emerald-600 border-emerald-600 text-white';
                } else if (isSelected && !isCorrectOption) {
                  cardClass = 'bg-orange-50 border-orange-400 ring-2 ring-orange-200 text-orange-950';
                  badgeClass = 'bg-orange-500 border-orange-500 text-white';
                } else {
                  cardClass = 'bg-slate-50/50 border-slate-200 text-slate-400 opacity-75';
                  badgeClass = 'bg-slate-100 border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(submitted)}
                  onClick={() => handleSelectOption(idx)}
                  className={`tactile-btn text-left w-full min-h-[58px] p-4 rounded-2xl border-2 flex items-center gap-3.5 transition-all ${
                    submitted ? 'cursor-default' : 'cursor-pointer'
                  } ${cardClass}`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center font-display font-bold text-base shrink-0 ${badgeClass}`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="font-bold text-base sm:text-lg leading-snug flex-1">
                    {option}
                  </span>
                  {submitted && isCorrectOption && (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  )}
                  {submitted && isSelected && !isCorrectOption && (
                    <AlertCircle className="w-6 h-6 text-orange-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Immediate Answer Evaluation Panel */}
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl border-2 p-5 space-y-3 ${
                submitted.isCorrect
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-orange-50 border-orange-300'
              }`}
            >
              <div className="flex flex-wrap items-center gap-4">
                <Mascot mood={submitted.isCorrect ? 'celebrating' : 'encouraging'} size={64} />
                <div className="flex-1 min-w-[200px]">
                  <div className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    {submitted.isCorrect
                      ? '🎉 Awesome! Correct Answer!'
                      : "💡 Good Try! Let's Learn Together!"}
                  </div>
                  <div className="text-sm font-bold mt-0.5 text-slate-700">
                    {submitted.isCorrect
                      ? `${CORRECT_PRAISES[praiseIndex]} (+${submitted.marksEarned} mark & +1 star)`
                      : `${WRONG_ENCOURAGEMENTS[encourageIndex]} (0 marks deducted)`}
                  </div>
                </div>
              </div>

              <div className="bg-white/85 rounded-xl p-4 border border-slate-200/80 space-y-2 text-sm sm:text-base text-slate-800">
                <div className="flex flex-wrap gap-x-6 gap-y-1 font-bold">
                  <span>
                    Your Answer:{' '}
                    <span className={submitted.isCorrect ? 'text-emerald-700' : 'text-orange-700'}>
                      {OPTION_LETTERS[submitted.selectedIndex]}. {currentQuestion.options[submitted.selectedIndex]}
                    </span>
                  </span>
                  <span>
                    Correct Answer:{' '}
                    <span className="text-emerald-700">
                      {OPTION_LETTERS[currentQuestion.correctIndex]}. {currentQuestion.options[currentQuestion.correctIndex]}
                    </span>
                  </span>
                </div>
                <p className="leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Why? </strong>
                  {currentQuestion.explanation}
                </p>
                {currentQuestion.funTip && (
                  <p className="text-sm font-semibold text-blue-800 flex items-start gap-1.5 pt-1">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{currentQuestion.funTip}</span>
                  </p>
                )}
                {currentQuestion.flaggedNote && (
                  <p className="text-xs sm:text-sm font-semibold text-amber-900 bg-amber-100/80 rounded-lg px-3 py-2 flex items-start gap-2">
                    <Flag className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>{currentQuestion.flaggedNote}</span>
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {/* Bottom Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={session.currentIndex === 0}
              onClick={() => onChangeIndex(session.currentIndex - 1)}
              className="tactile-btn inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-3 ml-auto">
              {!submitted ? (
                <button
                  type="button"
                  disabled={selectedIndex === null}
                  onClick={handleSubmit}
                  className="tactile-btn inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:shadow-none text-white font-display font-bold text-base sm:text-lg px-7 py-3.5 rounded-2xl shadow-[0_4px_0_#047857] cursor-pointer disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Submit Answer</span>
                </button>
              ) : isLastQuestion ? (
                <button
                  type="button"
                  onClick={onFinishQuiz}
                  className="tactile-btn inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base sm:text-lg px-7 py-3.5 rounded-2xl shadow-[0_4px_0_#b45309] cursor-pointer"
                >
                  <Trophy className="w-5 h-5" />
                  <span>See My Results!</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onChangeIndex(session.currentIndex + 1)}
                  className="tactile-btn inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-base sm:text-lg px-7 py-3.5 rounded-2xl shadow-[0_4px_0_#1e40af] cursor-pointer"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              {!isLastQuestion && answeredCount > 0 && (
                <button
                  type="button"
                  onClick={onFinishQuiz}
                  className="text-sm font-bold text-slate-500 hover:text-slate-800 px-3 py-2 cursor-pointer"
                >
                  Finish Early
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
