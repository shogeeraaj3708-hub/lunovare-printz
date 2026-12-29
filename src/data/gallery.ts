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
  { src: 'images/work-01.webp', title: 'Shard', alt: 'Orange jersey with black shard graphics rising from the hem', category: 'Custom Designs', width: 1200, height: 1500, concept: true },
  { src: 'images/work-02.webp', title: 'Hoops', alt: 'Green hooped jersey with a white collar', category: 'Sports Teams', width: 1500, height: 1100, concept: true },
  { src: 'images/work-03.webp', title: 'Varsity', alt: 'Navy jersey with gold chevron and gold collar', category: 'Schools & Universities', width: 1200, height: 1200, concept: true },
  { src: 'images/work-04.webp', title: 'Halftone', alt: 'Back of a red halftone jersey with player name and number 9', category: 'Sports Teams', width: 1200, height: 1600, concept: true },
  { src: 'images/work-05.webp', title: 'Pinstripe', alt: 'Off-white pinstripe jersey with black sleeves', category: 'Corporate', width: 1000, height: 1550, concept: true },
  { src: 'images/work-06.webp', title: 'Current', alt: 'Dark teal jersey covered in flowing wave lines', category: 'Custom Designs', width: 1200, height: 1500, concept: true },
  { src: 'images/work-07.webp', title: 'Sash', alt: 'Back of a black jersey with an orange diagonal sash and number 26', category: 'Corporate', width: 1200, height: 1200, concept: true },
  { src: 'images/work-08.webp', title: 'Varsity Back', alt: 'Close view of a navy jersey back with player name and number 10', category: 'Schools & Universities', width: 1500, height: 1100, concept: true },
]
