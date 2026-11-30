# TPA · Estabilizador de tensión

Sitio estático en Astro con dos páginas: simulación de un estabilizador monofásico y documento del trabajo práctico. La simulación ofrece escalón, rampa y pulso, selección de acciones P/I/D, pausa, reinicio, diagrama y gráficos.

## Uso local

Se necesita Node compatible con `package.json` (Node 24 es el utilizado en GitHub Actions).

```bash
cd ~/repos/tpa-estabilizador
npm ci
npm run dev -- --background --host 127.0.0.1
```

Abrir la URL indicada por Astro, normalmente:

- Simulación: `http://127.0.0.1:4321/tpa-estabilizador/`
- Documento: `http://127.0.0.1:4321/tpa-estabilizador/documento/`

El prefijo `/tpa-estabilizador/` coincide con la ruta del proyecto en GitHub Pages.

```bash
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
```

Si el servidor ya está activo, usar su URL sin iniciar otra instancia.

## Contenido

| Archivo o carpeta | Uso |
| --- | --- |
| `src/pages/index.astro` | Simulación |
| `src/pages/documento.astro` | Documento e índice lateral |
| `src/content/tp.md` | Copia web del informe, todavía provisoria |
| `src/content/modelo-simulacion.md` | Explicación breve en el desplegable de la simulación |
| `src/components/` | Diagrama, controles y gráficos |
| `src/scripts/` y `src/simulation/` | Interfaz y cálculo del modelo actual |
| `src/markdown/` | Conversión de marcas de títulos exportadas por Google Docs |
| `public/favicon.svg` | Icono del sitio |

Cuando llegue el documento corregido, reemplazar `src/content/tp.md` por su adaptación a Markdown, sin carátula con datos personales ni índice impreso. El menú se genera desde los títulos. La imagen del diagrama original está incrustada en el Markdown actual y se conserva al publicarlo.

El cálculo es un modelo académico con parámetros adoptados; no identifica la dinámica del dispositivo comercial. Las funciones y valores se explican dentro de la simulación.

## Compilar y comprobar la publicación

```bash
npm run build
```

Se generan únicamente la simulación, el documento y sus recursos en `dist/`. Esa carpeta no se sube al repositorio: GitHub Actions la genera al publicar.

Para revisar la compilación en el equipo, detener antes el servidor de desarrollo y ejecutar:

```bash
npm run astro -- dev stop
npm run preview -- --host 127.0.0.1
```

## GitHub Pages

La configuración de Astro y `.github/workflows/deploy.yml` ya están preparadas para este repositorio.

1. En GitHub, entrar a **Settings → Pages**.
2. En **Build and deployment → Source**, elegir **GitHub Actions**.
3. Subir los cambios a `main`. El workflow **Publicar en GitHub Pages** compila y despliega automáticamente. También se puede ejecutar desde **Actions → Publicar en GitHub Pages → Run workflow** una vez que el archivo esté en GitHub.
4. Esperar a que termine correctamente y abrir **Settings → Pages → Visit site**.

Las direcciones previstas son:

- Simulación: <https://acosta-tomas.github.io/tpa-estabilizador/>
- Documento: <https://acosta-tomas.github.io/tpa-estabilizador/documento/>

Con GitHub Free, Pages requiere un repositorio público. Los planes Pro, Team y Enterprise también admiten repositorios privados según sus condiciones. Esta configuración no cambia la visibilidad del repositorio.

Referencias: [guía oficial de Astro para GitHub Pages](https://docs.astro.build/en/guides/deploy/github/) y [disponibilidad de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).
