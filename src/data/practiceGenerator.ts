import { AnswerType, Difficulty, Question, Topic } from '../types/quiz';
import { ALL_TOPICS } from '../utils/storage';
import {
  normalizeOptionText,
  roundToNearestHundred,
  roundToNearestTen,
  validateQuestion,
} from '../utils/questionValidator';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleOptions(
  correct: string,
  distractors: string[]
): { options: string[]; correctIndex: number } {
  const seen = new Set<string>([normalizeOptionText(correct)]);
  const unique: string[] = [];

  for (const d of distractors) {
    const norm = normalizeOptionText(d);
    if (!norm || norm.includes('nan') || seen.has(norm)) continue;
    seen.add(norm);
    unique.push(d);
    if (unique.length === 3) break;
  }

  // Unit-aware fallback that never produces NaN
  const numMatch = correct.match(/^(Rs\.\s*)?(\d+)(\s*[a-zA-Z]+)?$/);
  let step = 1;
  while (unique.length < 3) {
    let fallback: string;
    if (numMatch) {
      const prefix = numMatch[1] || '';
      const baseVal = Number(numMatch[2]);
      const suffix = numMatch[3] || '';
      fallback = `${prefix}${baseVal + step * 5}${suffix}`;
    } else {
      fallback = `${correct} (${step})`;
    }
    const norm = normalizeOptionText(fallback);
    if (!seen.has(norm)) {
      seen.add(norm);
      unique.push(fallback);
    }
    step++;
  }

  const all = [correct, ...unique];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return {
    options: all,
    correctIndex: all.indexOf(correct),
  };
}

function makeVerifiedQuestion(
  base: Omit<Question, 'correctAnswer' | 'verified'> & { answerType: AnswerType }
): Question {
  return {
    ...base,
    correctAnswer: base.options[base.correctIndex],
    verified: true,
  };
}

const KID_NAMES = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Ananya', 'Vivaan', 'Sara', 'Ishaan', 'Tara'];
const ITEMS = ['stickers', 'marbles', 'candies', 'books', 'pencils', 'apples', 'crayons', 'stamps'];

