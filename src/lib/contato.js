// O número fica uma vez só em data/negocio.json; aqui saem os formatos que o site usa.
import negocio from '../data/negocio.json';

const n = negocio.telefone; // 55 + DDD + 9 dígitos, por exemplo 5511940240988

export const MENSAGEM_PADRAO = negocio.mensagem_whatsapp;
export const whatsapp = mensagem => 'https://wa.me/' + n + (mensagem ? '?text=' + encodeURIComponent(mensagem) : '');
export const telefoneLink = 'tel:+' + n;
export const telefoneExibicao = `(${n.slice(2, 4)}) ${n.slice(4, 9)}-${n.slice(9)}`;
export const telefoneSchema = `+${n.slice(0, 2)}-${n.slice(2, 4)}-${n.slice(4, 9)}-${n.slice(9)}`;
