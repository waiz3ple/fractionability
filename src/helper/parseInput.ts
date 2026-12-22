import { FractionError } from '../core/errors';
import { gcd } from './gcd';

type Parts = { numerator: number; denominator: number };

const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
// A double carries 15 significant decimal digits reliably; decimals written with
// more digits than that are treated as approximations of a simpler fraction.
const EXACT_DIGITS = 15;

/**
 * Parses a number or string into an integer numerator/denominator pair.
 *
 * Accepted string forms (surrounding whitespace and a leading '+' or '-' are allowed):
 *  - whole numbers and decimals: '2', '0.5', '.5', '5.', '1e-3'
 *  - fractions: '2/3', '2 / 3', '1/-2'
 *  - mixed numbers: '2 1/3'
 *  - percentages: '10%', '12.5%'
 *  - ratios: '2:3', '1.5:2'
 */
export function parseInput(input: number | string): Parts {
  if (typeof input === 'number') return parseNumber(input);
  if (input === null || input === undefined) throw new FractionError('Input cannot be empty');
  if (typeof input !== 'string') throw new FractionError(`Invalid input format: ${String(input)}`);

  let value = input.trim();
  if (!value) throw new FractionError('Input cannot be empty');

  // Handle a leading sign
  let isNegative = false;
  if (value.startsWith('-') || value.startsWith('+')) {
    isNegative = value.startsWith('-');
    value = value.slice(1).trim();
  }

  const parts = parseUnsigned(value, input);
  return isNegative ? negate(parts) : parts;
}

function parseUnsigned(value: string, original: string): Parts {
  // Handle percentages (e.g., '10%', '12.5%')
  if (value.endsWith('%')) {
    const percent = parseDecimal(value.slice(0, -1).trim());
    if (!percent) throw new FractionError(`Invalid percentage: ${value}`);
    return safeParts(percent.numerator, percent.denominator * 100, value);
  }

  // Handle ratios (e.g., '2:3', '1.5:2')
  if (value.includes(':')) {
    const terms = value.split(':').map(term => parseSignedDecimal(term.trim()));
    const [first, second] = terms;
    if (terms.length !== 2 || !first || !second || second.numerator === 0) {
      throw new FractionError(`Invalid ratio: ${value}`);
    }
    return normalizeSign(safeParts(
      first.numerator * second.denominator,
      first.denominator * second.numerator,
      value
    ));
  }

  // Handle mixed numbers (e.g., '2 1/3')
  const mixed = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(value);
  if (mixed) {
    const [whole, num, den] = mixed.slice(1).map(digits => parseInteger(digits, value));
    if (den === 0) throw new FractionError(`Invalid mixed number: ${value}`);
    return safeParts(whole * den + num, den, value);
  }

  // Handle fractions (e.g., '2/3', '2 / 3', '1/-2')
  const fraction = /^(\d+)\s*\/\s*([+-]?)(\d+)$/.exec(value);
  if (fraction) {
    const num = parseInteger(fraction[1], value);
    const den = parseInteger(fraction[3], value);
    if (den === 0) throw new FractionError(`Invalid fraction: ${value}`);
    const parts = { numerator: num, denominator: den };
    return fraction[2] === '-' ? negate(parts) : parts;
  }

  // Handle whole numbers and decimals (e.g., '2', '0.5', '1e-3')
  const decimal = parseDecimal(value);
  if (decimal) return decimal;

  throw new FractionError(`Invalid input format: ${original}`);
}

function parseNumber(input: number): Parts {
  if (!Number.isFinite(input)) throw new FractionError(`Invalid input format: ${input}`);
  // String() gives the shortest decimal that identifies this double, which is
  // the number the caller wrote (62.008, not 62.00799999999999840838…).
  const magnitude = Math.abs(input);
  const text = String(magnitude);
  const written = parseDecimal(text);
  if (!written) throw new FractionError(`Invalid input format: ${input}`);
  const parts = Number.isInteger(magnitude) ? written : preferSimpler(magnitude, text, written);
  return input < 0 ? negate(parts) : parts;
}

/**
 * A double cannot say whether it was written as a decimal (571.61) or computed
 * from a fraction (456145 / 798 = 571.610275689223). When a much simpler fraction
 * produces exactly the same double, and its denominator is too small for that to
 * be a coincidence, it is the better reading.
 */
function preferSimpler(decimal: number, text: string, written: Parts): Parts {
  const digits = text.replace(/e.*$/, '').replace('.', '').replace(/^0+/, '').length;
  if (digits > EXACT_DIGITS) return written; // already the simplest fraction

  let simpler: Parts;
  try {
    simpler = getLowestFraction(decimal, text);
  } catch {
    return written;
  }

  const isSameDouble = simpler.numerator / simpler.denominator === decimal;
  // Roughly d² × (spacing of doubles at this magnitude) fractions with a denominator
  // up to d land on any given double by chance; about 1 in 10^(16 - digits) computed
  // fractions happen to print with this few digits.
  const chanceOfCoincidence = simpler.denominator ** 2 * decimal * Number.EPSILON;
  const chanceOfShortDecimal = 10 ** (digits - 16);
  return isSameDouble &&
    simpler.denominator < written.denominator &&
    chanceOfCoincidence < chanceOfShortDecimal
    ? simpler
    : written;
}

