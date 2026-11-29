# Correcciones y desarrollo propuesto para el TP

**Trabajo de referencia:** ESTABILIZADOR DE TENSIÓN PARA CUATRO XEROX WORKCENTRE 7655.

**Revisión actual: 29/11/2026.** Este es el archivo de trabajo del repositorio. El desarrollo siguiente usa la estructura acordada: conversión de posición a tensión equivalente, sumador y proceso eléctrico posterior. Las funciones permanecen desconocidas. Google Docs continúa siendo el documento de entrega del equipo.

## Cambios que se propone incorporar al informe

- Presentar el modelo del autotransformador como una hipótesis explícita para el análisis lineal.
- Conservar separados controlador, accionamiento, servomotor con escobilla, conversión de posición, proceso eléctrico y medición.
- Reunir en un apartado el diagrama completo, los dos casos redibujados al pasivar, sus transferencias y la salida conjunta.
- Desarrollar el PID paralelo al final de ese apartado, identificándolo como una representación adoptada.
- Revisar después el análisis del error. Las funciones concretas y los valores para simular se tratarán en la sección de simulación.

## 9. Desarrollo revisado para incorporar al TP

La numeración 4.7 de los subtítulos siguientes corresponde a su ubicación propuesta en el informe.

### 4.7.1. Modelo adoptado y alcance

Para estudiar el lazo se adopta un modelo lineal alrededor de una condición de funcionamiento, con carga fija y condiciones iniciales nulas para las señales del análisis. El autotransformador se representa mediante una conversión de posición a tensión equivalente, un sumador y un proceso eléctrico posterior.

Esta estructura permite aplicar las herramientas de diagramas de bloques y pasivación. Es una hipótesis matemática del trabajo; no se presenta como un esquema interno identificado del PYSEL. La versión anterior del TP también está bajo revisión y no se utiliza como fuente técnica para validar esa estructura.

En un autotransformador variable, la posición de la escobilla determina una toma del bobinado. En el modelo ideal, la relación de espiras determina la relación entre tensiones. Estos principios físicos están respaldados por las referencias [1] y [2]. La separación en los bloques lineales de este análisis es una decisión del modelo académico.

No se asignan todavía formas particulares ni valores a las funciones del accionamiento, del motor o del proceso eléctrico. Tampoco se supone que el fabricante permita modificarlas.

### 4.7.2. Diagrama completo y definición de bloques

![Diagrama completo del modelo adoptado](diagramas-transferencias/06-modelo-propuesto-completo.png)

**Figura 1.** Lazo de realimentación negativa. La conversión de posición, el sumador y el proceso eléctrico se incluyen dentro del modelo del autotransformador. La salida medida se realimenta por debajo del trayecto directo.

| Bloque | Entrada y salida | Significado en el modelo |
| --- | --- | --- |
| $C(s)$ | $E(s)\rightarrow U(s)$ | Controlador, desarrollado como PID al final del apartado. |
| $G_a(s)$ | $U(s)\rightarrow A(s)$ | Etapa de accionamiento. |
| $G_m(s)$ | $A(s)\rightarrow X(s)$ | Servomotor y escobilla; su salida es posición. |
| $G_{pos}(s)$ | $X(s)\rightarrow V_c(s)$ | Conversión del efecto de la posición en una tensión equivalente. |
| $G_{auto}(s)$ | Salida del sumador $\rightarrow Y(s)$ | Proceso eléctrico posterior al sumador. |
| $H(s)$ | $Y(s)\rightarrow H(s)Y(s)$ | Medición y realimentación. |

**Señales del dibujo original.** La referencia $\varphi_i(t)$ y la salida $\varphi_o(t)=V_{out}(t)$ del diagrama funcional se identifican como $R(s)$ y $Y(s)$ en el análisis de transferencias, siguiendo el apartado de Laplace del TP. Se conservan también $e(t)$, $u(t)$ y $x(t)$ como $E(s)$, $U(s)$ y $X(s)$ en ese análisis. La señal medida $v_m(t)$ corresponde a la señal de realimentación representada mediante $H(s)Y(s)$ en el modelo.