function genAddition(difficulty: Difficulty, idx: number): Question {
  const name1 = pick(KID_NAMES);
  const name2 = pick(KID_NAMES.filter((n) => n !== name1));
  const item = pick(ITEMS);

  if (difficulty === 'easy') {
    const a = randInt(12, 65) * 10;
    const b = randInt(10, 35) * 10;
    const ans = a + b;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(ans + 100),
      String(ans - 10),
      String(ans + 10),
      String(ans + 20),
    ]);
    return makeVerifiedQuestion({
      id: `prac-add-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `${name1} collected ${a} ${item} and ${name2} collected ${b} ${item}. How many ${item} do they have altogether?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Addition',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Add both numbers together starting from the ones place.',
      explanation: `Add both amounts together: ${a} + ${b} = ${ans} ${item}!`,
      funTip: 'Add the tens first, then the hundreds!',
    });
  }

  if (difficulty === 'medium') {
    // Alternate between exact 3-digit addition and nearest-ten estimated sum
    if (idx % 2 === 1) {
      const aOnes = pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const bOnes = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const a = randInt(1, 5) * 10 + aOnes;
      const b = randInt(1, 5) * 10 + bOnes;
      const rA = roundToNearestTen(a);
      const rB = roundToNearestTen(b);
      const estSum = rA + rB;
      const exactSum = a + b;
      const { options, correctIndex } = shuffleOptions(String(estSum), [
        String(estSum + 10),
        String(Math.max(10, estSum - 10)),
        String(exactSum),
        String(estSum + 20),
      ]);
      return makeVerifiedQuestion({
        id: `prac-add-${Date.now()}-${idx}-${randInt(100, 999)}`,
        text: `Round it to the nearest ten to find the sum. ${a} + ${b} = _____`,
        options,
        correctIndex,
        answerType: 'estimated',
        topic: 'Addition',
        difficulty,
        marks: 1,
        isPracticeGenerated: true,
        hint: 'Round both numbers to the nearest ten first, then add.',
        explanation: `${a} rounds to ${rA}, and ${b} rounds to ${rB}. Adding the rounded numbers gives ${rA} + ${rB} = ${estSum}.`,
        funTip: 'If the ones digit is 5 or more, round up! If it is 4 or less, round down!',
      });
    }

    const a = randInt(125, 640);
    const b = randInt(115, 345);
    const ans = a + b;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(ans + 10),
      String(ans - 10),
      String(ans + 100),
      String(ans + 20),
    ]);
    return makeVerifiedQuestion({
      id: `prac-add-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `What is the sum of ${a} + ${b}?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Addition',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Line up ones, tens, and hundreds carefully and carry over if needed.',
      explanation: `Line up ones, tens, and hundreds: ${a} + ${b} = ${ans}!`,
    });
  }

  const a = randInt(1200, 4800);
  const b = randInt(1100, 3900);
  const target = a + b;
  const { options, correctIndex } = shuffleOptions(String(b), [
    String(b + 100),
    String(b - 100),
    String(b + 20),
    String(b + 10),
  ]);
  return makeVerifiedQuestion({
    id: `prac-add-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `Fill in the missing number: ${a} + _____ = ${target}`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Addition',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: `Subtract ${a} from ${target} to find the missing addend.`,
    explanation: `To find the missing addend, subtract: ${target} − ${a} = ${b}!`,
  });
}

function genSubtraction(difficulty: Difficulty, idx: number): Question {
  const name = pick(KID_NAMES);
  const item = pick(ITEMS);

  if (difficulty === 'easy') {
    const total = randInt(45, 95);
    const lost = randInt(12, 34);
    const ans = total - lost;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(total + lost),
      String(ans + 10),
      String(ans - 2),
      String(ans + 4),
    ]);
    return makeVerifiedQuestion({
      id: `prac-sub-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `${name} had ${total} ${item}. ${lost} ${item} were given away. How many ${item} are left?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Subtraction',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Giving away items means we subtract.',
      explanation: `Take away ${lost} from ${total}: ${total} − ${lost} = ${ans}!`,
    });
  }

  if (difficulty === 'medium') {
    if (idx % 2 === 1) {
      const a = randInt(5, 9) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const b = randInt(1, 4) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const rA = roundToNearestTen(a);
      const rB = roundToNearestTen(b);
      const estDiff = rA - rB;
      const exactDiff = a - b;
      const { options, correctIndex } = shuffleOptions(String(estDiff), [
        String(estDiff + 10),
        String(Math.max(10, estDiff - 10)),
        String(exactDiff),
        String(estDiff + 20),
      ]);
      return makeVerifiedQuestion({
        id: `prac-sub-${Date.now()}-${idx}-${randInt(100, 999)}`,
        text: `Round to the nearest ten to find the difference. ${a} - ${b} = _____`,
        options,
        correctIndex,
        answerType: 'estimated',
        topic: 'Subtraction',
        difficulty,
        marks: 1,
        isPracticeGenerated: true,
        hint: 'Round each number to the nearest ten first, then subtract.',
        explanation: `${a} rounds to ${rA} and ${b} rounds to ${rB}. Subtracting gives ${rA} − ${rB} = ${estDiff}.`,
      });
    }

    const a = randInt(450, 980);
    const b = randInt(120, 340);
    const ans = a - b;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(ans + 10),
      String(ans - 10),
      String(ans + 100),
      String(ans + 20),
    ]);
    return makeVerifiedQuestion({
      id: `prac-sub-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `${b} less than ${a} is _____`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Subtraction',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: `"${b} less than ${a}" means subtract ${b} from ${a}.`,
      explanation: `"${b} less than ${a}" means ${a} − ${b} = ${ans}!`,
    });
  }

  const a = randInt(3200, 8900);
  const b = randInt(1350, 2950);
  const ans = a - b;
  const { options, correctIndex } = shuffleOptions(String(ans), [
    String(ans + 100),
    String(ans - 100),
    String(ans + 10),
    String(ans + 200),
  ]);
  return makeVerifiedQuestion({
    id: `prac-sub-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `A school library had ${a} books. ${b} books were borrowed by students. How many books remain on the shelves?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Subtraction',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: 'Subtract the borrowed books from the total books.',
    explanation: `Subtract borrowed books from total books: ${a} − ${b} = ${ans}!`,
  });
}

