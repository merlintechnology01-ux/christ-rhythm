const DEFAULT_QUOTES = [
  { text: 'ஆனந்தமே உம் சமூகமே\nபேரின்பமே உங்க பிரசன்னமே', bg: 'from-lime-200 via-white to-emerald-200' },
  { text: 'அக்கினியில் நடந்து வந்தோம்\nஆனால் சேதம் ஒன்றுமில்லையப்பா\nஉங்க கிருபை எங்களைவிட்டு\nஇமைப்பொழுதும் விலகலப்பா', bg: 'from-sky-100 via-white to-slate-100' },
  { text: 'ஸ்தோத்திரம் இயேசுநாதா\nஉமக்கென்றும்\nஸ்தோத்திரம் செய்கின்றோம்\nதிருநாமத்தின் ஆதரவில்', bg: 'from-blue-300 via-white to-indigo-200' },
  { text: 'என்னை மறவா இயேசு நாதா\nஉந்தன் தயவால் என்னை நடத்தும்', bg: 'from-teal-100 via-white to-cyan-100' },
  { text: 'எந்தன் கன்மலையானவரே\nஎன்னை காக்கும் தெய்வம் நீரே\nமகிமைக்கு பாத்திரரே', bg: 'from-emerald-200 via-white to-lime-200' },
  { text: 'கருவில் இருந்தே கிருபையால்\nஇந்நாள் வரை தாங்கினீரே', bg: 'from-amber-200 via-white to-yellow-200' },
];

export default function QuoteMarquee({ quotes = [] }: { quotes?: { text: string; bg: string }[] }) {
  const source = quotes.length > 0 ? quotes : DEFAULT_QUOTES;
  const items = [...source, ...source];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
      <div className="marquee-wrapper overflow-hidden rounded-2xl py-2">
        <div className="marquee-track gap-4">
          {items.map((q, idx) => (
            <div
              key={idx}
              className={`w-64 sm:w-72 h-40 shrink-0 rounded-2xl bg-gradient-to-br ${q.bg} border border-slate-200 shadow-sm p-5 flex items-center justify-center text-center`}
            >
              <p className="text-sm font-bold text-[#06295c] whitespace-pre-line leading-relaxed">
                {q.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