**Notación del TP.** Se conservan $C(s)$ para el controlador, $G(s)$ para la planta completa desde la orden $U(s)$ hasta la salida, con alimentación pasivada, y $H(s)$ para la medición. Para mostrar el interior de la planta se utilizan nombres auxiliares:

$$
G(s)=G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)
$$

Los componentes siguen separados en los dibujos. Esta igualdad solo permite escribir los resultados finales con la notación del TP. $G_{auto}(s)$ identifica el proceso posterior al sumador, necesario para distinguir el recorrido de la alimentación del recorrido completo de control.

$G_{pos}(s)$ se expresa en voltios por unidad de posición. Su salida $V_c(s)$ y la entrada de alimentación tienen unidades compatibles para sumarse. $G_{auto}(s)$ relaciona una entrada de tensión con la tensión de salida. La conversión de posición a tensión es una representación de señales; no implica una fuente que transforme la energía mecánica del motor en la energía eléctrica entregada a la carga.

La tensión física de alimentación es $V_{in}(t)=220+d(t)$. Para las transferencias, $R(s)$, $V_{in}(s)$ y $Y(s)$ nombran las señales del modelo lineal alrededor de la condición de funcionamiento. **Pasivar una entrada de ese modelo significa mantener fija la magnitud física correspondiente:** referencia en 220 V o red en su condición nominal. No significa apagar el equipo.

### 4.7.3. Ecuaciones del lazo

El comparador obtiene el error:

$$
E(s)=R(s)-H(s)Y(s)
$$

Los bloques anteriores al sumador del autotransformador cumplen:

$$
U(s)=C(s)E(s),\qquad A(s)=G_a(s)U(s)
$$

$$
X(s)=G_m(s)A(s),\qquad V_c(s)=G_{pos}(s)X(s)
$$

El proceso eléctrico recibe la suma de la alimentación y la señal equivalente de posición:

$$
Y(s)=G_{auto}(s)\left[V_{in}(s)+V_c(s)\right]
$$

Sustituyendo las relaciones de los bloques:

$$
Y(s)=G_{auto}(s)\left[
V_{in}(s)+G_{pos}(s)G_m(s)G_a(s)C(s)\left(R(s)-H(s)Y(s)\right)
\right]
$$

En los casos siguientes se mantiene una entrada activa por vez y se anula la otra, conservando todos los bloques y la realimentación. Es el procedimiento de pasivación para entradas múltiples del libro de la cátedra. [3, §5.4.5, pp. 105–106]

### 4.7.4. Perturbación pasivada: transferencia referencia–salida

Se pasiva la entrada de alimentación del modelo, $V_{in}(s)=0$. Se elimina esa rama. El sumador del autotransformador queda con una sola entrada y se sustituye por una conexión directa.

![Perturbación pasivada y referencia activa](diagramas-transferencias/07-modelo-propuesto-referencia.png)

**Figura 2.** Referencia a la izquierda y salida a la derecha. Los bloques del proceso permanecen separados; la realimentación negativa conserva $H(s)$.

La trayectoria directa y la rama de retorno son, respectivamente:

$$
\text{Directa: }C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)
\qquad\text{Retorno: }H(s)
$$

Aplicando las ecuaciones del diagrama:

$$
Y(s)=C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)
\left[R(s)-H(s)Y(s)\right]
$$

Se reúnen a la izquierda los términos que contienen $Y(s)$:

$$
Y(s)\left[1+C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)H(s)\right]
=C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)R(s)
$$

La transferencia global referencia–salida es:

$$
\boxed{
T_R(s)=\left.\frac{Y(s)}{R(s)}\right|_{V_{in}(s)=0}
=\frac{C(s)G(s)}{1+C(s)G(s)H(s)}
}
$$

El resultado coincide con la expresión de realimentación negativa: trayectoria directa dividida por uno más el producto de la trayectoria directa y el retorno. [3, §3.5, pp. 57–59]

