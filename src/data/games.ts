// Register only approved games with a real local route. Keep drafts out of discovery.
interface Game {
  slug: string;
  title: string;
  description: string;
  category: string;
  published: boolean;
}

export const games: Game[] = [];
