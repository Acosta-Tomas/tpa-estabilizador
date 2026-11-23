## Modelo y parámetros de la simulación

Este documento describe el modelo que ejecuta el simulador y permite incorporarlo como anexo o como parte de las secciones 4.6 y 5 del TP. Su propósito es hacer explícitas las funciones, los valores y las limitaciones de la simulación.

**Se simula un modelo académico propuesto de regulación servocontrolada. No se dispone de una función de transferencia identificada del PYSEL.** Las curvas y los tiempos numéricos pertenecen a las hipótesis descritas aquí.

### 1. Qué conocemos y qué adoptamos

| Origen | Información | Uso en la simulación |
| --- | --- | --- |
| Fabricante PYSEL | Entrada de 160–230 V, salida de 220 V ±2 %, control P+D+I, servomotor con reductora y escobilla | Referencia comercial, rango de los casos y arquitectura funcional |
| Cálculo a partir de la ficha | 220 V ±4,4 V → 215,6–224,4 V | Banda visual para evaluar la salida; no es un umbral que desactive el controlador |
| Libro de la cátedra | Leyes P, I y D; suma de las acciones; realimentación, perturbaciones y error | Fundamento del análisis de control |
| Modelo propuesto en el TP | Motor de primer orden en velocidad, integración para posición y regulación linealizada | Estructura matemática elegida para representar el proceso |
| Elección didáctica | Ganancias, constantes de tiempo, posiciones relativas, límites y perfiles de perturbación | Parámetros numéricos necesarios para calcular las curvas |

La elección inicial de los valores internos fue ilustrativa. A continuación se documentan su significado, sus consecuencias y comprobaciones de coherencia. No fueron obtenidos mediante medición, identificación del equipo ni un procedimiento de sintonización óptima. Sin ensayos adicionales no se puede afirmar que, por ejemplo, 0,8 s represente mejor al motor real que 0,4 s.

### 2. Señales y punto inicial

La referencia física es fija en 220 V. Se representa tensión eficaz y se mantiene una condición de carga fija durante cada corrida. El modelo no describe los circuitos internos ni cambios de consumo de las cuatro Xerox.

| Señal | Significado | Unidad o escala |
| --- | --- | --- |
| $V_{in}$ | Tensión de red | V eficaces |
| $V_{out}$ | Tensión común entregada a las cargas | V eficaces |
| $e$ | Referencia menos tensión medida | V |
| $u_c$ | Suma calculada de las acciones del controlador | Escala relativa de mando |
| $u_a$ | Mando aplicado después de los límites | Escala relativa de −1 a +1 |
| $x$ | Posición relativa de la escobilla | Adimensional |
| $v$ | Velocidad de esa posición relativa | s⁻¹ |
| $z$ | Salida de la acción integral, conservada como estado | Escala relativa de mando |
| $w$ | Error filtrado usado para obtener la derivada | V |

Se parte de $V_{in}=V_{out}=220$ V, $x_0=0,50$, $v=0$, $z=0$ y $w=0$. La posición 0,50 es el origen de trabajo elegido: no demuestra que la escobilla física del producto esté a mitad de recorrido. Una orden de +0,20 es un valor de la escala de mando; no son +0,20 V de salida ni una velocidad de motor medida.

### 3. Funciones adoptadas para la planta

**Medición ideal y error.** Se supone que la medición es instantánea y está calibrada en la misma escala que la referencia:

$$
H(s)=1,\qquad e(t)=220-V_{out}(t)
$$

Esto simplifica el estudio del lazo. No se incorporan retardo, ruido ni error de calibración del sensor. Tampoco se conoce su circuito real.

**Motor y escobilla.** Se adopta una respuesta de primer orden para la velocidad y se integra esa velocidad para obtener la posición:

$$
\tau_m\frac{dv}{dt}+v=K_mK_a u_a,\qquad \frac{dx}{dt}=v
$$

La identidad entre velocidad y posición es cinemática. La aproximación de primer orden entre mando y velocidad es una hipótesis: permite representar un movimiento que no cambia instantáneamente. El fabricante no publica datos suficientes para identificar este bloque.

**Regulación.** La relación funcional propuesta en el TP es $V_{out}=k(x)V_{in}$. Alrededor del punto nominal se usa su aproximación lineal:

$$
\Delta V_{out}=K_x\Delta x+k_0\Delta V_{in}
$$

Con los valores adoptados, el cálculo ejecutado es:

$$
V_{out}=220+220(x-0,50)+(V_{in}-220)
$$