Esta transferencia describe la relación dinámica referencia–salida con la red mantenida fija. Todavía no se elige una entrada escalón, rampa u otra forma temporal, ni se calcula un régimen estacionario.

### 4.7.5. Referencia pasivada: transferencia alimentación–salida

Se pasiva la referencia, $R(s)=0$. El comparador entrega $E(s)=-H(s)Y(s)$. Se elimina la rama de referencia y se redibuja el lazo con la alimentación a la izquierda.

![Referencia pasivada y alimentación activa](diagramas-transferencias/08-modelo-propuesto-alimentacion.png)

**Figura 3.** La trayectoria directa contiene el proceso eléctrico $G_{auto}(s)$. El retorno contiene medición, controlador, accionamiento, servomotor y conversión de posición. El signo negativo del comparador se concentra en la llegada al sumador del diagrama equivalente.

Los bloques conservan su función, aunque algunos aparezcan ahora en la rama inferior. La reorganización es algebraica y no representa un cambio de las conexiones físicas del equipo. No se mantienen los nombres de las señales intermedias en esa rama porque el signo negativo se ha trasladado al sumador.

La trayectoria directa y la rama de retorno son:

$$
\text{Directa: }G_{auto}(s)
\qquad\text{Retorno: }H(s)C(s)G_a(s)G_m(s)G_{pos}(s)
$$

La ecuación de salida es:

$$
Y(s)=G_{auto}(s)\left[
V_{in}(s)-G_{pos}(s)G_m(s)G_a(s)C(s)H(s)Y(s)
\right]
$$

Reuniendo los términos que contienen la salida:

$$
Y(s)\left[1+C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)H(s)\right]
=G_{auto}(s)V_{in}(s)
$$

Se obtiene:

$$
\boxed{
T_{in}(s)=\left.\frac{Y(s)}{V_{in}(s)}\right|_{R(s)=0}
=\frac{G_{auto}(s)}{1+C(s)G(s)H(s)}
}
$$

Esta es la transferencia que describe el efecto de la alimentación sobre la salida con la consigna física mantenida fija. Incluye el efecto de la realimentación y de todos los bloques del lazo. [3, §3.7.2 y §5.4.5]

### 4.7.6. Salida considerando ambas entradas

En el modelo lineal se aplica superposición: se suman las salidas calculadas con cada entrada activa por separado. [3, §5.4.5, pp. 105–106]

$$
Y_R(s)=T_R(s)R(s),\qquad
Y_{in}(s)=T_{in}(s)V_{in}(s)
$$

Por lo tanto:

$$
Y(s)=Y_R(s)+Y_{in}(s)=T_R(s)R(s)+T_{in}(s)V_{in}(s)
$$

Sustituyendo las transferencias:

$$
Y(s)=
\frac{C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)}
{1+C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)H(s)}R(s)
+\frac{G_{auto}(s)}
{1+C(s)G_a(s)G_m(s)G_{pos}(s)G_{auto}(s)H(s)}V_{in}(s)
$$

Como tienen el mismo denominador:

$$
\boxed{
Y(s)=\frac{C(s)G(s)R(s)+G_{auto}(s)V_{in}(s)}
{1+C(s)G(s)H(s)}
}
$$

Los numeradores son distintos por el recorrido de cada entrada; el denominador es común porque se analiza el mismo lazo. Cada transferencia se multiplica por su entrada antes de sumar las respuestas. La referencia continúa siendo la consigna y la alimentación es la entrada externa cuyo efecto se estudia como perturbación.

Se conserva $H(s)$ explícita. No hace falta transformar el sistema a realimentación unitaria para obtener estas expresiones.

### 4.7.7. Representación del PID y sustitución en la salida

PYSEL declara control de lazo cerrado P+D+I, pero su ficha no determina si la estructura interna es paralela o de otro tipo. [4, p. 2] Para el modelo académico se adopta el PID paralelo de la figura 7.11 del libro de la cátedra: las tres acciones reciben el mismo error y sus salidas se suman. [3, §7.3.6, pp. 179–180]

