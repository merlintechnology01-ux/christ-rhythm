import Link from 'next/link';

export default function MinistryCard() {
  return (
    <div className="bg-gradient-to-br from-[#06295c] via-amber-900 to-amber-700 text-white rounded-2xl p-6 shadow-md h-full flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-extrabold mb-3">Our Ministry</h3>
        <p className="text-sm font-serif italic text-amber-100 leading-relaxed">
          &ldquo;With God, all things are possible.&rdquo;
        </p>
        <p className="text-xs font-bold text-[#f8c146] mt-2">— Matthew 19:26</p>
      </div>
      <Link
        href="/daily-manna"
        className="mt-6 inline-block text-center bg-[#f8c146] text-[#06295c] px-5 py-2.5 rounded-full font-bold text-xs hover:bg-amber-400 transition"
      >
        Learn More &rarr;
      </Link>
    </div>
  );
}
