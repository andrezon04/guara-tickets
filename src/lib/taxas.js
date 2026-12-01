// Taxas e cálculo do simulador. Este arquivo é usado em dois lugares:
// no build (para gerar o HTML já com os valores) e no navegador (simulador ao vivo).
// Por isso o cálculo existe uma vez só e os dois lados sempre concordam.
import taxas from '../data/taxas.json';

// Só no build: para com uma mensagem clara se data/taxas.json estiver inconsistente.
// import.meta.env.SSR é false no navegador, então este bloco nem vai para o JS do site.
if (import.meta.env.SSR) {
  const erro = msg => { throw new Error('src/data/taxas.json: ' + msg); };
  const limites = taxas.alimentacao_refeicao.map(f => f.ate_reais);
  const ultimo = limites.at(-1), anteriores = limites.slice(0, -1);
  if (ultimo !== null || anteriores.includes(null)) erro('só a última faixa deve ter "ate_reais": null.');
  if (anteriores.some((v, i) => i > 0 && v <= anteriores[i - 1])) erro('os limites das faixas devem ser crescentes e sem repetição.');
  const todas = [...taxas.alimentacao_refeicao.map(f => f.taxa), taxas.outros_beneficios, taxas.cartao_credito];
  for (const t of todas) if (!(t > 0 && t < 100)) erro(`a taxa ${t} precisa estar entre 0 e 100.`);
}

// Faixas de alimentação/refeição: limite superior em centavos (inclusive) e taxa em %.
// No JSON o limite está em reais e a última faixa usa null para "sem limite".
export const FAIXAS = taxas.alimentacao_refeicao.map(f => ({ max: f.ate_reais === null ? Infinity : f.ate_reais * 100, rate: f.taxa }));
export const OUTROS = taxas.outros_beneficios;
export const CREDITO = taxas.cartao_credito;

export const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Aceita "2500", "2.500", "2.500,00", "2500,5" e "R$ 2.500,00".
export function parseAmount(text) {
  let v = text.trim().replace(/R\$\s*/g, '').replace(/\s/g, '');
  if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
  return /^\d+(\.\d{0,2})?$/.test(v) ? Number(v) : NaN;
}

export const tierIndex = cents => FAIXAS.findIndex(t => cents <= t.max);
const rateFor = (cents, type) => (type === 'other' ? OUTROS : FAIXAS[tierIndex(cents)].rate);

export function quote(cents, type) {
  const rate = rateFor(cents, type), fee = Math.round(cents * rate / 100);
  return { gross: cents, fee, net: cents - fee, rate };
}

// Mostra quanto falta para a próxima faixa: é a promessa "junto rende mais" em números.
export function hintFor(cents, type) {
  if (type === 'other') return '';
  const i = tierIndex(cents);
  if (i === FAIXAS.length - 1) return 'Você já tem a menor taxa.';
  return 'Com mais ' + money(FAIXAS[i].max + 1 - cents) + ', a taxa cai para ' + FAIXAS[i + 1].rate + '%.';
}
