import Fraction, { add, divide, evaluate, fraction, FractionError, isEqual, multiply, subtract } from '../src/index';
import { gcd } from '../src/helper/gcd';
import { isNegative } from '../src/helper/isNegative';
import { parseInput } from '../src/helper/parseInput';

describe('parseInput: percentages and ratios', () => {
  test('parses decimal percentages exactly', () => {
    expect(fraction('0.1%').toString()).toBe('1/1000');
    expect(fraction('33.3%').toString()).toBe('333/1000');
    expect(fraction('12.5%').toString()).toBe('1/8');
    expect(fraction('-12.5%').toString()).toBe('-1/8');
    expect(add('12.5%', 1).toString()).toBe('9/8');
  });

  test('rejects malformed percentages', () => {
    expect(() => parseInput('5abc%')).toThrow(FractionError);
    expect(() => parseInput('%')).toThrow(FractionError);
    expect(() => parseInput('1/2%')).toThrow(FractionError);
  });

  test('parses decimal and signed ratios', () => {
    expect(fraction('1.5:2').toString()).toBe('3/4');
    expect(parseInput('2:-3')).toEqual({ numerator: -2, denominator: 3 });
    expect(parseInput('-2:-3')).toEqual({ numerator: 2, denominator: 3 });
  });

  test('rejects malformed ratios', () => {
    expect(() => parseInput('1:2:3')).toThrow(FractionError);
    expect(() => parseInput(':3')).toThrow(FractionError);
    expect(() => parseInput('2:')).toThrow(FractionError);
    expect(() => parseInput('a:2')).toThrow(FractionError);
  });
});

describe('parseInput: accepted spellings', () => {
  test.each([
    ['1/-2', -1, 2],
    ['-1/-2', 1, 2],
    ['+1/2', 1, 2],
    ['.5', 1, 2],
    ['-.5', -1, 2],
    ['5.', 5, 1],
    ['1e-3', 1, 1000],
    ['2.5e2', 250, 1],
    ['1 / 2', 1, 2],
    ['1  1/2', 3, 2],
    ['  3/4  ', 3, 4],
    ['007', 7, 1],
  ])('parses %p', (input, numerator, denominator) => {
    expect(parseInput(input)).toEqual({ numerator, denominator });
  });

  test.each(['1/2/3', '1.2.3', '--1', '1/', '/2', '.', 'e5', '1 2', '1,5'])('rejects %p', input => {
    expect(() => parseInput(input)).toThrow(FractionError);
  });

  test('rejects values that are not strings or numbers', () => {
    expect(() => parseInput([1] as any)).toThrow(FractionError);
    expect(() => parseInput(true as any)).toThrow(FractionError);
    expect(() => parseInput({} as any)).toThrow(FractionError);
  });
});

describe('parseInput: numbers', () => {
  test('rejects non-finite numbers instead of overflowing the stack', () => {
    expect(() => fraction(Infinity)).toThrow(FractionError);
    expect(() => fraction(-Infinity)).toThrow(FractionError);
    expect(() => fraction(NaN)).toThrow(FractionError);
  });

  test('rejects values too small or too large to hold exactly', () => {
    expect(() => fraction(1e-20)).toThrow(/too small/);
    expect(() => fraction('0.00000000000000000001')).toThrow(/too small/);
    expect(() => fraction(1e21)).toThrow(/too large/);
    expect(() => fraction('99999999999999999999')).toThrow(/too large/);
    expect(() => fraction('9007199254740993/9007199254740992')).toThrow(/too large/);
    expect(fraction('9007199254740991').toString()).toBe('9007199254740991');
  });

  test('keeps the digits of small numbers', () => {
    expect(parseInput(1e-7)).toEqual({ numerator: 1, denominator: 10000000 });
    expect(parseInput(1.5e-10)).toEqual({ numerator: 3, denominator: 20000000000 });
    expect(parseInput('0.000012345678')).toEqual({ numerator: 6172839, denominator: 500000000000 });
  });

  test('reads numbers with many significant digits as written', () => {
    expect(parseInput(79467484.9793)).toEqual({ numerator: 794674849793, denominator: 10000 });
    expect(parseInput(-165830.695331)).toEqual({ numerator: -165830695331, denominator: 1000000 });
  });

  test('recovers simple fractions from computed doubles', () => {
    expect(parseInput(456145 / 798)).toEqual({ numerator: 456145, denominator: 798 });
    expect(parseInput(100 / 3)).toEqual({ numerator: 100, denominator: 3 });
    expect(parseInput(2 / 3)).toEqual({ numerator: 2, denominator: 3 });
    expect(parseInput(22 / 7)).toEqual({ numerator: 22, denominator: 7 });
    expect(parseInput(0.1 + 0.2)).toEqual({ numerator: 3, denominator: 10 });
  });

  test('never produces negative zero', () => {
    expect(Object.is(fraction(-0).getNumerator, 0)).toBe(true);
    expect(Object.is(fraction('-0').getNumerator, 0)).toBe(true);
    expect(Object.is(multiply(0, -5).toDecimal(), 0)).toBe(true);
    expect(Object.is(new Fraction(0, -5).getNumerator, 0)).toBe(true);
  });
});

