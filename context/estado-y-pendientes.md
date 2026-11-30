# Contexto del TP: estabilizador de tensión

Este archivo conserva las decisiones y el análisis de la conversación. Es una guía de trabajo del equipo, no el documento final ni una validación del producto comercial. El informe actual está incorporado en src/content/tp.md, con el diagrama exportado de Google Docs. Google Docs será la fuente principal y la adaptación de formato para la web se hará al final. La auditoría inicial que sigue debe contrastarse con esa versión.

## Acuerdo actual para la simulación

- Referencia física fija en 220 V; no ofrecer un ajuste de consigna como función del equipo comercial.
- Las cuatro Xerox permanecen conectadas en una condición de carga fija. No se simulan cambios de demanda en la primera versión.
- La excitación principal son las perturbaciones de tensión de red; se quiere observar visualmente la respuesta de las acciones P, I y D.
- La página inicial ejecuta el modelo numérico revisado, sin importar ni ejecutar el motor anterior. Incluye panel de controles persistente desde 1366 px (drawer en pantallas menores), diagrama basado en el original con tres ramas P/I/D vinculadas a las casillas y valores en vivo, y gráficos debajo. Permite escalón, rampa y pulso, pausa, continuación, reinicio y encadenamiento tras confirmar establecimiento. El documento está en /documento/ y se accede desde el panel. Véase [redisenio-simulacion.md](redisenio-simulacion.md) para el alcance y las verificaciones.
- Se conservan separados comparador, PID, accionamiento, servomotor/escobilla, autotransformador y medición. La red entra por el autotransformador y la medición se toma en la salida común a las cuatro cargas.
- Las ganancias, tiempos y límites implementados son hipótesis identificadas en el modelo. No asumir que el fabricante permite ajustarlos.
- El documento contiene el fundamento, las ecuaciones y las hipótesis. La web se concentra en ejecutar casos específicos y observar su respuesta.
- Base teórica principal: libro de la cátedra *Teoría de Control para Informáticos* (CEIT, 2022), consultado en el PDF aportado. Se confirmaron Laplace y teorema del valor final como temas vistos.
- El desarrollo revisado del informe está en [correcciones-documento-tp.md](correcciones-documento-tp.md): modelo lineal propuesto con Gpos(s), sumador y Gauto(s) posterior; desarrollo general con ambos casos de pasivación, superposición y PID paralelo; luego hipótesis simbólicas de ganancias constantes y motor de primer orden en velocidad con integración de posición. Las transferencias polinómicas están en 4.7.9. El apartado 4.8 calcula las constantes estáticas de error, identifica el modelo completo como tipo 2 y desarrolla el error ante escalón teórico de referencia y escalón, rampa y pulso de red; los valores finales son condicionales a estabilidad y validez del modelo. La selección numérica del simulador se documentó y verificó por separado; falta integrar esa explicación con el informe final. Las observaciones anteriores están plegadas como antecedentes.
- El modelo vigente se documenta en [modelo-simulacion.md](../src/content/modelo-simulacion.md) y se ejecuta en src/simulation/regulator.js. Se calcularon ganancias nuevas para una planta elegida explícitamente, con el PID ideal del documento. La explicación breve aparece en un desplegable de la simulación; las funciones detalladas, valores, polos y pruebas están en context/modelo-numerico-verificacion.md; el motor anterior no se importa en la portada actual. Los datos numéricos no se atribuyen al PYSEL.

Las propuestas anteriores de variar referencia y demanda quedan fuera del alcance inicial acordado. Los apartados posteriores las conservan como antecedentes de análisis.

## Objetivo y alcance

Analizar, desde teoría de control, un sistema que existe en el mercado. La consigna del profesor Omar Civale pide identificar su estructura, señales, transferencias, errores, perturbaciones, estabilidad y actuación; también exige un programa en un lenguaje de alto nivel que simule en tiempo real la interacción de las variables. La entrega formal es un PDF con los elementos indicados en la consigna.

La web acompañará esa entrega con dos páginas: el contenido técnico del TP y la simulación. El contenido debe coincidir con el informe aprobado por el equipo. La web no reemplaza por sí sola el PDF solicitado.

## Decisiones acordadas

