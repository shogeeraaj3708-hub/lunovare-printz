/** Contact details and site-wide settings. Edit this file first. */
export const site = {
  name: 'LUNOVARE PRINTZ',
  tagline: 'Custom sportswear. Your identity. Your design.',

  /** Digits only, with country code. */
  whatsappNumber: '60142479264',

  /** TODO: paste full profile links. Entries left empty show as "Coming soon". */
  socials: [
    { label: 'Instagram', url: '' },
    { label: 'Facebook', url: '' },
    { label: 'TikTok', url: '' },
  ],
}

export const messages = {
  quote: "Hi Lunovare Printz! I'd like a quotation for custom jerseys.",
  design: "Hi Lunovare Printz! I'd like to start a custom jersey design.",
  consultation: "Hi Lunovare Printz! I'd like a free design consultation.",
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
