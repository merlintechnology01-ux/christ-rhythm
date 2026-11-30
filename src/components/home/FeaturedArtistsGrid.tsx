import Link from 'next/link';

const DEFAULT_ARTISTS = [
  { name: 'Tamil Christian Keerthanai', slug: 'tamil-christian-keerthanai', image: '' },
  { name: 'Tamil Christian Pamalai', slug: 'tamil-christian-pamalai', image: '' },
  { name: 'Fr. S.J. Berchmans', slug: 'fr-s-j-berchmans', image: '' },
  { name: 'D.G.S Dhinakaran', slug: 'd-g-s-dhinakaran', image: '' },
  { name: 'Sarah Navaroji', slug: 'sarah-navaroji', image: '' },
  { name: 'Moses Rajasekar', slug: 'moses-rajasekar', image: '' },
  { name: 'John Jebaraj', slug: 'john-jebaraj', image: '' },
  { name: 'Reegan Gomez', slug: 'reegan-gomez', image: '' },
];

export default function FeaturedArtistsGrid({ artists }: { artists: any[] }) {
  const list = artists.length >= 4 ? artists.slice(0, 8) : DEFAULT_ARTISTS;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-extrabold text-[#06295c]">Worship Leaders &amp; Collections</h2>
        <Link href="/artists" className="text-xs font-bold text-blue-600 hover:underline">
          View All &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {list.map((artist) => (
          <div
            key={artist.slug}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center text-center hover:shadow-md transition"
          >
            <div className="w-28 h-28 rounded-full border-2 border-blue-400 bg-gradient-to-br from-[#06295c] to-blue-800 text-[#f8c146] flex items-center justify-center text-2xl font-extrabold overflow-hidden mb-4">
              {artist.image ? (
                <img src={artist.image} alt={artist.name} className="w-full h-full object-cover" />
              ) : (
                artist.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w: string) => w[0])
                  .join('')
              )}
            </div>
            <h3 className="font-bold text-[#06295c] text-base">{artist.name}</h3>
            <p className="text-xs text-blue-600 mt-1 mb-4">Song Lyrics</p>
            <Link
              href={`/artist/${artist.slug}`}
              className="px-5 py-2 rounded-full bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
            >
              View Profile
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
