# Dónde pegar el Markdown del trabajo práctico

El contenido de la pestaña **Trabajo práctico**, en `/documento/`, sale de **un único archivo**:

```text
src/content/tp.md
```

Cuando el informe de Google Docs esté listo, el equipo exporta su versión en Markdown y adapta ese contenido en `src/content/tp.md`. Este archivo ya contiene una versión del informe y debe actualizarse con cuidado. No hace falta editar las páginas `.astro`, agregar frontmatter YAML ni tocar la navegación.

Con `npm run dev` iniciado, la página se actualiza al guardar. Para una publicación estática hay que volver a generar y desplegar el sitio; editar el archivo local no actualiza automáticamente GitHub Pages.

## Qué archivo se edita y cuál se genera

| Material | Función |
| --- | --- |
| Informe de Google Docs | Documento principal que el equipo revisa y entrega. |
| `context/correcciones-documento-tp.md` | Propuesta de correcciones y desarrollo de transferencias; no es el informe completo. |
| `.preview/revision-tp.html` | Vista generada de esa misma propuesta, con ecuaciones y diagramas. Se lee o comparte, pero se edita el Markdown de origen. |
| `src/content/tp.md` | Versión del informe que muestra la página principal de la web. No se actualiza automáticamente cuando se modifica la propuesta. |

No hay un segundo Markdown especial para renderizar. Los delimitadores `$` y `$$` forman parte de la sintaxis del mismo archivo editable. El generador los convierte en fórmulas visibles dentro del HTML.

## Cómo llevar esta revisión a Google Docs

