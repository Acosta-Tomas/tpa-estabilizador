# Dónde pegar el Markdown del trabajo práctico

El contenido de la página inicial sale de **un único archivo**:

```text
src/content/tp.md
```

El compañero que prepara el informe debe abrir ese archivo desde la raíz del repositorio, reemplazar el aviso pendiente por el documento en Markdown y guardar. El archivo está reservado para el informe que aporta el equipo. No hace falta editar las páginas `.astro`, agregar frontmatter YAML ni tocar la navegación.

Con `npm run dev` iniciado, la página se actualiza al guardar. Para una publicación estática hay que volver a generar y desplegar el sitio; editar el archivo local no actualiza automáticamente GitHub Pages.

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
Y(s) &= G(s)C(s)E(s) + k_0 D(s)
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