function parseSignedDecimal(value: string): Parts | null {
  const isNegative = value.startsWith('-');
  const unsigned = isNegative || value.startsWith('+') ? value.slice(1) : value;
  const parts = parseDecimal(unsigned);
  return parts && isNegative ? negate(parts) : parts;
}

/**
 * Parses an unsigned whole number or decimal, with an optional exponent.
 * Returns null when the text is not a number at all.
 */
function parseDecimal(value: string): Parts | null {
  const match = /^(\d+\.?\d*|\.\d+)(?:[eE]([+-]?\d+))?$/.exec(value);
  if (!match) return null;

  const [whole, fractional = ''] = match[1].split('.');
  // The number is `digits × 10^-scale`
  let digits = (whole + fractional).replace(/^0+/, '');
  let scale = fractional.length - Number(match[2] ?? 0);
  if (!digits) return { numerator: 0, denominator: 1 };

  const significant = digits.replace(/0+$/, '');
  scale -= digits.length - significant.length;
  digits = significant;

  // Whole number
  if (scale <= 0) {
    if (digits.length - scale > 16) throw tooLarge(value);
    const numerator = BigInt(digits) * BigInt(10) ** BigInt(-scale);
    if (numerator > MAX_SAFE) throw tooLarge(value);
    return { numerator: Number(numerator), denominator: 1 };
  }

  // Terminating decimal that fits exactly: read it digit by digit
  if (digits.length <= EXACT_DIGITS && scale <= EXACT_DIGITS) {
    const numerator = Number(digits);
    const denominator = 10 ** scale;
    const divisor = gcd(numerator, denominator);
    return { numerator: numerator / divisor, denominator: denominator / divisor };
  }

  // Too many digits to hold exactly (e.g. '0.3333333333333333'): find the
  // simplest fraction the digits were approximating.
  return getLowestFraction(Number(value), value);
}

/**
 * Gets the lowest fraction that a positive number was trying to represent.
 * @param decimal - the number we're turning into a fraction
 * @param source - the text the number came from, for error messages
 * @param precision - this default roughly corresponds to the number of significant digits of a double precision number
 * @license CC BY-SA 3.0
 * @see https://stackoverflow.com/a/14011299 Posted by Martin R, modified by community.
*/
function getLowestFraction(decimal: number, source: string, precision = 1.0E-15): Parts {
  if (!Number.isFinite(decimal)) throw tooLarge(source)
  // Relative for values below 1, so small numbers keep their significant digits.
  const tolerance = precision * Math.min(1, decimal)
  let remaining = decimal
  let integerPart = Math.floor(remaining)
  let previousNumerator = 1
  let previousDenominator = 0
  let numerator = integerPart
  let denominator = 1

  // Stop as soon as the fraction evaluates to exactly the same double as the input:
  // anything past that point is floating-point rounding noise, not part of the number.
  // The tolerance alone is too tight for larger magnitudes (e.g. 62.008),
  // whose rounding error already exceeds it.
  while (
    numerator / denominator !== decimal &&
    remaining - integerPart > tolerance * denominator * denominator
  ) {
    remaining = 1 / (remaining - integerPart)
    integerPart = Math.floor(remaining)
    const nextNumerator = previousNumerator + integerPart * numerator
    const nextDenominator = previousDenominator + integerPart * denominator
    // Keep the best fraction that still fits in exact integers
    if (!Number.isSafeInteger(nextNumerator) || !Number.isSafeInteger(nextDenominator)) break
    previousNumerator = numerator
    previousDenominator = denominator
    numerator = nextNumerator
    denominator = nextDenominator
  }

  if (!Number.isSafeInteger(numerator)) throw tooLarge(source)
  if (numerator === 0 && decimal !== 0) {
    throw new FractionError(`Number is too small to represent as an exact fraction: ${source}`)
  }
  return {numerator, denominator};
}

function parseInteger(digits: string, source: string): number {
  if (BigInt(digits) > MAX_SAFE) throw tooLarge(source);
  return Number(digits);
}

function safeParts(numerator: number, denominator: number, source: string): Parts {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator)) throw tooLarge(source);
  return { numerator, denominator };
}

function negate({ numerator, denominator }: Parts): Parts {
  // Avoid producing -0
  return { numerator: numerator === 0 ? 0 : -numerator, denominator };
}

function normalizeSign(parts: Parts): Parts {
  if (parts.denominator > 0) return parts;
  return negate({ numerator: parts.numerator, denominator: -parts.denominator });
}

function tooLarge(source: string): FractionError {
  return new FractionError(`Number is too large to represent as an exact fraction: ${source}`);
}
