// Rates and the simulator math. This file runs in two places: during the build
// (to write the HTML with the values already in it) and in the browser (the live
// simulator). The math therefore exists only once, and both sides always agree.
import rates from '../data/rates.json';

// Build only: stop with a clear message if data/rates.json is inconsistent.
// import.meta.env.SSR is false in the browser, so this block never ships in the site's JS.
if (import.meta.env.SSR) {
  const fail = msg => { throw new Error('src/data/rates.json: ' + msg); };
  const limits = rates.foodAndMeal.map(t => t.upToBrl);
  const last = limits.at(-1), previous = limits.slice(0, -1);
  if (last !== null || previous.includes(null)) fail('only the last tier may have "upToBrl": null.');
  if (previous.some((v, i) => i > 0 && v <= previous[i - 1])) fail('tier limits must increase, with no repeats.');
  const all = [...rates.foodAndMeal.map(t => t.rate), rates.otherBenefits, rates.creditCard];
  for (const r of all) if (!(r > 0 && r < 100)) fail(`rate ${r} must be between 0 and 100.`);
}

// Food/meal tiers: upper limit in cents (inclusive) and rate in %.
// The JSON stores the limit in reais, and the last tier uses null for "no limit".
export const TIERS = rates.foodAndMeal.map(t => ({ max: t.upToBrl === null ? Infinity : t.upToBrl * 100, rate: t.rate }));
export const OTHER_RATE = rates.otherBenefits;
export const CREDIT_RATE = rates.creditCard;

export const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Accepts "2500", "2.500", "2.500,00", "2500,5" and "R$ 2.500,00".
export function parseAmount(text) {
  let v = text.trim().replace(/R\$\s*/g, '').replace(/\s/g, '');
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
  return /^\d+(\.\d{0,2})?$/.test(v) ? Number(v) : NaN;
}

const tierIndex = cents => TIERS.findIndex(t => cents <= t.max);
// type: 'food' (food/meal tiers), 'other' (other benefits) or 'credit' (credit card).
const rateFor = (cents, type) => {
  if (type === 'other') return OTHER_RATE;
  if (type === 'credit') return CREDIT_RATE;
  return TIERS[tierIndex(cents)].rate;
};

export function quote(cents, type) {
  const rate = rateFor(cents, type), fee = Math.round(cents * rate / 100);
  return { gross: cents, fee, net: cents - fee, rate };
}

// Shows how much more reaches the next tier: the "together pays more" promise, in numbers.
export function hintFor(cents, type) {
  if (type === 'other') return '';
  const i = tierIndex(cents);
  if (i === TIERS.length - 1) return 'Você já tem a menor taxa.';
  return 'Com mais ' + money(TIERS[i].max + 1 - cents) + ', a taxa cai para ' + TIERS[i + 1].rate + '%.';
}
