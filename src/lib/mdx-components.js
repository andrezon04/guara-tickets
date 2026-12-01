// Components that MDX content can use without importing them.
// Pages pass this object to <Content components={mdxComponents} />.
import Rate from '../components/mdx/Rate.astro';
import Fee from '../components/mdx/Fee.astro';
import Net from '../components/mdx/Net.astro';
import TierList from '../components/mdx/TierList.astro';
import PhoneLink from '../components/PhoneLink.astro';
import WhatsAppLink from '../components/WhatsAppLink.astro';

export const mdxComponents = { Rate, Fee, Net, TierList, PhoneLink, WhatsAppLink };