La variación de red entra como perturbación y el controlador actúa sobre la posición. La relación anterior no es un esquema electromagnético verificado del PYSEL.

### 4. Valores de la planta: criterio y consecuencias

| Parámetro | Valor | Criterio o consecuencia concreta |
| --- | --- | --- |
| $K_a$ | 1 | Se absorbe la escala del accionamiento en el mando; no representa una amplificación eléctrica medida |
| $K_m$ | 0,05 s⁻¹ | Con mando constante de magnitud 1, la velocidad tiende a 0,05 unidades de posición relativa por segundo |
| $\tau_m$ | 0,8 s | Fija una escala temporal visible para el ejemplo: la velocidad alcanza aproximadamente el 63 % de su cambio final en 0,8 s y el 95 % en 2,4 s ante mando constante |
| $K_x$ | 220 V por unidad de posición relativa | Un cambio de posición de 0,01 produce 2,2 V de corrección en la aproximación lineal. Equivale a adoptar una pendiente local $k'(x_0)=1$ con red nominal de 220 V |
| $k_0$ | 1 | En el punto nominal se adopta relación de regulación unitaria: con escobilla fija, una variación de red de 1 V produce una variación de salida de 1 V |
| $x_0$ | 0,50 | Posición nominal elegida como referencia para los desplazamientos |
| Límites de $x$ | 0,15–0,85 | Dejan ±0,35 de desplazamiento respecto del punto nominal, equivalentes a ±77 V de corrección en este modelo lineal |
| Límites de $u_a$ | −1 a +1 | Representan capacidad finita del accionamiento mediante una escala relativa |

La combinación $K_xK_mK_a=11$ significa que, con mando máximo sostenido y una vez asentada la velocidad, el movimiento de escobilla produce hasta 11 V/s de cambio de salida en el modelo. Compensar 30 V requiere como mínimo aproximadamente 30/11 = 2,73 s de movimiento a esa velocidad; la aceleración del motor y la reducción del mando agregan tiempo. Es una consecuencia de los valores elegidos, no una velocidad publicada por PYSEL.

El recorrido adoptado admite los siguientes equilibrios dentro de la aproximación lineal:

| Red constante | Posición que hace $V_{out}=220$ V |
| --- | --- |
| 230 V | 0,4545 |
| 220 V | 0,5000 |
| 190 V | 0,6364 |
| 160 V | 0,7727 |

Se calculan con $x=0,50+(220-V_{in})/220$. Esta comprobación evita que el ejemplo quede imposibilitado de compensar la red solo por los límites elegidos. No valida la linealización para cambios grandes ni identifica el recorrido real. En particular, una caída de 30 V ya es una variación finita y sus resultados son exploratorios.

Si se aumenta $\tau_m$, el motor cambia su velocidad más lentamente. Si se aumenta el producto $K_xK_mK_a$, una misma orden puede producir una corrección más rápida y también cambia la dinámica del lazo. Si se reduce el recorrido disponible, algunas compensaciones pueden volverse imposibles aunque el controlador esté bien calculado.

### 5. Controlador ejecutado y significado de sus ganancias

En la notación del libro, las ganancias son $G_p$, $G_i$ y $G_d$. En el TP y el programa se usan $K_p$, $K_i$ y $K_d$ para las mismas acciones. Sus unidades dependen de las escalas de entrada y salida; aquí el error está en V y el mando es relativo.

La implementación usa:

$$
u_P=K_p e,\qquad u_I=z,\qquad u_D=K_d\frac{e-w}{\tau_f}
$$

$$
\tau_f\frac{dw}{dt}=e-w,\qquad u_c=u_P+u_I+u_D
$$

Sin limitación activa, la memoria integral evoluciona como $dz/dt=K_i e$. Partiendo de cero, equivale a $z=K_i\int_0^t e(\lambda)\,d\lambda$.

| Parámetro | Valor | Interpretación y criterio didáctico |
| --- | --- | --- |
| $K_p$ | 0,10 V⁻¹ | Un error de 1 V genera una salida proporcional de 0,10. Con P sola se alcanza el límite de mando de magnitud 1 ante un error de 10 V. Es una escala de sensibilidad elegida, no un umbral para empezar a actuar |
| $K_i$ | 0,025 (V·s)⁻¹ | Un error constante de 1 V aumenta la señal integral en 0,025 por segundo mientras no se retenga la integración. La relación $T_i=K_p/K_i=4$ s significa que, ante un error constante y sin límites, I tarda 4 s en igualar la salida de P partiendo de cero |
| $K_d$ | 0,04 s/V | En el D ideal, una rapidez de error de 1 V/s genera una señal de 0,04. La relación $T_d=K_d/K_p=0,4$ s fija la intensidad de D respecto de P; no es un tiempo de espera para actuar |
| $\tau_f$ | 0,08 s | Introduce una derivada filtrada para obtener una señal finita ante saltos. Es una dinámica adoptada, diez veces más rápida que la constante del motor. Modifica la respuesta y los polos respecto del PID ideal |

