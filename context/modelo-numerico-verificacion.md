# Modelo numérico: desarrollo y verificación interna

Este archivo permite revisar los cálculos de la simulación. No se incorpora automáticamente al informe de Google Docs ni a su copia src/content/tp.md. La web ofrece una explicación breve y desplegable en la misma página del simulador.

## Relación con el documento

Se utilizan las funciones adoptadas en los apartados 4.7.8, 4.7.9 y 4.8 de context/correcciones-documento-tp.md:

$$
G(s)=\frac{K}{s(\tau_m s+1)},\quad C(s)=K_p+\frac{K_i}{s}+K_ds.
$$

La simulación usa PID ideal. Se mantienen referencia física de 220 V, carga fija y medición ideal. La entrada de red se suma dentro del modelo del autotransformador antes del proceso eléctrico. Se adopta $G_{auto}=1$ y $H=1$.

## Hipótesis y cálculo de los parámetros

- $K=1$ fija la escala de mando del modelo equivalente. No identifica las ganancias físicas de cada componente.
- $\tau_m=0{,}2\ \mathrm{s}$ fija una escala temporal para el ejemplo; no es un dato del fabricante.
- Se eligen como objetivo de diseño los polos $-3,-4,-5\ \mathrm{s}^{-1}$, para una respuesta breve y observable.
- Las ganancias se obtienen igualando coeficientes; no se presentan como una sintonización óptima ni identificada.

$$
P_{LC}(s)=\tau_m s^3+(1+KK_d)s^2+KK_ps+KK_i.
$$

$$
0{,}2(s+3)(s+4)(s+5)=0{,}2s^3+2{,}4s^2+9{,}4s+12.
$$

Por lo tanto, $K_p=9{,}4$, $K_i=12$ y $K_d=1{,}4$. Se exploraron también los objetivos $(-2,-3,-4)$ y $(-4,-5,-6)$; se conservó el conjunto intermedio. Esta elección se justifica para el ejemplo académico, no para controlar un equipo real sin identificación.

La transferencia de alimentación a salida queda:

$$
T_{in}(s)=\frac{s^2(0{,}2s+1)}{0{,}2s^3+2{,}4s^2+9{,}4s+12}.
$$

El mando tiene unidades relativas: $K_p$ en mando/V, $K_i$ en mando/(V·s) y $K_d$ en mando·s/V. No son voltios entregados a la carga. Se trabaja con la ganancia conjunta de la planta; no se infieren milímetros, grados ni porcentajes reales de escobilla.

## Ecuaciones que ejecuta el motor

La corrección $c(t)=K_{pos}K_{auto}x(t)$ expresa el efecto de la posición sobre la tensión, en V equivalentes. Es un cambio de coordenadas permitido por las ganancias constantes:

$$
y(t)=V_{in}(t)+c(t),\quad e(t)=220-y(t),\quad v=dc/dt.
$$

En tramos continuos:

$$
\frac{dc}{dt}=v,\qquad
\tau_m\frac{dv}{dt}+v=K(K_pe+z-K_d[v+dV_{in}/dt]),\qquad
\frac{dz}{dt}=K_i e.
$$

Aquí $z$ es la señal integral. Las tres señales son $u_P=K_pe$, $u_I=z$ y $u_D=-K_d(v+dV_{in}/dt)$ en los tramos sin saltos.

Ante un salto de red de amplitud $A$, D ideal contiene un impulso de área $-K_dA$. Se aplica analíticamente el salto de velocidad $-KK_dA/\tau_m$, conservando corrección de posición y memoria integral. Los gráficos señalan esos instantes y muestran la parte regular de D y de la suma. Una marca no representa un pico de altura finita.

Al terminar un pulso se conserva el estado que dejó su primera parte y se aplica el salto opuesto de red. Cambiar P/I/D o reiniciar vuelve al equilibrio inicial con la combinación elegida. No se agregan saturaciones, topes de recorrido ni anti-windup.

## Tipo, orden y estabilidad

| Acciones | Tipo | Orden reducido | Estabilidad con estas ganancias |
| --- | ---: | ---: | --- |
| PID | 2 | 3 | Estable |
| PI | 2 | 3 | Estable |
| PD | 1 | 2 | Estable |
| P | 1 | 2 | Estable |
| I | 2 | 3 | Inestable |
| I+D | 2 | 3 | Inestable |
| D | 0 | 1 | Transferencia reducida estable; puede conservar error |
| Sin acciones | — | — | Sin compensación |

El tipo se calcula por los factores de origen que permanecen en el producto del lazo. La estabilidad se verifica con las condiciones de Hurwitz del polinomio. Las configuraciones I e I+D se identifican como inestables, pero se permite ejecutarlas para observar su respuesta durante el intervalo de ensayo. La clasificación de D se refiere a la transferencia reducida entrada–salida con las condiciones iniciales del ensayo.

## Perfiles y establecimiento

- Red permitida: 160–230 V, validando el nivel actual más la amplitud elegida.
- Escalón sostenido; rampa de 1–10 s en pasos de 1 s; pulso de 0,5–3 s en pasos de 0,5 s.
- Los voltios se ajustan en pasos de 5 V. Se rechaza amplitud cero.
- Las duraciones son elecciones del ensayo, no especificaciones del fabricante.
- Se puede preparar otra prueba mientras corre la actual, pero Aplicar se habilita después de confirmar el establecimiento.

Terminado el perfil, se exige durante 0,5 s: rapidez de corrección menor de 0,5 V/s, aceleración menor de 1 V/s² y cambio de memoria integral menor de 0,5 unidades de mando/s. Se consideran así estados que cambian poco; eso puede coexistir con error, como en D sola o sin control. La espera máxima de observación es de 10 s tras terminar el perfil; no representa una protección del equipo.

Ante el escalón de 220 a 190 V, los tiempos para habilitar otra prueba son aproximadamente P: 3,42 s; PI: 4,55 s; PD: 1,71 s; PID: 3,02 s. Son resultados de este criterio y este modelo. La entrada a la banda comercial de ±2 % es una medida diferente y sucede antes. El error de la última muestra no equivale al límite del teorema del valor final.

## Verificación

- Integración RK4 con paso de 0,001 s y comparación con paso de 0,0005 s.
- Catorce estados de referencia calculados independientemente por exponencial matricial, cubriendo escalón, rampa y pulso.
- Comprobación de extremos de voltaje y duración para P, PI, PD y PID.
- Conservación de estados en pulsos y encadenamiento.
- Verificación de clasificación por tipo y de estabilidad separada de la inspección visual.
- `node --test tests/regulator.test.js` ejecuta las pruebas del modelo nuevo.
- `npm run verificar:modelo` recalcula las comparaciones.

El código vigente es src/simulation/regulator.js. El motor anterior no se importa desde la página actual. No se predicen daños de las Xerox ni protecciones reales del PYSEL.

## Fuentes

- Fusario, Risk, Crotti, Bursztyn y Civale. *Teoría de Control para Informáticos*, CEIT, 2022: pp. 138–142 y 173–180.
- PYSEL. [Estabilizadores de línea: Modelo EK – Serie A](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf), p. 2: rangos y arquitectura comercial.
- Elaboración del equipo: planta numérica elegida, escala de mando, objetivos de diseño, ganancias calculadas, tratamiento numérico, perfiles y criterios. Estas elecciones no se atribuyen al fabricante ni al libro.
