const shots = {
  terrace: {
    src: "/photos/terrace.jpg",
    alt: "Brick terraced houses with front doors on Little Green Street in Tufnell Park, London",
  },
  living: {
    src: "/photos/living.jpg",
    alt: "A bright room in a home, with daylight coming through a glass roof and doors to the garden",
  },
  keys: {
    src: "/photos/keys.jpg",
    alt: "A furnished sitting room with sofas and a low table",
  },
  block: {
    src: "/photos/block.jpg",
    alt: "A row of family houses with front gardens on a street in Haringey, London",
  },
} as const;

export type PhotoName = keyof typeof shots;

export function Photo({ name }: { name: PhotoName }) {
  const shot = shots[name];
  return (
    <figure className="photo">
      <img src={shot.src} alt={shot.alt} />
    </figure>
  );
}
