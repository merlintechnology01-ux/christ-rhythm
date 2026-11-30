import Link from 'next/link';

const collections = [
  { title: 'Songs', subtitle: 'Discover & Listen', href: '/songs', img: '/images/collections/songs.svg' },
  { title: '1000 Praises', subtitle: 'A Collection of Praise', href: '/praises', img: '/images/collections/praises.svg' },
  { title: 'Daily Manna', subtitle: 'Be Inspired Daily', href: '/daily-manna', img: '/images/collections/manna.svg' },
  { title: 'Latest Releases', subtitle: 'New Songs', href: '/songs', img: '/images/collections/latest.svg' },
  { title: 'Contact Us', subtitle: 'Get in Touch', href: '/contact', img: '/images/collections/contact.svg' },
];

export default function CollectionsGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="flex items-center justify-center gap-3 mb-6">
        <span className="h-px bg-slate-300 flex-1 max-w-xs" />
        <h2 className="text-xl font-extrabold text-[#06295c]">♫ Our Collections</h2>
        <span className="h-px bg-slate-300 flex-1 max-w-xs" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {collections.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="relative rounded-2xl overflow-hidden text-white p-5 h-36 flex flex-col justify-end shadow-md hover:scale-[1.02] transition bg-cover bg-center"
            style={{ backgroundImage: `url('${item.img}')` }}
          >
            <div className="flex items-end justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-base leading-tight">{item.title}</h3>
                <p className="text-xs text-white/85 mt-0.5">{item.subtitle}</p>
              </div>
              <span className="w-7 h-7 rounded-full border border-white/60 flex items-center justify-center text-xs shrink-0">
                &rarr;
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
