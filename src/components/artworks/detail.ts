import { trackShareAction } from '../../utils/analytics';

const viewer = document.querySelector<HTMLDialogElement>('#viewer')!;
const stage = document.querySelector<HTMLElement>('#stage')!;
const opener = document.querySelector<HTMLAnchorElement>('#enlarge')!;
const image = document.querySelector<HTMLImageElement>('#original')!.cloneNode() as HTMLImageElement;
image.removeAttribute('id');
const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
const minus = document.querySelector<HTMLButtonElement>('#minus')!;
const plus = document.querySelector<HTMLButtonElement>('#plus')!;
const points = new Map<number, PointerEvent>();
let scale = 1, x = 0, y = 0;
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(n, limit));

function render() {
  const w = stage.clientWidth, h = stage.clientHeight;
  const fittedWidth = Math.min(w, h * ratio);
  x = clamp(x, Math.max(0, (fittedWidth * scale - w) / 2));
  y = clamp(y, Math.max(0, (fittedWidth / ratio * scale - h) / 2));
  image.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  stage.style.cursor = scale > 1 ? 'grab' : 'default';
  minus.disabled = scale <= 1;
  plus.disabled = scale >= 8;
}

function zoom(factor: number, cx = 0, cy = 0) {
  const next = Math.min(8, Math.max(1, scale * factor));
  x = cx + (x - cx) * next / scale;
  y = cy + (y - cy) * next / scale;
  scale = next;
  render();
}
function reset() { scale = 1; x = y = 0; render(); }

opener.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  // The page shows a screen-size copy. Fullscreen loads the original from src.
  image.removeAttribute('srcset');
  stage.append(image);
  viewer.showModal();
  reset();
});
viewer.onclose = () => { points.clear(); opener.focus({ preventScroll: true }); };
document.querySelector<HTMLButtonElement>('#close-view')!.onclick = () => viewer.close();
document.querySelector<HTMLButtonElement>('#reset')!.onclick = reset;
minus.onclick = () => zoom(1 / 1.5);
plus.onclick = () => zoom(1.5);
window.addEventListener('resize', () => { if (viewer.open) render(); });

viewer.onkeydown = event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  switch (event.key) {
    case '+': case '=': zoom(1.5); break;
    case '-': zoom(1 / 1.5); break;
    case '0': reset(); break;
    case 'ArrowLeft': x += 60; break;
    case 'ArrowRight': x -= 60; break;
    case 'ArrowUp': y += 60; break;
    case 'ArrowDown': y -= 60; break;
    default: return;
  }
  event.preventDefault();
  render();
};
stage.onwheel = e => {
  if (e.ctrlKey) return;
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * .002), e.clientX - stage.clientWidth / 2, e.clientY - stage.clientHeight / 2);
};
stage.onpointerdown = e => {
  if (points.size >= 2 || e.button !== 0) return;
  stage.setPointerCapture(e.pointerId);
  points.set(e.pointerId, e);
};
stage.onlostpointercapture = e => points.delete(e.pointerId);
stage.onpointermove = e => {
  const last = points.get(e.pointerId);
  if (!last) return;
  const other = [...points.values()].find(p => p.pointerId !== e.pointerId);
  points.set(e.pointerId, e);
  x += (e.clientX - last.clientX) / points.size;
  y += (e.clientY - last.clientY) / points.size;
  if (other) {
    const distance = (p: PointerEvent) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    zoom(distance(e) / Math.max(1, distance(last)),
      (e.clientX + other.clientX - stage.clientWidth) / 2,
      (e.clientY + other.clientY - stage.clientHeight) / 2);
  } else render();
};

document.addEventListener('keydown', event => {
  if (viewer.open || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      event.target instanceof HTMLInputElement || event.repeat) return;
  const rel = event.key === 'ArrowLeft' ? 'prev' : event.key === 'ArrowRight' ? 'next' : null;
  if (rel) document.querySelector<HTMLAnchorElement>(`.rail [rel="${rel}"]`)?.click();
});

const back = document.querySelector<HTMLAnchorElement>('#gallery-link')!;
if (document.referrer === back.href && history.length > 1) {
  back.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    history.back();
  };
}
const field = document.querySelector<HTMLInputElement>('#manual')!;
const feedback = document.querySelector<HTMLElement>('#feedback')!;
const share = document.querySelector<HTMLButtonElement>('#native')!;
const copy = document.querySelector<HTMLButtonElement>('#copy')!;
const slug = document.querySelector<HTMLElement>('article[data-slug]')!.dataset.slug!;
function announce(message: string, manual = false) {
  field.hidden = !manual;
  feedback.replaceChildren(document.createTextNode(message));
}
copy.hidden = false;
share.hidden = typeof navigator.share !== 'function';
copy.onclick = async () => {
  try { await navigator.clipboard.writeText(field.value); }
  catch { announce('Couldn’t copy automatically. Select and copy below.', true); return; }
  announce('Link copied');
  trackShareAction({ monster: 'artooo', content_type: 'artwork', slug, action: 'copy_link' });
};
share.onclick = async () => {
  try { await navigator.share({ title: document.title, url: field.value }); }
  catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') announce('Share cancelled.');
    else announce('Couldn’t open sharing. Copy the link instead.', true);
    return;
  }
  announce('Share options opened');
  trackShareAction({ monster: 'artooo', content_type: 'artwork', slug, action: 'share_options_opened' });
};