- Conservar el **PYSEL EK – Serie A de 11 kVA**, monofásico, 220 V; código **96-E50**, salida de **50 A**. [S1, S2]
- Proponer una carga de uso real: un centro de copiado con **cuatro Xerox WorkCentre 7655**, variante de alimentación europea de 220–240 V. Los equipos existen; la cantidad y el establecimiento son un caso propuesto por el equipo, no una instalación relevada. [S3]
- Reemplazar la notebook Dell y su adaptador como carga principal. El estabilizador no necesita cambiarse para analizar este caso.
- Usar el libro de Fusario, Risk, Crotti, Bursztyn y Civale como marco teórico principal al nivel trabajado en la materia. Bolton puede conservarse si el equipo consulta el ejemplar; no atribuirle páginas no verificadas.
- Separar las especificaciones comerciales, los resultados calculados y las hipótesis del modelo.
- Mantener la aplicación simple: Astro, Tailwind y JavaScript. SVG para el diagrama. Sin TypeScript adicional, ESLint, backend ni base de datos.

## Qué tenemos y qué falta

El archivo de referencia recibido incluye la consigna y un borrador desde la introducción hasta el apartado 4.11. Sus puntos fuertes son la identificación funcional, la linealización, las primeras transferencias, el error y un criterio de estabilidad. Su contexto de carga todavía usa la Dell.

| Tema | Material disponible | Trabajo pendiente |
| --- | --- | --- |
| Producto real y fuentes | Ficha y catálogo PYSEL | Mantener citas junto a cada dato verificable |
| Contexto de aplicación | Propuesta del centro de copiado | Integrarla al informe y retirar las referencias a la Dell |
| Dimensionamiento de carga | Requisitos eléctricos Xerox y cálculos preliminares | Explicar consumo, corriente de conexión y límites de la verificación |
| Estructura de control | Comparador, PID, accionamiento, motor, escobilla y medición | Revisar el dibujo original; no se ve en el texto pegado |
| Variables y unidades | Tabla de variables y rangos | Unificar notación y trabajar con tensión eficaz |
| Modelo matemático | Motor de primer orden en velocidad, integración de posición y regulación | Consolidar hipótesis y unidades de las ganancias |
| Transferencias | Referencia, red y perturbación equivalente de carga | Mostrar derivación, pasivación y condiciones iniciales |
| Normalización | Hipótesis H(s)=1 | Distinguir calibración, dinámica del sensor y escala por unidad |
| Error estacionario | Teorema del valor final y resultado ideal | Ampliar tipo de sistema, entradas de prueba y condiciones de validez |
| Estabilidad | Polinomio cúbico y desigualdades de Routh | Aplicar a parámetros elegidos y ajustar si cambia el modelo |
| PID | El fabricante declara P+D+I | Explicar acciones; no atribuir ganancias o estructura exacta al fabricante |
| Simulación | Escenarios y variables propuestos | Implementar motor, controles, resultados y verificación |
| Informe final | Borrador técnico | Completar requisitos formales, conclusiones y bibliografía |

## Producto y carga: qué podemos sostener

### Datos publicados del estabilizador

La ficha identifica regulación de entrada de 160–230 V, salida de 220 V CA ±2 %, control electrónico de lazo cerrado P+D+I, servomotor con reductora y escobilla de grafito. El catálogo vincula 11 kVA y 50 A al código 96-E50. [S1, p. 2; S2]

De la tolerancia se calcula el intervalo 215,6–224,4 V. No es una medida del error estacionario ni una garantía para cualquier transitorio.

No conocemos Kp, Ki, Kd, constantes del motor, velocidad y recorrido de escobilla, curva k(x), electrónica de accionamiento, algoritmo de medición, frecuencia de muestreo, filtrado, anti-windup ni capacidad de sobrecarga transitoria. La frase comercial sobre respuesta no permite asignar un tiempo de establecimiento numérico al servomotor.

### Carga propuesta y dimensionamiento preliminar

Para la variante europea, Xerox indica 220–240 V ±10 %, intervalo 198–264 V, 50/60 Hz ±3 %, requisito eléctrico de 10 A y máximo de 1,145 kVA imprimiendo continuamente. [S3, p. 17]

Para cuatro equipos, los siguientes son cálculos propios a partir de esos datos:

