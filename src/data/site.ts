/** Contact details and site-wide settings. Edit this file first. */
export const site = {
  name: 'LUNOVARÉ PRINTZ',
  tagline: 'Custom sportswear. Your identity. Your design.',

  /** Digits only, with country code. */
  whatsappNumber: '60142479264',

  /** Full profile links. Leave a url empty to show "Coming soon". */
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/lunovare_prints' },
    { label: 'TikTok', url: 'https://www.tiktok.com/@lunovar.printz' },
  ] as { label: string; url: string }[],
}

export const messages = {
  quote: "Hi Lunovaré Printz! I'd like a quotation for custom jerseys.",
  design: "Hi Lunovaré Printz! I'd like to start a custom jersey design.",
  consultation: "Hi Lunovaré Printz! I'd like a free design consultation.",
}

/** Without a number set, WhatsApp opens and asks the visitor to pick a contact. */
export const whatsapp = (message: string) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`

export const nav = [
  { label: 'Home', id: 'home' },
  { label: 'How It Works', id: 'how-it-works' },
  { label: 'Our Work', id: 'our-work' },
  { label: 'Materials', id: 'materials' },
  { label: 'Contact', id: 'contact' },
]

/** Resolves files in /public correctly under a GitHub Pages sub-path. */
export const asset = (path: string) => import.meta.env.BASE_URL + path