![Controlador PID paralelo adoptado](diagramas-transferencias/04-pid-paralelo.png)

**Figura 4.** Representación interna adoptada para $C(s)$. Se mantienen las ganancias $K_p$, $K_i$ y $K_d$, equivalentes a $G_p$, $G_i$ y $G_d$ en la notación del libro.

Las salidas de las tres acciones son:

$$
U_P(s)=K_pE(s),\qquad
U_I(s)=\frac{K_i}{s}E(s),\qquad
U_D(s)=K_dsE(s)
$$

La salida del controlador es:

$$
U(s)=U_P(s)+U_I(s)+U_D(s)
=\left(K_p+\frac{K_i}{s}+K_ds\right)E(s)
$$

Por lo tanto:

$$
\boxed{C(s)=\frac{U(s)}{E(s)}=K_p+\frac{K_i}{s}+K_ds}
$$

Sustituyendo en la salida conjunta:

$$
\boxed{
Y(s)=\frac{
\left(K_p+\frac{K_i}{s}+K_ds\right)G(s)R(s)+G_{auto}(s)V_{in}(s)
}{1+\left(K_p+\frac{K_i}{s}+K_ds\right)G(s)H(s)}
}
$$

El mismo controlador interviene en el seguimiento de referencia y en la respuesta frente a la alimentación. Las funciones y ganancias permanecen simbólicas. Las formas particulares y los valores necesarios para calcular curvas se justificarán en el apartado de simulación.

## Próximo apartado: análisis del error

El análisis del error queda pendiente de discusión. Se partirá de la ecuación del comparador y de las transferencias obtenidas. Todavía no se fijan entradas de prueba ni se calculan errores estacionarios para este modelo.

## Fuentes del desarrollo revisado

