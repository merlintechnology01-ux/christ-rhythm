'use client';

type EmblemProps = {
  iconIndex: number;
  gradient: string;
  imageUrl?: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'rounded';
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

const SVG_SIZES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-4 h-4',
  md: 'w-[18px] h-[18px]',
  lg: 'w-5 h-5',
};

function WorshipSvg({ index, className }: { index: number; className: string }) {
  const i = Math.abs(index) % 8;
  switch (i) {
    case 0: // Acoustic soundwave
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={className}>
          <path d="M4 10v4" />
          <path d="M8 7v10" />
          <path d="M12 4v16" />
          <path d="M16 7v10" />
          <path d="M20 10v4" />
        </svg>
      );
    case 1: // Studio microphone
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0" />
          <path d="M12 18v3" />
          <path d="M8.5 21h7" />
        </svg>
      );
    case 2: // Music note
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M9 18V6l11-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </svg>
      );
    case 3: // Cross with soft glow
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={className}>
          <path d="M12 3v18" />
          <path d="M6.5 9h11" />
        </svg>
      );
    case 4: // Open hymn book
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2 6.5C4.5 5 8 5 12 7c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5V6.5Z" />
          <path d="M12 7v12.5" />
        </svg>
      );
    case 5: // Four-point star sparkle
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 2.5l2.1 6.4a2 2 0 0 0 1.3 1.3l6.1 1.8-6.1 1.8a2 2 0 0 0-1.3 1.3L12 21.5l-2.1-6.4a2 2 0 0 0-1.3-1.3L2.5 12l6.1-1.8a2 2 0 0 0 1.3-1.3L12 2.5Z" />
        </svg>
      );
    case 6: // Heart of worship
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 20s-7.5-4.6-9.5-9.2C1 7.3 3.4 4 7 4c2.1 0 3.7 1.1 5 2.7C13.3 5.1 14.9 4 17 4c3.6 0 6 3.3 4.5 6.8C19.5 15.4 12 20 12 20Z" />
        </svg>
      );
    default: // Worship flame
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 3c2.5 3.2 6 6.2 6 10a6 6 0 1 1-12 0c0-2.3 1.2-4.6 3-6.5.2 1.8 1 3 2.5 3.5-.3-2.5.1-4.8.5-7Z" />
        </svg>
      );
  }
}

export default function ArtistEmblem({
  iconIndex,
  gradient,
  imageUrl,
  alt,
  size = 'md',
  shape = 'rounded',
}: EmblemProps) {
  const shapeClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  if (imageUrl && imageUrl.trim()) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        className={`${SIZE_CLASSES[size]} ${shapeClass} object-cover shrink-0 ring-1 ring-white/20 shadow-sm`}
      />
    );
  }

  return (
    <span
      className={`${SIZE_CLASSES[size]} ${shapeClass} shrink-0 flex items-center justify-center text-white shadow-sm ring-1 ring-white/15`}
      style={{ background: gradient }}
      aria-hidden="true"
    >
      <WorshipSvg index={iconIndex} className={SVG_SIZES[size]} />
    </span>
  );
}
