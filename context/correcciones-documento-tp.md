# Correcciones propuestas para el documento del TP

Para comparar con la versión actual de Google Docs. Estas observaciones se basan en el Markdown que está en `src/content/tp.md`; el documento de Docs puede tener cambios posteriores. No aplicar una corrección si ya está resuelta allí. Google Docs continúa siendo la fuente principal del informe.

El objetivo es que el documento explique y fundamente el modelo, mientras la web permita ejecutar casos simples y observar sus resultados.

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