Las relaciones temporales $T_i=5\tau_m$, $T_d=0,5\tau_m$ y $\tau_f=0,1\tau_m$ hacen explícita la escala del ejemplo. Sirven para interpretar el conjunto elegido, no para declarar una sintonización universal. Las ganancias se mantienen al apagar acciones para observar el efecto de quitarlas, sin retocar simultáneamente otros parámetros.

Aumentar P cambia cuánto mando se genera ante un error y puede aumentar la saturación. Aumentar I acumula más rápidamente y puede aumentar las oscilaciones. Aumentar D refuerza la respuesta a cambios del error. El resultado final depende de la planta, del resto de las ganancias y de los límites: no se garantiza que aumentar una acción mejore todas las medidas.

### 6. Límites y memoria integral

Primero se limita la suma $u_c$ al intervalo [−1, +1]. Si se alcanza un extremo del recorrido y la orden pretende continuar hacia afuera, el mando aplicado se anula. La integración se retiene cuando incrementarla empujaría el mando aún más allá del límite activo; puede continuar en el sentido que permita salir de la limitación. Este mecanismo se denomina anti-windup y es una decisión del programa académico.

Por ejemplo, justo al aplicar la caída ideal de 220 a 190 V, la posición todavía no cambió. El error pasa a +30 V. Con PID completo y estados iniciales nulos:

```text
P = 0,10 × 30 = 3
I = 0
D filtrada = 0,04 × 30 / 0,08 = 15
Suma calculada = 18
Mando aplicado = 1, por el límite adoptado
```

Por eso la curva de suma puede superar 1 aunque el mando aplicado no lo haga. Durante la limitación, I puede permanecer sin aumentar. Las gráficas representan señales diferentes: el controlador no está entregando 18 V ni multiplicando la tensión de la carga por 18.

No se conocen los límites, el filtro ni el mecanismo de integración del PYSEL. No se les atribuyen estas implementaciones.

### 7. Funciones de transferencia derivadas del modelo

Sin alcanzar los límites, con condiciones iniciales nulas y manteniendo constante la red, la planta equivalente es:

$$
G(s)=\frac{\Delta V_{out}(s)}{U(s)}=\frac{K_xK_aK_m}{s(\tau_m s+1)}=\frac{11}{s(0,8s+1)}
$$

El factor $1/s$ proviene de integrar la velocidad para obtener la posición. La transferencia del PID completo con filtro es:

$$
C(s)=0,10+\frac{0,025}{s}+\frac{0,04s}{0,08s+1}
$$

Con medición ideal, las transferencias de referencia y perturbación de red son:

$$
\frac{Y(s)}{R(s)}=\frac{C(s)G(s)}{1+C(s)G(s)},\qquad \frac{Y(s)}{D(s)}=\frac{1}{1+C(s)G(s)}
$$

Aquí $Y$, $R$ y $D$ son variaciones respecto del punto nominal. En los casos implementados, $R(s)=0$ significa referencia física fija en 220 V. No se introduce variación de carga.

Estas funciones se derivan de nuestras ecuaciones. No son datos publicados del estabilizador. La simulación completa, al incorporar límites, no se describe mediante una única función de transferencia lineal válida en cualquier condición.

### 8. Comprobación de coherencia y alcance de los polos

Para el PID completo filtrado, la ecuación característica de la parte lineal queda:

$$
0,064s^4+0,88s^3+1,528s^2+1,122s+0,275=0
$$

Sus raíces aproximadas son −11,8588; −0,4577; y −0,7168 ± j0,5272. Esta comprobación muestra estabilidad de ese modelo lineal. No demuestra estabilidad global con saturación ni valida el equipo comercial.

Al quitar acciones cambian la ecuación característica y sus raíces. Para I sola, la parte lineal tiene $0,8s^3+s^2+0,275=0$, con un par de polos de parte real positiva. Con I+D filtrada y las ganancias adoptadas también aparece un par de parte real positiva. Esto explica oscilaciones que pueden crecer y luego quedar recortadas por los límites. No significa que cualquier sistema sin P sea inestable.

