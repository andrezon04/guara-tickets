// Simulator ticket. The math and the rates come from src/lib/rates.js, the same code the
// build uses to show the initial result; this file only connects it to the page.
import { money, parseAmount, quote, hintFor } from '../lib/rates.js';
import { whatsapp } from '../lib/contact.js';

const $ = id => document.getElementById(id);
const amount = $('amount');
if (amount) start();

function start() {
  const radios = [...document.querySelectorAll('input[name="category"]')];
  const tiers = $('tiers');
  const category = () => radios.find(r => r.checked).value;

  function markTier(rate) {
    tiers.querySelectorAll('li').forEach(li => {
      const on = Number(li.dataset.tier) === rate;
      li.classList.toggle('is-on', on);
      if (on) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
    });
  }

  function calculate() {
    const type = category(), value = parseAmount(amount.value);
    const valid = Number.isFinite(value) && value >= 0.01 && value <= 10000000;
    amount.setAttribute('aria-invalid', String(!valid));
    tiers.hidden = type === 'other';
    if (!valid) {
      $('net').textContent = '—';
      $('fee').textContent = 'Digite um valor, por exemplo 1.500,00.';
      $('hint').textContent = '';
      markTier(0);
      $('sim-link').href = whatsapp();
      return;
    }
    const q = quote(Math.round(value * 100), type);
    $('net').textContent = money(q.net);
    $('fee').textContent = 'Taxa de ' + q.rate + '%: ' + money(q.fee);
    $('hint').textContent = hintFor(q.gross, type);
    markTier(type === 'other' ? 0 : q.rate);
    const label = type === 'other' ? 'outros benefícios' : 'alimentação/refeição';
    $('sim-link').href = whatsapp('Olá! Simulei o valor total de ' + money(q.gross) + ' em cartões de ' + label + ', com taxa estimada de ' + q.rate + '% e recebimento de ' + money(q.net) + '. Gostaria de confirmar as condições e agendar.');
  }

  amount.addEventListener('input', calculate);
  radios.forEach(r => r.addEventListener('change', calculate));
  // Select everything on focus, so typing a new value replaces the example without deleting it first.
  amount.addEventListener('focus', () => {
    amount.select();
    // On phones the keyboard covers half the screen: scroll the field up so the result stays visible.
    if (!matchMedia('(max-width: 720px)').matches) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => document.querySelector('.amount-label').scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' }), 250);
  });
  // The phone keyboard's "Done" key closes the keyboard and formats the value.
  amount.addEventListener('keydown', e => { if (e.key === 'Enter') amount.blur(); });
  amount.addEventListener('blur', () => {
    const v = parseAmount(amount.value);
    if (Number.isFinite(v) && v > 0) amount.value = v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    calculate();
  });
  calculate();
}
