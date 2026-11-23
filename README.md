# TPA · Estabilizador de tensión

Sitio académico en Astro y Tailwind para el análisis de un estabilizador monofásico y su futura simulación de control.

## Trabajar localmente

En WSL, desde la raíz del proyecto:

```bash
cd ~/repos/tpa-estabilizador
npm install
npm run dev
```

Abrir la dirección local indicada por Astro. Si el servidor ya está iniciado en segundo plano, no hace falta iniciar otro:

```bash
npm run astro -- dev status
```

Para iniciarlo en segundo plano, ver sus registros o detenerlo:

```bash
npm run dev -- --background
npm run astro -- dev logs
npm run astro -- dev stop
```

## Pegar el documento del TP

**Reemplazar el contenido de `src/content/tp.md` por el Markdown del informe.** No hace falta editar componentes ni agregar una cabecera YAML.

Ver [la guía de carga](context/como-cargar-el-tp.md) para títulos, tablas, fórmulas, imágenes y fuentes. El índice de la página se genera a partir de los encabezados.

## Páginas y archivos

| Ruta o archivo | Propósito |
| --- | --- |
| `/` | Documento del TP |
| `/simulacion/` | Página preparada para la simulación |
| `src/content/tp.md` | Texto del documento publicado |
| `context/estado-y-pendientes.md` | Decisiones, modelo, fuentes y pendientes del equipo |
| `context/como-cargar-el-tp.md` | Instrucciones para pegar el informe |
| `src/components/` | Navbar y diagrama SVG reutilizables |
| `src/layouts/BaseLayout.astro` | Estructura común de ambas páginas |
| `src/styles/global.css` | Tailwind y estilos del documento |

La simulación tiene por ahora un diagrama estático del modelo y una explicación de las variables previstas. Todavía no ejecuta cálculos ni ofrece controles numéricos. El informe lo incorpora el compañero en `src/content/tp.md`. Hasta entonces, la página muestra únicamente un aviso de documento pendiente. El resumen de la conversación permanece en `context/estado-y-pendientes.md` y no se publica como informe.

## Generar el sitio

```bash
npm run build
npm run preview
```

El resultado estático queda en `dist/`. El soporte de ecuaciones usa `@astrojs/markdown-remark`, `remark-math`, `rehype-katex` y KaTeX; se procesa durante la construcción. El contenido no depende de un servicio remoto para dibujar fórmulas.

La navegación usa el `BASE_URL` de Astro. Para GitHub Pages todavía falta definir el repositorio, configurar `site`/`base` y preparar el despliegue.
