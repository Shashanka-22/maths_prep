import {
  AnswerType,
  Question,
  QuestionValidationResult,
  ValidationIssueCode,
  ValidationSummaryReport,
} from '../types/quiz';

const OVERRIDES_STORAGE_KEY = 'mathquest_question_overrides_v1';

export function roundToNearestTen(n: number): number {
  return Math.floor((n + 5) / 10) * 10;
}

export function roundToNearestHundred(n: number): number {
  return Math.floor((n + 50) / 100) * 100;
}

export function normalizeOptionText(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/\s+/g, ' ');
}

function extractPrimaryNumber(s: string): number | null {
  const clean = s.replace(/,/g, '').trim();
  // Avoid extracting numbers from multi-number sequences like "7, 21" or equations like "70+9"
  if (clean.includes(',') || /[+\-×x÷/=<>]/.test(clean.replace(/^-/, ''))) {
    return null;
  }
  const match = clean.match(/^-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function evaluateSimpleOptionExpr(opt: string): number | null {
  const clean = opt.replace(/,/g, '').trim();
  const addMatch = clean.match(/^(\d+)\s*\+\s*(\d+)$/);
  if (addMatch) return Number(addMatch[1]) + Number(addMatch[2]);
  const subMatch = clean.match(/^(\d+)\s*[–\-]\s*(\d+)$/);
  if (subMatch) return Number(subMatch[1]) - Number(subMatch[2]);
  const mulMatch = clean.match(/^(\d+)\s*[×xX*]\s*(\d+)$/);
  if (mulMatch) return Number(mulMatch[1]) * Number(mulMatch[2]);
  return null;
}

function answersSemanticallyMatch(marked: string, calculated: string): boolean {
  const mNorm = normalizeOptionText(marked);
  const cNorm = normalizeOptionText(calculated);
  if (mNorm === cNorm) return true;

  // Strip common prefixes/suffixes like Rs., ₹, paise, p, cm, m, mts, metre, metres, g, kg, ml, l, mins, minutes, hrs, hours, days, weeks
  const stripUnits = (val: string) =>
    val
      .replace(/^(rs\.?|₹)\s*/i, '')
      .replace(/\s*(rs\.?|₹|paise|p|cm|cms|centimetre|centimetres|centimeter|centimeters|m|mts|meter|meters|metre|metres|km|kms|g|gm|gram|grams|kg|ml|l|litre|litres|liter|liters|sec|min|mins|minute|minutes|hr|hrs|hour|hours|day|days|week|weeks|years?|apples?|mangoes?|sweets?|toffees?|books?|buns?|stamps?|marbles?|students?|people|chocolates?|coins?|wheels?|legs?|corners?|sides?|bangles?|boxes?|flowers?|fans?|pencils?|bottles?|pieces?|leaps?|jumps?)\.?$/i, '')
      .trim();

  const mStripped = stripUnits(mNorm);
  const cStripped = stripUnits(cNorm);
  if (mStripped === cStripped) return true;

  const mNum = Number(mStripped);
  const cNum = Number(cStripped);
  if (mStripped !== '' && cStripped !== '' && !Number.isNaN(mNum) && !Number.isNaN(cNum)) {
    // Make sure unit families aren't mismatched (e.g., 19 L vs 1.9 L, or 100 cm vs 1 m)
    const hasL = /\bl\b|litre|liter/i.test(mNorm) && /\bl\b|litre|liter/i.test(cNorm);
    const hasML = /ml/i.test(mNorm) || /ml/i.test(cNorm);
    if (hasML && !(/ml/i.test(mNorm) && /ml/i.test(cNorm))) return false;
    if (hasL && Math.abs(mNum - cNum) > 1e-6) return false;
    return Math.abs(mNum - cNum) < 1e-6;
  }

  return false;
}

export function independentlyCalculateAnswer(q: Question): {
  calculatedAnswer: string | null;
  answerType: AnswerType;
} {
  const t = q.text.replace(/,/g, '').trim();
  const lower = t.toLowerCase();

  // 1. Rounding & Estimation
  if (/round(?:ed)?\b/i.test(t)) {
    const sumMatch = t.match(/(\d+)\s*\+\s*(\d+)/);
    if (sumMatch && /nearest ten/i.test(t) && /sum/i.test(t)) {
      const a = roundToNearestTen(Number(sumMatch[1]));
      const b = roundToNearestTen(Number(sumMatch[2]));
      return { calculatedAnswer: String(a + b), answerType: 'estimated' };
    }
    const diffMatch = t.match(/(\d+)\s*[–\-]\s*(\d+)/);
    if (diffMatch && /nearest ten/i.test(t) && /difference|subtract/i.test(t)) {
      const a = roundToNearestTen(Number(diffMatch[1]));
      const b = roundToNearestTen(Number(diffMatch[2]));
      return { calculatedAnswer: String(a - b), answerType: 'estimated' };
    }
    const singleTen = t.match(/(\d+)\s*rounded to (?:the )?nearest ten|round(?:ed)? to (?:the )?nearest ten[:\s]+(\d+)/i);
    if (singleTen) {
      const num = Number(singleTen[1] || singleTen[2]);
      return { calculatedAnswer: String(roundToNearestTen(num)), answerType: 'estimated' };
    }
    const singleHun = t.match(/(\d+)\s*rounded to (?:the )?nearest hundred|round(?:ed)? to (?:the )?nearest hundred[:\s]+(\d+)/i);
    if (singleHun) {
      const num = Number(singleHun[1] || singleHun[2]);
      return { calculatedAnswer: String(roundToNearestHundred(num)), answerType: 'estimated' };
    }
  }

  // 2. Visual questions
  if (q.visual) {
    return { calculatedAnswer: null, answerType: 'visual' };
  }

  // 3. Direct Addition: "a + b" or "sum of a + b"
  let m: RegExpMatchArray | null;
  if (
    (m = t.match(
      /^(?:Addition of |What is the sum of |The addition of |The number )?\s*(\d+)\s*\+\s*(\d+)\s*(?:=|is equal to)?\s*_*\s*\.?$/i
    ))
  ) {
    return {
      calculatedAnswer: String(Number(m[1]) + Number(m[2])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/Fill in the missing number:\s*(\d+)\s*\+\s*_+\s*=\s*(\d+)/i))) {
    return {
      calculatedAnswer: String(Number(m[2]) - Number(m[1])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/(\d+)\s*\+\s*_+\s*=\s*(\d+)/)) && !t.includes('+') === false) {
    // Only when exact form "a + ___ = c"
    if (/^\s*(?:Write the missing number\s*)?\d+\s*\+\s*_+\s*=\s*\d+\s*$/i.test(t)) {
      return {
        calculatedAnswer: String(Number(m[2]) - Number(m[1])),
        answerType: 'exact',
      };
    }
  }
  if ((m = t.match(/^(\d+)\s+more than\s+(\d+)/i))) {
    return {
      calculatedAnswer: String(Number(m[1]) + Number(m[2])),
      answerType: 'exact',
    };
  }

  // 4. Direct Subtraction
  if ((m = t.match(/^(\d+)\s*[–\-]\s*(\d+)\s*(?:=\s*_*\s*\??)?$/))) {
    return {
      calculatedAnswer: String(Number(m[1]) - Number(m[2])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/(\d+)\s+less than\s+(\d+)/i))) {
    return {
      calculatedAnswer: String(Number(m[2]) - Number(m[1])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/subtract(?:ing)?\s+(\d+)\s+from\s+(\d+)/i))) {
    return {
      calculatedAnswer: String(Number(m[2]) - Number(m[1])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/(\d+)\s*-\s*\?\s*=\s*(\d+)/))) {
    return {
      calculatedAnswer: String(Number(m[1]) - Number(m[2])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/_+\s*-\s*(\d+)\s*=\s*(\d+)/))) {
    return {
      calculatedAnswer: String(Number(m[1]) + Number(m[2])),
      answerType: 'exact',
    };
  }

  // 5. Direct Multiplication
  if (
    (m = t.match(
      /^(?:The product of |What is the product of |Find the product:\s*|Multiply\s+|product of\s+)?(\d+)\s*[×xX]\s*(\d+)(?:\s*[×xX]\s*(\d+))?\s*(?:is|=|equals)?\s*_*\s*\??$/i
    ))
  ) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const c = m[3] ? Number(m[3]) : 1;
    return { calculatedAnswer: String(a * b * c), answerType: 'exact' };
  }
  if ((m = t.match(/How much is\s+(\d+)\s+times\s+(\d+)\s*\??/i))) {
    return {
      calculatedAnswer: String(Number(m[1]) * Number(m[2])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/^Double of\s+(\d+)/i))) {
    return { calculatedAnswer: String(Number(m[1]) * 2), answerType: 'exact' };
  }

  // 6. Direct Division
  if ((m = t.match(/^Half of\s+(\d+)/i))) {
    return { calculatedAnswer: String(Number(m[1]) / 2), answerType: 'exact' };
  }
  if ((m = t.match(/^(?:The quotient of |Quotient for )?(\d+)\s*÷\s*(\d+)/i))) {
    return {
      calculatedAnswer: String(Number(m[1]) / Number(m[2])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/^How many (\d+)s are there in (\d+)\??/i))) {
    return {
      calculatedAnswer: String(Number(m[2]) / Number(m[1])),
      answerType: 'exact',
    };
  }
  if ((m = t.match(/(\d+)\s*÷\s*_+\s*=\s*(\d+)/))) {
    return {
      calculatedAnswer: String(Number(m[1]) / Number(m[2])),
      answerType: 'exact',
    };
  }

  // 7. Place value of single digit in number
  if ((m = t.match(/place value of (?:the digit |number |digit )?(\d)\s+in\s+(?:the number )?(\d+)/i))) {
    const digit = m[1];
    const numStr = m[2];
    const matches: number[] = [];
    for (let i = 0; i < numStr.length; i++) {
      if (numStr[i] === digit) {
        matches.push(Number(digit) * Math.pow(10, numStr.length - 1 - i));
      }
    }
    if (matches.length === 1) {
      return { calculatedAnswer: String(matches[0]), answerType: 'exact' };
    }
  }

  // 8. Greatest 4-digit number from digits
  if ((m = t.match(/greatest\s+(?:4-digit\s+)?number\s+formed\s+(?:by|using)\s+(?:the\s+)?digits(?:\s+without\s+repeating)?\s+([\d,\s]+)/i))) {
    const digits = m[1].match(/\d/g);
    if (digits && digits.length >= 3) {
      const sorted = [...digits].sort((a, b) => Number(b) - Number(a)).join('');
      return { calculatedAnswer: sorted, answerType: 'exact' };
    }
  }

  // 9. Unit conversions (Time, Money, Measurement)
  if ((m = t.match(/How many minutes are there in (\d+) hours\??/i))) {
    return { calculatedAnswer: `${Number(m[1]) * 60} minutes`, answerType: 'exact' };
  }
  if ((m = t.match(/(\d+)\s*metres? is equal to how many centimetres\??/i))) {
    return { calculatedAnswer: `${Number(m[1]) * 100} cm`, answerType: 'exact' };
  }
  if ((m = t.match(/How many centimetres (?:are there|will be there) in (\d+) met(?:er|re)s?\??/i))) {
    return { calculatedAnswer: `${Number(m[1]) * 100} centimetres`, answerType: 'exact' };
  }
  if ((m = t.match(/How many paise are equal to Rs\.\s*(\d+)\??/i))) {
    return { calculatedAnswer: `${Number(m[1]) * 100} paise`, answerType: 'exact' };
  }
  if ((m = t.match(/Convert (\d+)\s*kg\s*(\d+)\s*g into grams/i))) {
    return {
      calculatedAnswer: `${Number(m[1]) * 1000 + Number(m[2])} g`,
      answerType: 'exact',
    };
  }
  if ((m = t.match(/^(\d+)\s*mL\s*equals$/i))) {
    return { calculatedAnswer: `${Number(m[1]) / 1000} L`, answerType: 'exact' };
  }
  if ((m = t.match(/(\d+)\s*less than\s*(\d+)/i))) {
    return { calculatedAnswer: String(Number(m[2]) - Number(m[1])), answerType: 'exact' };
  }

  // 10. Linear or growing number patterns ending in blank
  if ((m = t.match(/pattern[^:]*:\s*((?:\d+\s*,\s*){3,})_+/i))) {
    const nums = m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number);
    if (nums.length >= 3 && nums.every((n) => !Number.isNaN(n))) {
      const diffs = nums.slice(1).map((v, i) => v - nums[i]);
      if (diffs.every((d) => d === diffs[0])) {
        return {
          calculatedAnswer: String(nums[nums.length - 1] + diffs[0]),
          answerType: 'exact',
        };
      }
      // Growing diff by +1
      const secondDiffs = diffs.slice(1).map((d, i) => d - diffs[i]);
      if (secondDiffs.length >= 2 && secondDiffs.every((sd) => sd === secondDiffs[0])) {
        const nextDiff = diffs[diffs.length - 1] + secondDiffs[0];
        return {
          calculatedAnswer: String(nums[nums.length - 1] + nextDiff),
          answerType: 'exact',
        };
      }
    }
  }

  // 11. Geometry sides
  if ((m = t.match(/How many sides are there altogether in (\d+) (squares?|triangles?|rectangles?)\??/i))) {
    const count = Number(m[1]);
    const sides = /triangle/i.test(m[2]) ? 3 : 4;
    return { calculatedAnswer: String(count * sides), answerType: 'exact' };
  }

  // 12. Inequality comparison "920 is greater than ___"
  if (/^\d+\s+is greater than\s+_+/i.test(lower)) {
    return { calculatedAnswer: null, answerType: 'conceptual' };
  }

  return {
    calculatedAnswer: null,
    answerType: q.answerType || 'conceptual',
  };
}