function genMultiplication(difficulty: Difficulty, idx: number): Question {
  if (difficulty === 'easy') {
    const a = randInt(3, 9);
    const b = randInt(3, 9);
    const ans = a * b;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(a + b),
      String(ans + a),
      String(ans - b),
      String(ans + b),
    ]);
    return makeVerifiedQuestion({
      id: `prac-mul-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `There are ${a} baskets with ${b} mangoes in each basket. How many mangoes are there in total?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Multiplication',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Equal groups can be solved using multiplication.',
      explanation: `${a} groups of ${b} means ${a} × ${b} = ${ans} mangoes!`,
    });
  }

  if (difficulty === 'medium') {
    const a = randInt(11, 25);
    const b = randInt(3, 9);
    const ans = a * b;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(ans + 10),
      String(ans - 10),
      String(a + b),
      String(ans + b),
    ]);
    return makeVerifiedQuestion({
      id: `prac-mul-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `What is the product of ${a} × ${b}?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Multiplication',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: `Break ${a} into tens and ones, multiply each part by ${b}, and add.`,
      explanation: `Split ${a} into tens and ones, then multiply by ${b}: ${a} × ${b} = ${ans}!`,
    });
  }

  const a = randInt(2, 9);
  const b = randInt(2, 6);
  const c = pick([10, 100]);
  const ans = a * b * c;
  const { options, correctIndex } = shuffleOptions(String(ans), [
    String(ans / 10),
    String(ans * 10),
    String(a * b + c),
    String(ans + c),
  ]);
  return makeVerifiedQuestion({
    id: `prac-mul-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `Find the product: ${a} × ${b} × ${c} = _____`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Multiplication',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: `Multiply ${a} × ${b} first, then multiply by ${c}.`,
    explanation: `First multiply ${a} × ${b} = ${a * b}. Then multiply by ${c} to get ${ans}!`,
  });
}

function genDivision(difficulty: Difficulty, idx: number): Question {
  const name = pick(KID_NAMES);
  const divisor = difficulty === 'easy' ? randInt(2, 6) : randInt(4, 12);
  const quotient = difficulty === 'easy' ? randInt(4, 10) : difficulty === 'medium' ? randInt(8, 25) : randInt(20, 60);
  const dividend = divisor * quotient;

  const { options, correctIndex } = shuffleOptions(String(quotient), [
    String(quotient + 2),
    String(Math.max(1, quotient - 2)),
    String(quotient + 4),
    String(quotient + 3),
  ]);

  return makeVerifiedQuestion({
    id: `prac-div-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `${name} has ${dividend} sweets and wants to pack them equally into ${divisor} boxes. How many sweets go in each box?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Division',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: 'Sharing equally means dividing total sweets by the number of boxes.',
    explanation: `Divide ${dividend} equally by ${divisor}: ${dividend} ÷ ${divisor} = ${quotient} sweets in each box!`,
  });
}

function genPlaceValue(difficulty: Difficulty, idx: number): Question {
  if (difficulty === 'easy') {
    // Pick 4 distinct digits so place value is always unique and unambiguous
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const [th, h, t, o] = pool;
    const num = th * 1000 + h * 100 + t * 10 + o;
    const placeType = pick(['thousands', 'hundreds', 'tens']);
    const ans =
      placeType === 'thousands' ? th * 1000 : placeType === 'hundreds' ? h * 100 : t * 10;
    const digit = placeType === 'thousands' ? th : placeType === 'hundreds' ? h : t;

    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(digit),
      String(digit * 10),
      String(digit * 100),
      String(digit * 1000),
    ]);
    return makeVerifiedQuestion({
      id: `prac-pv-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `What is the place value of ${digit} in the number ${num}?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Place Value & Numbers',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Count the position of the digit from right to left (Ones, Tens, Hundreds, Thousands).',
      explanation: `In ${num}, ${digit} is in the ${placeType} place, so its place value is ${ans}!`,
    });
  }

  if (difficulty === 'medium' && idx % 2 === 1) {
    const useHundred = idx % 4 === 3;
    if (useHundred) {
      const n = randInt(12, 88) * 10 + pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const ans = roundToNearestHundred(n);
      const { options, correctIndex } = shuffleOptions(String(ans), [
        String(ans + 100),
        String(Math.max(100, ans - 100)),
        String(roundToNearestTen(n)),
        String(ans + 200),
      ]);
      return makeVerifiedQuestion({
        id: `prac-pv-${Date.now()}-${idx}-${randInt(100, 999)}`,
        text: `What is ${n} rounded to the nearest hundred?`,
        options,
        correctIndex,
        answerType: 'estimated',
        topic: 'Place Value & Numbers',
        difficulty,
        marks: 1,
        isPracticeGenerated: true,
        hint: 'Look at the tens digit: if it is 5 or more, round up; if 4 or less, round down.',
        explanation: `Looking at the tens digit of ${n}, ${n} rounds to ${ans} at the nearest hundred.`,
      });
    } else {
      const n = randInt(11, 88) * 10 + pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const ans = roundToNearestTen(n);
      const { options, correctIndex } = shuffleOptions(String(ans), [
        String(ans + 10),
        String(Math.max(10, ans - 10)),
        String(ans + 20),
        String(n),
      ]);
      return makeVerifiedQuestion({
        id: `prac-pv-${Date.now()}-${idx}-${randInt(100, 999)}`,
        text: `What is ${n} rounded to the nearest ten?`,
        options,
        correctIndex,
        answerType: 'estimated',
        topic: 'Place Value & Numbers',
        difficulty,
        marks: 1,
        isPracticeGenerated: true,
        hint: 'Check the ones digit: 5 or more rounds up, 4 or less rounds down.',
        explanation: `Looking at the ones digit of ${n}, ${n} rounds to ${ans} at the nearest ten.`,
      });
    }
  }

  const digits = [randInt(1, 3), randInt(4, 6), randInt(7, 9), 0];
  const sortedDesc = [...digits].sort((a, b) => b - a).join('');
  const wrong1 = `${digits[0]}${digits[1]}${digits[2]}${digits[3]}`;
  const wrong2 = `${digits[2]}${digits[0]}${digits[1]}${digits[3]}`;
  const wrong3 = `${digits[1]}${digits[2]}${digits[3]}${digits[0]}`;
  const { options, correctIndex } = shuffleOptions(sortedDesc, [wrong1, wrong2, wrong3]);

  return makeVerifiedQuestion({
    id: `prac-pv-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `What is the greatest 4-digit number formed using the digits ${digits.join(', ')} without repeating?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Place Value & Numbers',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: 'Put the biggest digit in the thousands place, then work down.',
    explanation: `Put the largest digits first from left to right: ${sortedDesc}!`,
  });
}

function genPatterns(difficulty: Difficulty, idx: number): Question {
  if (difficulty === 'easy') {
    const start = randInt(10, 40);
    const step = pick([2, 3, 4, 5, 10]);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = start + step * 4;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(ans + 1),
      String(ans + step),
      String(ans - 2),
      String(ans + 3),
    ]);
    return makeVerifiedQuestion({
      id: `prac-pat-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `Find the next number in the pattern: ${seq.join(', ')}, _____`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Patterns',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Find how much is added to move from one number to the next.',
      explanation: `Each number increases by ${step}! So ${seq[3]} + ${step} = ${ans}!`,
    });
  }

  if (difficulty === 'medium') {
    const start = randInt(150, 300);
    const step = pick([15, 20, 25]);
    const seq = [start, start - step, start - step * 2, start - step * 3];
    const ans = start - step * 4;
    const { options, correctIndex } = shuffleOptions(String(ans), [
      String(ans + step),
      String(ans - step),
      String(ans + 10),
      String(ans + 5),
    ]);
    return makeVerifiedQuestion({
      id: `prac-pat-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `Complete the decreasing pattern: ${seq.join(', ')}, _____`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Patterns',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Find how much is subtracted at every step.',
      explanation: `Each step subtracts ${step}: ${seq[3]} − ${step} = ${ans}!`,
    });
  }

  const start = randInt(2, 6);
  const seq = [start, start + 1, start + 3, start + 6, start + 10];
  const ans = start + 15;
  const { options, correctIndex } = shuffleOptions(String(ans), [
    String(ans - 1),
    String(ans + 2),
    String(ans - 3),
    String(ans + 4),
  ]);
  return makeVerifiedQuestion({
    id: `prac-pat-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `What comes next in this growing pattern? ${seq.join(', ')}, _____`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Patterns',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: 'Look at the difference between each pair of numbers (+1, +2, +3, ...).',
    explanation: `The jump grows by 1 each time (+1, +2, +3, +4). Next jump is +5: ${seq[4]} + 5 = ${ans}!`,
  });
}

