import { toBigIntParts } from '../../helper/exact';
import { toFraction } from '../../helper/toFraction';
import { InputType } from '../../types/arithmetic.types';

export function isEqual(fraction1: InputType, fraction2: InputType): boolean {
  const [numeratorA, denominatorA] = toBigIntParts(toFraction(fraction1));
  const [numeratorB, denominatorB] = toBigIntParts(toFraction(fraction2));

  // Cross-multiply to compare equivalence. Denominators are always positive, and
  // BigInt keeps the products exact however large the operands are.
  return numeratorA * denominatorB === numeratorB * denominatorA;
}
