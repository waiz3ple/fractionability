# Changelog

All notable changes to Fractionability are recorded here. Versions follow [semantic versioning](https://semver.org/).

## 2.5.0

### Fixed
- Terminating decimals such as `62.008` and `"98.153"` no longer turn into huge, inaccurate fractions ([#3](https://github.com/waiz3ple/fractionability/issues/3)).
- `divide()` no longer throws when the divisor is negative: `divide(1, -8)` is `-1/8` ([#3](https://github.com/waiz3ple/fractionability/issues/3)).
- `evaluate()` now divides chains left to right (`'1/2/3/4'` is `1/24`), reads `'3-1'` as a subtraction, and accepts a leading minus before parentheses (`'-(1/2)'`).
- `evaluate()` understands percentages and leading-dot decimals (`'50% * 4'` is `2`, `'.5 + 1'` is `3/2`) instead of silently dropping the `%` or the `.`.
- Decimal percentages and ratios are exact: `'0.1%'` is `1/1000`, `'1.5:2'` is `3/4`.
- `fraction(Infinity)` throws a `FractionError` instead of overflowing the call stack.
- Results are never negative zero.
- `toSkew()` only emits `bevelled` MathML in browsers that actually draw it; the previous check passed in every browser.
- The `toSkew()` fallback `<span>` has `role="img"`, so its `aria-label` is announced.
- The published package no longer contains declaration files for the test suite.

### Added
- `FractionError` and the `InputType` type are exported.
- New accepted spellings: `'1/-2'`, `'+1/2'`, `'.5'`, `'5.'`, `'1e-3'`, `'1 / 2'`, and mixed numbers with more than one space.
- `evaluate()` accepts `×`, `÷` and `−`.

### Changed
- Arithmetic and `isEqual()` are computed exactly. An operation whose result cannot fit within `Number.MAX_SAFE_INTEGER` now throws a `FractionError` instead of returning a rounded fraction.
- Every failure throws `FractionError`; the constructor and output methods previously threw a plain `Error`. `FractionError` extends `Error`, so existing `catch` blocks keep working.
- Input the library used to accept loosely now throws:
  - `fraction('3', 4)` — a denominator alongside a string was ignored
  - integers beyond `Number.MAX_SAFE_INTEGER`, and values below about 10^-15
  - malformed ratios and percentages such as `'1:2:3'`, `':3'` and `'5abc%'`
  - unrecognised characters in `evaluate()`, which were skipped
- Decimal strings with up to 15 significant digits are read literally, so `'0.333333333333333'` (15 threes) is no longer `1/3`. Strings with 16 or more digits still are.
- The message for division by zero changed to `Cannot divide <value> by zero`.

## Earlier versions

Releases before 2.5.0 are described by the [commit history](https://github.com/waiz3ple/fractionability/commits/main).
