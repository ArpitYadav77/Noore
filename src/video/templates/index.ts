import type { TemplateArt } from "../engine/context";
import { art as blackTieAffair } from "./black-tie-affair";
import { art as bohemianBliss } from "./bohemian-bliss";
import { art as celestialWedding } from "./celestial-wedding";
import { art as cinematicLove } from "./cinematic-love";
import { art as destinationDreams } from "./destination-dreams";
import { art as divineBlessings } from "./divine-blessings";
import { art as floralElegance } from "./floral-elegance";
import { art as gardenRomance } from "./garden-romance";
import { art as lavenderDreams } from "./lavender-dreams";
import { art as midnightRoyale } from "./midnight-royale";
import { art as minimalLuxury } from "./minimal-luxury";
import { art as modernGeometry } from "./modern-geometry";
import { art as mughalGarden } from "./mughal-garden";
import { art as mughalHeritage } from "./mughal-heritage";
import { art as peacockParadise } from "./peacock-paradise";
import { art as rajasthaniRoyalty } from "./rajasthani-royalty";
import { art as roseGoldRomance } from "./rose-gold-romance";
import { art as royalMaharaja } from "./royal-maharaja";
import { art as traditionalSanskar } from "./traditional-sanskar";
import { art as vintageRomance } from "./vintage-romance";

/** Template id -> artwork. Adding a template means one catalogue entry, one file here and one line below. */
export const artwork: Record<string, TemplateArt> = {
  "black-tie-affair": blackTieAffair,
  "bohemian-bliss": bohemianBliss,
  "celestial-wedding": celestialWedding,
  "cinematic-love": cinematicLove,
  "destination-dreams": destinationDreams,
  "divine-blessings": divineBlessings,
  "floral-elegance": floralElegance,
  "garden-romance": gardenRomance,
  "lavender-dreams": lavenderDreams,
  "midnight-royale": midnightRoyale,
  "minimal-luxury": minimalLuxury,
  "modern-geometry": modernGeometry,
  "mughal-garden": mughalGarden,
  "mughal-heritage": mughalHeritage,
  "peacock-paradise": peacockParadise,
  "rajasthani-royalty": rajasthaniRoyalty,
  "rose-gold-romance": roseGoldRomance,
  "royal-maharaja": royalMaharaja,
  "traditional-sanskar": traditionalSanskar,
  "vintage-romance": vintageRomance,
};
