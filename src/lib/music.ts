export interface MusicTrack { id: string; name: string; mood: string; file: string }

/** All tracks are original, synthesised by scripts/build-music.mjs. No third-party recordings. */
export const musicTracks: MusicTrack[] = [
  { id: "shehnai-courtyard", name: "Courtyard Shehnai", mood: "Traditional, ceremonial", file: "music/shehnai-courtyard.mp3" },
  { id: "morning-raga", name: "Morning Raga", mood: "Sitar and tanpura, unhurried", file: "music/morning-raga.mp3" },
  { id: "santoor-garden", name: "Santoor Garden", mood: "Bright, flowing strings", file: "music/santoor-garden.mp3" },
  { id: "piano-vows", name: "Piano Vows", mood: "Tender, modern", file: "music/piano-vows.mp3" },
  { id: "baraat-lights", name: "Baraat Lights", mood: "Rhythmic, festive", file: "music/baraat-lights.mp3" },
  { id: "starlit-ambient", name: "Starlit", mood: "Slow, atmospheric", file: "music/starlit-ambient.mp3" },
];
export const getTrack = (id: string) => musicTracks.find((t) => t.id === id);