1. Generar la vista con `npm run vista:tp` y abrir `.preview/revision-tp.html` en un navegador. El HTML incluye sus imágenes y fuentes, por lo que se puede leer sin un servidor. Usarlo como referencia visual.
2. En el Markdown, seleccionar los apartados **4.7.1 a 4.7.9 y 4.8.1 a 4.8.8** que se incorporarán al informe y agregar las fuentes correspondientes a su bibliografía. No copiar las instrucciones de trabajo ni los antecedentes plegados como si fueran parte de la entrega.
3. Para el texto y los títulos, copiar el contenido Markdown y usar **Pegar desde Markdown** en el documento de Google Docs. Google documenta esa opción de pegado. [Ayuda de Google](https://support.google.com/docs/answer/12014036?hl=es).
4. Insertar las figuras desde los PNG de `context/diagramas-transferencias/`: `06-modelo-propuesto-completo.png`, `07-modelo-propuesto-referencia.png`, `08-modelo-propuesto-alimentacion.png`, `04-pid-paralelo.png` y `09-pulso-red.png`. Las rutas relativas del repositorio no incorporan por sí solas esos archivos a un Google Doc.
5. Revisar las ecuaciones por separado. No se ha verificado que el pegado Markdown convierta nuestras expresiones LaTeX en ecuaciones nativas de Docs, y copiar el HTML tampoco garantiza esa conversión. Para ecuaciones editables, usar **Insertar → Símbolos → Ecuación** y reconstruirlas con el editor, tomando el HTML como referencia. Google documenta el editor y sus atajos. [Ayuda de ecuaciones](https://support.google.com/docs/answer/160749?hl=es). Si se busca una conversión automática completa, queda pendiente preparar y verificar una exportación de documento; no se incluye en este flujo.
6. Comparar nombres, signos, denominadores, subíndices, numeración de figuras y fuentes con la vista HTML. El análisis del error de 4.8 debe incorporarse con sus hipótesis y condiciones de estabilidad. No copiar automáticamente el análisis anterior de los antecedentes.

Una vez cerrado el contenido en Google Docs, actualizar la copia web de `src/content/tp.md` y revisar su renderizado. No hay sincronización automática entre Docs y el repositorio.

## Encabezados e índice

La página ya tiene el título general «Estabilización de tensión». Se recomienda comenzar las secciones del documento con `##` y los subapartados con `###`:

```markdown
## Introducción

Texto de la introducción.

## Alcance

### Contexto y carga

Descripción del caso.
```

El índice se genera a partir de los encabezados de niveles 1 a 3 y crea sus enlaces automáticamente. No hay que mantener una segunda lista de secciones. Si el Markdown recibido incluye un título `#`, también se renderiza; se puede quitar para evitar repetir el título visual.

No encerrar todo el documento en un bloque de código. Si llega envuelto de esa forma, quitar solamente las líneas externas que abren y cierran ese bloque. Conservar los bloques de código que sí pertenezcan al informe.

## Ecuaciones

Se usa sintaxis LaTeX con KaTeX. Para ecuaciones en el párrafo:

```markdown
El error es $e(t) = r(t) - y_m(t)$.
```

Para una ecuación centrada, escribir cada delimitador `$$` en su propia línea y dejar líneas en blanco alrededor del bloque:

```markdown
$$
\frac{Y(s)}{R(s)} = \frac{C(s)G(s)}{1 + C(s)G(s)H(s)}
$$
```

En el archivo `.md`, usar una sola barra invertida en `\frac`, `\tau`, `\Delta`, etc. No usar los delimitadores `\(...\)` o `\[...\]` como sustitutos de `$` o `$$` en este proyecto. No poner las ecuaciones entre comillas de código si se desea que se dibujen.

Para varias líneas:

```markdown
$$
\begin{aligned}
E(s) &= R(s) - H(s)Y(s) \\
Y(s) &= G_{auto}(s)\left[V_{in}(s)+G_{pos}(s)X(s)\right]
\end{aligned}
$$
```

Un signo de precio literal puede escribirse como `\$`. Revisar las fórmulas luego de pegar: el renderizado no verifica su validez física ni sus unidades.

## Tablas, listas y fuentes

Dejar una línea en blanco antes de las tablas y las listas:

```markdown
| Variable | Símbolo | Unidad |
| --- | --- | --- |
| Referencia | $r(t)$ | V RMS |
| Salida | $y(t)$ | V RMS |

- Primer elemento.
- Segundo elemento.

Según la [ficha técnica de PYSEL](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf), p. 2, ...
```

La página admite tablas, listas, citas, enlaces y bloques de código. Las tablas y ecuaciones anchas tienen desplazamiento horizontal en pantallas pequeñas. Mantener las fuentes cerca de las afirmaciones y una bibliografía final; pegar Markdown no incorpora automáticamente las referencias de Word.

## Imágenes y diagramas del documento

Para imágenes propias, copiarlas junto al Markdown en una carpeta como `src/content/imagenes/` y enlazarlas con rutas relativas:

```markdown
![Diagrama funcional del lazo de control](./imagenes/diagrama-control.svg)
```

Astro procesa las imágenes locales referenciadas desde Markdown. Este enfoque permite generar rutas compatibles con el `base` de GitHub Pages. No pegar rutas de Windows, rutas `file://` ni capturas que solo existan en el portapapeles. Conservar textos alternativos descriptivos.

El diagrama de la página de simulación está en `src/components/ControlDiagram.astro` y no se inserta automáticamente en el informe. Si el informe incluye su propia figura, cargarla y revisar su coherencia con ese componente. Los bloques Mermaid no se convierten en diagramas con la configuración actual.

## Qué no se publica como documento

`context/estado-y-pendientes.md` es un registro interno de trabajo. No pegar allí el informe esperando verlo en la web. El archivo publicado es `src/content/tp.md`.

## Revisión después de pegar

1. Ejecutar `npm run dev` y abrir la dirección local indicada.
2. Revisar títulos, índice, tablas, ecuaciones, figuras, enlaces y bibliografía.
3. Comparar el texto con la versión del informe que se va a entregar.
4. Ejecutar `npm run build` antes de publicar para detectar errores de compilación.

La web no sincroniza automáticamente un archivo Word o PDF editado por separado. El equipo debe controlar que ambas versiones correspondan al mismo contenido.
