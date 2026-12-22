// Safely extracts an official 11-character YouTube video ID from existing song text fields.
// Never invents IDs and never downloads or extracts audio.

const YT_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeVideoId(sources: Array<string | null | undefined>): string | null {
  for (const raw of sources) {
    if (!raw) continue;

    // 1. Explicit tag syntax: yt:dQw4w9WgXcQ
    const tagMatch = raw.match(/(?:^|[\s,])yt:([A-Za-z0-9_-]{11})(?=$|[\s,])/i);
    if (tagMatch && YT_ID_REGEX.test(tagMatch[1])) {
      return tagMatch[1];
    }

    // 2. Standard watch URL: https://www.youtube.com/watch?v=VIDEO_ID
    const watchMatch = raw.match(/youtube\.com\/watch\?(?:[^\s"']*?&)?v=([A-Za-z0-9_-]{11})/i);
    if (watchMatch && YT_ID_REGEX.test(watchMatch[1])) {
      return watchMatch[1];
    }

    // 3. Short URL: https://youtu.be/VIDEO_ID
    const shortMatch = raw.match(/youtu\.be\/([A-Za-z0-9_-]{11})/i);
    if (shortMatch && YT_ID_REGEX.test(shortMatch[1])) {
      return shortMatch[1];
    }

    // 4. Embed or Shorts URL
    const embedMatch = raw.match(/youtube\.com\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/i);
    if (embedMatch && YT_ID_REGEX.test(embedMatch[1])) {
      return embedMatch[1];
    }
  }
  return null;
}

export function buildYouTubeSearchUrl(title: string, artist?: string | null): string {
  const q = [title, artist || '', 'Christian worship song official'].filter(Boolean).join(' ');
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}