- **4 × 10 A = 40 A** de suma de requisitos eléctricos. No son 40 A medidos constantemente ni un pico de arranque verificado.
- **220 V × 40 A = 8,8 kVA** es el equivalente de esa suma a 220 V, no el consumo real del local.
- **4 × 1,145 kVA = 4,58 kVA** en el escenario de impresión continua especificado. La suma aritmética sirve como presupuesto conservador de potencia aparente.
- **4.580 VA / 220 V ≈ 20,82 A** como corriente agregada estimada bajo ese presupuesto.

La comparación con 50 A y 11 kVA da una justificación preliminar del tamaño. No demuestra compatibilidad con todos los arranques simultáneos: faltan datos transitorios de las cargas y de sobrecarga del estabilizador.

Una red sostenida en 190 V queda por debajo de los 198 V admitidos en esta variante Xerox, pero dentro del intervalo de entrada del estabilizador. El intervalo de salida regulada calculado queda dentro del intervalo Xerox. Esto fundamenta el interés del caso sin prometer comportamiento frente a cortes o cualquier transitorio. [Cálculo propio sobre S1–S3]

No convertir kVA a kW sin factor de potencia. No representar las impresoras reales como resistencias fijas ni confundir los 10 A de requisito eléctrico con una corriente de operación constante.

### Qué cambiar en el borrador al sustituir la Dell

Revisar introducción, objetivos, contexto 4.1, carga 4.2, interfaces 4.3, etiquetas del diagrama 4.4, variables/rangos 4.5 y perturbación de carga 4.9. Eliminar 65 W, 19,5 V CC y datos del adaptador que ya no describan el caso. Cambiar la fuente Dell por Xerox y renumerar las citas.

La arquitectura y las transferencias pueden conservarse si se mantiene el mismo alcance. El efecto de la carga sobre la tensión necesita una hipótesis adicional; cambiar la cantidad de máquinas en la pantalla no debe modificar arbitrariamente la salida.

## Modelo y notación de trabajo

Este apartado desarrolla relaciones propias a partir del modelo simplificado del borrador. Las hipótesis no son especificaciones internas publicadas por PYSEL.

| Símbolo físico | Significado | Unidad |
| --- | --- | --- |
| r(t) | Referencia de salida; nominal 220 V | V RMS |
| Vin(t) | Alimentación desde la red | V RMS |
| y(t) = Vout(t) | Salida regulada | V RMS |
| ym(t) | Salida medida, escalada a voltios equivalentes | V equivalentes |
| e(t) = r(t) − ym(t) | Error en el comparador | V equivalentes |
| u(t) | Orden del controlador | Unidad definida por el modelo |
| a(t) = Ka u(t) | Acción del accionamiento sobre el motor | Unidad definida por el modelo |
| x(t), v(t) | Posición y velocidad de escobilla | Posición y posición/tiempo |
| d(t) = Vin(t) − Vin0 | Perturbación de red | V |
| qc(t) | Perturbación de tensión equivalente a la salida | V |

Se estudia la **envolvente eficaz**, no la senoide instantánea de CA. No comparar una referencia eficaz de 220 V con la tensión instantánea sinusoidal.

Hipótesis continuas:

```text
τm dv/dt + v = Km a
dx/dt = v
a = Ka u
Vout = k(x) Vin
```

Al linealizar alrededor de (Vin0, x0, Vout0):

```text
ΔVout ≈ Kx Δx + k0 ΔVin
Kx = Vin0 k'(x0)
k0 = k(x0)
K = Kx Ka Km
G(s) = K / [s(τm s + 1)]
C(s) = Kp + Ki/s + Kd s
```

G agrupa accionamiento, motor, integración de velocidad y ganancia de regulación, con red constante. El 1/s proviene de pasar de velocidad a posición. La ecuación ideal de PID paralelo es nuestra representación, no una topología confirmada del circuito comercial.

## Transferencias y pasivación

R, Y, E, D y Qc son transformadas de **desviaciones respecto del equilibrio**, con condiciones iniciales de desviación nulas. Las relaciones son:

```text
E = R − H Y
Y = G C E + k0 D + Qc
Y(1 + G C H) = G C R + k0 D + Qc

Y = Tr R + Td D + Tq Qc
Tr = G C / (1 + G C H)      con D = Qc = 0
Td = k0 / (1 + G C H)       con R = Qc = 0
Tq = 1 / (1 + G C H)        con R = D = 0
```

Tr es la transferencia global referencia–salida cuando las demás excitaciones se pasivan. Con varias entradas activas corresponde usar la relación multivariable anterior.

