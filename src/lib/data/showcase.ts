/**
 * Example items for the public home page. Photos are served by the Unsplash
 * image CDN; `photo` is the path after https://images.unsplash.com/.
 */
export type ShowcaseItem = {
  id: string;
  name: string;
  photo: string;
  alt: string;
  /** Width / height ratio used to reserve space before the photo loads. */
  ratio: number;
  wants: string;
  area: string;
};

export const SHOWCASE: Record<string, ShowcaseItem> = {
  guitar: {
    id: "guitar",
    name: "Acoustic guitar",
    photo: "photo-1558098329-a11cff621064",
    alt: "A yellow acoustic guitar leaning against a wall",
    ratio: 4 / 5,
    wants: "a cycle",
    area: "Indiranagar, Bengaluru",
  },
  cycle: {
    id: "cycle",
    name: "City cycle",
    photo: "photo-1523740856324-f2ce89135981",
    alt: "A cruiser bicycle leaning on a yellow painted wall",
    ratio: 4 / 5,
    wants: "a guitar",
    area: "Koramangala, Bengaluru",
  },
  camera: {
    id: "camera",
    name: "Film camera",
    photo: "photo-1520549233664-03f65c1d1327",
    alt: "A brown and grey film SLR camera on a white surface",
    ratio: 1,
    wants: "a record player",
    area: "Bandra, Mumbai",
  },
  turntable: {
    id: "turntable",
    name: "Record player",
    photo: "photo-1603850121303-d4ade9e5ba65",
    alt: "A wooden record player with a vinyl record on it",
    ratio: 4 / 5,
    wants: "a film camera",
    area: "Andheri, Mumbai",
  },
  typewriter: {
    id: "typewriter",
    name: "Typewriter",
    photo: "photo-1558009250-d3d2229fdf28",
    alt: "A teal and black vintage typewriter",
    ratio: 4 / 3,
    wants: "headphones",
    area: "Salt Lake, Kolkata",
  },
  headphones: {
    id: "headphones",
    name: "Headphones",
    photo: "photo-1505740420928-5e560c06d30e",
    alt: "Black wireless headphones on a yellow background",
    ratio: 1,
    wants: "a typewriter",
    area: "Park Street, Kolkata",
  },
  books: {
    id: "books",
    name: "Novels",
    photo: "photo-1497633762265-9d179a990aa6",
    alt: "A row of books on a shelf, shot with a shallow focus",
    ratio: 3 / 4,
    wants: "board games",
    area: "Kothrud, Pune",
  },
  plant: {
    id: "plant",
    name: "Snake plant",
    photo: "photo-1592150621744-aca64f48394a",
    alt: "A green plant in a white ceramic pot",
    ratio: 4 / 5,
    wants: "plant cuttings",
    area: "Jubilee Hills, Hyderabad",
  },
  shoes: {
    id: "shoes",
    name: "Canvas shoes",
    photo: "photo-1525966222134-fcfa99b8ae77",
    alt: "A maroon canvas shoe on yellow fabric",
    ratio: 1,
    wants: "a backpack",
    area: "Hauz Khas, Delhi",
  },
  armchair: {
    id: "armchair",
    name: "Armchair",
    photo: "photo-1586023492125-27b2c045efd7",
    alt: "A yellow padded armchair with a wooden frame",
    ratio: 4 / 5,
    wants: "a study desk",
    area: "Anna Nagar, Chennai",
  },
  skateboard: {
    id: "skateboard",
    name: "Skateboard",
    photo: "photo-1547447134-cd3f5c716030",
    alt: "A skateboard with a blue patterned deck",
    ratio: 3 / 4,
    wants: "a cricket bat",
    area: "Sector 17, Chandigarh",
  },
};

/** Pairs traded on the hero stage: each person and the item they bring. */
export const HERO_TRADES = [
  {
    left: { person: "Aarav", area: "Indiranagar", item: SHOWCASE.guitar },
    right: { person: "Meera", area: "Koramangala", item: SHOWCASE.cycle },
  },
  {
    left: { person: "Kabir", area: "Bandra", item: SHOWCASE.camera },
    right: { person: "Ananya", area: "Andheri", item: SHOWCASE.turntable },
  },
  {
    left: { person: "Rohan", area: "Salt Lake", item: SHOWCASE.typewriter },
    right: { person: "Ishita", area: "Park Street", item: SHOWCASE.headphones },
  },
] as const;

/** Items shown on the shelf section, in display order. */
export const SHELF: ShowcaseItem[] = [
  SHOWCASE.armchair,
  SHOWCASE.camera,
  SHOWCASE.plant,
  SHOWCASE.skateboard,
  SHOWCASE.books,
  SHOWCASE.shoes,
  SHOWCASE.turntable,
  SHOWCASE.typewriter,
];