D sola responde a variaciones del error, pero su señal se anula al asentarse un error constante: puede quedar una tensión equivocada aunque la salida deje de oscilar. P sola, en esta planta que ya contiene un integrador de posición, puede tener error estacionario nulo ante ciertos cambios constantes. No trasladar a este modelo reglas universales como “P siempre deja error” o “I siempre estabiliza”. El teorema del valor final requiere comprobar previamente sus condiciones de aplicación.

### 9. Casos, tiempos y cálculo numérico

| Caso | Perturbación después de 2 s de equilibrio | Duración total |
| --- | --- | --- |
| Red estable | Ninguna; red en 220 V | 14 s |
| Subida gradual | Rampa de 220 a 230 V durante 10 s; luego constante | 24 s |
| Caída brusca | Escalón de 220 a 190 V; luego constante | 14 s |
| Aumento breve | Red en 230 V durante 1 s; retorno a 220 V | 15 s |

El escalón permite observar una corrección posterior a un cambio brusco; la rampa, una variación sostenida; y el aumento breve, la respuesta durante y después de la perturbación. Se eligen dentro del rango comercial de entrada para no inventar protecciones fuera de él. Estos perfiles y duraciones son decisiones del ensayo. No representan estadísticas de una red relevada ni tiempos de tolerancia de las Xerox.

El programa integra los estados $x$, $v$, $z$ y $w$ mediante Runge–Kutta de cuarto orden con paso fijo de 0,005 s. El paso es 16 veces menor que la constante del filtro de 0,08 s, la dinámica más rápida adoptada. Se verificó convergencia comparando respuestas con un paso de 0,0025 s. Los saltos de red se tratan conservando los estados mecánicos y de memoria.

Se guardan muestras para los gráficos cada 0,05 s. Esa frecuencia de dibujo no es la frecuencia de cálculo del modelo. Se observan 12 s adicionales tras el último cambio de red: es una ventana finita, que no equivale al límite cuando el tiempo tiende a infinito.

### 10. Qué permiten concluir los resultados

La comparación se hace bajo el mismo modelo, estado inicial y perfil de red. Los interruptores P/I/D anulan acciones del programa; no representan modos de usuario documentados del PYSEL.

El máximo desvío es la mayor distancia de la salida a 220 V y puede incluir el salto inicial. El tiempo fuera de banda acumula los intervalos fuera de 215,6–224,4 V. Para interpretar el retorno observado se exige una última entrada a banda tras el último cambio de red, sin nuevas salidas y con al menos 1 s observado hasta terminar; se evalúa con muestras cada 0,05 s.

El error al terminar es la diferencia en la última muestra. No es automáticamente el error estacionario. Las conclusiones de la web describen los casos calculados y pueden contrastarlos con una corrida de referencia de Solo P o Sin control. No se supone que PID mejore siempre todas las medidas.

Para aproximarnos al equipo real harían falta ensayos o datos sobre la respuesta mando–movimiento, la curva de regulación según posición y tensión, las ganancias efectivas, la medición y los límites. Esos datos permitirían revisar o sustituir tanto los valores como la estructura elegida. Actualmente no se predicen daños en la carga, cortes de protección, picos de encendido ni tiempos de recuperación reales del producto.

### 11. Fuentes y atribución

- **PYSEL.** [Estabilizadores de línea: Modelo EK – Serie A](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf), p. 2: mecanismo, declaración P+D+I y rangos comerciales. La ficha no publica las funciones ni parámetros internos usados en este modelo.
- **Fusario, R. J.; Risk, M. R.; Crotti, P. S.; Bursztyn, A. P. M.; Civale, O. O.** *Teoría de Control para Informáticos*. CEIT, 2022. Ejemplar de la cátedra consultado: §3.5, pp. 57–59 (lazo cerrado); §3.7.2, pp. 64–66 (perturbaciones); §§6.3–6.8, pp. 135–143 (respuesta, error y estabilidad); §§7.3.1–7.3.6, pp. 173–180 (controladores). Se indica numeración impresa; para el contador del PDF suministrado se suman 21 páginas.
- **Elaboración del modelo académico:** aproximación del motor, linealización aplicada al estabilizador, parámetros numéricos, filtro, límites, anti-windup, casos y cálculo de raíces. La referencia al libro respalda las herramientas teóricas; no atribuye a sus autores ni al fabricante estos valores o estas decisiones de implementación.
