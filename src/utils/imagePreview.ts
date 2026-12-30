import previews from '../data/imagePreviews.json';
import { img } from './url';

const manifest: Record<string, { width: number; src: string }[]> = previews;
/** Smallest preview, or with `large` the screen-size copy (up to 1600 px) made for artworks. */
export function preview(path: string, large = false): string {
  const src = manifest[path]?.[0]?.src || path;
  return img(large ? src.replace(/-\d+\.webp$/, '-large.webp') : src);
}
export function previewSrcset(path: string): string | undefined {
  return manifest[path]?.map(v => `${img(v.src)} ${v.width}w`).join(', ');
}
