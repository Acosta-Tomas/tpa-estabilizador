# TPA · Estabilizador de tensión

Sitio académico en Astro y Tailwind para el análisis de un estabilizador monofásico y su simulación didáctica de control.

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
| `/simulacion/` | Escenarios de perturbación y comparación de acciones de control |
| `src/content/tp.md` | Texto del documento publicado |
| `src/content/modelo-simulacion.md` | Funciones, valores, justificación y alcance del modelo ejecutado |
| `/modelo-simulacion.md` | Descarga del mismo Markdown que se muestra en el simulador |
| `context/estado-y-pendientes.md` | Decisiones, modelo, fuentes y pendientes del equipo |
| `context/como-cargar-el-tp.md` | Instrucciones para pegar el informe |
| `src/components/` | Navbar y diagrama SVG reutilizables |
| `src/layouts/BaseLayout.astro` | Estructura común de ambas páginas |
| `src/styles/global.css` | Tailwind y estilos del documento |

El documento principal se edita en Google Docs; su adaptación a Markdown se revisará al cerrar el TP. El contexto interno no se publica como informe.

## Simulación

La interfaz ofrece cuatro casos predefinidos: red estable en 220 V, subida gradual a 230 V, caída brusca a 190 V y aumento a 230 V durante 1 s. El docente elige un caso y lo ejecuta, pausa, continúa o reinicia. Tres interruptores permiten activar P, I y D para comparar P, PI, PD y PID; también se puede ver la respuesta sin control o aislar acciones sin P. Cambiar acciones o escenario reinicia desde el mismo equilibrio. Son experimentos académicos, no modos configurables documentados del PYSEL. Referencia y carga permanecen fijas.

La tarjeta principal ubica casos y controles a la izquierda, y gráficos a la derecha. Un gráfico muestra las salidas P, I, D y su suma en una escala relativa común; otro muestra red, salida y referencia en voltios. La suma se dibuja antes de limitar el mando y se informa por separado el mando aplicado. Debajo de esa tarjeta el diagrama completo del TP permanece visible, seguido por las conclusiones. En pantallas pequeñas los controles y los gráficos se apilan. Las fórmulas y la fundamentación pertenecen al documento. La base teórica principal es *Teoría de Control para Informáticos* (Fusario y colaboradores, CEIT, 2022), §§7.3.1–7.3.6, pp. 173–180.

Se muestran máximo desvío y tiempo fuera de banda. Al terminar, `src/simulation/conclusions.js` resume la respuesta calculada y, cuando corresponde, ejecuta una referencia con Solo P o Sin control bajo el mismo modelo y perturbación para comparar sus resultados. No afirma que agregar acciones siempre mejore la regulación. `src/simulation/metrics.js` define un retorno observado a banda después del último cambio de red, sin nuevas salidas y con al menos 1 s hasta terminar (muestras cada 0,05 s). El último error no se presenta como error estacionario.

Las correcciones propuestas para trasladar al Google Docs se encuentran en [context/correcciones-documento-tp.md](context/correcciones-documento-tp.md). Se mantienen separadas del Markdown del informe para que el compañero pueda contrastarlas con su versión más reciente.

El enlace visible **Ver funciones, valores y justificación** abre la explicación del modelo dentro del simulador. Se renderiza desde [src/content/modelo-simulacion.md](src/content/modelo-simulacion.md), que también se descarga desde un endpoint estático. El documento explica el origen de cada dato, las ecuaciones, el significado y efecto de los valores, las funciones de transferencia, las limitaciones y su fundamento bibliográfico. Es material complementario para incorporar al Google Docs; no reemplaza automáticamente el informe existente. Los números internos son una parametrización didáctica de trabajo, no una identificación del equipo ni una sintonización óptima.

`src/simulation/model.js` concentra el modelo y los parámetros adoptados. Se usa la aproximación lineal del TP, PID con derivada filtrada, límites del actuador y anti-windup; los tiempos y ganancias no están identificados en el equipo comercial. La entrada fuera del rango documentado se rechaza sin inferir umbrales de corte ni fallos.

Para verificar equilibrio, respuesta, límites y convergencia numérica:

```bash
npm test
```

Los saltos de red se integran respetando la continuidad del estado mecánico. El aumento breve usa tensión eficaz y no representa un pico eléctrico de microsegundos.

## Generar el sitio

```bash
npm run build
npm run preview
```

El resultado estático queda en `dist/`. El soporte de ecuaciones usa `@astrojs/markdown-remark`, `remark-math`, `rehype-katex` y KaTeX; se procesa durante la construcción. El contenido no depende de un servicio remoto para dibujar fórmulas.

La navegación usa el `BASE_URL` de Astro. Para GitHub Pages todavía falta configurar `site`/`base` y preparar el despliegue.


## Ver la revisión con fórmulas

El archivo de edición es `context/correcciones-documento-tp.md`. Los signos `$` y `$$` son delimitadores matemáticos de Markdown; para leer las ecuaciones renderizadas se puede generar una vista HTML:

```sh
npm run vista:tp
```

Se crea `.preview/revision-tp.html`, con fórmulas, fuentes y diagramas incluidos. Se puede abrir en un navegador o compartir como un solo archivo. La vista omite las observaciones históricas plegadas del Markdown y conserva el desarrollo actual. Para verla mediante un servidor local que lee el Markdown al recargar:

```sh
npm run vista:tp -- --serve
```

Abrir `http://localhost:4371/revision-tp.html`. Los diagramas se pueden ampliar. El HTML es una salida generada: las modificaciones se hacen en el Markdown y después se vuelve a generar la vista. Para leer el archivo generado no hace falta dejar ningún servidor activo. El traspaso a Google Docs y la diferencia entre la propuesta y el informe web están explicados en [la guía de carga del TP](context/como-cargar-el-tp.md).
