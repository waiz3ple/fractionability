import { FractionError } from '../src/core/errors';
import { parseInput } from '../src/helper/parseInput';

describe('parseInput', () => {
  // Positive input tests
  test('parses positive percentages correctly', () => {
    expect(parseInput('50%')).toEqual({ numerator: 50, denominator: 100 });
    expect(parseInput('25%')).toEqual({ numerator: 25, denominator: 100 });
  });

  test('parses positive ratios correctly', () => {
    expect(parseInput('2:3')).toEqual({ numerator: 2, denominator: 3 });
    expect(parseInput('1:4')).toEqual({ numerator: 1, denominator: 4 });
  });

  test('parses positive whole numbers correctly', () => {
    expect(parseInput('5')).toEqual({ numerator: 5, denominator: 1 });
    expect(parseInput(42)).toEqual({ numerator: 42, denominator: 1 });
  });

  test('parses positive fractions correctly', () => {
    expect(parseInput('2/3')).toEqual({ numerator: 2, denominator: 3 });
    expect(parseInput('1/2')).toEqual({ numerator: 1, denominator: 2 });
  });

  test('parses positive mixed numbers correctly', () => {
    expect(parseInput('1 1/2')).toEqual({ numerator: 3, denominator: 2 });
    expect(parseInput('2 3/4')).toEqual({ numerator: 11, denominator: 4 });
  });

  test('parses positive decimals correctly', () => {
    expect(parseInput('0.5')).toEqual({ numerator: 1, denominator: 2 });
    expect(parseInput(0.25)).toEqual({ numerator: 1, denominator: 4 });
    expect(parseInput('0.2500')).toEqual({ numerator: 1, denominator: 4 });
    expect(parseInput(0.1875)).toEqual({ numerator: 3, denominator: 16 });
    expect(parseInput(0.3333333333333333)).toEqual({ numerator: 1, denominator: 3 });
    expect(parseInput(0.14285714285714285)).toEqual({ numerator: 1, denominator: 7 });
    expect(parseInput(Math.PI)).toEqual({ numerator: 80143857, denominator: 25510582 });
  });

  test('parses terminating decimals with larger magnitudes exactly', () => {
    expect(parseInput('62.008')).toEqual({ numerator: 7751, denominator: 125 });
    expect(parseInput(62.008)).toEqual({ numerator: 7751, denominator: 125 });
    expect(parseInput('98.153')).toEqual({ numerator: 98153, denominator: 1000 });
    expect(parseInput(98.153)).toEqual({ numerator: 98153, denominator: 1000 });
    expect(parseInput('12.34')).toEqual({ numerator: 617, denominator: 50 });
    expect(parseInput(123456.789)).toEqual({ numerator: 123456789, denominator: 1000 });
    expect(parseInput(-62.008)).toEqual({ numerator: -7751, denominator: 125 });
    expect(parseInput('-98.153')).toEqual({ numerator: -98153, denominator: 1000 });
    expect(parseInput(5.333333333333333)).toEqual({ numerator: 16, denominator: 3 });
  });

  test('reads decimal strings with many significant digits from their digits', () => {
    expect(parseInput('79467484.9793')).toEqual({ numerator: 794674849793, denominator: 10000 });
    expect(parseInput('-165830.695331')).toEqual({ numerator: -165830695331, denominator: 1000000 });
    expect(parseInput('0.3333333333333333')).toEqual({ numerator: 1, denominator: 3 });
  });

  // Negative input tests
  test('parses negative percentages correctly', () => {
    expect(parseInput('-50%')).toEqual({ numerator: -50, denominator: 100 });
    expect(parseInput('-25%')).toEqual({ numerator: -25, denominator: 100 });
  });

  test('parses negative ratios correctly', () => {
    expect(parseInput('-2:3')).toEqual({ numerator: -2, denominator: 3 });
    expect(parseInput('-1:4')).toEqual({ numerator: -1, denominator: 4 });
  });

  test('parses negative whole numbers correctly', () => {
    expect(parseInput('-5')).toEqual({ numerator: -5, denominator: 1 });
    expect(parseInput(-42)).toEqual({ numerator: -42, denominator: 1 });
  });

  test('parses negative fractions correctly', () => {
    expect(parseInput('-2/3')).toEqual({ numerator: -2, denominator: 3 });
    expect(parseInput('-1/2')).toEqual({ numerator: -1, denominator: 2 });
  });

  test('parses negative mixed numbers correctly', () => {
    expect(parseInput('-1 1/2')).toEqual({ numerator: -3, denominator: 2 });
    expect(parseInput('-2 3/4')).toEqual({ numerator: -11, denominator: 4 });
  });

  test('parses negative decimals correctly', () => {
    expect(parseInput('-0.5')).toEqual({ numerator: -1, denominator: 2 });
    expect(parseInput(-0.25)).toEqual({ numerator: -1, denominator: 4 });
    expect(parseInput('-0.2500')).toEqual({ numerator: -1, denominator: 4 });
    expect(parseInput(-0.1875)).toEqual({ numerator: -3, denominator: 16 });
    expect(parseInput(-0.3333333333333333)).toEqual({ numerator: -1, denominator: 3 });
    expect(parseInput(-0.14285714285714285)).toEqual({ numerator: -1, denominator: 7 });
    expect(parseInput(-Math.PI)).toEqual({ numerator: -80143857, denominator: 25510582 });
  });
  
  // Edge cases
  test('handles zero correctly', () => {
    expect(parseInput('0')).toEqual({ numerator: 0, denominator: 1 });
    expect(parseInput(0)).toEqual({ numerator: 0, denominator: 1 });
    expect(parseInput('0%')).toEqual({ numerator: 0, denominator: 100 });
  });

  // Error cases
  test('throws error for invalid inputs', () => {
    expect(() => parseInput('abc')).toThrow(FractionError);
    expect(() => parseInput('1/0')).toThrow(FractionError);
    expect(() => parseInput('1 1/0')).toThrow(FractionError);
    expect(() => parseInput('2:0')).toThrow(FractionError);
    expect(() => parseInput('')).toThrow(FractionError);
    expect(() => parseInput(null as any)).toThrow(FractionError);
    expect(() => parseInput(undefined as any)).toThrow(FractionError);
  });
});
