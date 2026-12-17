const subjects = [
  { id: 1, title: "Data and Linear Representations", lessons: ["Tables and graphs of linear equations", "Slopes and intercepts", "Linear equations in two variables", "Direct variation and proportion", "Scatter plots and least-squares lines", "Solving equations and inequalities"] },
  { id: 2, title: "Numbers and Functions", lessons: ["Operations with numbers", "Properties of exponents", "Introduction to functions", "Operations with functions", "Inverse and special functions", "Transformations"] },
  { id: 3, title: "Systems of Equations", lessons: ["Systems by graphing or substitution", "Systems by elimination", "Linear inequalities in two variables", "Linear programming"] },
  { id: 4, title: "Matrices", lessons: ["Representing data with matrices", "Matrix multiplication", "Inverse matrices", "Solving systems with matrices", "Matrix row operations"] },
  { id: 5, title: "Quadratic Functions", lessons: ["Quadratic functions and graphs", "Solving quadratic equations", "Factoring quadratic expressions", "Completing the square", "Quadratic formula", "Complex numbers"] },
  { id: 6, title: "Exponential and Logarithmic Functions", lessons: ["Exponential growth and decay", "Exponential functions", "Logarithmic functions", "Properties of logarithms", "Applications and models"] },
  { id: 7, title: "Polynomials", lessons: ["Polynomial functions and graphs", "Products and factors", "Roots and zeros", "Polynomial division"] },
  { id: 8, title: "Rational and Radical Functions", lessons: ["Rational functions and graphs", "Rational expressions", "Rational equations", "Radical expressions and functions", "Radical equations"] },
  { id: 9, title: "Conic Sections", lessons: ["Circles", "Parabolas", "Ellipses", "Hyperbolas"] },
  { id: 10, title: "Probability", lessons: ["Counting outcomes", "Permutations and combinations", "Probability rules", "Conditional probability", "Experimental probability"] },
  { id: 11, title: "Sequences and Series", lessons: ["Arithmetic sequences", "Arithmetic series", "Geometric sequences", "Geometric series"] },
  { id: 12, title: "Data Analysis and Statistics", lessons: ["Measures of center", "Histograms and data displays", "Box-and-whisker plots", "Measures of spread"] },
  { id: 13, title: "Trigonometric Functions", lessons: ["Right-triangle trigonometry", "Angles and radians", "Trigonometric functions", "Graphing trigonometric functions", "Inverse trigonometric functions"] },
  { id: 14, title: "Trigonometric Identities", lessons: ["Law of sines and cosines", "Fundamental identities", "Double-angle identities", "Solving trigonometric equations"] }
];

const state = {
  mode: "cram",
  selectedUnits: [],
  lesson: "all",
  questionCount: 5,
  questions: [],
  current: 0,
  selectedAnswer: null,
  answered: 0,
  correct: 0,
  marathonSubjectQueue: [],
  guideTab: "plan"
};
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const storageKey = "sm3-study-studio";
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch (error) { saved = {}; }
const persist = () => localStorage.setItem(storageKey, JSON.stringify(saved));
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const int = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const shuffled = (items) => items.slice().sort(() => Math.random() - .5);

function makeChoices(correct, distractors) {
  const unique = [...new Set([String(correct), ...distractors.map(String)])];
  while (unique.length < 4) {
    const candidate = String(int(1, 30));
    if (!unique.includes(candidate)) unique.push(candidate);
  }
  return shuffled(unique.slice(0, 4));
}

function formatPolynomial(coefficients) {
  const variables = ["x²", "x", ""];
  return formatPolynomialTerms(coefficients.map((coefficient, index) => ({ coefficient, variable: variables[index] })));
}

function formatPolynomialTerms(terms) {
  const parts = [];
  terms.forEach(({ coefficient, variable }) => {
    if (!coefficient) return;
    const magnitude = Math.abs(coefficient);
    const term = variable ? `${magnitude === 1 ? "" : magnitude}${variable}` : String(magnitude);
    const sign = coefficient < 0 ? "-" : "+";
    parts.push(parts.length ? ` ${sign} ${term}` : `${coefficient < 0 ? "- " : ""}${term}`);
  });
  return parts.join("") || "0";
}

function linearFactor(root) {
  return `(x ${root < 0 ? "+ " + Math.abs(root) : "- " + root})`;
}

function fractionText(numerator, denominator) {
  const divisor = (a, b) => b ? divisor(b, a % b) : Math.abs(a);
  const common = divisor(numerator, denominator) || 1;
  const top = numerator / common, bottom = denominator / common;
  return bottom === 1 ? String(top) : `${top}/${bottom}`;
}

function normalCdf(z) {
  const absolute = Math.abs(z);
  const t = 1 / (1 + 0.2316419 * absolute);
  const density = Math.exp(-absolute * absolute / 2) / Math.sqrt(2 * Math.PI);
  const tail = density * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z < 0 ? tail : 1 - tail;
}

