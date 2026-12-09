import { siteConfig } from '@/config/site'
import { studios } from '@/config/studios'
export default function HomeStructuredData() {
  const data = [
    {'@context': 'https://schema.org', '@type': 'Person', '@id': `${siteConfig.url}/#person`, name: '石原 淳哉', jobTitle: 'パーソナルトレーナー', url: siteConfig.url, image: `${siteConfig.url}/junya-portrait.jpg`},
    ...studios.map(({ name, postalCode, addressLocality, streetAddress }) => ({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name,
      url: `${siteConfig.url}/#locations`,
      address: { '@type': 'PostalAddress', addressCountry: 'JP', addressRegion: '東京都', postalCode, addressLocality, streetAddress },
    })),
  ]
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}} />
}
