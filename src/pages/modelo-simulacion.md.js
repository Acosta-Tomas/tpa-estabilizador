import source from '../content/modelo-simulacion.md?raw';

export const prerender = true;

// El archivo descargable y la explicación renderizada usan el mismo Markdown.
export function GET() {
  return new Response(source, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': 'attachment; filename="modelo-y-parametros-de-la-simulacion.md"',
    },
  });
}