export function validateQuestion(q: Question): QuestionValidationResult {
  const issues: string[] = [];
  const issueCodes: ValidationIssueCode[] = [];

  const options = Array.isArray(q.options) ? q.options : [];
  const hasValidIndex = q.correctIndex >= 0 && q.correctIndex < options.length;
  const markedAnswer = hasValidIndex ? options[q.correctIndex] : '';

  // 1. Missing answer check
  let missingAnswer = !hasValidIndex || markedAnswer.trim().length === 0;
  if (q.correctAnswer !== undefined && hasValidIndex) {
    if (normalizeOptionText(q.correctAnswer) !== normalizeOptionText(markedAnswer)) {
      missingAnswer = true;
      issues.push(
        `correctAnswer ("${q.correctAnswer}") does not match options[${q.correctIndex}] ("${markedAnswer}").`
      );
    }
  }
  if (missingAnswer) {
    issueCodes.push('MISSING_ANSWER');
    if (issues.length === 0) {
      issues.push('Missing or out-of-range correct option.');
    }
  }

  // 2. Duplicate options check
  const normalizedOpts = options.map(normalizeOptionText);
  const duplicateOptions = new Set(normalizedOpts).size !== normalizedOpts.length;
  if (duplicateOptions) {
    issueCodes.push('DUPLICATE_OPTIONS');
    issues.push('Two or more answer choices are identical.');
  }

  // 3. Independently calculate mathematical answer
  const { calculatedAnswer } = independentlyCalculateAnswer(q);

  // 4. Multiple correct options check
  let multipleCorrectOptions = false;
  if (!missingAnswer) {
    if (calculatedAnswer !== null) {
      const matchingOpts = options.filter((opt) =>
        answersSemanticallyMatch(opt, calculatedAnswer)
      );
      if (matchingOpts.length > 1) {
        multipleCorrectOptions = true;
        issueCodes.push('MULTIPLE_CORRECT_OPTIONS');
        issues.push(
          `Multiple options match calculated answer "${calculatedAnswer}": ${matchingOpts.join(', ')}.`
        );
      }
    }

    // Check arithmetic equivalence across options when question asks for an expression or value
    if (!multipleCorrectOptions && !/multiplication form|addition form|division fact|represents this/i.test(q.text)) {
      const exprValues = options.map(evaluateSimpleOptionExpr);
      if (
        exprValues.every((v) => v !== null) &&
        hasValidIndex &&
        exprValues[q.correctIndex] !== null
      ) {
        const targetVal = exprValues[q.correctIndex];
        const matchingIndices = exprValues.filter((v) => v === targetVal).length;
        if (matchingIndices > 1) {
          multipleCorrectOptions = true;
          issueCodes.push('MULTIPLE_CORRECT_OPTIONS');
          issues.push(
            `Multiple options evaluate to the same value (${targetVal}): ${options.join(' | ')}.`
          );
        }
      }
    }

    // Check "N is greater than ___" with multiple smaller options
    const gtMatch = q.text.match(/^(\d+)\s+is greater than\s+_+/i);
    if (gtMatch) {
      const bound = Number(gtMatch[1]);
      const validSmaller = options.filter((opt) => {
        const n = extractPrimaryNumber(opt);
        return n !== null && n < bound;
      });
      if (validSmaller.length > 1) {
        multipleCorrectOptions = true;
        issueCodes.push('MULTIPLE_CORRECT_OPTIONS');
        issues.push(
          `Multiple options are less than ${bound}: ${validSmaller.join(', ')}.`
        );
      }
    }
  }

  // 5. Marked answer vs calculated answer check
  if (!missingAnswer && calculatedAnswer !== null) {
    if (!answersSemanticallyMatch(markedAnswer, calculatedAnswer)) {
      issueCodes.push('INCORRECT_ANSWER_KEY');
      issues.push(
        `Marked answer "${markedAnswer}" does not match independently calculated answer "${calculatedAnswer}".`
      );
    }
  }

  // 6. Explanation check
  let explanationMatches = true;
  const expl = (q.explanation || '').trim();
  if (expl.length < 4) {
    explanationMatches = false;
    issueCodes.push('MISSING_EXPLANATION');
    issueCodes.push('INCORRECT_EXPLANATION');
    issues.push('Explanation is missing or too short.');
  } else if (calculatedAnswer !== null && !answersSemanticallyMatch(markedAnswer, calculatedAnswer)) {
    explanationMatches = false;
    issueCodes.push('INCORRECT_EXPLANATION');
    issues.push('Marked answer contradicts the mathematical explanation.');
  } else if (q.flaggedNote && /misprint|typo|missing|either|both|ascending/i.test(q.flaggedNote)) {
    // Check if the explanation explicitly states a different result than markedAnswer (e.g. 79 vs 78, 191 vs 291, 1.9 L vs 19 L, 668 vs 660)
    const explNumbers: string[] = expl.match(/\d+(?:\.\d+)?/g) ?? [];
    const markedNum = extractPrimaryNumber(markedAnswer);
    if (markedNum !== null && !explNumbers.includes(String(markedNum))) {
      explanationMatches = false;
      issueCodes.push('INCORRECT_EXPLANATION');
      issues.push('Explanation result differs from the printed answer key.');
    }
  }

  // 7. Flagged / unverified check
  const flaggedAmbiguous = Boolean(q.flaggedNote) || q.verified === false;
  if (flaggedAmbiguous) {
    issueCodes.push('UNVERIFIED_OR_AMBIGUOUS');
    issues.push(q.flaggedNote || 'Question is marked as unverified for review.');
  }

  const passed =
    !missingAnswer &&
    !duplicateOptions &&
    !multipleCorrectOptions &&
    explanationMatches &&
    !issueCodes.includes('INCORRECT_ANSWER_KEY') &&
    !flaggedAmbiguous;

  return {
    questionId: q.id,
    passed,
    markedAnswer,
    calculatedAnswer,
    explanationMatches,
    duplicateOptions,
    multipleCorrectOptions,
    missingAnswer,
    flaggedAmbiguous,
    issues,
    issueCodes: Array.from(new Set(issueCodes)),
  };
}

export function validateAllQuestions(questions: Question[]): ValidationSummaryReport {
  const results = questions.map(validateQuestion);
  return {
    totalQuestions: results.length,
    verifiedQuestions: results.filter((r) => r.passed).length,
    failedQuestions: results.filter((r) => !r.passed).length,
    duplicateOptionsCount: results.filter((r) => r.duplicateOptions).length,
    multipleCorrectCount: results.filter((r) => r.multipleCorrectOptions).length,
    incorrectExplanationCount: results.filter((r) => !r.explanationMatches).length,
    missingAnswerCount: results.filter((r) => r.missingAnswer).length,
    results,
    ranAt: new Date().toISOString(),
  };
}

export function loadQuestionOverrides(): Record<string, Question> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, Question>) : {};
  } catch {
    return {};
  }
}

export function saveQuestionOverrides(overrides: Record<string, Question>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage quota errors
  }
}

export function clearQuestionOverrides(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(OVERRIDES_STORAGE_KEY);
  } catch {
    // ignore
  }
}
