import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Flag,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { AnswerType, Question, QuestionValidationResult, Topic } from '../types/quiz';
import { getEffectivePaperQuestions } from '../data/questions';
import { generatePracticeQuestions } from '../data/practiceGenerator';
import { ALL_TOPICS } from '../utils/storage';
import {
  clearQuestionOverrides,
  loadQuestionOverrides,
  saveQuestionOverrides,
  validateAllQuestions,
  validateQuestion,
} from '../utils/questionValidator';

interface ValidationAdminViewProps {
  onQuestionsUpdated: () => void;
  onBack: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function buildPracticeAuditBatch(): Question[] {
  const batch: Question[] = [];
  for (const topic of ALL_TOPICS) {
    batch.push(
      ...generatePracticeQuestions({
        count: 10,
        difficulty: 'mixed',
        topic,
      })
    );
  }
  return batch;
}

export const ValidationAdminView: React.FC<ValidationAdminViewProps> = ({
  onQuestionsUpdated,
  onBack,
}) => {
  const [practiceAuditBatch, setPracticeAuditBatch] = useState<Question[]>(() =>
    buildPracticeAuditBatch()
  );
  const [paperRefreshKey, setPaperRefreshKey] = useState(0);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'paper' | 'practice'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'failed' | 'passed' | 'flagged'>('failed');
  const [topicFilter, setTopicFilter] = useState<Topic | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(50);
  const [confirmReset, setConfirmReset] = useState(false);

  // Edit modal state
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [editForm, setEditForm] = useState<{
    text: string;
    options: [string, string, string, string];
    correctIndex: number;
    answerType: AnswerType;
    explanation: string;
    hint: string;
    flaggedNote: string;
    verified: boolean;
  } | null>(null);

  const paperQuestions = useMemo(() => {
    void paperRefreshKey;
    return getEffectivePaperQuestions();
  }, [paperRefreshKey]);

  const combinedQuestions = useMemo(() => {
    if (sourceFilter === 'paper') return paperQuestions;
    if (sourceFilter === 'practice') return practiceAuditBatch;
    return [...paperQuestions, ...practiceAuditBatch];
  }, [paperQuestions, practiceAuditBatch, sourceFilter]);

  const report = useMemo(() => validateAllQuestions(combinedQuestions), [combinedQuestions]);

  const resultMap = useMemo(() => {
    const map = new Map<string, QuestionValidationResult>();
    for (const r of report.results) {
      map.set(r.questionId, r);
    }
    return map;
  }, [report]);

  const overrides = useMemo(() => {
    void paperRefreshKey;
    return loadQuestionOverrides();
  }, [paperRefreshKey]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return combinedQuestions.filter((q) => {
      const res = resultMap.get(q.id);
      if (!res) return false;
      if (statusFilter === 'failed' && res.passed) return false;
      if (statusFilter === 'passed' && !res.passed) return false;
      if (statusFilter === 'flagged' && !res.flaggedAmbiguous) return false;
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      if (qLower) {
        const hay = `${q.id} ${q.paperNumber ?? ''} ${q.text} ${q.topic}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [combinedQuestions, resultMap, statusFilter, topicFilter, searchQuery]);

  const handleRunValidateAll = () => {
    setPracticeAuditBatch(buildPracticeAuditBatch());
    setPaperRefreshKey((k) => k + 1);
  };

  const handleOpenEdit = (q: Question) => {
    setEditingQuestion(q);
    setEditForm({
      text: q.text,
      options: [
        q.options[0] ?? '',
        q.options[1] ?? '',
        q.options[2] ?? '',
        q.options[3] ?? '',
      ],
      correctIndex: q.correctIndex,
      answerType: q.answerType ?? 'exact',
      explanation: q.explanation,
      hint: q.hint ?? q.funTip ?? '',
      flaggedNote: q.flaggedNote ?? '',
      verified: q.verified !== false,
    });
  };

  const handleSaveEdit = () => {
    if (!editingQuestion || !editForm) return;
    const updated: Question = {
      ...editingQuestion,
      text: editForm.text.trim(),
      options: editForm.options.map((o) => o.trim()),
      correctIndex: editForm.correctIndex,
      correctAnswer: editForm.options[editForm.correctIndex]?.trim() ?? '',
      answerType: editForm.answerType,
      explanation: editForm.explanation.trim(),
      hint: editForm.hint.trim() || undefined,
      flaggedNote: editForm.flaggedNote.trim() || undefined,
      verified: editForm.verified,
    };
    const nextOverrides = {
      ...loadQuestionOverrides(),
      [editingQuestion.id]: updated,
    };
    saveQuestionOverrides(nextOverrides);
    setEditingQuestion(null);
    setEditForm(null);
    setPaperRefreshKey((k) => k + 1);
    onQuestionsUpdated();
  };

  const handleToggleFlag = (q: Question) => {
    const currentOverrides = loadQuestionOverrides();
    const isCurrentlyUnverified = q.verified === false || Boolean(q.flaggedNote);
    const updated: Question = {
      ...q,
      flaggedNote: isCurrentlyUnverified
        ? undefined
        : 'Flagged by developer in Validation Mode for review.',
      verified: isCurrentlyUnverified ? true : false,
    };
    saveQuestionOverrides({
      ...currentOverrides,
      [q.id]: updated,
    });
    setPaperRefreshKey((k) => k + 1);
    onQuestionsUpdated();
  };

  const handleResetOverrides = () => {
    clearQuestionOverrides();
    setConfirmReset(false);
    setPaperRefreshKey((k) => k + 1);
    onQuestionsUpdated();
  };

  const overrideCount = Object.keys(overrides).length;
  const visibleQuestions = filteredQuestions.slice(0, visibleLimit);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-20 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Student App</span>
          </button>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-indigo-700" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Developer Validation Mode
            </h1>
          </div>
          <p className="text-slate-600 text-sm mt-1">
            Independent mathematical verification across all paper questions and generated practice problems. Only questions with{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">verified === true</code> appear in student quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRunValidateAll}
            className="tactile-btn inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold text-sm px-4 py-2.5 rounded-xl shadow-[0_3px_0_#3730a3] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Validate All Questions</span>
          </button>

          {overrideCount > 0 && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Custom Fixes ({overrideCount})</span>
            </button>
          )}

          {confirmReset && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5 text-xs font-bold text-red-900">
              <span>Clear {overrideCount} saved edits?</span>
              <button
                type="button"
                onClick={handleResetOverrides}
                className="bg-red-600 text-white px-2.5 py-1 rounded-lg cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-slate-600 px-2 py-1 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Validation Summary Report */}
      <section aria-label="Validation Summary Report" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-slate-500">Total Questions</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {report.totalQuestions}
          </div>
        </div>
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-emerald-700">Verified</div>
          <div className="font-display text-2xl font-bold text-emerald-900 tabular-nums mt-1">
            {report.verifiedQuestions}
          </div>
        </div>
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-amber-800">Failed / Review</div>
          <div className="font-display text-2xl font-bold text-amber-950 tabular-nums mt-1">
            {report.failedQuestions}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-slate-500">Duplicate Options</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {report.duplicateOptionsCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-slate-500">Multiple Correct</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {report.multipleCorrectCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-slate-500">Wrong Explanation</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {report.incorrectExplanationCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs font-bold text-slate-500">Missing Answers</div>
          <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {report.missingAnswerCount}
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Source</label>
          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value as 'all' | 'paper' | 'practice');
              setVisibleLimit(50);
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 bg-slate-50"
          >
            <option value="all">All ({paperQuestions.length + practiceAuditBatch.length})</option>
            <option value="paper">Original Paper ({paperQuestions.length})</option>
            <option value="practice">Practice Audit ({practiceAuditBatch.length})</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Validation Status</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'failed' | 'passed' | 'flagged');
              setVisibleLimit(50);
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 bg-slate-50"
          >
            <option value="failed">Failed / Excluded ({report.failedQuestions})</option>
            <option value="passed">Verified Only ({report.verifiedQuestions})</option>
            <option value="flagged">Flagged / Ambiguous</option>
            <option value="all">All ({report.totalQuestions})</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Topic</label>
          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value as Topic | 'all');
              setVisibleLimit(50);
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-800 bg-slate-50"
          >
            <option value="all">All Topics</option>
            {ALL_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Search ID / Text</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleLimit(50);
              }}
              placeholder="Search e.g. p-367, round..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-800 bg-slate-50"
            />
          </div>
        </div>
      </section>

      {/* Results List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1 tabular-nums">
          <span>
            Showing {visibleQuestions.length} of {filteredQuestions.length} matching questions
          </span>
          <span>Last validated: {new Date(report.ranAt).toLocaleTimeString()}</span>
        </div>

        {visibleQuestions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-600 font-semibold">
            No questions match this filter.
          </div>
        ) : (
          visibleQuestions.map((q) => {
            const res = resultMap.get(q.id)!;
            const isOverridden = Boolean(overrides[q.id]);
            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl border p-5 shadow-sm space-y-3 ${
                  res.passed ? 'border-slate-200' : 'border-amber-300 bg-amber-50/20'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                        res.passed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {res.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{res.passed ? 'VERIFIED' : 'EXCLUDED (UNVERIFIED)'}</span>
                    </span>
                    <span className="font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                      {q.id}
                    </span>
                    {q.paperNumber && (
                      <span className="text-slate-600">Paper #{q.paperNumber}</span>
                    )}
                    {q.isPracticeGenerated && (
                      <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                        Practice Generator
                      </span>
                    )}
                    <span className="text-slate-500">· {q.topic}</span>
                    <span className="text-slate-500">· {q.answerType ?? 'exact'}</span>
                    {isOverridden && (
                      <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        Edited
                      </span>
                    )}
                  </div>

                  {!q.isPracticeGenerated && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleFlag(q)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{q.verified === false ? 'Mark Verified' : 'Flag Issue'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(q)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit & Fix</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="font-display font-bold text-slate-900 text-base sm:text-lg">
                  {q.text}
                </div>

                {/* Options row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold">
                  {q.options.map((opt, idx) => {
                    const isMarked = idx === q.correctIndex;
                    return (
                      <div
                        key={idx}
                        className={`px-3 py-2 rounded-xl border ${
                          isMarked
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}. {opt}
                      </div>
                    );
                  })}
                </div>

                {/* Marked vs Calculated & Explanation */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                  <div>
                    <span className="font-bold text-slate-500">Marked Key: </span>
                    <span className="font-bold text-slate-900">
                      {res.markedAnswer || '(Missing)'}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Independent Solver: </span>
                    <span className="font-bold text-indigo-800">
                      {res.calculatedAnswer ?? 'Conceptual / Visual (Rule-checked)'}
                    </span>
                  </div>
                  <div className="md:col-span-2 text-slate-700">
                    <span className="font-bold text-slate-800">Explanation: </span>
                    {q.explanation}
                  </div>
                </div>

                {res.issues.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs font-semibold text-amber-950 space-y-1">
                    <div className="font-bold">Validation Findings:</div>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {res.issues.map((issue, idx) => (
                        <li key={idx}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })
        )}

        {filteredQuestions.length > visibleLimit && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 50)}
              className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 font-bold text-sm text-slate-800 cursor-pointer"
            >
              Show Next 50 Questions ({filteredQuestions.length - visibleLimit} remaining)
            </button>
          </div>
        )}
      </section>

      {/* Edit Question Modal */}
      {editingQuestion && editForm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Question"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Edit Question {editingQuestion.id}
                </h2>
                <p className="text-xs text-slate-500">
                  Changes save locally and immediately update student quizzes after re-validation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingQuestion(null);
                  setEditForm(null);
                }}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="Close edit dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Question Text</label>
                <textarea
                  rows={2}
                  value={editForm.text}
                  onChange={(e) => setEditForm({ ...editForm, text: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {editForm.options.map((opt, idx) => (
                  <div key={idx}>
                    <label className="flex items-center justify-between font-bold text-slate-700 mb-1">
                      <span>Option {OPTION_LETTERS[idx]}</span>
                      <label className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 cursor-pointer">
                        <input
                          type="radio"
                          name="correctIndex"
                          checked={editForm.correctIndex === idx}
                          onChange={() => setEditForm({ ...editForm, correctIndex: idx })}
                        />
                        <span>Correct</span>
                      </label>
                    </label>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const nextOpts: [string, string, string, string] = [...editForm.options] as [
                          string,
                          string,
                          string,
                          string
                        ];
                        nextOpts[idx] = e.target.value;
                        setEditForm({ ...editForm, options: nextOpts });
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Explanation</label>
                <textarea
                  rows={2}
                  value={editForm.explanation}
                  onChange={(e) => setEditForm({ ...editForm, explanation: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hint (optional)</label>
                  <input
                    type="text"
                    value={editForm.hint}
                    onChange={(e) => setEditForm({ ...editForm, hint: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Answer Type</label>
                  <select
                    value={editForm.answerType}
                    onChange={(e) =>
                      setEditForm({ ...editForm, answerType: e.target.value as AnswerType })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900 bg-white"
                  >
                    <option value="exact">exact</option>
                    <option value="estimated">estimated (rounding)</option>
                    <option value="conceptual">conceptual</option>
                    <option value="visual">visual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Flag Note (clear this note when the issue is fixed)
                </label>
                <input
                  type="text"
                  value={editForm.flaggedNote}
                  onChange={(e) => setEditForm({ ...editForm, flaggedNote: e.target.value })}
                  placeholder="Leave blank if question is now accurate and unambiguous"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>

              <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.verified}
                  onChange={(e) => setEditForm({ ...editForm, verified: e.target.checked })}
                />
                <span>Eligible for student quizzes (if it passes validation checks)</span>
              </label>

              {/* Live preview of validation */}
              {(() => {
                const previewRes = validateQuestion({
                  ...editingQuestion,
                  text: editForm.text.trim(),
                  options: editForm.options.map((o) => o.trim()),
                  correctIndex: editForm.correctIndex,
                  correctAnswer: editForm.options[editForm.correctIndex]?.trim(),
                  answerType: editForm.answerType,
                  explanation: editForm.explanation.trim(),
                  flaggedNote: editForm.flaggedNote.trim() || undefined,
                  verified: editForm.verified,
                });
                return (
                  <div
                    className={`rounded-xl p-3 text-xs font-semibold border ${
                      previewRes.passed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {previewRes.passed
                      ? 'Live Check: PASS — This question will be marked Verified and included in quizzes.'
                      : `Live Check: EXCLUDED — ${previewRes.issues.join(' ')}`}
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setEditingQuestion(null);
                  setEditForm(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-display font-bold text-sm text-white cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
