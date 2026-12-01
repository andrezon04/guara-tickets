// The phone number lives once in data/business.json; this file derives every format the site uses.
import business from '../data/business.json';

const number = business.phone; // 55 + area code + 9 digits, e.g. 5511940240988

export const DEFAULT_MESSAGE = business.whatsapp_message;
export const whatsapp = message => 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '');
export const phoneHref = 'tel:+' + number;
export const phoneDisplay = `(${number.slice(2, 4)}) ${number.slice(4, 9)}-${number.slice(9)}`;
export const phoneSchema = `+${number.slice(0, 2)}-${number.slice(2, 4)}-${number.slice(4, 9)}-${number.slice(9)}`;
