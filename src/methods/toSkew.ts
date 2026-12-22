import Fraction from "../core/Fraction";
import { getAriaLabel } from "../helper/getAriaLabel";
import { isNegative } from "../helper/isNegative";

export function toSkew(fraction: Fraction): string {
  let numerator = fraction.getNumerator;
  let denominator = fraction.getDenominator;

    const isNegativeFraction = isNegative(numerator, denominator);

  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }

  // Absolute values for calculation
  const absNumerator = Math.abs(numerator);
  const absDenominator = Math.abs(denominator);

  // Case 1: Whole number (denominator = 1)
  if (absDenominator === 1) {
    const value = absNumerator;
    return ` <math aria-label="${getAriaLabel(fraction)}">
            <mn>${isNegativeFraction ? '-' : ''}${value}</mn>
          </math>`;
  }

  // Case 2: Mixed number or improper fraction (convert to mixed form for accessibility)
  const whole = Math.floor(absNumerator / absDenominator);
  const remainder = absNumerator % absDenominator;

  if (whole > 0 && remainder > 0) {
    return supportsBevelled()
      ? `<math aria-label="${getAriaLabel(fraction)}">
           ${isNegativeFraction ? '<mo>-</mo>' : ''}
           <mn>${whole}</mn>
           <mfrac bevelled="true">
             <mn>${remainder}</mn>
             <mn>${absDenominator}</mn>
           </mfrac>
         </math>`
      : `<span role="img" aria-label="${getAriaLabel(fraction)}">
           ${isNegativeFraction ? '-' : ''}${whole}&nbsp;${remainder}&frasl;${absDenominator}
         </span>`;
  } else if (whole > 0 && remainder === 0) {
    // Improper fraction simplifies to whole number
    return `<math aria-label="${getAriaLabel(fraction)}">
              <mn>${isNegativeFraction ? -whole : whole}</mn>
            </math>`;
  }

  // Case 3: Proper fraction or zero
  return supportsBevelled()
    ? `<math aria-label="${getAriaLabel(fraction)}">
         ${isNegativeFraction && absNumerator !== 0 ? '<mo>-</mo>' : ''}
         <mfrac bevelled="true">
           <mn>${absNumerator}</mn>
           <mn>${absDenominator}</mn>
         </mfrac>
       </math>`
    : `<span role="img" aria-label="${getAriaLabel(fraction)}">
         ${isNegativeFraction && absNumerator !== 0 ? '-' : ''}${absNumerator}&frasl;${absDenominator}
       </span>`;
}

let bevelledSupport: boolean | undefined;

/**
 * Whether this browser actually draws `<mfrac bevelled="true">` as a slanted fraction.
 * The attribute is not part of MathML Core, so some browsers accept it and still
 * draw a stacked fraction. A bevelled fraction sets its parts side by side, so it
 * is wider than the stacked one: measure both and compare.
 * The answer is cached after the first successful measurement.
 */
export function supportsBevelled(): boolean {
  if (bevelledSupport !== undefined) return bevelledSupport;
  // Nothing to measure outside a browser, or before <body> exists; ask again later.
  if (typeof document === 'undefined' || !document.body) return false;

  let container: HTMLElement | undefined;
  try {
    const mathmlNS = "http://www.w3.org/1998/Math/MathML";
    const buildFraction = (bevelled: boolean): Element => {
      const math = document.createElementNS(mathmlNS, "math");
      const mfrac = document.createElementNS(mathmlNS, "mfrac");
      if (bevelled) mfrac.setAttribute("bevelled", "true");
      for (const digit of ["1", "2"]) {
        const mn = document.createElementNS(mathmlNS, "mn");
        mn.textContent = digit;
        mfrac.appendChild(mn);
      }
      math.appendChild(mfrac);
      return mfrac;
    };

    container = document.createElement("div");
    container.setAttribute("aria-hidden", "true");
    container.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none";
    const stacked = buildFraction(false);
    const bevelled = buildFraction(true);
    container.appendChild(stacked.parentNode!);
    container.appendChild(bevelled.parentNode!);
    document.body.appendChild(container);

    const stackedWidth = stacked.getBoundingClientRect().width;
    const bevelledWidth = bevelled.getBoundingClientRect().width;
    bevelledSupport = stackedWidth > 0 && bevelledWidth > stackedWidth;
  } catch (e) {
    bevelledSupport = false;
  } finally {
    container?.remove();
  }
  return bevelledSupport;
}