function genTimeCalendar(difficulty: Difficulty, idx: number): Question {
  if (difficulty === 'easy') {
    const hours = randInt(2, 15);
    const mins = hours * 60;
    const { options, correctIndex } = shuffleOptions(`${mins} minutes`, [
      `${hours * 10} minutes`,
      `${mins + 60} minutes`,
      `${hours * 30} minutes`,
      `${mins + 30} minutes`,
    ]);
    return makeVerifiedQuestion({
      id: `prac-time-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `How many minutes are there in ${hours} hours?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Time & Calendar',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: 'Remember: 1 hour = 60 minutes.',
      explanation: `1 hour = 60 minutes, so ${hours} hours = ${hours} × 60 = ${mins} minutes!`,
    });
  }

  const startHour = randInt(7, 10);
  const duration = randInt(2, 4);
  const endHour = startHour + duration;
  const { options, correctIndex } = shuffleOptions(`${duration} hours`, [
    `${duration + 1} hours`,
    `${duration - 1} hours`,
    `${duration + 2} hours`,
    `${duration + 3} hours`,
  ]);
  return makeVerifiedQuestion({
    id: `prac-time-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `${pick(KID_NAMES)} started painting at ${startHour}:00 am and finished at ${endHour}:00 am. How long did the painting take?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Time & Calendar',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: `Count the hours from ${startHour}:00 am to ${endHour}:00 am.`,
    explanation: `Count the hours from ${startHour}:00 am to ${endHour}:00 am: ${endHour} − ${startHour} = ${duration} hours!`,
  });
}

