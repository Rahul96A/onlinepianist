import PianoApp from '@/components/PianoApp';

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'MusicApplication',
  name: 'Online Pianist - Virtual Piano',
  description: 'Play piano online with a responsive virtual keyboard. Learn songs, record performances.',
  applicationCategory: 'MusicApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PianoApp />
    </>
  );
}