**Pasivar R no es llevar la referencia física a 0 V:** es mantenerla en su valor de equilibrio, por ejemplo 220 V. Pasivar D significa mantener la alimentación nominal, no apagar la red.

### Medición unitaria y normalización

H(s)=1 supone medición instantánea, calibrada y en la misma escala que la referencia. Dividir una ganancia estática del sensor no elimina un posible retardo ni su dinámica. Si H tiene dinámica, el error del comparador R−HY no equivale necesariamente al error físico R−Y.

Normalizar por 220 V, por ejemplo y_pu=Vout/220, permite mostrar 220 V como 1 por unidad. Es una transformación de escala diferente de asumir H(s)=1; todas las ecuaciones y ganancias deben ser coherentes con las unidades elegidas.

Para H=1, llamando P3 al polinomio característico:

```text
P3(s) = τm s³ + (1 + K Kd)s² + K Kp s + K Ki
Tr(s) = K(Kd s² + Kp s + Ki) / P3(s)
Td(s) = k0 s²(τm s + 1) / P3(s)
Tq(s) = s²(τm s + 1) / P3(s)
S(s) = 1 / (1 + C G)
E = S R − k0 S D − S Qc
```

## Error estacionario, tipo y estabilidad

Usar el teorema del valor final solo cuando sus condiciones se cumplen; revisar los polos de sE(s) y la estabilidad. El resultado ideal también presupone ausencia de saturación y el modelo de medición elegido. [Marco teórico: S5; apoyo S7]

Con Ki≠0, sin cancelaciones especiales, C G tiene dos integradores en el origen: uno del PID y otro de la posición. Es un sistema de **tipo 2**. El polinomio característico genérico es de **orden 3**. Tipo y orden son conceptos distintos.

Para H=1 y el lazo ideal estable:

| Ensayo de referencia, sin perturbaciones | Error estacionario del modelo |
| --- | --- |
| Escalón | 0 |
| Rampa | 0 |
| Parábola r(t)=a t²/2 | a/(K Ki) |

Analizar las perturbaciones con su camino de inyección: E/D=−k0 S y E/Qc=−S. Para un escalón constante de red o de Qc, el error tiende a cero bajo las mismas hipótesis.

**Precaución al explicar P e I:** la planta elegida ya integra la velocidad. Con control solo P y parámetros positivos, el modelo estable es de tipo 1 y también puede anular el error ante un escalón de referencia o una perturbación constante sumada a la salida. No afirmar que P siempre deja error ni que I sea aquí el único motivo de error final nulo. La rampa de referencia sí distingue el tipo 1 del tipo 2.

Explicar P como reacción al error actual, I como acumulación de error y D como reacción a su variación. Los efectos concretos sobre sobreimpulso y establecimiento dependen de la planta y de las ganancias; no son garantías universales. [S5, S8]

Un error instantáneamente nulo no obliga a que u=0: pueden quedar estado integral y velocidad del actuador. Corregir esa afirmación del borrador.

Un sesgo b en una medición ym=y+b puede producir error medido nulo y salida física 220−b V. No confundir error del comparador, error respecto de la referencia física y banda comercial de ±2 %.

### Estabilidad del modelo ideal

La realimentación negativa no demuestra por sí sola estabilidad. Para τm>0, el criterio de Routh del cúbico exige:

```text
1 + K Kd > 0
K Kp > 0
K Ki > 0
(1 + K Kd) K Kp > τm K Ki
```

Con K,Kp,Ki positivos y Kd≥0, la última condición se puede escribir Ki < (1+K Kd)Kp/τm. La igualdad es un límite, no una condición de estabilidad asintótica.

Estas condiciones son del PID ideal, H=1 y planta lineal indicada. Si Ki=0, reducir el modelo correspondiente en lugar de interpretar un factor cancelado como un polo físico adicional. Si hay filtro derivativo, sensor dinámico o límites, revisar el análisis; no reutilizar el cúbico sin justificarlo.

## Qué puede quedar genérico y qué requiere números