1. **U.S. Department of Energy.** [DOE Fundamentals Handbook: Electrical Science, volumen 4, sección «Voltage Ratio», p. 5](https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1011-92_VOL4.pdf). Relación ideal entre tensión y número de espiras.
2. **Staco Energy Products.** [Variable Transformers: Product Design & Engineering Data](https://variac.com/staco/PDFCutSheets/VT%20designengine.pdf). Principio de selección mediante escobilla sobre el bobinado. No se atribuye su circuito al PYSEL.
3. **Fusario, R. J.; Risk, M. R.; Crotti, P. S.; Bursztyn, A. P. M.; Civale, O. O.** *Teoría de Control para Informáticos*, CEIT, 2022. Páginas impresas: 57–59, lazo cerrado; 64–66, perturbaciones; 105–106, pasivación y entradas múltiples; 179–180, PID y figura 7.11. Sumar 21 para el contador del PDF aportado por el estudiante.
4. **PYSEL.** [Estabilizadores de línea: Modelo EK – Serie A](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf), p. 2. Componentes y declaración P+D+I.

**Atribución:** las fuentes respaldan los principios físicos y las herramientas de análisis. La estructura lineal adoptada, sus diagramas y las derivaciones específicas son elaboración para este trabajo; las funciones no están identificadas para el PYSEL.

## Antecedentes de la revisión

<details>
<summary>Observaciones anteriores sobre el TP y la simulación</summary>

Estas notas se conservan como antecedentes. Incluyen otro modelo y parámetros de la simulación anterior. Deben contrastarse nuevamente antes de incorporarlas al informe; no sustituyen el desarrollo revisado que aparece arriba.

<!-- legacy-review:start -->
## 1. Base teórica y terminología

Usar como fuente principal **Fusario, R.; Risk, M.; Crotti, P.; Bursztyn, A.; Civale, O. (2022). Teoría de Control para Informáticos. CEIT.** El ejemplar de la cátedra fue consultado. Las referencias siguientes usan la numeración impresa, que está 21 páginas por detrás del contador del PDF.

| Tema | Sección y páginas impresas | Páginas del PDF |
| --- | --- | --- |
| Lazo cerrado y señales | §3.5, pp. 57–59 | 78–80 |
| Perturbaciones en lazo cerrado | §3.7.2, pp. 64–66 | 85–87 |
| Respuesta transitoria y permanente | §6.4, pp. 135–137 | 156–158 |
| Error estacionario y valor final | pp. 138–142 | 159–163 |
| P, I, D, PI, PD y PID | §§7.3.1–7.3.6, pp. 173–180 | 194–201 |

No atribuir a Bolton páginas ni formulaciones que no se consultaron. Puede conservarse en la bibliografía si el equipo efectivamente lo utiliza. Para los apartados anteriores ya contamos con una referencia verificable del libro de la cátedra.

## 2. Sección 4.6.1: explicar las acciones y su salida

El texto actual es conceptualmente aprovechable. Agregar una referencia a §§7.3.1–7.3.6 y una explicación breve de las señales. Texto sugerido:

> El controlador recibe el error de tensión y genera una señal de control u(t), que se entrega a la etapa de accionamiento. La acción proporcional depende del error actual; la integral, de su acumulación; y la derivativa, de su rapidez de cambio. En el PID paralelo estas acciones se suman, como se representa en la figura 7.11 del libro de la cátedra, p. 180. La señal u(t) es una orden para la actuación, no la tensión de 220 V entregada a la carga.

Mantener la ecuación del PID ideal. Aclarar una sola vez que las ganancias Kp, Ki y Kd del informe corresponden a Gp, Gi y Gd en la notación del libro. No es necesario renombrar todas las variables del informe.

La figura 7.2, p. 173, distingue una zona proporcional y regiones limitadas. No confundir esos límites con una banda muerta ni con la tolerancia comercial de ±2 %. La simulación no supone un umbral que desactive el controlador cuando la salida está dentro de esa tolerancia.

Usar las expresiones **acción de control**, **salida del controlador** y **señal de mando**. La palabra “aporte” usada en versiones anteriores de la web era una explicación informal de cada término de la suma.

## 3. Secciones 4.6 y 4.11: declarar el modelo que se ejecuta

Separar el PID ideal usado para derivar transferencias del modelo implementado, que incluye derivada filtrada y límites. Incorporar una tabla de parámetros adoptados; ninguno de estos valores internos proviene de la ficha del PYSEL:

| Parámetro | Valor adoptado | Significado |
| --- | --- | --- |
| Kp | 0,10 V⁻¹ | Ganancia proporcional para mando normalizado |
| Ki | 0,025 (V·s)⁻¹ | Ganancia integral |
| Kd | 0,04 s/V | Ganancia derivativa |
| Constante del filtro D | 0,08 s | Filtrado de la derivada |
| Constante del motor τm | 0,8 s | Respuesta de primer orden en velocidad |
| Ganancia del motor Km | 0,05 s⁻¹ | Velocidad de posición relativa por unidad de mando |
| Ganancia del accionamiento Ka | 1 | Accionamiento idealizado |
| Ganancia de posición Kx | 220 V por unidad de posición relativa | Efecto de la escobilla sobre la salida linealizada |
| Ganancia de perturbación k₀ | 1 | Efecto local de la variación de red |
| Posición inicial x₀ | 0,50 | Equilibrio inicial |
| Límites de posición | 0,15–0,85 | Recorrido adoptado |
| Límites de mando u | −1 a +1 | Escala relativa del modelo |
| Paso de integración | 0,005 s | Resolución del cálculo numérico |

Explicar que se eligieron valores didácticos para explorar la respuesta, manteniendo las mismas ganancias al activar o desactivar acciones. No presentarlos como una identificación del equipo ni como un ajuste óptimo.

Detalles suficientes para reproducir el cálculo: integración Runge–Kutta de cuarto orden con paso fijo; derivada filtrada mediante `τf·dw/dt = e − w`, con `uD = Kd·(e − w)/τf`; limitación de la suma de las acciones; y retención de la integración cuando aumentarla empujaría el mando más allá del límite activo. Estas son decisiones de implementación del modelo académico, no funciones internas verificadas del PYSEL.

No es necesario desarrollar una teoría adicional del filtro o del anti-windup: basta explicar qué se implementó y qué diferencia introduce respecto del PID ideal.

## 4. Secciones 4.8 y 4.9: referencia y carga fijas

La versión revisada conserva una perturbación equivalente de carga Qc(s) y propone variar la demanda de las Xerox. Para hacer coincidir el documento con el ensayo actual:

- Mantener la referencia física en 220 V: R(s) = 0 significa variación de referencia nula.
- Mantener una condición fija de carga: Qc(s) = 0 significa variación de carga nula, no ausencia de consumo.
- Estudiar las variaciones de la red D(s). Conservar las expresiones generales de referencia y carga solo si se identifican como extensión teórica fuera de los casos implementados.

Para el ensayo con medición ideal H(s) = 1:

```text
Y(s)/D(s) = k₀ / [1 + C(s)·G(s)]
E(s)/D(s) = −k₀ / [1 + C(s)·G(s)]
```

Fundamento: perturbaciones en lazo cerrado, §3.7.2; análisis separado de referencia y perturbación, §6.7. Las ecuaciones específicas del estabilizador son una derivación del modelo propuesto.

Para el error estacionario, conservar el teorema del valor final y sus condiciones de validez. Agregar que P no implica necesariamente un error estacionario distinto de cero: la planta propuesta ya integra velocidad para obtener posición. El propio libro presenta un ejemplo de planta tipo 1 con controlador P y error nulo ante escalón en la p. 174. Analizar la perturbación de red con su transferencia correspondiente, no trasladar automáticamente un resultado de seguimiento de referencia.

## 5. Sección 4.10: alcance del análisis de estabilidad

El polinomio cúbico y el criterio de Routh escritos actualmente corresponden al **PID ideal, planta lineal y H(s) = 1**. Corregir la frase que indica que esas condiciones verifican directamente los parámetros de la simulación actual.

Texto sugerido:

> El criterio anterior se aplica al modelo ideal indicado. La implementación numérica incorpora un filtro derivativo, que agrega una dinámica, y límites de mando y recorrido. Por lo tanto, no se utiliza el polinomio cúbico como prueba de estabilidad de esa implementación completa. Los ensayos permiten observar su comportamiento en los casos y tiempos elegidos, sin constituir una demostración general de estabilidad ni una certificación del producto comercial.

Mantener el análisis al nivel trabajado en clase. No hace falta incorporar métodos más avanzados para explicar visualmente los ensayos, pero tampoco afirmar una validación que no se hizo.

## 6. Sección 5: reemplazar los ensayos pendientes por los casos implementados

### 5.1. Casos de tensión de red

| Caso | Red aplicada | Qué observar |
| --- | --- | --- |
| Red estable | 220 V constantes | Equilibrio inicial y superposición de red y salida |
| Subida gradual | 220 → 230 V en 10 s; luego constante | Seguimiento de la perturbación y compensación de la salida |
| Caída brusca | 220 → 190 V; luego constante | Caída inicial y evolución mientras actúa la escobilla |
| Aumento breve | 230 V durante 1 s; retorno a 220 V | Respuesta durante el aumento y después de que termina |

Los cambios comienzan después de 2 s de equilibrio inicial. Se observan 12 s adicionales tras el último cambio de red. La referencia permanece en 220 V y la condición de carga es fija.

Los tiempos son del modelo con parámetros adoptados. El aumento breve representa tensión eficaz elevada, no un impulso eléctrico de microsegundos. La caída de 30 V es una variación finita: sus resultados en un modelo linealizado deben interpretarse como exploración didáctica, no como predicción cuantitativa validada del PYSEL.

### 5.2. Comparación de acciones de control

Reemplazar el ensayo de variación de demanda por la comparación P, PI, PD y PID ante el mismo caso. Los interruptores activan o desactivan acciones sin cambiar la planta ni las ganancias de las demás. Cada cambio reinicia desde el mismo estado inicial.

También se puede apagar todo para comparar con escobilla fija. Las combinaciones sin P son pruebas aisladas; no se supone que regulen adecuadamente. Estos controles son del programa académico: el fabricante no documenta que el usuario pueda seleccionar esos modos en el equipo.

### 5.3. Resultados y verificación

Registrar la salida, el error, la mayor diferencia absoluta respecto de 220 V y el tiempo total fuera de 215,6–224,4 V. La web muestra una conclusión breve al finalizar y puede calcular una corrida de referencia con Solo P o Sin control para comparar el mismo caso.

- **Máximo desvío:** mayor valor de |220 − Vout| durante la corrida. Incluye el salto inicial de la perturbación; no es necesariamente el sobreimpulso definido en el libro.
- **Error al terminar:** 220 − Vout en el último instante calculado. No llamarlo automáticamente error en estado estable.
- **Retorno observado a banda:** cuando se use para interpretar la respuesta, contar desde el último cambio de red. Se exige que la salida vuelva a la banda, no salga después y permanezca al menos 1 s hasta terminar. Se evalúa con muestras cada 0,05 s. Es un criterio finito del ensayo, no una garantía futura.
- **Error estacionario:** resultado del análisis del modelo con el teorema del valor final cuando es aplicable. Diferenciarlo de las mediciones anteriores.

La banda de evaluación actual es la nominal del estabilizador. Retirar la promesa de que la web también mide tiempo fuera de 198–264 V si no se implementa esa medición. Ese intervalo de Xerox puede conservarse para contextualizar la carga, sin inferir daño ni tiempos de tolerancia no publicados.

Actualizar o retirar “Quedan pendientes la implementación del programa y la ejecución de los ensayos”. Informar las verificaciones realmente realizadas y agregar las capturas/resultados seleccionados por el equipo.

## 7. Sección 6: conclusiones

Completarla después de elegir las corridas a presentar. Para cada una responder:

1. ¿Qué perturbación se aplicó y qué acciones estaban activas?
2. ¿Qué pasó con la salida y el error durante el ensayo?
3. ¿Qué cambió al activar I o D respecto de P con las mismas condiciones?
4. ¿Qué resultado corresponde al modelo y qué dato puede atribuirse al fabricante?

Evitar conclusiones universales como “P siempre deja error”, “I siempre mejora la respuesta” o “PID siempre es mejor”. No inferir estabilidad general solo por una curva que parece asentarse ni atribuir al equipo real los tiempos del modelo.

## 8. Otro ajuste puntual: encendido simultáneo (§4.2)

El margen nominal de potencia permite justificar preliminarmente el tamaño del estabilizador, pero no demuestra que soporte el arranque simultáneo de cuatro Xerox. Conviene retirar la inferencia de que ese margen por sí solo respalda el encendido conjunto. Mantener como dato no determinado la magnitud y duración del pico de encendido y la capacidad de sobrecarga transitoria del PYSEL. El ensayo actual tampoco estudia ese arranque.

## Referencias que se conservan

- PYSEL: ficha EK – Serie A, p. 2, para mecanismo, declaración P+D+I y rangos; catálogo, fila 96-E50, para 11 kVA y 50 A.
- Xerox: especificaciones WorkCentre 7655/7665/7675, p. 17, para requisitos eléctricos de la variante europea.
- Fusario y colaboradores: libro de la cátedra y páginas indicadas en el primer apartado, para el fundamento teórico.
- Fuji Electric: complemento de arquitectura servocontrolada general; no trasladar sus componentes ni tiempos al PYSEL sin evidencia.

Las ecuaciones de la planta, las hipótesis internas y la parametrización de la simulación son elaboración del modelo académico. Deben identificarse como tales aunque su tratamiento use herramientas explicadas en el libro.
<!-- legacy-review:end -->

</details>
