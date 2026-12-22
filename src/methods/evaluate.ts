import { FractionError } from '../core/errors';
import Fraction from '../core/Fraction';
import { toFraction } from '../helper/toFraction';
import { add } from './arithmetic/add';
import { divide } from './arithmetic/divide';
import { multiply } from './arithmetic/multiply';
import { subtract } from './arithmetic/subtract';

type Token =
  | { type: 'number'; text: string }
  | { type: 'operator'; text: string };

// A mixed number such as '1 1/2'
const MIXED = /\d+[ \t]+\d+\/\d+(?![\d./])/y;
// A fraction written tight, such as '3/4'. It is one operand, so '3/4 / 1/2' is (3/4) ÷ (1/2).
const FRACTION = /\d+\/\d+(?![\d./])/y;
// A whole number, decimal or percentage: '3', '0.5', '.5', '1e-3', '50%'
const NUMBER = /(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?%?/y;

const OPERATORS: { [symbol: string]: string } = {
  '+': '+',
  '-': '-',
  '−': '-',
  '*': '*',
  '×': '*',
  '/': '/',
  '÷': '/',
  ':': '/',
  '(': '(',
  ')': ')',
};

function fail(message: string): never {
  throw new FractionError(`Error evaluating expression: ${message}`);
}

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let position = 0;

  const match = (pattern: RegExp): string | null => {
    pattern.lastIndex = position;
    const result = pattern.exec(expression);
    return result ? result[0] : null;
  };

  while (position < expression.length) {
    const char = expression[position];
    if (/\s/.test(char)) {
      position++;
      continue;
    }

    if (/[\d.]/.test(char)) {
      // In a chain like '1/2/3/4' every slash is a division, applied left to right;
      // only a lone 'a/b' is read as a single fraction.
      const inDivisionChain = expression[position - 1] === '/';
      const text =
        (!inDivisionChain && (match(MIXED) ?? match(FRACTION))) || match(NUMBER);
      if (!text) fail(`Invalid token "${char}"`);
      tokens.push({ type: 'number', text });
      position += text.length;
      continue;
    }

    const operator = OPERATORS[char];
    if (!operator) fail(`Invalid token "${char}"`);
    tokens.push({ type: 'operator', text: operator });
    position++;
  }

  return tokens;
}

/**
 * Evaluates an arithmetic expression of fractions, e.g. '(1/2 + 1/3) * 3/4'.
 *
 * Supports + - * / (also : × ÷), parentheses, unary minus, and operands written as
 * whole numbers, decimals, percentages, fractions ('3/4') and mixed numbers ('1 1/2').
 */
export function evaluate(expression: string): Fraction {
  if (typeof expression !== 'string') fail('Expression must be a string');

  const tokens = tokenize(expression);
  if (tokens.length === 0) fail('Empty input');

  let index = 0;
  const peek = (): Token | undefined => tokens[index];
  const isOperator = (...symbols: string[]): boolean => {
    const token = peek();
    return token !== undefined && token.type === 'operator' && symbols.includes(token.text);
  };

  // expression := term (('+' | '-') term)*
  const parseExpression = (): Fraction => {
    let result = parseTerm();
    while (isOperator('+', '-')) {
      const operator = tokens[index++].text;
      const right = parseTerm();
      result = operator === '+' ? add(result, right) : subtract(result, right);
    }
    return result;
  };

  // term := unary (('*' | '/') unary)*
  const parseTerm = (): Fraction => {
    let result = parseUnary();
    while (isOperator('*', '/')) {
      const operator = tokens[index++].text;
      const right = parseUnary();
      if (operator === '*') {
        result = multiply(result, right);
      } else {
        if (right.getNumerator === 0) fail('Division by zero');
        result = divide(result, right);
      }
    }
    return result;
  };

  // unary := ('+' | '-') unary | primary
  const parseUnary = (): Fraction => {
    if (isOperator('-')) {
      index++;
      return multiply(parseUnary(), -1);
    }
    if (isOperator('+')) {
      index++;
      return parseUnary();
    }
    return parsePrimary();
  };

  // primary := number | '(' expression ')'
  const parsePrimary = (): Fraction => {
    const token = peek();
    if (!token) fail('Not enough operands');
    index++;

    if (token.type === 'number') {
      try {
        return toFraction(token.text);
      } catch (error) {
        fail(error instanceof Error ? error.message : String(error));
      }
    }
    if (token.text === '(') {
      const result = parseExpression();
      if (!isOperator(')')) fail('Mismatched parentheses');
      index++;
      return result;
    }
    if (token.text === ')') fail('Mismatched parentheses');
    fail('Not enough operands');
  };

  const result = parseExpression();
  const leftover = peek();
  if (leftover) {
    fail(
      leftover.text === ')'
        ? 'Mismatched parentheses'
        : `Unexpected "${leftover.text}" (missing an operator?)`
    );
  }
  return result;
}
