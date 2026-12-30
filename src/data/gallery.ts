/**
 * Portfolio images.
 *
 * TO ADD REAL PHOTOS: put the file in public/images/, then point `src` at it,
 * update `title` and `alt`, and delete `concept: true` (which shows the
 * "Concept render" label). Set width/height to the photo's real pixel size.
 */
export const categories = ['All Works', 'Sports Teams', 'Schools & Universities', 'Corporate', 'Custom Designs'] as const
export type Category = (typeof categories)[number]

export interface Work {
  src: string
  title: string
  alt: string
  category: Exclude<Category, 'All Works'>
  width: number
  height: number
  concept?: boolean
}

export const works: Work[] = [
  { src: 'images/works-sports.webp', title: 'Sports', alt: 'Kabaddi team lined up in black and gold jerseys', category: 'Sports Teams', width: 810, height: 1080 },
  { src: 'images/works-indian-society.webp', title: 'Indian Society', alt: 'Student society in navy polos with a gold peacock-feather design', category: 'Schools & Universities', width: 1280, height: 960 },
  { src: 'images/works-university.webp', title: 'University', alt: 'Large student group in black, gold and purple course shirts', category: 'Schools & Universities', width: 1280, height: 720 },
  { src: 'images/works-secondary-school.webp', title: 'Secondary School', alt: 'Students in black and lilac shirts with science drawings', category: 'Schools & Universities', width: 1280, height: 960 },
  { src: 'images/works-hiking.webp', title: 'Hiking', alt: 'Reunion group hiking in blue shirts with a sunset print on the back', category: 'Custom Designs', width: 721, height: 1280 },
  { src: 'images/works-church.webp', title: 'Church', alt: 'Church group in pale blue and yellow shirts with a cross and music notes', category: 'Custom Designs', width: 1280, height: 720 },
  { src: 'images/works-family-gathering.webp', title: 'Family Gathering', alt: 'Large family outdoors in matching red shirts', category: 'Custom Designs', width: 641, height: 360 },
  // Samples: replace these with photographs of corporate orders.
  { src: 'images/work-05.webp', title: 'Pinstripe', alt: 'Off-white pinstripe jersey with black sleeves', category: 'Corporate', width: 1000, height: 1550, concept: true },
  { src: 'images/work-07.webp', title: 'Sash', alt: 'Back of a black jersey with an orange diagonal sash and number 26', category: 'Corporate', width: 1200, height: 1200, concept: true },
]
