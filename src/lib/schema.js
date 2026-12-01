// Structured data (JSON-LD) that helps Google understand who serves, where and what.
import business from '../data/business.json';
import { phoneSchema } from './contact.js';

const SITE = 'https://guaratickets.com.br';
const ORG = SITE + '/#organizacao';
const city = { '@type': 'City', name: 'São Paulo' };
const regions = ['Região sul', 'Centro', 'Zona oeste'].map(name => ({ '@type': 'AdministrativeArea', name, containedInPlace: city }));
const service = (name, description) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, provider: { '@id': ORG }, areaServed: regions } });

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: business.name,
  url: SITE + '/',
  logo: SITE + '/assets/logo-guara-tickets.svg',
  telephone: phoneSchema,
  contactPoint: { '@type': 'ContactPoint', telephone: phoneSchema, contactType: 'atendimento', availableLanguage: 'pt-BR', name: 'Israel', areaServed: city },
  '@id': ORG,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Serviços Guará Tickets',
    itemListElement: [
      service('Compra de VR, vale-alimentação e vale-refeição', 'Consulta de VR, Ticket, Alelo e Pluxee, com taxa conforme o valor total dos cartões.'),
      service('Outros cartões de benefícios', 'Consulta de disponibilidade e condições para iFood, Swile, Flash e Caju.'),
      service('Cartão de crédito com recebimento via Pix', 'Consulta de taxa e condições de atendimento pelo WhatsApp.'),
    ],
  },
  areaServed: regions,
  location: { '@type': 'Place', name: 'Guará Mix — Jardim Umarizal/Campo Limpo', address: { '@type': 'PostalAddress', addressLocality: 'São Paulo', addressRegion: 'SP', addressCountry: 'BR' } },
  image: SITE + '/assets/compartilhamento-guara.png',
  description: 'Atendimento de VR, vale-alimentação, vale-refeição e cartões de benefícios com Israel, proprietário do Guará Mix, no Jardim Umarizal/Campo Limpo, São Paulo. Região sul, centro e zona oeste da capital.',
};

// One page's graph: the organization, the site, the page and (outside the home page) the path to it.
export function pageSchema(url, title) {
  const graph = [
    organization,
    { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: business.name, inLanguage: 'pt-BR', publisher: { '@id': ORG } },
    { '@type': 'WebPage', '@id': url + '#pagina', url, name: title, inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '/#website' }, about: { '@id': ORG } },
  ];
  if (url !== SITE + '/') {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: title.split(' | ')[0], item: url },
    ] });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
