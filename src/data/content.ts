import { FileText, Gem, MessageCircle, MessagesSquare, Palette, Printer, ReceiptText, Shirt, Truck, type LucideIcon } from 'lucide-react'

export const hero = {
  eyebrow: 'Custom Sportswear',
  title: ['Your design.', 'Our craft.'],
  text: 'From your imagination to reality. Create custom sportswear that represents your identity, your team and your vision.',
  eyelet: {
    eyebrow: 'Eyelet fabric',
    title: ['Built for', 'performance.'],
    text: 'Our eyelet fabric features a breathable perforated structure that allows air to circulate through the garment. Its lightweight feel makes it suitable for sports, training sessions and physically demanding activities.',
    points: ['Breathable construction', 'Improved airflow', 'Lightweight feel', 'Suitable for active sportswear'],
  },
  lycra: {
    eyebrow: 'Lycra',
    title: ['Flexibility', 'meets comfort.'],
    text: 'Lycra-based fabric offers stretch and recovery, allowing greater freedom of movement while maintaining a comfortable fit.',
    points: ['Stretch and flexibility', 'Improved freedom of movement', 'Comfortable fit', 'Shape recovery'],
  },
  custom: {
    title: ['Your vision.', 'Zero limits.'],
    text: 'Every detail is yours to customise. From colour combinations and graphics to player names, numbers, logos and personalised badges, we bring your ideas to life through custom sublimation printing.',
    note: "Don't have a design yet? Our team can help create one for you at no extra charge.",
    /** Lights up in this order as the print builds on the jersey. */
    points: ['Custom colours', 'Custom graphics', 'Team logos', 'Sponsor logos', 'Custom badges', 'Player names', 'Player numbers'],
  },
  final: 'Made to represent you.',
}

export const steps: { icon: LucideIcon; title: string; text: string; extra?: string }[] = [
  { icon: MessageCircle, title: 'Send your design', text: 'Share your artwork, logo or idea via WhatsApp.', extra: 'No design yet? Our team can help create one for you at no extra charge.' },
  { icon: FileText, title: 'Receive quotation', text: "We'll send a transparent quote within 24 hours.", extra: 'No hidden fees, just honest pricing based on your requirements.' },
  { icon: Printer, title: 'Production begins', text: 'After your approval and payment, our team begins producing your custom sublimation apparel.' },
  { icon: Truck, title: 'Delivery to your doorstep', text: 'Your order is securely packaged and shipped nationwide with tracking.' },
]

/** Replace the images with real fabric close-up photographs when available. */
export const materials = [
  {
    name: 'Eyelet', role: 'Sports performance', image: 'images/fabric-eyelet.webp',
    alt: 'Close-up render of orange perforated eyelet fabric',
    text: 'Eyelet fabric features a perforated construction that promotes airflow and ventilation. Its lightweight feel makes it a popular choice for sports jerseys, team uniforms and activewear.',
    points: ['Breathable structure', 'Air circulation', 'Lightweight feel', 'Sportswear ready'],
  },
  {
    name: 'Lycra', role: 'Premium comfort', image: 'images/fabric-lycra.webp',
    alt: 'Close-up render of grey Lycra fabric under tension',
    text: 'Lycra-based fabric offers stretch, flexibility and recovery, providing a comfortable fit and greater freedom of movement.',
    points: ['Stretch & recovery', 'Flexible comfort', 'Comfortable fit', 'Freedom of movement'],
  },
]

export const reasons: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Shirt, title: 'Fully customisable designs', text: 'Colours, graphics, names, numbers and badges are all yours to decide.' },
  { icon: Gem, title: 'Premium fabric options', text: 'Choose breathable eyelet or flexible Lycra to suit how you play.' },
  { icon: Palette, title: 'Vibrant sublimation printing', text: 'All-over artwork, printed into the fabric itself.' },
  { icon: MessagesSquare, title: 'Free design consultation', text: 'Bring a rough idea. We help turn it into finished artwork.' },
  { icon: ReceiptText, title: 'Transparent quotations', text: 'Clear pricing based on your requirements, with no hidden fees.' },
  { icon: Truck, title: 'Nationwide delivery', text: 'Securely packed and shipped across Malaysia with tracking.' },
]
