import Fraction from '../../core/Fraction';
import { fromBigInt, toBigIntParts } from '../../helper/exact';
import { toFraction } from '../../helper/toFraction';
import { InputType } from '../../types/arithmetic.types';

export function add(fraction1: InputType, fraction2: InputType): Fraction {
    const [numeratorA, denominatorA] = toBigIntParts(toFraction(fraction1));
    const [numeratorB, denominatorB] = toBigIntParts(toFraction(fraction2));

    // Create and return a new Fraction (simplified)
    return fromBigInt(
        numeratorA * denominatorB + numeratorB * denominatorA,
        denominatorA * denominatorB
    );
}