function genMoney(difficulty: Difficulty, idx: number): Question {
  if (difficulty === 'easy') {
    const rupees = randInt(4, 18);
    const paise = rupees * 100;
    const { options, correctIndex } = shuffleOptions(`${paise} paise`, [
      `${rupees * 10} paise`,
      `${paise + 100} paise`,
      `${rupees} paise`,
      `${paise + 50} paise`,
    ]);
    return makeVerifiedQuestion({
      id: `prac-mon-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `How many paise are equal to Rs. ${rupees}?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Money',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: '1 rupee equals 100 paise.',
      explanation: `1 rupee = 100 paise, so Rs. ${rupees} = ${paise} paise!`,
    });
  }

  const price = randInt(12, 35);
  const qty = randInt(3, 6);
  const total = price * qty;
  const { options, correctIndex } = shuffleOptions(`Rs. ${total}`, [
    `Rs. ${total + 10}`,
    `Rs. ${price + qty}`,
    `Rs. ${total - 5}`,
    `Rs. ${total + 15}`,
  ]);
  return makeVerifiedQuestion({
    id: `prac-mon-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `If 1 storybook costs Rs. ${price}, what is the cost of ${qty} storybooks?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Money',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: `Multiply the cost of 1 storybook by ${qty}.`,
    explanation: `Multiply the cost of 1 book by ${qty}: Rs. ${price} × ${qty} = Rs. ${total}!`,
  });
}

