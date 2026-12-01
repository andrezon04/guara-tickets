// Dados estruturados (JSON-LD) que ajudam o Google a entender quem atende, onde e o quê.
import negocio from '../data/negocio.json';
import { telefoneSchema } from './contato.js';

const SITE = 'https://guaratickets.com.br';
const ORG = SITE + '/#organizacao';
const cidade = { '@type': 'City', name: 'São Paulo' };
const regioes = ['Região sul', 'Centro', 'Zona oeste'].map(name => ({ '@type': 'AdministrativeArea', name, containedInPlace: cidade }));
const servico = (name, description) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, provider: { '@id': ORG }, areaServed: regioes } });

const organizacao = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: negocio.nome,
  url: SITE + '/',
  logo: SITE + '/assets/logo-guara-tickets.svg',
  telephone: telefoneSchema,
  contactPoint: { '@type': 'ContactPoint', telephone: telefoneSchema, contactType: 'atendimento', availableLanguage: 'pt-BR', name: 'Israel', areaServed: cidade },
  '@id': ORG,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Serviços Guará Tickets',
    itemListElement: [
      servico('Compra de VR, vale-alimentação e vale-refeição', 'Consulta de VR, Ticket, Alelo e Pluxee, com taxa conforme o valor total dos cartões.'),
      servico('Outros cartões de benefícios', 'Consulta de disponibilidade e condições para iFood, Swile, Flash e Caju.'),
      servico('Cartão de crédito com recebimento via Pix', 'Consulta de taxa e condições de atendimento pelo WhatsApp.'),
    ],
  },
  areaServed: regioes,
  location: { '@type': 'Place', name: 'Guará Mix — Jardim Umarizal/Campo Limpo', address: { '@type': 'PostalAddress', addressLocality: 'São Paulo', addressRegion: 'SP', addressCountry: 'BR' } },
  image: SITE + '/assets/compartilhamento-guara.png',
  description: 'Atendimento de VR, vale-alimentação, vale-refeição e cartões de benefícios com Israel, proprietário do Guará Mix, no Jardim Umarizal/Campo Limpo, São Paulo. Região sul, centro e zona oeste da capital.',
};

// Grafo de uma página: a organização, o site, a página e (fora da home) o caminho até ela.
export function grafo(url, titulo) {
  const graph = [
    organizacao,
    { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: negocio.nome, inLanguage: 'pt-BR', publisher: { '@id': ORG } },
    { '@type': 'WebPage', '@id': url + '#pagina', url, name: titulo, inLanguage: 'pt-BR', isPartOf: { '@id': SITE + '/#website' }, about: { '@id': ORG } },
  ];
  if (url !== SITE + '/') {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: titulo.split(' | ')[0], item: url },
    ] });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