function buildQuestion(subjectId, lessonName) {
  let prompt, correct, distractors, steps, hint, lesson = lessonName;
  switch (subjectId) {
    case 1: {
      const m = int(-5, 6) || 2, b = int(-8, 10);
      prompt = `A line has a slope of ${m} and a y-intercept of ${b}. Which equation represents the line?`;
      correct = `y = ${m}x ${b < 0 ? "- " + Math.abs(b) : "+ " + b}`;
      distractors = [`y = ${b}x ${m < 0 ? "- " + Math.abs(m) : "+ " + m}`, `y = ${m}x ${b < 0 ? "+ " + Math.abs(b) : "- " + b}`, `y = ${-m}x ${b < 0 ? "- " + Math.abs(b) : "+ " + b}`];
      steps = [`Slope-intercept form is y = mx + b: m is the slope, and b is the y-value where the line crosses the vertical axis.`, `Put the given values in their places: y = (${m})x + (${b}).`, `Write it with the usual signs: ${correct}.`];
      hint = "Slope-intercept form is y = mx + b. Match the slope to m and the y-intercept to b.";
      break;
    }
    case 2: {
      const a = int(2, 5), x = int(-3, 5), b = int(-7, 8), answer = a * x + b;
      prompt = `If f(x) = ${a}x ${b < 0 ? "- " + Math.abs(b) : "+ " + b}, what is f(${x})?`;
      correct = String(answer); distractors = [String(a * x - b), String(a + x + b), String(a * (x + b))];
      steps = [`Function notation f(${x}) means replace every x in the rule with ${x}: ${a}(${x}) ${b < 0 ? "- " + Math.abs(b) : "+ " + b}.`, `Multiply: ${a} × (${x}) = ${a * x}. Now the expression is ${a * x} ${b < 0 ? "- " + Math.abs(b) : "+ " + b}.`, `Add or subtract: ${a * x} ${b < 0 ? "- " + Math.abs(b) : "+ " + b} = ${answer}.`];
      hint = "Function notation means substitute the input value everywhere you see x, then follow order of operations.";
      break;
    }
    case 3: {
      const x = int(2, 9), y = int(1, 8), sum = x + y, difference = x - y;
      prompt = `Solve the system: x + y = ${sum} and x - y = ${difference}. What is (x, y)?`;
      correct = `(${x}, ${y})`; distractors = [`(${y}, ${x})`, `(${sum}, ${difference})`, `(${x + 1}, ${y - 1})`];
      steps = [`Add the equations: (x + y) + (x - y) = ${sum} + (${difference}). The +y and -y cancel, so 2x = ${sum + difference}.`, `Divide both sides by 2: x = ${sum + difference} ÷ 2 = ${x}.`, `Put x = ${x} into the first equation: ${x} + y = ${sum}, so y = ${sum} - ${x} = ${y}.`, `Check: ${x} + ${y} = ${sum} and ${x} - ${y} = ${difference}. The solution is (${x}, ${y}).`];
      hint = "Adding the equations cancels y. Find x first, then substitute into either original equation to get y.";
      break;
    }
    case 4: {
      const a = int(1, 6), b = int(1, 6), c = int(1, 6), d = int(1, 6), det = a * d - b * c;
      prompt = `Find the determinant of the matrix [[${a}, ${b}], [${c}, ${d}]].`;
      correct = String(det); distractors = [String(a * d + b * c), String(a + d - b - c), String(a * c - b * d)];
      steps = [`For [[a, b], [c, d]], multiply the top-left and bottom-right entries, then subtract the product of the other diagonal: ad - bc.`, `Substitute the four entries: (${a} × ${d}) - (${b} × ${c}) = ${a * d} - ${b * c}.`, `Subtract: ${a * d} - ${b * c} = ${det}.`];
      hint = "For a 2 by 2 matrix, multiply along the main diagonal and subtract the product along the other diagonal.";
      break;
    }
    case 5: {
      if (Math.random() < .55) {
        const a = pick([1, 2, 3]), h = int(-5, 5), k = int(-8, 8);
        const b = -2 * a * h, c = a * h * h + k, squarePart = `${a === 1 ? "" : a}(x ${h < 0 ? "+ " + Math.abs(h) : "- " + h})²`;
        prompt = `Complete the square: f(x) = ${formatPolynomial([a, b, c])}.`;
        correct = `f(x) = ${squarePart} ${k < 0 ? "- " + Math.abs(k) : "+ " + k}`;
        distractors = [
          `f(x) = ${a === 1 ? "" : a}(x ${h < 0 ? "- " + Math.abs(h) : "+ " + h})² ${k < 0 ? "- " + Math.abs(k) : "+ " + k}`,
          `f(x) = ${squarePart} ${k < 0 ? "+ " + Math.abs(k) : "- " + k}`,
          `f(x) = ${a === 1 ? "" : a}(x ${h < 0 ? "+ " + Math.abs(h) : "- " + h})² ${k < 0 ? "- " + Math.abs(k + a) : "+ " + (k + a)}`
        ];
        steps = [
          `Factor the leading coefficient from the x-terms: f(x) = ${a === 1 ? "" : a}(x² ${-2 * h < 0 ? "- " + Math.abs(-2 * h) : "+ " + -2 * h}x) ${c < 0 ? "- " + Math.abs(c) : "+ " + c}.`,
          `Take half of the x coefficient inside the parentheses, ${-2 * h} ÷ 2 = ${-h}, then square it: (${Math.abs(h)})² = ${h * h}. Add and subtract ${h * h} inside so the expression stays equal.`,
          `Rewrite the trinomial as a perfect square: f(x) = ${a === 1 ? "" : a}(x ${h < 0 ? "+ " + Math.abs(h) : "- " + h})² ${k < 0 ? "- " + Math.abs(k) : "+ " + k}.`
        ];
        hint = "Factor out the leading coefficient first. Take half the x coefficient inside the parentheses, square it, and balance the change.";
      } else {
        const center = int(-5, 5), distance = int(2, 9);
        const coefficient = -2 * center, constant = center * center - distance * distance;
        prompt = `Solve by completing the square: x² ${coefficient < 0 ? "- " + Math.abs(coefficient) : "+ " + coefficient}x ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant} = 0.`;
        correct = `x = ${center - distance} or x = ${center + distance}`;
        distractors = [
          `x = ${center - distance} or x = ${center - distance}`,
          `x = ${-center - distance} or x = ${-center + distance}`,
          `x = ${center - distance * 2} or x = ${center + distance * 2}`
        ];
        steps = [
          `Move the constant to the right: x² ${coefficient < 0 ? "- " + Math.abs(coefficient) : "+ " + coefficient}x = ${-constant}.`,
          `Half the x coefficient is ${center < 0 ? "- " + Math.abs(center) : center}. Square it to get ${center * center}; add that to both sides: x² ${coefficient < 0 ? "- " + Math.abs(coefficient) : "+ " + coefficient}x + ${center * center} = ${-constant + center * center}.`,
          `Factor the left side and simplify the right: (x ${center < 0 ? "+ " + Math.abs(center) : "- " + center})² = ${distance * distance}.`,
          `Take both square roots: x ${center < 0 ? "+ " + Math.abs(center) : "- " + center} = ±${distance}. Therefore x = ${center - distance} or x = ${center + distance}.`
        ];
        hint = "Move the constant, add the square of half the x coefficient to both sides, then take both square roots.";
      }
      break;
    }
    case 6: {
      const questionType = pick(["exponents", "power-log", "variable-base", "inverse", "growth"]);
      if (questionType === "exponents") {
        const solution = 2 * int(-3, 4), multiplier = pick([1, 2, 3]), constant = solution / 2 - multiplier * solution;
        prompt = `Solve for x: 2ˣ = 4^(${multiplier}x ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}).`;
        correct = String(solution);
        distractors = [String(-solution), String(solution * 2), String(constant)];
        steps = [
          `Rewrite 4 as 2²: 2ˣ = (2²)^(${multiplier}x ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}).`,
          `Use (aᵐ)ⁿ = aᵐⁿ: the right side is 2^(${2 * multiplier}x ${2 * constant < 0 ? "- " + Math.abs(2 * constant) : "+ " + 2 * constant}).`,
          `Both sides now have base 2, so set the exponents equal: x = ${2 * multiplier}x ${2 * constant < 0 ? "- " + Math.abs(2 * constant) : "+ " + 2 * constant}.`,
          `Collect the x terms and solve. This gives x = ${solution}.`
        ];
        hint = "Rewrite both sides with the same base. Once the bases match, set the exponents equal and solve.";
      } else if (questionType === "power-log") {
        const base = int(2, 5), exponent = int(2, 5), value = Math.pow(base, exponent);
        prompt = `Solve for x: log_${base}(${value}) = x.`;
        correct = String(exponent);
        distractors = [String(value), String(base), String(-exponent)];
        steps = [
          `A logarithm asks which exponent gives the number: log${base} ${value} = x means ${base}ˣ = ${value}.`,
          `Recall that ${base}^${exponent} = ${value}.`,
          `Therefore x = ${exponent}.`
        ];
        hint = "Change the logarithmic equation to exponential form: log base b of N equals x means b to the x power equals N.";
      } else if (questionType === "variable-base") {
        const targetBase = int(2, 5), exponent = int(2, 3), offset = int(-4, 4), value = Math.pow(targetBase, exponent), solution = targetBase - offset;
        prompt = `Solve for x: log_(x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset})(${value}) = ${exponent}.`;
        correct = String(solution);
        distractors = [String(targetBase + offset), String(-solution), String(value - offset)];
        steps = [
          `Convert to exponential form: (x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset})^${exponent} = ${value}.`,
          `Take the positive ${exponent === 2 ? "square" : "cube"} root. The logarithm's base must be positive, so x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset} = ${targetBase}.`,
          `Undo the ${offset < 0 ? "subtraction" : "addition"}: x = ${targetBase} ${offset < 0 ? "+ " + Math.abs(offset) : "- " + offset} = ${solution}.`
        ];
        hint = "Use log_b(N) = p ⇔ b^p = N. A logarithm's base must be positive and cannot equal 1.";
      } else if (questionType === "inverse") {
        const divisor = pick([2, 3, 4]), offset = int(-6, 6);
        prompt = `Find the inverse of f(x) = (x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset})/${divisor}.`;
        correct = `f⁻¹(x) = ${divisor}x ${offset < 0 ? "+ " + Math.abs(offset) : "- " + offset}`;
        distractors = [`f⁻¹(x) = x/${divisor} ${offset < 0 ? "+ " + Math.abs(offset) : "- " + offset}`, `f⁻¹(x) = ${divisor}x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset}`, `f⁻¹(x) = (x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset})/${divisor}`];
        steps = [
          `Write y = (x ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset})/${divisor}. To find the inverse, switch x and y: x = (y ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset})/${divisor}.`,
          `Multiply both sides by ${divisor}: ${divisor}x = y ${offset < 0 ? "- " + Math.abs(offset) : "+ " + offset}.`,
          `Isolate y: y = ${divisor}x ${offset < 0 ? "+ " + Math.abs(offset) : "- " + offset}. That is f⁻¹(x).`
        ];
        hint = "Swap x and y in the equation, then solve for y. Rename the result f⁻¹(x).";
      } else {
        const start = pick([100, 200, 400, 500, 800]), rate = pick([2, 3, 5, 10]), years = pick([2, 3, 4]), answer = start * Math.pow(1 + rate / 100, years);
        const rounded = Math.round(answer * 100) / 100;
        prompt = `An account starts with $${start} and grows by ${rate}% each year. About how much is in the account after ${years} years?`;
        correct = `$${rounded.toFixed(2)}`; distractors = [`$${(start * (1 + rate / 100 * years)).toFixed(2)}`, `$${(start * Math.pow(1 - rate / 100, years)).toFixed(2)}`, `$${(start + rate * years).toFixed(2)}`];
        steps = [`Use A = P(1 + r)ⁿ: P is the starting amount, r is the yearly rate as a decimal, and n is the number of years.`, `Convert ${rate}% to ${rate / 100}, then substitute: A = ${start}(1 + ${rate / 100})^${years}.`, `Evaluate the power first, then multiply by ${start}: A ≈ ${correct}.`];
        hint = "For repeated percent growth, multiply by (1 + rate) once for each time period. This is exponential, not simple, growth.";
      }
      break;
    }
    case 7: {
      const questionType = pick(["trinomial", "difference", "biquadratic", "end-behavior", "average-rate", "rational-roots"]);
      if (questionType === "average-rate") {
        const start = pick([-3, -2, -1, 0, 1, 2]);
        let end = pick([-3, -2, -1, 0, 1, 2]);
        while (end === start) end = pick([-3, -2, -1, 0, 1, 2]);
        const linear = int(-4, 4), constant = int(-6, 6);
        const fStart = start * start + linear * start + constant, fEnd = end * end + linear * end + constant;
        const rate = (fEnd - fStart) / (end - start);
        const functionText = formatPolynomial([1, linear, constant]);
        prompt = `Find the average rate of change of f(x) = ${functionText} from x = ${start} to x = ${end}.`;
        correct = String(rate);
        distractors = [String(-rate), String(rate + 1), String(rate - 1)].filter(choice => choice !== correct);
        steps = [
          `Use average rate of change = [f(${end}) - f(${start})]/(${end} - ${start}).`,
          `Evaluate the function at the endpoints: f(${start}) = ${fStart} and f(${end}) = ${fEnd}.`,
          `Substitute and simplify: (${fEnd} - ${fStart})/(${end} - ${start}) = ${rate}.`
        ];
        hint = "Evaluate the function at both ends of the interval, then divide the change in output by the change in input.";
      } else if (questionType === "rational-roots") {
        const leading = pick([2, 3, 4]), constant = pick([4, 6, 8, 9, 10, 12]);
        const middle = int(-4, 4) || 1, linear = int(-5, 5) || 2;
        const gcd = (a, b) => b ? gcd(b, a % b) : a;
        const divisors = value => Array.from({ length: value }, (_, index) => index + 1).filter(candidate => value % candidate === 0);
        const candidates = new Map();
        divisors(constant).forEach(numerator => divisors(leading).forEach(denominator => {
          const factor = gcd(numerator, denominator);
          const top = numerator / factor, bottom = denominator / factor;
          candidates.set(`${top}/${bottom}`, { top, bottom });
        }));
        const ordered = Array.from(candidates.values()).sort((left, right) => left.top / left.bottom - right.top / right.bottom);
        const candidateText = ordered.map(({ top, bottom }) => bottom === 1 ? `±${top}` : `±${top}/${bottom}`).join(", ");
        const integerFactors = divisors(constant).map(value => `±${value}`).join(", ");
        const polynomial = formatPolynomialTerms([
          { coefficient: leading, variable: "x³" },
          { coefficient: middle, variable: "x²" },
          { coefficient: linear, variable: "x" },
          { coefficient: constant, variable: "" }
        ]);
        prompt = `Use the Rational Root Theorem to list the possible rational zeros of f(x) = ${polynomial}.`;
        correct = candidateText;
        distractors = [integerFactors, `±1, ±${leading}`, `±${constant}, ±1/${leading}`];
        steps = [
          `The Rational Root Theorem says a possible rational zero is p/q, where p divides the constant term (${constant}) and q divides the leading coefficient (${leading}).`,
          `List the positive factors of ${constant} for p and of ${leading} for q, then form every distinct reduced fraction p/q.`,
          `Include both signs for each value: ${candidateText}. These are possible zeros; the theorem does not claim each one is an actual zero.`
        ];
        hint = "Use factors of the constant term as numerators and factors of the leading coefficient as denominators. Reduce the fractions and include both signs.";
      } else if (questionType === "trinomial") {
        const p = pick([1, 2, 3]), r = pick([1, 2, 3]), q = pick([-5, -4, -3, -2, 2, 3, 4, 5]), s = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const a = p * r, b = p * s + q * r, c = q * s;
        const factor = (leading, constant) => `(${leading === 1 ? "x" : leading + "x"} ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant})`;
        prompt = `Factor completely: ${formatPolynomial([a, b, c])}.`;
        correct = `${factor(p, q)}${factor(r, s)}`;
        const factorOptions = [[p, -q, r, -s], [p, q + 1, r, s], [p, q, r, s + 1], [p, q + 2, r, s], [p, q, r, s + 2]];
        distractors = factorOptions
          .filter(([left, first, right, second]) => left * right !== a || left * second + first * right !== b || first * second !== c)
          .map(([left, first, right, second]) => `${factor(left, first)}${factor(right, second)}`)
          .slice(0, 3);
        steps = [
          `Multiply the leading coefficient and constant: ${a} × ${c} = ${a * c}.`,
          `Find two numbers with product ${a * c} and sum ${b}. They are ${p * s} and ${q * r}, because ${p * s} × ${q * r} = ${a * c} and ${p * s} + ${q * r} = ${b}.`,
          `Split the middle term and factor by grouping. The common binomial is ${factor(r, s)}, giving ${correct}.`
        ];
        hint = "For a trinomial ax² + bx + c, find factors of ac that add to b, split the middle term, then factor by grouping.";
      } else if (questionType === "difference") {
        const n = int(2, 5), constant = Math.pow(n, 4);
        prompt = `Factor completely: x⁴ - ${constant}.`;
        correct = `${linearFactor(n)}${linearFactor(-n)}(x² + ${n * n})`;
        distractors = [`${linearFactor(n)}${linearFactor(-n)}(x² - ${n * n})`, `${linearFactor(n * n)}${linearFactor(-n * n)}`, `(x² - ${n * n})(x² - ${n * n})`];
        steps = [
          `Recognize a difference of squares: x⁴ - ${constant} = (x²)² - (${n * n})².`,
          `Apply a² - b² = (a - b)(a + b): (x² - ${n * n})(x² + ${n * n}).`,
          `Factor x² - ${n * n} again: ${correct}. The sum-of-squares factor cannot be factored further over the real numbers.`
        ];
        hint = "Look for a difference of squares, then check whether either new factor can be factored again.";
      } else if (questionType === "biquadratic") {
        const a = int(2, 4), b = int(1, 3);
        const middle = b * b - a * a, constant = -(a * a * b * b);
        prompt = `Factor completely: x⁴ ${middle < 0 ? "- " + Math.abs(middle) : "+ " + middle}x² ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}.`;
        correct = `${linearFactor(a)}${linearFactor(-a)}(x² + ${b * b})`;
        distractors = [`${linearFactor(a)}${linearFactor(-a)}(x² - ${b * b})`, `(x² - ${a * a})(x² + ${b * b})`, `${linearFactor(a)}${linearFactor(b)}${linearFactor(-a)}${linearFactor(-b)}`];
        steps = [
          `This is quadratic in x². Let u = x², so the expression becomes u² ${middle < 0 ? "- " + Math.abs(middle) : "+ " + middle}u ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}.`,
          `Factor in u: (u - ${a * a})(u + ${b * b}).`,
          `Replace u with x² and factor the difference of squares: (x² - ${a * a})(x² + ${b * b}) = ${correct}.`
        ];
        hint = "Use substitution u = x² to turn a fourth-degree expression into an ordinary quadratic.";
      } else {
        const degree = pick([3, 5, 7, 4, 6, 8]), leading = pick([-1, -2, 1, 3]);
        const lowerTerms = [
          { coefficient: int(-12, 12), variable: "x²" },
          { coefficient: int(-12, 12), variable: "x" },
          { coefficient: int(-20, 20), variable: "" }
        ];
        const positiveInfinity = leading > 0 ? "∞" : "-∞";
        const negativeInfinity = degree % 2 ? (leading > 0 ? "-∞" : "∞") : positiveInfinity;
        const leadingTerm = `${Math.abs(leading) === 1 ? "" : Math.abs(leading)}x^${degree}`;
        prompt = `Determine the end behavior of f(x) = ${formatPolynomialTerms([{ coefficient: leading, variable: `x^${degree}` }, ...lowerTerms])}.`;
        const expression = `${degree % 2 ? `as x → -∞, f(x) → ${negativeInfinity}; ` : `as x → -∞, f(x) → ${negativeInfinity}; `}as x → ∞, f(x) → ${positiveInfinity}`;
        correct = expression;
        distractors = [
          `as x → -∞, f(x) → ${positiveInfinity}; as x → ∞, f(x) → ${negativeInfinity}`,
          `as x → -∞, f(x) → ∞; as x → ∞, f(x) → ∞`,
          `as x → -∞, f(x) → -∞; as x → ∞, f(x) → -∞`
        ];
        steps = [
          `For large positive or negative x, the highest-degree term controls the graph. Here it is ${leading}x^${degree}.`,
          `${degree % 2 ? "The degree is odd, so the two ends go in opposite directions." : "The degree is even, so both ends go in the same direction."}`,
          `The leading coefficient is ${leading < 0 ? "negative" : "positive"}, so ${correct}.`
        ];
        hint = "End behavior depends on the leading term: check whether its degree is even or odd, then check the sign of its coefficient.";
      }
      break;
    }
    case 8: {
      const questionType = pick(["simplify", "divide", "combine", "solve", "difference-quotient"]);
      if (questionType === "simplify") {
        let shared = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6]), numeratorRoot = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6]), denominatorRoot = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6]);
        while (numeratorRoot === shared) numeratorRoot = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6]);
        while (denominatorRoot === shared || denominatorRoot === numeratorRoot) denominatorRoot = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6]);
        const numerator = formatPolynomial([1, -(shared + numeratorRoot), shared * numeratorRoot]);
        const denominator = formatPolynomial([1, -(shared + denominatorRoot), shared * denominatorRoot]);
        correct = `${linearFactor(numeratorRoot)}/${linearFactor(denominatorRoot)}; x ≠ ${shared}, ${denominatorRoot}`;
        prompt = `Simplify and state restrictions on x: (${numerator})/(${denominator}).`;
        distractors = [
          `${linearFactor(shared)}/${linearFactor(denominatorRoot)}; x ≠ ${shared}, ${denominatorRoot}`,
          `${linearFactor(numeratorRoot)}/${linearFactor(shared)}; x ≠ ${shared}, ${denominatorRoot}`,
          `${linearFactor(numeratorRoot)}${linearFactor(denominatorRoot)}; x ≠ ${shared}, ${denominatorRoot}`
        ];
        steps = [
          `Factor the numerator using its roots ${shared} and ${numeratorRoot}: ${linearFactor(shared)}${linearFactor(numeratorRoot)}.`,
          `Factor the denominator using its roots ${shared} and ${denominatorRoot}: ${linearFactor(shared)}${linearFactor(denominatorRoot)}.`,
          `Cancel the shared factor ${linearFactor(shared)}. Keep the original denominator restrictions: x cannot equal ${shared} or ${denominatorRoot}.`
        ];
        hint = "Factor the top and bottom first. Cancel only common factors, and keep every value that made the original denominator zero excluded.";
      } else if (questionType === "divide") {
        const coefficient = int(2, 5), shift = int(1, 5), root = int(-5, 5);
        const numerator = formatPolynomial([0, coefficient, coefficient * shift]);
        const denominator = formatPolynomial([0, coefficient, -coefficient * root]);
        prompt = `Simplify: (${numerator})/(x ${root < 0 ? "+ " + Math.abs(root) : "- " + root}) ÷ (x + ${shift})/(${denominator}).`;
        correct = String(coefficient * coefficient);
        distractors = [String(coefficient), String(coefficient * shift), String(coefficient * coefficient * shift)];
        steps = [
          `Change division to multiplication by the reciprocal: [${coefficient}(x + ${shift})/(x ${root < 0 ? "+ " + Math.abs(root) : "- " + root})] × [${denominator}/(x + ${shift})].`,
          `Factor ${denominator} as ${coefficient}(x ${root < 0 ? "+ " + Math.abs(root) : "- " + root}).`,
          `Cancel the matching x-factors and multiply the constants: ${coefficient} × ${coefficient} = ${coefficient * coefficient}.`
        ];
        hint = "Keep the first fraction, flip the second fraction, and multiply. Factor before canceling.";
      } else if (questionType === "combine") {
        const a = int(1, 7), b = int(1, 7);
        prompt = `Simplify: 1/(x - ${a}) - 1/(x + ${b}).`;
        correct = `${a + b}/((x - ${a})(x + ${b}))`;
        distractors = [`${b - a}/((x - ${a})(x + ${b}))`, `${a + b}/(${formatPolynomial([0, 2, b - a])})`, `1/(x - ${a + b})`];
        steps = [
          `The common denominator is (x - ${a})(x + ${b}). Multiply the first fraction by (x + ${b})/(x + ${b}) and the second by (x - ${a})/(x - ${a}).`,
          `Combine the numerators: (x + ${b}) - (x - ${a}) = x + ${b} - x + ${a} = ${a + b}.`,
          `The simplified result is ${correct}.`
        ];
        hint = "Use the product of the denominators as a common denominator, then subtract the entire second numerator.";
      } else if (questionType === "solve") {
        const solution = int(-5, 5), denominatorRoot = solution + pick([-4, -3, -2, 2, 3, 4]), multiplier = pick([2, 3, 4]);
        const numeratorShift = multiplier * (solution - denominatorRoot) - solution;
        const constantAfterMoving = numeratorShift + multiplier * denominatorRoot;
        prompt = `Solve for x: (x ${numeratorShift < 0 ? "- " + Math.abs(numeratorShift) : "+ " + numeratorShift})/(x - ${denominatorRoot}) = ${multiplier}.`;
        correct = String(solution);
        distractors = [String(-solution), String(denominatorRoot), String(numeratorShift)];
        steps = [
          `Multiply both sides by x - ${denominatorRoot}, remembering x ≠ ${denominatorRoot}: x ${numeratorShift < 0 ? "- " + Math.abs(numeratorShift) : "+ " + numeratorShift} = ${multiplier}(x - ${denominatorRoot}).`,
          `Distribute, then move the x terms to one side: ${multiplier - 1}x = ${constantAfterMoving}.`,
          `Divide by ${multiplier - 1}: x = ${constantAfterMoving} ÷ ${multiplier - 1} = ${solution}. This value is not excluded, so it is valid.`
        ];
        hint = "Clear the denominator by multiplying both sides, solve the resulting linear equation, then check that the answer does not make a denominator zero.";
      } else {
        const shift = int(1, 6);
        prompt = `Use the difference quotient and simplify for r(x) = 1/(x + ${shift}): [r(x + h) - r(x)]/h.`;
        correct = `-1/((x + ${shift})(x + h + ${shift}))`;
        distractors = [`1/((x + ${shift})(x + h + ${shift}))`, `-h/((x + ${shift})(x + h + ${shift}))`, `-1/(x + h + ${shift})`];
        steps = [
          `Substitute x + h into r: r(x + h) = 1/(x + h + ${shift}). The quotient is [1/(x + h + ${shift}) - 1/(x + ${shift})]/h.`,
          `Use a common denominator in the numerator: [(x + ${shift}) - (x + h + ${shift})]/[(x + ${shift})(x + h + ${shift})] = -h/[(x + ${shift})(x + h + ${shift})].`,
          `Divide by h, so h cancels: ${correct}.`
        ];
        hint = "First substitute x+h into the function. Combine the two fractions, then cancel the h from the numerator with the h in the denominator.";
      }
      break;
    }
    case 9: {
      if (Math.random() < .5) {
        const h = int(-5, 5), k = int(-5, 5), a = pick([-3, -2, 2, 3]), direction = a > 0 ? "up" : "down";
        const equation = `y = ${a}(x ${h < 0 ? "+ " + Math.abs(h) : "- " + h})² ${k < 0 ? "- " + Math.abs(k) : "+ " + k}`;
        prompt = `For the graph of ${equation}, which description gives its vertex, opening, and point one unit to the right of the vertex?`;
        correct = `Vertex (${h}, ${k}); opens ${direction}; passes through (${h + 1}, ${k + a})`;
        distractors = [
          `Vertex (${-h}, ${k}); opens ${direction}; passes through (${h + 1}, ${k + a})`,
          `Vertex (${h}, ${k}); opens ${direction === "up" ? "down" : "up"}; passes through (${h + 1}, ${k + a})`,
          `Vertex (${h}, ${k}); opens ${direction}; passes through (${h + 1}, ${k + 1})`
        ];
        steps = [
          `Vertex form is y = a(x - h)² + k, so the vertex is (h, k). In this equation the vertex is (${h}, ${k}).`,
          `The coefficient a = ${a} is ${a > 0 ? "positive, so the parabola opens up" : "negative, so the parabola opens down"}.`,
          `One unit right of the vertex, x = ${h + 1}. Then y = ${a}(1)² + ${k} = ${k + a}, so the point is (${h + 1}, ${k + a}).`
        ];
        hint = "Read the vertex from vertex form. The sign of a tells you which way it opens; substitute h+1 to get a nearby point.";
      } else {
        const base = pick([2, 3]), shift = int(-5, 4), yIntercept = 1 + shift;
        prompt = `For g(x) = ${base}ˣ ${shift < 0 ? "- " + Math.abs(shift) : "+ " + shift}, identify its horizontal asymptote and y-intercept.`;
        correct = `Asymptote y = ${shift}; y-intercept (0, ${yIntercept})`;
        distractors = [
          `Asymptote y = ${yIntercept}; y-intercept (0, ${shift})`,
          `Asymptote y = 0; y-intercept (0, ${base + shift})`,
          `Asymptote y = ${shift}; y-intercept (1, ${base + shift})`
        ];
        steps = [
          `The parent graph y = ${base}ˣ has horizontal asymptote y = 0. Shifting it vertically by ${shift} moves that asymptote to y = ${shift}.`,
          `At the y-intercept, x = 0. Since ${base}⁰ = 1, g(0) = 1 ${shift < 0 ? "- " + Math.abs(shift) : "+ " + shift} = ${yIntercept}.`,
          `So the y-intercept is (0, ${yIntercept}), and the horizontal asymptote is y = ${shift}.`
        ];
        hint = "A vertical shift moves the horizontal asymptote. To find the y-intercept, substitute x=0.";
      }
      break;
    }
    case 10: {
      const questionType = pick(["basic", "law-large-numbers"]);
      if (questionType === "law-large-numbers") {
        const face = int(1, 6);
        prompt = `A fair six-sided die is rolled many times. As the number of rolls grows, what should happen to the relative frequency of rolling a ${face}?`;
        correct = "It should get closer to 1/6 over the long run.";
        distractors = ["It must equal exactly 1/6 after every six rolls.", "The chance of rolling it increases after each miss.", "Each roll becomes more likely to match the previous roll."];
        steps = [
          `Each roll has probability 1/6 of showing ${face}; the die stays fair, so that probability does not change from roll to roll.`,
          `The Law of Large Numbers says the relative frequency tends to get closer to the true probability as the number of independent trials grows.`,
          `So over many rolls the relative frequency should approach 1/6, but it is not guaranteed to equal 1/6 in every short group of rolls.`
        ];
        hint = "The Law of Large Numbers describes what tends to happen over many independent trials, not what must happen in each short sequence.";
      } else {
        const total = pick([8, 10, 12, 15, 20]), favorable = int(1, total - 1), gcd = (a, b) => b ? gcd(b, a % b) : a, divisor = gcd(favorable, total);
        const answer = `${favorable / divisor}/${total / divisor}`, blue = total - favorable;
        prompt = `A bag has ${favorable} red counter${favorable === 1 ? "" : "s"} and ${blue} blue counter${blue === 1 ? "" : "s"}. What is the probability of choosing a red counter?`;
        correct = answer; distractors = [`${total - favorable}/${total}`, `${favorable}/${total - favorable}`, `${favorable}/${total}`];
        steps = [`Probability = number of wanted outcomes ÷ number of all equally likely outcomes.`, `There are ${favorable} red counter${favorable === 1 ? "" : "s"} and ${total} counters altogether, so P(red) = ${favorable}/${total}.`, `${divisor > 1 ? `Divide the top and bottom by ${divisor}: ` : "This fraction is already in simplest form: "}${favorable}/${total} = ${answer}.`];
        hint = "Count the outcomes you want, then divide by the total number of equally likely outcomes. Reduce the fraction if possible.";
      }
      break;
    }
    case 11: {
      const questionType = pick(["arithmetic-term", "arithmetic-formula", "geometric-term", "arithmetic-sum", "geometric-sum"]);
      if (questionType === "arithmetic-term" || questionType === "arithmetic-formula") {
        const first = int(-5, 12), difference = int(-5, 7) || 3, n = int(6, 12), answer = first + (n - 1) * difference;
        const constant = first - difference;
        if (questionType === "arithmetic-formula") {
          prompt = `Create an explicit formula for the arithmetic sequence: ${first}, ${first + difference}, ${first + 2 * difference}, …`;
          correct = `aₙ = ${difference}n ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}`;
          distractors = [
            `aₙ = ${difference}n ${first < 0 ? "- " + Math.abs(first) : "+ " + first}`,
            `aₙ = ${first}n ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}`,
            `aₙ = ${difference}(n + 1) ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}`
          ].filter(choice => choice !== correct);
          steps = [
            `Subtract consecutive terms to find the common difference: (${first + difference}) - (${first}) = ${difference}.`,
            `Use aₙ = a₁ + (n - 1)d. Substitute a₁ = ${first} and d = ${difference}: aₙ = ${first} + (n - 1)(${difference}).`,
            `Distribute and combine constants: aₙ = ${difference}n ${constant < 0 ? "- " + Math.abs(constant) : "+ " + constant}.`
          ];
          hint = "Find the common difference, then use aₙ = a₁ + (n−1)d and simplify until only n remains.";
        } else {
          prompt = `Find term ${n} of the arithmetic sequence: ${first}, ${first + difference}, ${first + 2 * difference}, …`;
          correct = String(answer); distractors = [String(first + n * difference), String(first + (n - 1)), String(first * n + difference)];
          steps = [
            `Subtract consecutive terms to find the constant difference: (${first + difference}) - (${first}) = ${difference}.`,
            `An arithmetic sequence has aₙ = a₁ + (n - 1)d. Here a₁ = ${first} and d = ${difference}, so aₙ = ${first} + (n - 1)(${difference}).`,
            `For n = ${n}: a${n} = ${first} + (${n} - 1)(${difference}) = ${answer}.`
          ];
          hint = "An arithmetic sequence adds the same amount each time. Use aₙ = a₁ + (n−1)d.";
        }
      } else if (questionType === "geometric-term") {
        const ratio = pick([2, 3]), third = pick([1, 2, 3, 4]), sixth = third * Math.pow(ratio, 3), tenth = third * Math.pow(ratio, 7);
        prompt = `Find the 10th term of a geometric sequence if a₃ = ${third} and a₆ = ${sixth}.`;
        correct = String(tenth);
        distractors = [String(third * Math.pow(ratio, 10)), String(sixth * Math.pow(ratio, 10)), String(third + 7 * ratio)];
        steps = [
          `From term 3 to term 6 is 3 equal steps, so a₆ = a₃r³. Substitute: ${sixth} = ${third}r³.`,
          `Divide by ${third}: r³ = ${sixth / third}. Since ${ratio}³ = ${sixth / third}, the common ratio is r = ${ratio}.`,
          `From term 3 to term 10 is 7 steps: a₁₀ = a₃r⁷ = ${third} × ${ratio}⁷ = ${tenth}.`
        ];
        hint = "In a geometric sequence, divide terms to find powers of the common ratio. Count the number of steps between term numbers.";
      } else if (questionType === "arithmetic-sum") {
        const first = int(20, 60), difference = int(2, 6), n = int(12, 40);
        const last = first + (n - 1) * difference, total = n * (first + last) / 2;
        prompt = `A theater has ${first} seats in its first row. Each following row has ${difference} more seats than the previous row. How many seats are there in ${n} rows?`;
        correct = String(total);
        distractors = [String(n * last), String(first + n * difference), String(n * (first + last))];
        steps = [
          `This is an arithmetic sequence: first row a₁ = ${first}, common difference d = ${difference}, and number of rows n = ${n}.`,
          `Find the last row: aₙ = a₁ + (n - 1)d = ${first} + (${n} - 1)(${difference}) = ${last} seats.`,
          `Add the rows with Sₙ = n(a₁ + aₙ)/2: S${n} = ${n}(${first} + ${last})/2 = ${total} seats.`
        ];
        hint = "First calculate the number of seats in the final row, then use the arithmetic-series sum formula.";
      } else {
        const first = pick([4, 5, 6, 8, 10]), ratio = pick([-0.5, 0.5, -0.25, 0.25]);
        const total = first / (1 - ratio), sumText = Number.isInteger(total) ? String(total) : fractionText(Math.round(first * 100), Math.round((1 - ratio) * 100));
        prompt = `Find the sum to infinity: ${first}, ${first * ratio}, ${first * ratio * ratio}, …`;
        correct = sumText;
        distractors = [String(first / (1 + ratio)), String(first / ratio), String(first * (1 - ratio))];
        steps = [
          `This is a geometric series with first term a = ${first} and common ratio r = ${ratio}.`,
          `Because |r| < 1, the infinite series has sum S∞ = a/(1 - r).`,
          `Substitute: S∞ = ${first}/(1 - (${ratio})) = ${first}/(${1 - ratio}) = ${correct}.`
        ];
        hint = "An infinite geometric series has a finite sum only when the absolute value of the common ratio is less than 1.";
      }
      break;
    }
    case 12: {
      const questionType = pick(["mean", "median", "mode", "no-mode", "standard-deviation", "z-score", "normal-probability"]);
      if (questionType === "normal-probability") {
        const mean = int(480, 560), deviation = int(60, 90), zTarget = pick([-1.6, -1.3, -1.1, 1.2, 1.5, 1.8]);
        const threshold = Math.round(mean + zTarget * deviation), z = (threshold - mean) / deviation, roundedZ = Math.round(z * 100) / 100;
        const probability = Number(normalCdf(roundedZ).toFixed(4));
        prompt = `The number of visitors is approximately normal with mean ${mean} and standard deviation ${deviation}. Using a z-table, estimate the chance of fewer than ${threshold} visitors.`;
        correct = probability.toFixed(4);
        distractors = [(1 - probability).toFixed(4), normalCdf(-roundedZ).toFixed(4), Math.min(.9999, probability + .1).toFixed(4)];
        steps = [
          `Convert the value to a z-score: z = (x - mean)/standard deviation = (${threshold} - ${mean})/${deviation} ≈ ${roundedZ}.`,
          `Look up z = ${roundedZ} in the standard normal table. The table gives the area to the left of this z-score.`,
          `So the probability of fewer than ${threshold} visitors is approximately ${correct}, or ${(probability * 100).toFixed(2)}%.`
        ];
        hint = "A z-score tells you how many standard deviations a value is from the mean. For 'less than', use the area to the left in the z-table.";
      } else {
        const values = [];
        while (values.length < (questionType === "mode" ? 9 : 10)) {
          const value = int(34, 70) * 10;
          if (!values.includes(value)) values.push(value);
        }
        if (questionType === "mode") values.push(pick(values));
        values.sort((a, b) => a - b);
        const sum = values.reduce((a, b) => a + b, 0), mean = sum / values.length;
        const median = (values[4] + values[5]) / 2;
        const uniqueValues = Array.from(new Set(values));
        const mode = uniqueValues.find(value => values.filter(item => item === value).length > 1);
        const deviations = values.reduce((total, value) => total + Math.pow(value - mean, 2), 0);
        const standardDeviation = Math.sqrt(deviations / values.length);
        const x = pick(values), zScore = (x - mean) / standardDeviation;
        const roundedMean = Number.isInteger(mean) ? String(mean) : mean.toFixed(1);
        if (questionType === "mean") {
          prompt = `Find the mean, x̄, of this data set: ${values.join(", ")}.`;
          correct = roundedMean;
          steps = [`Add the 10 values: ${values.join(" + ")} = ${sum}.`, `Divide the sum by the number of values: x̄ = ${sum} ÷ 10.`, `The mean is x̄ = ${correct}.`];
          hint = "Mean (x-bar) equals the sum of the data values divided by how many values are in the set.";
        } else if (questionType === "median") {
          prompt = `Find the median of this data set: ${values.join(", ")}.`;
          correct = String(median);
          steps = [`The data are already in order. With 10 values, the middle two are positions 5 and 6: ${values[4]} and ${values[5]}.`, `For an even number of values, average the middle pair: (${values[4]} + ${values[5]}) ÷ 2.`, `The median is ${median}.`];
          hint = "Put the data in order. With an even number of values, average the two middle values.";
        } else if (questionType === "mode") {
          prompt = `Find the mode of this data set: ${values.join(", ")}.`;
          correct = String(mode);
          steps = [`The mode is the value that appears most often.`, `${mode} appears twice; every other value appears once.`, `Therefore, the mode is ${mode}.`];
          hint = "Count how many times each value appears. The mode is the most frequent value.";
        } else if (questionType === "no-mode") {
          prompt = `Is there a mode in this data set? If not, why? ${values.join(", ")}`;
          correct = "There is no mode; no value repeats";
          steps = [`A mode is a value that appears more often than the other values.`, `Each value in this set appears once.`, `There is no mode because no value repeats.`];
          hint = "Check whether one or more values occur more often than the rest.";
        } else if (questionType === "standard-deviation") {
          const rounded = standardDeviation.toFixed(1);
          prompt = `Find the population standard deviation σ for this data set. Round to the nearest tenth: ${values.join(", ")}.`;
          correct = rounded;
          steps = [`First find the mean: x̄ = ${sum} ÷ 10 = ${roundedMean}.`, `Square each difference from the mean and add them: Σ(xᵢ - x̄)² = ${deviations.toFixed(1)}.`, `For population standard deviation, divide by n and take the square root: σ = √(${deviations.toFixed(1)} ÷ 10) ≈ ${rounded}.`];
          hint = "Find the mean, square each value's distance from it, average those squares, then take the square root.";
        } else {
          const rounded = zScore.toFixed(2);
          prompt = `For this data set, the mean is ${roundedMean} and the population standard deviation is about ${standardDeviation.toFixed(1)}. Find the z-score for x = ${x}.`;
          correct = rounded;
          steps = [`Use z = (x - x̄)/σ, where x is the value, x̄ is the mean, and σ is the standard deviation.`, `Substitute: z = (${x} - ${roundedMean})/${standardDeviation.toFixed(1)} = ${(x - mean).toFixed(1)}/${standardDeviation.toFixed(1)}.`, `Divide and round to two decimal places: z ≈ ${rounded}.`];
          hint = "Subtract the mean from the value, then divide by the standard deviation.";
        }
        const numericCorrect = Number(correct);
        distractors = questionType === "no-mode"
          ? [String(values[0]), "The mode is the mean", "The mode is the median"]
          : [String((numericCorrect + 1).toFixed(1)), String((numericCorrect - 1).toFixed(1)), String(Number(values[4]))];
      }
      break;
    }
    case 13: {
      const questionType = pick(["six-ratios", "radians", "solve-triangle", "ratio"]);
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
      if (questionType === "six-ratios") {
        const [opp, adj, hyp] = pick(triples);
        correct = `sin θ = ${fractionText(opp, hyp)}, cos θ = ${fractionText(adj, hyp)}, tan θ = ${fractionText(opp, adj)}, csc θ = ${fractionText(hyp, opp)}, sec θ = ${fractionText(hyp, adj)}, cot θ = ${fractionText(adj, opp)}`;
        distractors = [
          `sin θ = ${fractionText(adj, hyp)}, cos θ = ${fractionText(opp, hyp)}, tan θ = ${fractionText(adj, opp)}, csc θ = ${fractionText(hyp, adj)}, sec θ = ${fractionText(hyp, opp)}, cot θ = ${fractionText(opp, adj)}`,
          `sin θ = ${fractionText(opp, adj)}, cos θ = ${fractionText(adj, hyp)}, tan θ = ${fractionText(opp, hyp)}, csc θ = ${fractionText(adj, opp)}, sec θ = ${fractionText(hyp, adj)}, cot θ = ${fractionText(hyp, opp)}`,
          `sin θ = ${fractionText(hyp, opp)}, cos θ = ${fractionText(hyp, adj)}, tan θ = ${fractionText(adj, opp)}, csc θ = ${fractionText(opp, hyp)}, sec θ = ${fractionText(adj, hyp)}, cot θ = ${fractionText(opp, adj)}`
        ];
        prompt = `In a right triangle, the sides relative to θ are opposite = ${opp}, adjacent = ${adj}, and hypotenuse = ${hyp}. Find all six trigonometric ratios.`;
        steps = [
          `Start with sine, cosine, and tangent: sin θ = opposite/hypotenuse = ${fractionText(opp, hyp)}, cos θ = adjacent/hypotenuse = ${fractionText(adj, hyp)}, and tan θ = opposite/adjacent = ${fractionText(opp, adj)}.`,
          `The reciprocal ratios are csc θ = 1/sin θ = ${fractionText(hyp, opp)}, sec θ = 1/cos θ = ${fractionText(hyp, adj)}, and cot θ = 1/tan θ = ${fractionText(adj, opp)}.`,
          `Together, those are the six exact trigonometric ratios for θ.`
        ];
        hint = "Label the opposite, adjacent, and hypotenuse sides first. Use SOH-CAH-TOA, then take reciprocals for csc, sec, and cot.";
      } else if (questionType === "radians") {
        const degrees = 15 * int(1, 24), numerator = degrees / 15, denominator = 12, radians = fractionText(numerator, denominator);
        prompt = `Convert ${radians === "1" ? "π" : `${radians}π`} radians to degrees.`;
        correct = `${degrees}°`;
        distractors = [`${degrees / 2}°`, `${degrees * 2}°`, `${Math.round(degrees * Math.PI / 180)}°`];
        steps = [
          `Use π radians = 180°. Multiply by the conversion factor 180°/π so radians cancel.`,
          `${radians === "1" ? "π" : `${radians}π`} × (180°/π) = ${degrees}°.`,
          `The angle is ${degrees}°.`
        ];
        hint = "To convert radians to degrees, multiply by 180°/π. The π units cancel.";
      } else if (questionType === "solve-triangle") {
        const angle = int(25, 65), hyp = int(8, 20), opposite = Number((hyp * Math.sin(angle * Math.PI / 180)).toFixed(1)), adjacent = Number((hyp * Math.cos(angle * Math.PI / 180)).toFixed(1));
        const otherAngle = 90 - angle;
        prompt = `Solve the right triangle: the hypotenuse is ${hyp} and one acute angle is ${angle}°. Find the opposite side, adjacent side, and other acute angle. Round side lengths to the nearest tenth.`;
        correct = `Opposite ≈ ${opposite}, adjacent ≈ ${adjacent}, other angle = ${otherAngle}°`;
        distractors = [
          `Opposite ≈ ${adjacent}, adjacent ≈ ${opposite}, other angle = ${otherAngle}°`,
          `Opposite ≈ ${opposite}, adjacent ≈ ${adjacent}, other angle = ${angle}°`,
          `Opposite ≈ ${(hyp * Math.tan(angle * Math.PI / 180)).toFixed(1)}, adjacent ≈ ${hyp}, other angle = ${otherAngle}°`
        ];
        steps = [
          `The two acute angles of a right triangle add to 90°: the missing angle is 90° - ${angle}° = ${otherAngle}°.`,
          `Use sine for the opposite side: sin(${angle}°) = opposite/${hyp}, so opposite = ${hyp}sin(${angle}°) ≈ ${opposite}.`,
          `Use cosine for the adjacent side: cos(${angle}°) = adjacent/${hyp}, so adjacent = ${hyp}cos(${angle}°) ≈ ${adjacent}.`
        ];
        hint = "Draw the right triangle and label the hypotenuse. Relative to the given angle, use sine for opposite and cosine for adjacent.";
      } else {
        const [opp, adj, hyp] = pick(triples), divisor = (a, b) => b ? divisor(b, a % b) : a;
        const common = divisor(opp, hyp), answer = fractionText(opp, hyp);
        prompt = `A right triangle has opposite side ${opp} and hypotenuse ${hyp} relative to θ. Find sin θ.`;
        correct = answer;
        distractors = [fractionText(adj, hyp), fractionText(opp, adj), fractionText(hyp, opp)];
        steps = [
          `Sine is opposite divided by hypotenuse. The opposite side is ${opp}, and the hypotenuse is ${hyp}.`,
          `Substitute: sin θ = ${opp}/${hyp}.`,
          `${common > 1 ? `Reduce by dividing top and bottom by ${common}: ` : "This fraction is already reduced: "}${opp}/${hyp} = ${answer}.`
        ];
        hint = "Sine compares the side opposite the angle with the hypotenuse: SOH in SOH-CAH-TOA.";
      }
      break;
    }
    default: {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]], [opposite, adjacent, hypotenuse] = pick(triples);
      const gcd = (a, b) => b ? gcd(b, a % b) : a, divisor = gcd(adjacent, hypotenuse);
      correct = `${adjacent / divisor}/${hypotenuse / divisor}`;
      prompt = `θ is in quadrant I and sin θ = ${opposite}/${hypotenuse}. Use a trigonometric identity to find cos θ.`;
      distractors = [`${opposite}/${hypotenuse}`, `${hypotenuse}/${adjacent}`, `${adjacent}/${opposite}`];
      const sinSquaredNumerator = opposite * opposite;
      const adjacentSquared = adjacent * adjacent;
      const hypotenuseSquared = hypotenuse * hypotenuse;
      steps = [
        `The identity sin² θ + cos² θ = 1 connects sine and cosine. We know sin θ = ${opposite}/${hypotenuse}, so replace sin θ with that fraction: (${opposite}/${hypotenuse})² + cos² θ = 1.`,
        `Square the fraction: (${opposite}/${hypotenuse})² = ${sinSquaredNumerator}/${hypotenuseSquared}. Now ${sinSquaredNumerator}/${hypotenuseSquared} + cos² θ = 1.`,
        `Subtract ${sinSquaredNumerator}/${hypotenuseSquared} from both sides. Write 1 as ${hypotenuseSquared}/${hypotenuseSquared}: cos² θ = ${hypotenuseSquared}/${hypotenuseSquared} - ${sinSquaredNumerator}/${hypotenuseSquared} = ${adjacentSquared}/${hypotenuseSquared}.`,
        `Take the square root: cos θ = ±√(${adjacentSquared}/${hypotenuseSquared}) = ±${adjacent}/${hypotenuse}.`,
        `Quadrant I means both coordinates are positive, so cosine is positive. Therefore cos θ = ${correct}.`
      ];
      hint = "Start with sin² θ + cos² θ = 1. Solve for cos² θ, then use the quadrant to choose the correct sign.";
      break;
    }
  }
  const selectedLesson = lessonName === "All lessons in this chapter" ? lesson : lessonName;
  return { subjectId, subjectTitle: subjects[subjectId - 1].title, lesson: selectedLesson, prompt, correct, choices: makeChoices(correct, distractors), steps, hint };
}

