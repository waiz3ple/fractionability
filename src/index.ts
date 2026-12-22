
import { FractionError } from './core/errors';
import Fraction, { fraction } from './core/Fraction';
import { isEqual } from './methods/comparison/isEqual';
import { isProper } from './methods/comparison/isProper';
import { evaluate } from './methods/evaluate';
//===============standalone Arithmetics===============
import { add } from './methods/arithmetic/add';
import { divide } from './methods/arithmetic/divide';
import { multiply } from './methods/arithmetic/multiply';
import { subtract } from './methods/arithmetic/subtract';

export {
    add, divide, evaluate, fraction, FractionError,
    isEqual, isProper, multiply, subtract
};
    
export type { InputType } from './types/arithmetic.types';

export default Fraction;