| Clase | Ejemplos | Cómo presentarlo |
| --- | --- | --- |
| Publicado | Vin, Vout, kVA, A, declaración P+D+I | Citar ficha/página |
| Calculado | ±4,4 V; intervalos; suma de cargas | Mostrar operación y datos de origen |
| Simbólico | G, H, Tr, Td, Routh, error final | Derivar y explicitar hipótesis |
| Adoptado para simular | τm, K, ganancias PID, límites, sensor, filtro | Mostrar valor, unidad, motivo y etiqueta de hipótesis |
| No determinado | Circuito comercial, picos reales, tiempos de recuperación reales | Reconocer límite y explicar qué ensayo/dato permitiría conocerlo |

No inventar valores reales para completar tablas. Una derivación simbólica sí permite conclusiones de control. Para curvas numéricas deben elegirse parámetros coherentes y aclarar que pertenecen a un escenario didáctico.

Si τm no está identificado, puede usarse tiempo normalizado θ=t/τm. No rotular ese eje como segundos del equipo real. Un tiempo en segundos con τm adoptado sigue siendo un resultado del modelo hipotético.

## Simulación: alcance propuesto y decisiones pendientes

Debe permitir cambiar referencia, tensión de red y ganancias P/I/D; iniciar, pausar y reiniciar; observar salida, error y componentes uP/uI/uD. El diagrama fijo en SVG mostrará bloques y valores. Una evolución temporal ayudará a justificar error y transitorios; la librería de gráficos todavía no está elegida.

Cambiar r en la simulación es una capacidad didáctica, no prueba de que el fabricante permita ajustar la consigna del equipo a cualquier valor.

### Efecto de la carga

Vout=k(x)Vin no depende de corriente. Para que una variación de carga perturbe la tensión se necesita, por ejemplo, qc=−αI ΔIL, con αI en V/A, adoptado y justificado como hipótesis local, o una perturbación de tensión equivalente independiente. La ficha Xerox no identifica esa relación.

La corriente nominal y el escenario de utilización sirven para dimensionar. No habilitar un control de cantidad de impresoras con una caída de tensión inventada y sin ecuación declarada.

### Derivada, saturación y consistencia

El PID ideal genera una acción derivativa impulsiva ante un escalón de error. Para implementación numérica puede adoptarse D filtrada:

```text
Cfiltrado(s) = Kp + Ki/s + Kd s/(τf s + 1)
τf dw/dt = e − w
uD = Kd(e − w)/τf
```

Ese filtro cambia el orden. Para la misma G y H=1, el denominador genérico pasa a:

```text
P4(s) = τm τf s⁴ + (τm + τf)s³
      + [1 + K(Kp τf + Kd)]s²
      + K(Kp + Ki τf)s + K Ki
```

Decidir si la primera simulación será lineal con filtro, o incluirá límites físicos. Si se agregan saturaciones y límites mecánicos, definir su ecuación y anti-windup, y distinguir ese modo de la teoría lineal. Un sensor dinámico también cambia el orden. Estas extensiones no son parámetros identificados del PYSEL.

### Escenarios útiles

1. Equilibrio con referencia y red nominales.
2. Referencia fija de 220 V y caída de red de 220 a 190 V; luego recuperación. Es un cambio finito: evaluar también el alcance de la aproximación de pequeñas señales.
3. Comparar P, PI y PID manteniendo el resto del modelo.
4. Cambiar referencia y separar la excitación de referencia de la perturbación.
5. Sesgo de medición o perturbación equivalente de carga, si se incorpora y se explica.
6. Límites del actuador y saturación, si forman parte del modelo seleccionado.

Para cada ensayo registrar condiciones, parámetros, máxima desviación, criterio de banda de establecimiento, error final y limitaciones. La banda ±2 % puede ser una referencia visual comercial; no una certificación del producto mediante simulación.

Separar el integrador numérico del renderizado. Usar paso temporal fijo o integración controlada, evitando que la velocidad dependa de los cuadros por segundo del navegador.

Verificación útil cuando exista el motor: equilibrio sin deriva; signo de corrección; concordancia entre estabilidad analítica y respuesta en el modelo correspondiente; convergencia al reducir el paso; y reinicio de los estados. Documentar la solución numérica elegida.

## Estructura web actual

```text
context/
  estado-y-pendientes.md     Este registro
  como-cargar-el-tp.md       Instrucciones de edición
src/
  content/tp.md              Único documento publicado en la página inicial
  components/Navbar.astro   Navegación compartida
  components/ControlDiagram.astro
  layouts/BaseLayout.astro
  pages/index.astro         Documento e índice automático
  pages/simulacion.astro    Página de simulación, por ahora sin motor numérico
  styles/global.css
```

