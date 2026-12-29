import { defaults, templates } from "../../../print/model";
import { svg } from "../../../print/draw";
export const getStaticPaths = () =>
  templates.map((t) => ({ params: { id: t.id } }));
export function GET({ params }: { params: { id: string } }) {
  const repeating = [
    "graph-paper",
    "lined-paper",
    "dot-grid-paper",
    "isometric-paper",
    "hexagonal-paper",
    "triangle-grid-paper",
  ].includes(params.id);
  const page = svg({
    ...defaults(params.id),
    opacity: 100,
    weight: repeating ? (params.id === "dot-grid-paper" ? 0.55 : 0.32) : 0.53,
  });
  // Frame a representative area of dense, repeating paper at gallery scale only.
  return new Response(
    repeating
      ? page.replace('viewBox="0 0 210 297"', 'viewBox="5 5 105 148.5"')
      : page,
    {
      headers: { "Content-Type": "image/svg+xml" },
    },
  );
}
