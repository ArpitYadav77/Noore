export type TemplateCategory =
  | "Royal" | "Traditional" | "Minimal" | "Floral" | "Modern" | "Destination" | "Cinematic" | "Spiritual";

export type SceneKind = "opening" | "couple" | "portrait" | "family" | "events" | "venue" | "closing";

export interface SceneConfig {
  kind: SceneKind;
  /** Seconds on screen. Event scenes are extended automatically by the number of events shown. */
  seconds: number;
}

/** Every template draws only with these tokens, so any palette works with any artwork. */
export interface Palette {
  id: string;
  name: string;
  /** Page background, and a second background tone for gradients and depth. */
  bg: string;
  bg2: string;
  /** Raised surface such as a card or panel. */
  surface: string;
  ink: string;
  muted: string;
  /** Ornament and headline colour (metal, foil). */
  accent: string;
  accent2: string;
  accent3: string;
}

export type FontId = string;
export interface FontPairing { id: string; name: string; display: FontId; body: FontId; script?: FontId }

export interface TemplateSupports {
  align: boolean;
  particles: boolean;
  ornaments: boolean;
  photo: boolean;
}

export interface Template {
  id: string;
  name: string;
  tagline: string;
  description: string;
  categories: TemplateCategory[];
  featured?: boolean;
  isNew?: boolean;
  motion: string;
  palettes: Palette[];
  fonts: FontPairing;
  scenes: SceneConfig[];
  /** Events shown together before a second events scene is added. */
  eventsPerScene: number;
  defaultMusic: string;
  supports: TemplateSupports;
}

export interface CoupleDetails {
  bride: string;
  groom: string;
  /** Which name is shown first. */
  order: "bride-first" | "groom-first";
  photo?: string;
  /** Vertical focus of the photo crop, 0 to 100. */
  photoFocus: number;
}

export interface WeddingDetails {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm, 24 hour */
  time: string;
  venue: string;
  city: string;
  rsvp: string;
}

export interface FamilyDetails {
  brideParents: string;
  groomParents: string;
  brideGrandparents: string;
  groomGrandparents: string;
  message: string;
}

export type EventType = "haldi" | "mehendi" | "sangeet" | "wedding" | "reception" | "custom";
export interface WeddingEvent {
  id: string;
  type: EventType;
  name: string;
  date: string;
  time: string;
  venue: string;
}

export type LanguageMode = "en" | "hi" | "bilingual";
export type TextAlign = "left" | "center" | "right";
export type BackgroundMode = "signature" | "calm" | "photo";

export interface DesignConfiguration {
  paletteId: string;
  /** "template" keeps the pairing designed for the template. */
  fontPairingId: string;
  align: TextAlign;
  background: BackgroundMode;
  backgroundPhoto?: string;
  particles: boolean;
  ornaments: boolean;
}

export interface MusicSelection { trackId: string; volume: number; muted: boolean }

export interface WeddingProject {
  id: string;
  /** Bump when the shape changes, and migrate in normaliseProject(). */
  version: 1;
  templateId: string;
  createdAt: string;
  updatedAt: string;
  couple: CoupleDetails;
  wedding: WeddingDetails;
  family: FamilyDetails;
  events: WeddingEvent[];
  design: DesignConfiguration;
  music: MusicSelection;
  language: LanguageMode;
  invocation: "none" | "ganesh" | "om" | "shubh" | "custom";
  invocationText: string;
  guestName: string;
  /** Most recent render first. */
  renderIds: string[];
}

export type RenderStatus = "queued" | "preparing" | "rendering" | "encoding" | "completed" | "failed" | "cancelled";
export type ExportQuality = "full" | "light";
export interface ExportSettings { quality: ExportQuality }

export interface ExportedMedia {
  /** Path or URL that serves the MP4. */
  url: string;
  bytes: number;
  width: number;
  height: number;
  durationSeconds: number;
}

export interface PaymentAccess { /** Still to pay, in rupees. */ due: number; state: "unpaid" | "checking" | "rejected" | "paid"; /** Opened by a lifetime pass. */ pass?: boolean }
export type PaymentKind = "single" | "pass";
export interface PaymentView { id: string; kind: PaymentKind; ref: string; amount: number; status: "awaiting" | "checking" | "paid" | "rejected"; title: string; design: string; utr?: string; upiId: string; payee: string; uri: string; qr: string }
export interface RenderJob {
  id: string;
  projectId: string;
  templateId: string;
  title: string;
  provider: "local" | "lambda";
  status: RenderStatus;
  /** 0 to 1 */
  progress: number;
  message: string;
  error?: string;
  attempt: number;
  settings: ExportSettings;
  createdAt: string;
  updatedAt: string;
  /** The url is empty until the invitation has been paid for. */
  media?: ExportedMedia;
  access?: PaymentAccess;
}