function genMeasurement(difficulty: Difficulty, idx: number): Question {
  if (difficulty === 'easy') {
    const m = randInt(2, 24);
    const cm = m * 100;
    const { options, correctIndex } = shuffleOptions(`${cm} cm`, [
      `${m * 10} cm`,
      `${cm + 100} cm`,
      `${m * 1000} cm`,
      `${cm + 50} cm`,
    ]);
    return makeVerifiedQuestion({
      id: `prac-meas-${Date.now()}-${idx}-${randInt(100, 999)}`,
      text: `${m} metres is equal to how many centimetres?`,
      options,
      correctIndex,
      answerType: 'exact',
      topic: 'Measurement',
      difficulty,
      marks: 1,
      isPracticeGenerated: true,
      hint: '1 metre = 100 centimetres.',
      explanation: `1 metre = 100 cm, so ${m} metres = ${cm} cm!`,
    });
  }

  const kg = randInt(2, 7);
  const extraG = pick([250, 500, 750]);
  const totalG = kg * 1000 + extraG;
  const { options, correctIndex } = shuffleOptions(`${totalG} g`, [
    `${kg * 100 + extraG} g`,
    `${totalG + 500} g`,
    `${kg + extraG} g`,
    `${totalG + 250} g`,
  ]);
  return makeVerifiedQuestion({
    id: `prac-meas-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `Convert ${kg} kg ${extraG} g into grams.`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Measurement',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: '1 kilogram = 1000 grams.',
    explanation: `${kg} kg = ${kg * 1000} g. Add ${extraG} g to get ${totalG} g!`,
  });
}

function genGeometry(difficulty: Difficulty, idx: number): Question {
  const count = randInt(3, 18);
  const shapes = [
    { name: 'squares', sides: 4 },
    { name: 'triangles', sides: 3 },
    { name: 'rectangles', sides: 4 },
  ];
  const chosen = pick(shapes);
  const ans = count * chosen.sides;

  const { options, correctIndex } = shuffleOptions(String(ans), [
    String(count + chosen.sides),
    String(ans + chosen.sides),
    String(Math.max(1, ans - 2)),
    String(ans + 2),
  ]);

  return makeVerifiedQuestion({
    id: `prac-geo-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `How many sides are there altogether in ${count} ${chosen.name}?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Geometry & Symmetry',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: `Count how many sides 1 ${chosen.name.slice(0, -1)} has, then multiply by ${count}.`,
    explanation: `Each ${chosen.name.slice(0, -1)} has ${chosen.sides} sides. So ${count} × ${chosen.sides} = ${ans} sides!`,
  });
}

function genWordPuzzle(difficulty: Difficulty, idx: number): Question {
  const step = pick([3, 4, 5, 6]);
  const jumps = randInt(4, 9);
  const target = step * jumps;
  const animal = pick(['frog', 'kangaroo', 'rabbit', 'squirrel']);
  const { options, correctIndex } = shuffleOptions(String(jumps), [
    String(jumps + 1),
    String(jumps - 1),
    String(target - step),
    String(jumps + 2),
  ]);

  return makeVerifiedQuestion({
    id: `prac-word-${Date.now()}-${idx}-${randInt(100, 999)}`,
    text: `A playful ${animal} jumps ${step} steps in one leap. How many leaps will it take to reach step ${target}?`,
    options,
    correctIndex,
    answerType: 'exact',
    topic: 'Word Puzzles & Data',
    difficulty,
    marks: 1,
    isPracticeGenerated: true,
    hint: `Divide ${target} by ${step} steps per leap.`,
    explanation: `Divide ${target} by ${step} steps per leap: ${target} ÷ ${step} = ${jumps} leaps!`,
  });
}

function generateQuestionForTopic(topic: Topic, difficulty: Difficulty, idx: number): Question {
  switch (topic) {
    case 'Addition':
      return genAddition(difficulty, idx);
    case 'Subtraction':
      return genSubtraction(difficulty, idx);
    case 'Multiplication':
      return genMultiplication(difficulty, idx);
    case 'Division':
      return genDivision(difficulty, idx);
    case 'Place Value & Numbers':
      return genPlaceValue(difficulty, idx);
    case 'Patterns':
      return genPatterns(difficulty, idx);
    case 'Time & Calendar':
      return genTimeCalendar(difficulty, idx);
    case 'Money':
      return genMoney(difficulty, idx);
    case 'Measurement':
      return genMeasurement(difficulty, idx);
    case 'Geometry & Symmetry':
      return genGeometry(difficulty, idx);
    case 'Word Puzzles & Data':
      return genWordPuzzle(difficulty, idx);
  }
}

export function generatePracticeQuestions(options: {
  count: number;
  difficulty: Difficulty | 'mixed';
  topic: Topic | 'random';
}): Question[] {
  const result: Question[] = [];
  const seenTexts = new Set<string>();

  for (let i = 0; i < options.count; i++) {
    const diff: Difficulty =
      options.difficulty === 'mixed'
        ? i < options.count * 0.4
          ? 'easy'
          : i < options.count * 0.8
          ? 'medium'
          : 'challenge'
        : options.difficulty;

    const topic: Topic = options.topic === 'random' ? pick(ALL_TOPICS) : options.topic;

    let q: Question | null = null;
    let fallbackValid: Question | null = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = generateQuestionForTopic(topic, diff, i + attempt * 13);
      const validation = validateQuestion(candidate);
      if (validation.passed) {
        const verifiedQ = { ...candidate, verified: true };
        fallbackValid = verifiedQ;
        if (!seenTexts.has(candidate.text)) {
          q = verifiedQ;
          break;
        }
      }
    }

    const chosen = q || fallbackValid;
    if (chosen) {
      seenTexts.add(chosen.text);
      result.push(chosen);
    }
  }

  return result;
}