describe('Fraction constructor', () => {
  test('throws FractionError for every invalid pair', () => {
    expect(() => fraction(3, 0)).toThrow(FractionError);
    expect(() => fraction(1.5, 2)).toThrow(FractionError);
    expect(() => fraction(1, 2.5)).toThrow(FractionError);
    expect(() => fraction(2 ** 60, 3)).toThrow(FractionError);
  });

  test('refuses a denominator alongside a string instead of ignoring it', () => {
    expect(() => fraction('3', 4)).toThrow(FractionError);
  });
});

describe('exact arithmetic', () => {
  test('large intermediate products that reduce to a safe result are exact', () => {
    // 94906267 * 94906291 exceeds 2^53, but the sum reduces
    expect(add('1/94906267', '-1/94906267').toString()).toBe('0');
    expect(multiply('94906267/94906291', '94906291/94906267').toString()).toBe('1');
    expect(subtract('3000000019/3000000023', '3000000019/3000000023').toString()).toBe('0');
    expect(divide('94906267/3', '94906267/6').toString()).toBe('2');
  });

  test('throws instead of returning a rounded result', () => {
    expect(() => add('1/94906267', '1/94906291')).toThrow(/too large/);
    expect(() => multiply('123456789/987654321', '987654323/123456791')).toThrow(FractionError);
  });

  test('compares large fractions exactly', () => {
    expect(isEqual('9007199254740991/9007199254740990', '9007199254740990/9007199254740989')).toBe(false);
    expect(isEqual('4503599627370495/9007199254740990', '1/2')).toBe(true);
  });

  test('divide by zero throws FractionError', () => {
    expect(() => divide('3/5', 0)).toThrow(FractionError);
    expect(() => fraction('1/2').divide('0/4')).toThrow(FractionError);
  });
});

describe('helpers', () => {
  test('gcd is non-negative and rejects non-finite input', () => {
    expect(gcd(-48, -18)).toBe(6);
    expect(gcd(0, -5)).toBe(5);
    expect(() => gcd(Infinity, 1)).toThrow(FractionError);
    expect(() => gcd(NaN, 1)).toThrow(FractionError);
  });

  test('isNegative follows the sign of the value', () => {
    expect(isNegative(-1, 2)).toBe(true);
    expect(isNegative(1, -2)).toBe(true);
    expect(isNegative(-3, -2)).toBe(false);
    expect(isNegative(-1, -2)).toBe(false);
    expect(isNegative(0, -2)).toBe(false);
  });
});

describe('evaluate: operators', () => {
  test.each([
    ['3-1', '2'],
    ['1/2-1/3', '1/6'],
    ['4 -1', '3'],
    ['2 - -3', '5'],
    ['2*-3', '-6'],
    ['-(1/2)', '-1/2'],
    ['-(1/2 + 1/3) * 6', '-5'],
    ['+3 - 1', '2'],
    ['-1 1/2 + 2', '1/2'],
    ['10 - 2 - 3', '5'],
    ['2 + 3 * 4', '14'],
    ['(2 + 3) * 4', '20'],
    ['((1/2))', '1/2'],
    ['2 × 3 ÷ 4', '3/2'],
    ['5 − 2', '3'],
  ])('%p = %p', (expression, expected) => {
    expect(evaluate(expression).toString()).toBe(expected);
  });

  test('chained division runs left to right', () => {
    expect(evaluate('1/2/3/4').toString()).toBe('1/24');
    expect(evaluate('12/3/4/5').toString()).toBe('1/5');
    expect(evaluate('8/4/2').toString()).toBe('1');
    expect(evaluate('1 / 2 / 3 / 4').toString()).toBe('1/24');
  });

  test('a lone a/b is still a single operand', () => {
    expect(evaluate('3/4 / 1/2').toString()).toBe('3/2');
    expect(evaluate('3 * 1/6').toString()).toBe('1/2');
    expect(evaluate('1 1/2 * 2').toString()).toBe('3');
  });
});

describe('evaluate: operands', () => {
  test('understands percentages and decimals', () => {
    expect(evaluate('50% * 4').toString()).toBe('2');
    expect(evaluate('12.5% + 1').toString()).toBe('9/8');
    expect(evaluate('.5 + 1').toString()).toBe('3/2');
    expect(evaluate('5. + 1').toString()).toBe('6');
    expect(evaluate('1/2.5').toString()).toBe('2/5');
  });

  test.each(['abc 5', '5$', '2 x 3', '2^3', '1,5 + 1', '(1+2)(3)', '1 2', '(1/2', '1/2)', '()', '', '   ', '1/2 +', '* 3', '1/0 + 1', '2 / (1 - 1)'])(
    'rejects %p',
    expression => {
      expect(() => evaluate(expression)).toThrow(FractionError);
      expect(() => evaluate(expression)).toThrow('Error evaluating expression');
    }
  );

  test('rejects non-string input', () => {
    expect(() => evaluate(5 as any)).toThrow(FractionError);
    expect(() => evaluate(null as any)).toThrow(FractionError);
  });
});
