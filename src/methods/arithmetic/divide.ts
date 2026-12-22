import { FractionError } from '../../core/errors';
import Fraction from '../../core/Fraction';
import { fromBigInt, toBigIntParts } from '../../helper/exact';
import { toFraction } from '../../helper/toFraction';
import { InputType } from '../../types/arithmetic.types';

export function divide(fraction1: InputType, fraction2: InputType): Fraction {
    const fractionA = toFraction(fraction1);
    const fractionB = toFraction(fraction2);
    if (fractionB.getNumerator === 0) {
        throw new FractionError(`Cannot divide ${fractionA.toString()} by zero`);
    }

    const [numeratorA, denominatorA] = toBigIntParts(fractionA);
    const [numeratorB, denominatorB] = toBigIntParts(fractionB);

    // A negative divisor makes the denominator negative; fromBigInt moves the sign up.
    return fromBigInt(numeratorA * denominatorB, denominatorA * numeratorB);
}