La primera página usa Markdown renderizado por Astro, Tailwind Typography y KaTeX para ecuaciones. El informe lo aporta el compañero en src/content/tp.md; hasta recibirlo, ese archivo contiene solo un aviso pendiente. Este registro conserva la conversación y los pendientes; context/ no se publica como página. La segunda contiene un esquema estático del modelo lineal; los controles y el cálculo están pendientes. La referencia visual es una interfaz sobria de componentes como los de Flowbite; no requiere instalar Flowbite.

Puede publicarse como sitio estático en GitHub Pages más adelante. Falta definir repositorio, `site`, `base` y despliegue. La navegación ya respeta el `base` de Astro; también habrá que revisar rutas de imágenes y enlaces al cargar el documento.

## Próximas tareas, en orden

- [ ] Recibir y pegar la versión Markdown actual del informe.
- [ ] Contrastar esa versión con esta lista; no asumir que el borrador pegado sigue siendo la última versión.
- [ ] Integrar Xerox y justificar el dimensionamiento con sus límites.
- [ ] Unificar símbolos, unidades, diagrama y fuentes.
- [ ] Completar pasivación, normalización, errores, tipo/orden y estabilidad.
- [ ] Confirmar edición y páginas de Bolton y del libro de Civale usado por el equipo.
- [ ] Elegir el modelo que se simulará, sus parámetros y sus restricciones.
- [ ] Implementar el motor en JavaScript separado de los componentes de interfaz.
- [ ] Incorporar controles, valores del diagrama y evolución temporal.
- [ ] Verificar escenarios y registrar resultados reproducibles.
- [ ] Redactar conclusiones diferenciando el modelo y el equipo comercial.
- [ ] Completar formato de entrega PDF y publicar la web cuando se solicite.

## Fuentes y límites bibliográficos

- **S1. PYSEL.** [Estabilizadores de línea: Modelo EK – Serie A](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf), especialmente p. 2. Es la fuente primaria del mecanismo y declaración P+D+I. No publica el circuito ni ganancias.
- **S2. PYSEL.** [Información de estabilizadores](https://www.pysel.com.ar/informes/info_insumos/info_estabilizadores.htm), fila 96-E50. Vincula potencia y corriente del modelo elegido.
- **S3. Xerox.** [WorkCentre 7655/7665/7675: Detailed Specifications](https://www.office.xerox.com/latest/W65SS-01U.pdf#page=17), p. 17, requisitos eléctricos para Europa. La cantidad de cuatro equipos es una elección nuestra.
- **S4. Fuji Electric India.** [Servo Controlled Voltage Stabilizer](https://www.india.fujielectric.com/resources/technical-guide/servo-stabilizer). Referencia de arquitectura genérica: no atribuir un transformador buck-boost ni tiempos de esa marca al PYSEL sin evidencia específica.
- **S5. Bolton, W.** *Ingeniería de Control*, 2.ª edición, Alfaomega, según la bibliografía aportada. Es el marco conceptual pedido. Falta consultar el ejemplar para confirmar año y páginas; no inventar citas textuales ni paginación.
- **S6. Fusario, R.; Risk, M.; Crotti, P.; Bursztyn, A.; Civale, O.** *Teoría de Control para Informáticos*, CEIT, 2022. Ejemplar de la cátedra consultado: lazo cerrado, pp. 57–59; perturbaciones, pp. 64–66; respuesta y error, pp. 135–142; controladores, pp. 173–180. Se usa numeración impresa (contador PDF: sumar 21). El PDF no se incorpora al repositorio ni se publica con la web.
- **S7. University of Michigan, Control Tutorials for MATLAB and Simulink.** [Steady-State Error](https://ctms.engin.umich.edu/CTMS/index.php?aux=Extras_Ess). Apoyo sobre valor final, tipo de sistema y entradas de prueba.
- **S8. MathWorks.** [Proportional-Integral-Derivative (PID) Controllers](https://www.mathworks.com/help/control/ug/proportional-integral-derivative-pid-controllers.html) y [PID model](https://www.mathworks.com/help/control/ref/pid.html). Apoyo para formas del controlador y derivada filtrada.

Las derivaciones y propuestas de simulación de este archivo son elaboración del modelo académico. Al incorporarlas al informe, vincular el fundamento teórico con las páginas realmente consultadas de los libros.
