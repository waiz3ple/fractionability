import { FractionError } from '../core/errors';

/** Greatest common divisor; always non-negative. */
export function gcd(a: number, b: number): number {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
        throw new FractionError('Cannot compute the greatest common divisor of a non-finite number');
    }
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
}
