import { FractionError } from '../core/errors';
import Fraction from '../core/Fraction';

const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const ZERO = BigInt(0);

/** Numerator and denominator of a fraction as BigInts, for overflow-free arithmetic. */
export function toBigIntParts(fraction: Fraction): [bigint, bigint] {
  return [BigInt(fraction.getNumerator), BigInt(fraction.getDenominator)];
}

/**
 * Builds a Fraction from an exact BigInt result. The result is reduced first, so
 * large intermediate products are fine as long as the final fraction fits in safe integers.
 */
export function fromBigInt(numerator: bigint, denominator: bigint): Fraction {
  if (denominator === ZERO) throw new FractionError('Denominator cannot be zero');
  if (denominator < ZERO) {
    numerator = -numerator;
    denominator = -denominator;
  }

  let a = numerator < ZERO ? -numerator : numerator;
  let b = denominator;
  while (b !== ZERO) {
    [a, b] = [b, a % b];
  }
  numerator /= a;
  denominator /= a;

  if (numerator > MAX_SAFE || numerator < -MAX_SAFE || denominator > MAX_SAFE) {
    throw new FractionError(
      `Result is too large to represent exactly: ${numerator}/${denominator}`
    );
  }
  return new Fraction(Number(numerator), Number(denominator));
}
