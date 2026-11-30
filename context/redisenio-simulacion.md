# Rediseño de la simulación

## Estado vigente

- La raíz abre la simulación. El panel contiene el enlace a `/documento/`, que tiene un enlace de regreso. Se retiró la navbar.
- En escritorio (desde 1366 px), los controles ocupan un panel izquierdo fijo de 20 rem. Su parte central se desplaza cuando falta altura; red, salida y pausa/reinicio siguen accesibles.
- En pantallas menores, el mismo panel abre como drawer modal. Cierra con su botón, Escape o el fondo; Aplicar lo cierra para mostrar los gráficos. Abrir/cerrar no reinicia el modelo. La barra compacta mantiene Controles, red y pausa a mano.
- P, I y D son casillas independientes. Cambiarlas reinicia tiempo, red y estados, conservando los ajustes preparados de las perturbaciones. Pausar conserva los estados; Reiniciar conserva la combinación elegida.
- Escalón, rampa y pulso tienen controles de variación en pasos de 5 V y un botón Aplicar. Rampa y pulso también tienen duración. Ajustar no cambia la red actual.
- Cada perfil parte de la red actual. Otro ensayo se habilita al terminar el perfil y confirmar establecimiento; no se borran posición, velocidad ni memoria integral entre perfiles encadenados.
- Si un ajuste preparado queda fuera de rango porque cambió la red, los signos permiten corregirlo hacia un valor válido. Aplicar exige un destino entre 160 y 230 V y una variación distinta de cero.

| Ajuste | Intervalo | Origen |
| --- | --- | --- |
| Red durante los perfiles | 160–230 V | Rango comercial documentado |
| Variación preparada | Pasos de 5 V, respecto de la red actual | Elección de interfaz |
| Duración de rampa | 1–10 s; inicial 3 s | Elección didáctica |
| Duración de pulso | 0,5–3 s; inicial 1 s | Elección didáctica |

## Modelo y contenido

Se usa el modelo de los apartados 4.7.8, 4.7.9 y 4.8 de `correcciones-documento-tp.md`, implementado en `src/simulation/regulator.js`. No importa el motor anterior ni sus parámetros.

K=1 fija la escala de mando y tau_m=0,2 s es una hipótesis temporal. Igualando el polinomio del PID ideal con 0,2(s+3)(s+4)(s+5) se obtienen Kp=9,4; Ki=12; Kd=1,4. El tipo se obtiene del lazo reducido y la estabilidad se calcula por separado. I e I+D se pueden ejecutar con aviso de inestabilidad durante el intervalo de observación. El modelo no incluye saturaciones ni límites mecánicos. Los impulsos de D ideal se marcan como eventos, sin inventar picos finitos.

Los gráficos muestran red/salida/referencia y señales P/I/D/suma. El desplegable final explica brevemente el cálculo mediante `src/content/modelo-simulacion.md`. El desarrollo y la verificación numérica quedan en `context/modelo-numerico-verificacion.md`; `npm run verificar:modelo` recalcula las comparaciones.

El documento de Google Docs sigue siendo la entrega principal. `src/content/tp.md` se actualizará al cerrar esa versión; este rediseño no le incorpora automáticamente el desarrollo de la simulación.

## Verificación del panel y los controles

- En navegador: rampa 220→230→220 V y escalones 220→160→170 V, sin bloqueo de los signos al alcanzar los límites.
- I sola ejecutada con pulso; pausa desde la barra compacta, continuación desde el panel, fin del intervalo y reinicio comprobados.
- Cambio de PID durante pausa comprobado: vuelve a 220 V, tiempo cero y curvas limpias.
- Límites de duración comprobados en los controles: rampa 1 y 10 s; pulso 0,5 y 3 s. Los signos se deshabilitan en los extremos.
- Vistas de 1366×900, 1280×720 y 375×812: panel fijo al desplazar el contenido, drawer sin desborde horizontal, cierre con Escape y botón, y retorno del foco a Controles. Abrir/cerrar y cambiar el tamaño conservan los ajustes.
- Navegación al documento y regreso comprobada. Sin errores en la consola del navegador durante esta revisión.
- `npm test`: 38 pruebas aprobadas, incluidas 14 del modelo y ajustes nuevos y 24 del motor anterior. `npm run build` y `git diff --check` correctos.

## Diagrama incorporado

El diagrama ya está incorporado por encima de los gráficos. Conserva referencia, comparador, accionamiento, servomotor con escobilla, autotransformador de dos entradas, carga y medición del original del TP. El controlador se abre en tres ramas P/I/D y sumador; las ramas desactivadas se muestran grises y se identifican como desactivadas. Se mantienen los nombres de señales del dibujo original.

Sus valores se actualizan desde la misma muestra que los gráficos: error, mando total, red, perturbación, salida y medición. Las salidas P/I/D usan la escala relativa del modelo. Se muestra el efecto de posición en V equivalentes, sin inventar recorrido físico de escobilla ni tensión eléctrica de motor. D numérica es la parte regular; los impulsos siguen marcados en el gráfico. El usuario pidió letras más chicas y retirar la leyenda inferior del diagrama; se aplicaron ambos ajustes.

Se comprobaron las ocho combinaciones del controlador, coincidencia de señales con gráficos, pausa/reinicio, escalón, rampa y retorno de pulso. En 1366×768 y 1920×1080 entran el diagrama y ambos gráficos con controles abiertos. Por debajo de 1366 px los controles pasan a drawer; abrir/cerrar y redimensionar conserva la prueba. El diagrama solo se desplaza horizontalmente dentro de su propia región en pantallas angostas.

La entrega de Google Docs y `src/content/tp.md` no se modificaron para incorporar esta visualización.