function setView(viewId) {
  $$(".view").forEach(view => view.classList.toggle("active", view.id === viewId));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function subjectButton(subject, extraClass = "") {
  return `<button type="button" class="subject-item ${extraClass}" data-unit="${subject.id}"><span class="subject-index">${String(subject.id).padStart(2, "0")}</span><span class="subject-name">Ch. ${subject.id} · ${subject.title}</span><span class="subject-arrow">→</span></button>`;
}
function renderSubjects() {
  $("#subjectList").innerHTML = subjects.slice(0, 6).map(subject => subjectButton(subject)).join("");
  $("#missedCount").textContent = String((saved.misses || []).length);
  $("#totalAnswered").textContent = String(saved.totalAnswered || 0);
  $("#totalProgress").style.width = `${Math.min(100, (saved.totalAnswered || 0) * 2)}%`;
  $("#streakValue").textContent = String(saved.streak || 0);
}
function openSetup(mode, unitId) {
  state.mode = mode;
  const fullCourse = mode === "cram" || mode === "marathon";
  state.selectedUnits = fullCourse ? subjects.map(subject => subject.id) : mode === "single" && unitId ? [unitId] : mode === "custom" && unitId ? [unitId] : [];
  state.lesson = "all";
  state.questionCount = 5;
  $("#setupTitle").textContent = mode === "cram" ? "Finals cram mode" : mode === "custom" ? "Custom practice" : mode === "marathon" ? "Marathon mode" : "Single subject";
  $("#setupDescription").textContent = mode === "cram" ? "A quick mixed review across the course. Choose a short set and jump in." : mode === "marathon" ? "Keep practicing with fresh questions from every chapter. End the run whenever you're ready." : mode === "custom" ? "Choose a few chapters to bring together in one practice set." : "Choose a chapter or zoom in on a specific lesson.";
  $("#selectionHeading").textContent = mode === "custom" ? "Choose your subjects" : mode === "cram" || mode === "marathon" ? "Full-course coverage" : "Choose a subject";
  $("#selectionCopy").textContent = mode === "custom" ? "Select as many chapters as you'd like to practice." : mode === "cram" || mode === "marathon" ? "Questions are balanced across all 14 chapters." : "Pick one chapter to focus your practice.";
  $("#lessonWrap").classList.toggle("hidden", mode !== "single");
  $("#unitPicker").innerHTML = subjects.map(subject => {
    const checked = state.selectedUnits.includes(subject.id);
    const disabled = fullCourse;
    return `<label class="unit-option ${checked ? "selected" : ""}"><input type="${mode === "custom" || fullCourse ? "checkbox" : "radio"}" name="unit" value="${subject.id}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""}><span>Ch. ${String(subject.id).padStart(2, "0")} · ${subject.title}</span></label>`;
  }).join("");
  const isEndless = mode === "marathon";
  $("#paceHeading").textContent = isEndless ? "Go as long as you like" : "Set your pace";
  $("#paceDescription").textContent = isEndless ? "Fresh questions keep coming." : "Keep it short or settle in.";
  $(".setup-side .field-label").classList.toggle("hidden", isEndless);
  $("#countOptions").classList.toggle("hidden", isEndless);
  $(".count-caption").textContent = isEndless ? "Questions are generated as you go. End the run whenever you're ready." : "You can take a break whenever you need.";
  $("#startSession").innerHTML = isEndless ? "Start endless session <span>→</span>" : "Start practicing <span>→</span>";
  $("#countOptions").innerHTML = [5, 10, 15].map(count => `<button type="button" data-count="${count}" class="${count === state.questionCount ? "selected" : ""}">${count}</button>`).join("");
  if (mode === "single" && unitId) updateLessonOptions();
  setView("setupView");
}
function updateLessonOptions() {
  const unitId = state.selectedUnits[0] || 1;
  const lessons = subjects[unitId - 1].lessons;
  $("#lessonSelect").innerHTML = `<option value="all">All lessons in this chapter</option>` + lessons.map((lesson, index) => `<option value="${index}">${String(unitId)}.${index + 1} · ${lesson}</option>`).join("");
  $("#lessonSelect").value = state.lesson;
}
function getSessionSubjects() {
  if (state.mode === "cram" || state.mode === "marathon") return subjects;
  return subjects.filter(subject => state.selectedUnits.includes(subject.id));
}
function nextMarathonQuestion() {
  if (!state.marathonSubjectQueue.length) state.marathonSubjectQueue = shuffled(subjects);
  const subject = state.marathonSubjectQueue.pop();
  return buildQuestion(subject.id, pick(subject.lessons));
}
function startSession() {
  const selectedSubjects = getSessionSubjects();
  if (!selectedSubjects.length) { showToast("Choose at least one subject to continue."); return; }
  const list = selectedSubjects.flatMap(subject => {
    const lessonNames = state.mode === "single" && state.lesson !== "all" ? [subject.lessons[Number(state.lesson)] || subject.lessons[0]] : [pick(subject.lessons)];
    return lessonNames.map(lesson => ({ subjectId: subject.id, lesson }));
  });
  if (state.mode === "marathon") {
    state.marathonSubjectQueue = [];
    state.questions = [nextMarathonQuestion()];
  } else {
    const balancedSubjects = shuffled(list);
    state.questions = Array.from({ length: state.questionCount }, (_, index) => {
      const choice = balancedSubjects[index % balancedSubjects.length];
      return buildQuestion(choice.subjectId, choice.lesson);
    }).sort(() => Math.random() - .5);
  }
  state.current = 0; state.answered = 0; state.correct = 0;
  showQuestion();
  setView("practiceView");
}
function showQuestion() {
  const question = state.mode === "marathon" ? state.questions[0] : state.questions[state.current];
  state.selectedAnswer = null;
  $("#exitPractice").textContent = state.mode === "marathon" ? "← End marathon" : "← Exit session";
  $("#sessionLabel").textContent = state.mode === "cram" ? "Finals cram mode" : state.mode === "custom" ? "Custom practice" : state.mode === "marathon" ? "Marathon mode" : state.mode === "review" ? "Review mistakes" : "Single subject";
  $("#sessionQuestionCount").textContent = state.mode === "marathon" ? `Question ${state.current + 1} · Endless run` : `Question ${state.current + 1} of ${state.questions.length}`;
  $("#sessionProgressTrack").classList.toggle("endless", state.mode === "marathon");
  if (state.mode !== "marathon") $("#sessionProgress").style.width = `${(state.current / state.questions.length) * 100}%`;
  $("#questionUnit").textContent = `CHAPTER ${question.subjectId} · ${question.subjectTitle.toUpperCase()}`;
  $("#questionLesson").textContent = question.lesson;
  $("#currentNumber").textContent = String(state.current + 1).padStart(2, "0");
  $("#questionPrompt").textContent = question.prompt;
  $("#answerOptions").innerHTML = question.choices.map((choice, index) => `<button type="button" class="answer-option" data-answer="${index}"><span class="option-letter">${String.fromCharCode(65 + index)}</span><span>${choice}</span></button>`).join("");
  $("#answerFeedback").textContent = "";
  $("#answerFeedback").className = "answer-feedback";
  $("#checkAnswer").disabled = true;
  $("#checkAnswer").classList.remove("hidden");
  $("#nextQuestion").classList.add("hidden");
  $("#guideCard").classList.add("hidden");
  $("#answerOptions").querySelectorAll(".answer-option").forEach(button => button.addEventListener("click", () => {
    if (state.answered) return;
    state.selectedAnswer = Number(button.dataset.answer);
    $$(".answer-option").forEach(option => option.classList.toggle("selected", option === button));
    $("#checkAnswer").disabled = false;
  }));
}
function checkAnswer() {
  if (state.selectedAnswer === null || state.answered) return;
  state.answered = 1;
  const question = state.mode === "marathon" ? state.questions[0] : state.questions[state.current];
  const chosen = question.choices[state.selectedAnswer], isCorrect = chosen === question.correct;
  if (isCorrect) state.correct += 1;
  else {
    const misses = saved.misses || [];
    if (!misses.some(item => item.prompt === question.prompt && item.correct === question.correct)) misses.unshift(question);
    saved.misses = misses.slice(0, 40);
  }
  $$(".answer-option").forEach((button, index) => {
    button.disabled = true;
    if (question.choices[index] === question.correct) button.classList.add("correct");
    else if (index === state.selectedAnswer) button.classList.add("incorrect");
  });
  $("#answerFeedback").className = `answer-feedback ${isCorrect ? "good" : "try"}`;
  $("#answerFeedback").innerHTML = isCorrect ? "That’s it! <strong>Nice work.</strong>" : `Not quite — the answer is <strong>${escapeHtml(question.correct)}</strong>. Take a look at the steps below.`;
  $("#checkAnswer").classList.add("hidden");
  $("#nextQuestion").classList.remove("hidden");
  $("#nextQuestion").innerHTML = state.mode === "marathon" ? "Keep going <span>→</span>" : state.current === state.questions.length - 1 ? "Finish set <span>→</span>" : "Next question <span>→</span>";
  $("#guideCard").classList.remove("hidden");
  renderGuide();
  saved.totalAnswered = (saved.totalAnswered || 0) + 1;
  if (isCorrect) saved.totalCorrect = (saved.totalCorrect || 0) + 1;
  const today = new Date().toISOString().slice(0, 10);
  if (saved.lastStudy !== today) { saved.streak = saved.lastStudy === new Date(Date.now() - 86400000).toISOString().slice(0, 10) ? (saved.streak || 0) + 1 : 1; saved.lastStudy = today; }
  persist(); renderSubjects();
}
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function renderGuide() {
  const question = state.mode === "marathon" ? state.questions[0] : state.questions[state.current];
  const tab = state.guideTab;
  if (tab === "plan") $("#guideContent").innerHTML = `<ul>${question.steps.map(step => `<li>${escapeHtml(step)}</li>`).join("")}</ul>`;
  if (tab === "visual") $("#guideContent").innerHTML = `<p>${escapeHtml(question.hint)}</p><p><strong>Try:</strong> Write down what the question gives you, then connect it to a formula, a quick sketch, or a small table.</p>`;
  if (tab === "check") $("#guideContent").innerHTML = `<p>Substitute your answer back into the original question or equation. Does it satisfy what was asked? ${escapeHtml(question.steps[question.steps.length - 1])}</p>`;
}
function nextQuestion() {
  if (state.mode === "marathon") {
    state.current += 1;
    state.answered = 0;
    state.questions = [nextMarathonQuestion()];
    showQuestion();
    return;
  }
  state.current += 1; state.answered = 0;
  if (state.current < state.questions.length) showQuestion();
  else {
    $("#sessionProgress").style.width = "100%";
    $("#completeEyebrow").textContent = "SESSION COMPLETE";
    $("#completeTitle").innerHTML = "Look at you,<br /><span>showing up.</span>";
    $("#resultCorrect").textContent = `${state.correct}/${state.questions.length}`;
    $("#resultPercent").textContent = `${Math.round(state.correct / state.questions.length * 100)}%`;
    $("#completeMessage").textContent = state.correct === state.questions.length ? "A perfect set! Take a moment to notice what you know now." : `${state.correct} correct out of ${state.questions.length}. Any tricky questions are saved in Review mistakes for another go.`;
    $("#tryAgain").innerHTML = "Practice another set <span>→</span>";
    renderSubjects(); setView("completeView");
  }
}
function endPractice() {
  if (state.mode !== "marathon") {
    setView("homeView");
    return;
  }
  const answeredCount = state.current + (state.answered ? 1 : 0);
  if (!answeredCount) {
    setView("homeView");
    return;
  }
  const accuracy = Math.round(state.correct / answeredCount * 100);
  $("#completeEyebrow").textContent = "MARATHON COMPLETE";
  $("#completeTitle").innerHTML = "You kept going.<br /><span>That counts.</span>";
  $("#resultCorrect").textContent = `${state.correct}/${answeredCount}`;
  $("#resultPercent").textContent = `${accuracy}%`;
  $("#completeMessage").textContent = `You answered ${answeredCount} ${answeredCount === 1 ? "question" : "questions"} before ending your run. Questions you missed are saved for review.`;
  $("#tryAgain").innerHTML = "Start another marathon <span>→</span>";
  setView("completeView");
}
function renderReview() {
  const misses = saved.misses || [];
  $("#reviewList").innerHTML = misses.map((question, index) => `<article class="review-item"><div class="review-item-head"><span>CHAPTER ${question.subjectId} · ${escapeHtml(question.subjectTitle)}</span><span>${escapeHtml(question.lesson)}</span></div><h3>${escapeHtml(question.prompt)}</h3><span class="review-answer">Answer: ${escapeHtml(question.correct)}</span><button type="button" data-review="${index}">Practice this one →</button></article>`).join("");
  $("#emptyReview").classList.toggle("hidden", misses.length > 0);
  $("#reviewList").classList.toggle("hidden", misses.length === 0);
}
function launchReview(index) {
  const question = (saved.misses || [])[index];
  if (!question) return;
  state.mode = "review";
  state.questions = [{ ...question, choices: shuffled([question.correct, ...question.choices.filter(choice => choice !== question.correct).slice(0, 3)]) }];
  state.current = 0; state.answered = 0; state.correct = 0;
  showQuestion(); setView("practiceView");
}
function showToast(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  window.clearTimeout(showToast.timeout); showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2300);
}
function initializeScratchpad() {
  $("#scratchText").value = saved.scratchText || "";
  $("#scratchText").addEventListener("input", () => { saved.scratchText = $("#scratchText").value; persist(); });
  const canvas = $("#scratchCanvas"), ctx = canvas.getContext("2d");
  let drawing = false, color = "#222b27";
  const resizeCanvas = () => {
    const ratio = window.devicePixelRatio || 1, rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const image = canvas.toDataURL();
    canvas.width = rect.width * ratio; canvas.height = rect.height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = color;
    if (saved.drawing) { const imageElement = new Image(); imageElement.onload = () => ctx.drawImage(imageElement, 0, 0, rect.width, rect.height); imageElement.src = saved.drawing; }
    else if (image && image !== canvas.toDataURL()) { const imageElement = new Image(); imageElement.onload = () => ctx.drawImage(imageElement, 0, 0, rect.width, rect.height); imageElement.src = image; }
  };
  const point = event => { const rect = canvas.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; };
  canvas.addEventListener("pointerdown", event => { drawing = true; canvas.setPointerCapture(event.pointerId); const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
  canvas.addEventListener("pointermove", event => { if (!drawing) return; const p = point(event); ctx.strokeStyle = color; ctx.lineTo(p.x, p.y); ctx.stroke(); });
  canvas.addEventListener("pointerup", () => { if (!drawing) return; drawing = false; saved.drawing = canvas.toDataURL(); persist(); });
  canvas.addEventListener("pointercancel", () => { drawing = false; });
  $$(".draw-color").forEach(button => button.addEventListener("click", () => {
    color = button.dataset.color; ctx.strokeStyle = color; $$(".draw-color").forEach(item => item.classList.toggle("selected", item === button));
  }));
  $("#clearScratch").addEventListener("click", () => {
    if ($("#scratchDraw").classList.contains("hidden")) { $("#scratchText").value = ""; saved.scratchText = ""; }
    else { ctx.clearRect(0, 0, canvas.width, canvas.height); saved.drawing = ""; }
    persist(); showToast("Scratch space cleared.");
  });
  $$(".scratch-tab").forEach(button => button.addEventListener("click", () => {
    $$(".scratch-tab").forEach(item => item.classList.toggle("active", item === button));
    $("#scratchWrite").classList.toggle("hidden", button.dataset.scratch !== "write");
    $("#scratchDraw").classList.toggle("hidden", button.dataset.scratch !== "draw");
    if (button.dataset.scratch === "draw") requestAnimationFrame(resizeCanvas);
  }));
  window.addEventListener("resize", () => { if (!$("#scratchDraw").classList.contains("hidden")) resizeCanvas(); });
}

document.addEventListener("click", event => {
  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) openSetup(modeButton.dataset.mode);
  const unitButton = event.target.closest("[data-unit]");
  if (unitButton) openSetup("single", Number(unitButton.dataset.unit));
  const reviewButton = event.target.closest("[data-review]");
  if (reviewButton) launchReview(Number(reviewButton.dataset.review));
});
$("#homeNav").addEventListener("click", endPractice);
$("#subjectsNav").addEventListener("click", () => {
  if (state.mode === "marathon" && $("#practiceView").classList.contains("active")) { endPractice(); return; }
  setView("homeView"); $("#subjectPanel").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#reviewNav").addEventListener("click", () => {
  if (state.mode === "marathon" && $("#practiceView").classList.contains("active")) { endPractice(); return; }
  renderReview(); setView("reviewView");
});
$("#viewAllSubjects").addEventListener("click", () => openSetup("custom"));
$("#backHome").addEventListener("click", () => setView("homeView"));
$("#exitPractice").addEventListener("click", endPractice);
$("#reviewBack").addEventListener("click", () => setView("homeView"));
$("#startSession").addEventListener("click", startSession);
$("#checkAnswer").addEventListener("click", checkAnswer);
$("#nextQuestion").addEventListener("click", nextQuestion);
$("#tryAgain").addEventListener("click", () => openSetup(state.mode === "review" ? "cram" : state.mode));
$("#finishHome").addEventListener("click", () => setView("homeView"));
$("#unitPicker").addEventListener("change", event => {
  if (event.target.name !== "unit") return;
  const id = Number(event.target.value);
  if (state.mode === "custom") {
    state.selectedUnits = event.target.checked ? [...new Set([...state.selectedUnits, id])] : state.selectedUnits.filter(unit => unit !== id);
    event.target.closest(".unit-option").classList.toggle("selected", event.target.checked);
  } else {
    state.selectedUnits = [id]; $$(".unit-option").forEach(label => label.classList.toggle("selected", label.contains(event.target)));
    if (state.mode === "single") updateLessonOptions();
  }
});
$("#lessonSelect").addEventListener("change", event => { state.lesson = event.target.value; });
$("#countOptions").addEventListener("click", event => {
  const button = event.target.closest("[data-count]");
  if (!button) return;
  state.questionCount = Number(button.dataset.count);
  $$("#countOptions button").forEach(item => item.classList.toggle("selected", item === button));
});
$("#helpButton").addEventListener("click", () => {
  $("#guideCard").classList.toggle("hidden");
  state.guideTab = "plan"; $$(".guide-tab").forEach(button => button.classList.toggle("active", button.dataset.guide === "plan")); renderGuide();
});
$("#closeGuide").addEventListener("click", () => $("#guideCard").classList.add("hidden"));
$$(".guide-tab").forEach(button => button.addEventListener("click", () => {
  state.guideTab = button.dataset.guide; $$(".guide-tab").forEach(item => item.classList.toggle("active", item === button)); renderGuide();
}));
$("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark"); saved.darkMode = document.body.classList.contains("dark"); persist();
});
if (saved.darkMode) document.body.classList.add("dark");
renderSubjects();
initializeScratchpad();
