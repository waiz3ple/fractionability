# Fractionability

![Fractionability Logo](https://raw.githubusercontent.com/waiz3ple/fractionability/main/src/assets/fraction-ability-logo-text-border.png)

[![npm version](https://img.shields.io/npm/v/fractionability)](https://www.npmjs.com/package/fractionability)
[![license](https://img.shields.io/npm/l/fractionability)](https://github.com/waiz3ple/fractionability/blob/main/LICENSE.md)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/fractionability)](https://bundlephobia.com/package/fractionability)

**A lightweight, accessible JavaScript library for fraction manipulation and display**

**Fractionability** transforms decimals, strings, mixed numbers, percentages, and ratios into simplified, screen-reader-friendly fractions with ease. Featuring MathML support, exact arithmetic, and a fluid API, it’s the ultimate tool for building inclusive web applications perfect for educational tools, recipe apps, financial calculators, and beyond.

---

## Why I made it

I saw how plain linear fractions like `1/2` or `3 1/2` confuse screen readers, excluding visually impaired users. **Fractionability** bridges this gap with:

- **Effortless Conversion:** Turns diverse inputs into consistent fraction objects.
- **Accessibility Focus:** Delivers MathML with natural `aria-labels` for screen readers.
- **Developer-Friendly API:** Supports chaining and standalone functions for versatility.
- **Real-World Utility:** Streamlines tasks like recipe scaling and bill splitting.

> **Note:** Designed for fraction handling and display, not complex equation solving. Pair with MathML or specialized libraries for advanced math.

---

## Features

- **Input Parsing:** Convert decimals (`0.75` → `3/4`), strings (`'3/4'`), mixed numbers (`'1 1/2'`), percentages (`'50%'`), and ratios (`'2:3'`) into fractions.
- **Auto-Simplification:** Instantly reduces fractions (e.g., `'4/8'` → `'1/2'`).
- **Exact Arithmetic:** Add, subtract, multiply, and divide without rounding.
- **Comparisons:** Check equality and proper/improper status.
- **Output Options:** Render as decimals, mixed numbers, strings, or MathML.
- **Chainable API:** Fluent method chaining (e.g., `fraction('2/3').add('1/2')`).
- **Expression Evaluation:** Compute expressions like `'(1/2 + 1/3) * 3/4'`.
- **Accessibility:** MathML with clear, screen-reader-ready labels.
- **TypeScript:** Type definitions ship with the package.

---

## Installation

### Via npm
```bash
npm install fractionability
```

### Via Yarn
```bash
yarn add fractionability
```

### Via Alias (Shorthand)
Install the package under the shorter name `f13y` and import from that instead:
```bash
npm install f13y@npm:fractionability
```

### Manual Setup
```bash
git clone https://github.com/waiz3ple/fractionability.git
cd fractionability
npm install
npm run build
```

---

## Getting Started

### ES Modules (ESM)
```javascript
import { fraction, evaluate, isProper, isEqual } from 'fractionability';
// Or, if you installed the alias
import { fraction, evaluate, isProper, isEqual } from 'f13y';
```

### CommonJS (CJS)
```javascript
const { fraction, evaluate, isProper, isEqual } = require('fractionability');
// Or, if you installed the alias
const { fraction, evaluate, isProper, isEqual } = require('f13y');
```

### TypeScript
```typescript
import Fraction, { fraction, FractionError, type InputType } from 'fractionability';

const half: Fraction = fraction('1/2');
const double = (value: InputType): Fraction => fraction('2').multiply(value);
```

> **Tip:** Works seamlessly with both ESM and CJS—pick your style!

---

## Usage Examples

The examples below share one import:
```javascript
const { fraction, add, subtract, multiply, divide, evaluate, isEqual, isProper } = require('fractionability');
```

### Creating Fractions
```javascript
fraction('3/4').toString();      // '3/4'
fraction(0.5).toString();        // '1/2'
fraction('-1 1/2').toString();   // '-3/2'
fraction('50%').toString();      // '1/2'
fraction('2:3').toString();      // '2/3'
fraction(6, 8).toString();       // '3/4'  (numerator, denominator)

const half = fraction('4/8');
half.getNumerator;               // 1
half.getDenominator;             // 2
```

### Arithmetic
```javascript
fraction('2/3').add('1/2').toString();   // '7/6'
add('5/6', '1/3').toString();            // '7/6'
divide(1, -8).toString();                // '-1/8'
```

### Chaining
```javascript
fraction('7/3').multiply(2).toMixedNumber();   // '4 2/3'
```

### Comparisons
```javascript
isEqual('1/2', '2/4');   // true
isEqual(0.75, '3/4');    // true
isProper('3/4');         // true
isProper('5/4');         // false
```

### Expressions
```javascript
evaluate('1/2 + 1/3').toString();           // '5/6'
evaluate('(1/2 + 1/3) * 3/4').toString();   // '5/8'
evaluate('1 1/2 - 50%').toString();         // '1'
evaluate('-(1/2) * 4').toString();          // '-2'
```

### MathML Output
The returned strings are indented across several lines; the comments below show them with the whitespace trimmed.
```javascript
fraction('-5/2').toStack();
// <math aria-label="negative 2 and 1 over 2"><mo>-</mo><mn>2</mn><mfrac><mn>1</mn><mn>2</mn></mfrac></math>

fraction('3/4').toMathML();   // same as toStack(), kept for backward compatibility
// <math aria-label="3 over 4"><mfrac><mn>3</mn><mn>4</mn></mfrac></math>

fraction('3/4').toSkew();
// Where the browser draws bevelled fractions:
// <math aria-label="3 over 4"><mfrac bevelled="true"><mn>3</mn><mn>4</mn></mfrac></math>
// Everywhere else, including Node:
// <span role="img" aria-label="3 over 4">3&frasl;4</span>
```

### Rendering in a Page
The output is markup, so insert it as HTML rather than as text:
```javascript
document.querySelector('#amount').innerHTML = fraction('7/3').toStack();
```
The markup is built only from the fraction's own numbers, so it is safe to insert even when the fraction came from user input.

---

## Real-World Scenarios

### Recipe Scaling
**Goal:** Triple `1/3` cup of flour for a larger batch.
```javascript
const flour = fraction('1/3');
multiply(flour, 3).toString(); // '1'
```

### Bill Splitting
**Goal:** Divide a $150 bill in a `2:3` ratio.
```javascript
const total = 150;
const share1 = multiply(total, fraction('2/5')); // 2/(2+3)
const share2 = subtract(total, share1);
console.log(share1.toString(), share2.toString()); // '60', '90'
```

### Educational Tool
**Goal:** Visualize `7/3` for a lesson.
```javascript
const frac = fraction('7/3');
frac.toMixedNumber(); // '2 1/3'
frac.toStack();
// <math aria-label="2 and 1 over 3"><mn>2</mn><mfrac><mn>1</mn><mn>3</mn></mfrac></math>
```

### Construction Project
**Goal:** Sum `1 3/4` and `2 1/2` feet.
```javascript
add('1 3/4', '2 1/2').toMixedNumber(); // '4 1/4'
```

### Interest Calculation
**Goal:** Compute 7% interest on $500.
```javascript
multiply(500, fraction('7%')).toDecimal(); // 35
```

---

## API Highlights

### Standalone Functions
- `fraction(value)` / `fraction(numerator, denominator)`: Creates a `Fraction` instance.
- `add(f1, f2)`: Adds two fractions.
- `subtract(f1, f2)`: Subtracts fractions.
- `multiply(f1, f2)`: Multiplies fractions.
- `divide(f1, f2)`: Divides fractions.
- `evaluate(expression)`: Evaluates fraction expressions (e.g., `'1/2 + 1/3'`).
- `isEqual(f1, f2)`: Checks fraction equality.
- `isProper(fraction)`: Tests if a fraction is proper.
- `FractionError`: The error class thrown for invalid input, division by zero, and results too large to hold exactly.

The default export is the `Fraction` class itself; `new Fraction('3/4')` and `fraction('3/4')` are equivalent.

### Chainable Methods
- `.add(value)`: Adds a fraction.
- `.subtract(value)`: Subtracts a fraction.
- `.multiply(value)`: Multiplies by a fraction.
- `.divide(value)`: Divides by a fraction.
- `.getNumerator` / `.getDenominator`: The simplified parts, as properties. The denominator is always positive.
- `.toString()`: Returns a fraction string (e.g., `'3/4'`).
- `.toMixedNumber()`: Returns a mixed number (e.g., `'1 2/3'`).
- `.toDecimal()`: Returns a decimal value.
- `.toStack()`: Returns vertical MathML for accessible display (e.g., `<math aria-label="3 over 4"><mfrac><mn>3</mn><mn>4</mn></mfrac></math>`).
- `.toMathML()`: Returns standard MathML (for backward compatibility, same as `toStack()`).
- `.toSkew()`: Returns a slanted, diagonal fraction: MathML with `bevelled="true"` where the browser actually draws it, otherwise an accessible `<span role="img" aria-label="…">` fallback.

### Accepted Input
- Whole numbers and decimals: `2`, `0.75`, `'.5'`, `'1e-3'`
- Fractions and mixed numbers: `'3/4'`, `'1/-2'`, `'1 1/2'`
- Percentages and ratios: `'12.5%'`, `'2:3'`
- A leading `+` or `-` and surrounding spaces are allowed.

### Expressions
`evaluate()` supports `+ - * /` (also `:`, `×`, `÷`), parentheses, and a leading minus (`'-(1/2)'`). A fraction written without spaces is one operand, so `'3/4 / 1/2'` is `3/2`; a longer chain such as `'1/2/3/4'` divides left to right (`1/24`). Anything it cannot read throws a `FractionError` rather than being skipped.

### Errors
Every failure throws a `FractionError`:
```javascript
const { fraction, FractionError } = require('fractionability');

try {
  fraction('abc');
} catch (error) {
  if (error instanceof FractionError) console.log(error.message); // 'Invalid input format: abc'
}
```

---

## Limitations

- **Safe integers only.** Numerators and denominators must fit within `Number.MAX_SAFE_INTEGER` (about 9 × 10^15). Arithmetic is exact, and an operation whose result would not fit throws a `FractionError` instead of returning a rounded fraction.
- **Very small values.** Numbers below roughly 10^-15 cannot be held as an exact fraction and throw.
- **Decimal strings are literal.** `'62.008'` is `7751/125` and `'0.333'` is `333/1000`. Only strings with more than 15 significant digits are matched to a simpler fraction (`'0.3333333333333333'` → `1/3`).
- **Numbers are a best reading.** A JavaScript number cannot say whether it was typed as a decimal or computed by a division, so `1 / 3` becomes `1/3` and `62.008` becomes `7751/125`. For values with 14 or more significant digits the reading can occasionally differ from what you intended; pass a string when the exact digits matter.
- **Not an equation solver.** `evaluate()` handles arithmetic on fractions, with no variables, powers, or functions.

---

## React Integration

### Accessible Fraction
```javascript
import React from 'react';
import { fraction } from 'fractionability';

const AccessibleFraction = ({ value }) => (
  <span dangerouslySetInnerHTML={{ __html: fraction(value).toStack() }} />
);

// <AccessibleFraction value="7/3" /> → a stacked 2⅓ that screen readers announce as "2 and 1 over 3"
```

### Recipe Scaler
```javascript
import React from 'react';
import { fraction } from 'fractionability';

const RecipeScaler = ({ amount, servings }) => {
  const scaled = fraction(amount).multiply(servings);
  return (
    <p>
      Scaled: <span dangerouslySetInnerHTML={{ __html: scaled.toStack() }} /> cups
    </p>
  );
};

// <RecipeScaler amount="2/3" servings={4} /> → "Scaled: 2⅔ cups"
```

### Financial Widget
```javascript
import React from 'react';
import { fraction, multiply } from 'fractionability';

const InterestWidget = ({ principal, rate }) => {
  const interest = multiply(principal, fraction(rate)).toDecimal();
  return <p>Interest: ${interest.toFixed(2)}</p>;
};

// <InterestWidget principal={1000} rate="5%" /> → "Interest: $50.00"
```

---

## Accessibility Matters

Fractionability ensures inclusivity with:
- **MathML Output:** Descriptive `aria-labels` (e.g., "2 and 1 over 3" for `7/3`, "negative 1 over 2" for `-1/2`).
- **Normalized Fractions:** Clear, simplified representations for all users.

A simple fraction like `3/4` becomes:
![Proper Fraction](https://raw.githubusercontent.com/waiz3ple/fractionability/main/src/assets/stack.png)  
And `7/3` becomes:
![Mixed Fraction](https://raw.githubusercontent.com/waiz3ple/fractionability/main/src/assets/mix.png)

---

## Contributing

Help us enhance accessibility:
1. Fork the repository: [github.com/waiz3ple/fractionability](https://github.com/waiz3ple/fractionability)
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push and submit a pull request.

#### For Contributors: Build and Test

To contribute effectively, you may need to build and test the library locally. These steps are optional and intended for contributors:

##### Build the Library
Generate the distributable files (`dist/index.js`, `dist/index.cjs`, `dist/index.d.ts`):
```bash
npm run build
```
> **Note:** Ensure dependencies are installed (`npm install`) before building.

##### Run Unit Tests
Verify your changes with our comprehensive test suite:
```bash
npm run test
```
> **Tip:** Use `npm run test:watch` for continuous testing during development.

##### Run Manual Test
Test the build manually:
```bash
node usage.js
```

---

## Changelog

See [CHANGELOG.md](https://github.com/waiz3ple/fractionability/blob/main/CHANGELOG.md) for what changed in each release.

---

## License

[MIT License](https://github.com/waiz3ple/fractionability/blob/main/LICENSE.md)

---

## Support

Questions or issues? Visit [GitHub Issues](https://github.com/waiz3ple/fractionability/issues).

---

**Unlock inclusive fraction handling with Fractionability.**
