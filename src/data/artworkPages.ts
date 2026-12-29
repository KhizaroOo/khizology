import { artworks, type Artwork } from './artworks';

// Image observations for the selected works. Artist notes stay in the gallery registry.
const captions = {
  'the-silent-summit': 'Explore The Silent Summit by KhizoOo, a hand-drawn mountain sketch featuring rugged textures, earthy colours and a soft blue sky.',
  'portal-to-the-past': 'A pair of weathered green doors sits in a broken brick wall. A small dark latch joins the two doors against the yellow background.',
  'blooming-frog': 'A single red flower grows from the head of a green frog. Its tall stem rises between the eyes, above the frog’s wide, low pose.',
  'captured-mermaid': 'A mermaid curls inside a green glass bottle. Her tail reaches up toward the narrow neck, just below the cork.',
  'a-skull-rose-fusion': 'A red rose forms the top of a skull. Green leaves spread out beside the eye sockets and the jaw rests on a thorny stem.',
  'whale-trip': 'A small traveller in orange leans forward on the back of a blue whale. The rider’s legs hang down beside the whale’s fin.',
  'life-within-the-jar': 'A tiny green shoot grows from a mound of earth in a jar. Another layer of soil sits above it at the mouth of the jar.',
  'bearded-titan': 'A dark beard frames a man’s face on yellow paper. Heavy eyebrows and deep shadows around the eyes draw attention to his direct gaze.',
  'crocodile-whiskey': 'A green crocodile peers over the rim of a glass. Its tail curls among the ice cubes in the amber liquid below.',
  'mysterious-giantess': 'A giant figure in pink towers over a row of houses. A bridge crosses in front of her and green foliage hides her face.',
  'dreams-reality': 'A face tilts upward with closed eyes. Loose looping lines surround the portrait and trail down the sides of the page.',
};

export const artworkPages = Object.entries(captions).map(([slug, caption]) => {
  const art = artworks.find(item => item.slug === slug);
  if (!art?.story || !art.whatIWasThinking || !art.behindTheSketch) throw new Error('Missing artist notes for ' + slug);
  return { art, caption, path: '/artworks/' + slug };
});

export function artworkPath(art: Artwork) {
  return artworkPages.find(page => page.art.slug === art.slug)?.path ?? '/artworks/#art-' + art.slug;
}
