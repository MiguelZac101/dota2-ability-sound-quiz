// Reads an audio file and returns `barCount` values between 0 and 1,
// one per slice of the clip (how loud that slice is). Used to draw the wave.
// Needs the audio server to allow CORS reads (the wiki CDN does).

const cache = new Map<string, number[]>();

export async function getWaveform(
  url: string,
  barCount: number,
  signal?: AbortSignal,
  maxSeconds?: number
): Promise<number[]> {
  const cacheKey = `${url}::${barCount}::${maxSeconds ?? "full"}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.arrayBuffer();

  // OfflineAudioContext can decode audio without a user gesture
  const ctx = new OfflineAudioContext(1, 1, 44100);
  const buffer = await ctx.decodeAudioData(data);

  // Limit samples to maxSeconds if provided
  const maxSamples = maxSeconds
    ? Math.floor(buffer.sampleRate * maxSeconds)
    : buffer.length;
  const effectiveLength = Math.min(buffer.length, maxSamples);

  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) =>
    buffer.getChannelData(c)
  );
  const size = Math.max(1, Math.floor(effectiveLength / barCount));

  // RMS (average loudness) of each slice
  const levels: number[] = [];
  for (let i = 0; i < barCount; i++) {
    const start = i * size;
    const end = Math.min(effectiveLength, start + size);
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      for (const channel of channels) {
        sum += channel[j] * channel[j];
        count++;
      }
    }
    levels.push(count > 0 ? Math.sqrt(sum / count) : 0);
  }

  // Normalize to 0..1 and boost quiet parts a little so the shape stays readable
  const max = Math.max(...levels, 1e-6);
  const bars = levels.map((l) => Math.pow(l / max, 0.6));

  cache.set(cacheKey, bars);
  return bars;
}
