export function isNegative(num: number, den: number): boolean {
    return num !== 0 && (num < 0) !== (den < 0);
}
