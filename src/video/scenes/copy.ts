import { dateParts, eventName, formatTime, invocation, phrase, secondPhrase, type Phrase } from "../../lib/i18n";
import { useInvitation } from "../engine/context";

/** Everything a scene needs to say, already ordered and translated. */
export function useCopy() {
  const { project: p } = useInvitation();
  const lang = p.language;
  const bride = { name: p.couple.bride.trim() || "Bride", parents: p.family.brideParents.trim(), grand: p.family.brideGrandparents.trim(), rel: phrase(lang, "daughterOf"), grandRel: phrase(lang, "grandDaughterOf") };
  const groom = { name: p.couple.groom.trim() || "Groom", parents: p.family.groomParents.trim(), grand: p.family.groomGrandparents.trim(), rel: phrase(lang, "sonOf"), grandRel: phrase(lang, "grandSonOf") };
  const people = p.couple.order === "bride-first" ? [bride, groom] : [groom, bride];
  const initial = (s: string) => (typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)][0]?.segment : s[0]) ?? "";
  return {
    lang, people, initials: people.map((x) => initial(x.name).toLocaleUpperCase("en")),
    t: (k: Phrase) => phrase(lang, k), t2: (k: Phrase) => secondPhrase(lang, k),
    invocation: invocation(p), guest: p.guestName.trim(), message: p.family.message.trim(),
    date: dateParts(p.wedding.date, lang), time: formatTime(p.wedding.time, lang),
    venue: p.wedding.venue.trim(), city: p.wedding.city.trim(), rsvp: p.wedding.rsvp.trim(),
    place: [p.wedding.venue.trim(), p.wedding.city.trim()].filter(Boolean).join(", "),
    event: (e: (typeof p.events)[number]) => ({ id: e.id, type: e.type, name: eventName(lang, e.type, e.name), date: dateParts(e.date, lang), time: formatTime(e.time, lang), venue: e.venue.trim() }),
    photo: p.couple.photo, focus: p.couple.photoFocus,
  };
}
export type Copy = ReturnType<typeof useCopy>;
