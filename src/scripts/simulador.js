// Simulador do tíquete. O cálculo e as taxas vêm de src/lib/taxas.js, o mesmo código
// que o build usa para mostrar o resultado inicial; aqui fica só a ligação com a página.
import { money, parseAmount, quote, hintFor } from '../lib/taxas.js';
import { whatsapp } from '../lib/contato.js';

const $ = id => document.getElementById(id);
const amount = $('amount');
if (amount) iniciar();

function iniciar() {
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
  // Selecionar tudo ao focar: digitar um novo valor substitui o exemplo, sem precisar apagar.
  amount.addEventListener('focus', () => {
    amount.select();
    // No celular o teclado cobre metade da tela: sobe o campo para o resultado continuar visível.
    if (!matchMedia('(max-width: 720px)').matches) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => document.querySelector('.amount-label').scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' }), 250);
  });
  // "Concluir" no teclado do celular fecha o teclado e formata o valor.
  amount.addEventListener('keydown', e => { if (e.key === 'Enter') amount.blur(); });
  amount.addEventListener('blur', () => {
    const v = parseAmount(amount.value);
    if (Number.isFinite(v) && v > 0) amount.value = v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    calculate();
  });
  calculate();
}
