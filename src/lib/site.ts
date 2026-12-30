import { PRICES, rupees } from "./pricing";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const nav = [
  { href: "/templates", label: "Invitations" }, { href: "/biodata", label: "Free biodata" }, { href: "/checkout?plan=pass", label: "Lifetime pass" }, { href: "/my-creations", label: "My creations" }, { href: "/faq", label: "FAQ" }, { href: "/about", label: "About" }, { href: "/contact", label: "Contact" },
];
export const faqs = [
  { q: "What do I receive at the end?", a: "An MP4 video in vertical 9:16 format at 1080 by 1920, with music. It plays on any phone and is ready for WhatsApp, Instagram and family groups. A lighter 720 by 1280 version is there for slow connections." },
  { q: "How long is the video?", a: "Most invitations run for 35 to 45 seconds. The length adjusts to your details: each event you add gets its own time on screen, and empty sections are left out." },
  { q: "How long does it take to make the video?", a: "Editing is instant because the preview updates as you type. Creating the final video usually takes a few minutes, depending on the design and how busy the server is. You can leave the page and come back to it." },
  { q: "Can I change something after I have downloaded the video?", a: "Yes. Open the invitation from My creations, edit it, and create the video again. Your earlier version stays available until you delete it." },
  { q: "Can I write in Hindi?", a: "Yes. You can type names and venues in Devanagari in any design, and the Language section switches the built-in wording to Hindi or to English with Hindi alongside." },
  { q: "Is the music safe to share online?", a: "Every track was composed for this studio, so there are no film songs or third-party recordings in the library. You can also mute the music completely." },
  { q: "Where are my details kept?", a: "Your invitations are saved in this browser, on this device. Photos you add and videos you create are stored on our server so the film can be made. When you pay or write to us, your name, contact details and message are kept and emailed to us. Clearing your browser data removes saved invitations, so download the ones you care about." },
  { q: "What does it cost?", a: `One payment of ${rupees(PRICES.lifetime)} opens every design, for life. There is no subscription. Designing and previewing is free, and the marriage biodata maker is completely free. You pay by UPI before downloading, and later edits are included. We confirm each payment by hand, so the download can take a little while to open.` },
];
