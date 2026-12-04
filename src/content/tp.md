# **ESTABILIZADOR DE TENSIÓN PARA CUATRO XEROX WORKCENTRE 7655**

# **1\. Pautas para el desarrollo del Trabajo Final de Tecnologías de Automatización** {#1.-pautas-para-el-desarrollo-del-trabajo-final-de-tecnologías-de-automatización}

## **1.1. Objeto de este documento** {#1.1.-objeto-de-este-documento}

Proporcionar una guía de orientación para el desarrollo del Trabajo de Integración de la materia, en lo concerniente al bloque temático de la Teoría de Control (oportunamente explicitado en sucesivas clases desde el inicio de la cursada).<br>
Contiene el propósito, objetivos del trabajo, las pautas a seguir y las recomendaciones correspondientes.

## **1.2. Propósito** {#1.2.-propósito}

Aplicar la totalidad de los conceptos fundamentales de la Teoría de Control a un sistema elegido por cada equipo de trabajo.

## **1.3. Objetivos Generales** {#1.3.-objetivos-generales}

* Seleccionar un sistema de control aplicado a una solución tecnológica (preferentemente, del área de Sistemas de la Información). Es importante destacar que el sistema elegido deberá existir en el mercado, siendo utilizado a modo de modelo de análisis.<br>
* Fundamentar el sistema propuesto utilizando, a modo de marco teórico, los conceptos, fundamentos, enfoques y estrategias de la Ingeniería de Control.<br>
* Aplicar diferentes técnicas o herramientas informáticas, en forma creativa, para realizar gráficos, modelos, cuadros comparativos, y, en general para expresar el análisis del problema y la solución propuesta.<br>
* Basar el desarrollo del trabajo en el análisis y criterio individual de los integrantes del equipo, de manera tal de elaborar una producción propia basada en los aspectos descriptivos, funcionales y prospectivos del sistema en cuestión.

## **1.4. Pautas** {#1.4.-pautas}

### **1.4.1. Desarrollo del trabajo** {#1.4.1.-desarrollo-del-trabajo}

El trabajo de investigación será desarrollado por equipos de no más de dos integrantes.<br>
La fecha de entrega del Trabajo Final será informada mediante la plataforma del webcampus. Esta fecha permitirá la corrección del mismo antes de la primera fecha de llamado a final.

Para el caso de que el TP no sea aprobado y requiera de correcciones y/o mayor desarrollo, o no haya sido presentado hasta la fecha indicada, se estipulará una nueva fecha tope de entrega mediante el mismo procedimiento.

Una vez aprobado el TP, y en caso de tener cumplimentadas la totalidad de las actividades obligatorias pautadas, el alumno estará en condiciones de firmar la materia.

La entrega se realizará en formato de archivo PDF por cada alumno en el web campus del curso (en el sitio dedicado a tal efecto).<br>

En cada trabajo se incluirá en la carátula el listado de integrantes del grupo.<br>
Pueden realizarse consultas durante el período de desarrollo.

### **1.4.2. Composición del Trabajo de Investigación**  {#1.4.2.-composición-del-trabajo-de-investigación}

El trabajo, desde el punto de vista formal, estará compuesto de las siguientes partes:

* Carátula: incluye el título del tema, nombre y apellido de los integrantes del equipo de trabajo, la comisión, el nombre y apellido del profesor, la fecha de entrega.<br>
* Copia del presente documento.<br>
* Indice: contenido del documento elaborado por el equipo.<br>
* Introducción: se referirá al “segmento / mercado” en que se encuadra el trabajo (por ejemplo, “...el control del riego y la fertilización de una plantación...”).<br>
* Objetivos: cuales son los objetivos de control a ser alcanzados y cual es la solución que se plantea u ofrece.<br>
* Alcance: definir la estructura del sistema considerado, describiendo e identificando clara y explícitamente las diferentes funcionalidades correspondientes al mismo (por ejemplo: contexto; tipo de carga a considerar; puntos de interconexión con el mundo exterior; tipos de transductores; variables que se desea controlar, tipos de unidades y rangos de entradas y salidas, amplificador de error; señales de error y realimentación; elementos de medición, características y variables componentes de las transferencias presentes en el sistema ; características de la respuesta; perturbaciones externas e internas a considerar; características y tipo de error; caracterización de la estabilidad; ley de control y tipo de actuación utilizada; relación entre señales analógicas y discretas / digitales; carga/s asociadas al sistema).<br>

  El trabajo deberá incluir un programa confeccionado en lenguaje de alto nível a elección, que permita simular y verificar en tiempo real la funcionalidad del sistema mediante la interrelación de las señales / variables del mismo.<br>

  IMPORTANTE: Tal lo explicitado en clase, no se solicita la descripción genérica del sistema controlado sino la identificación y descripción de su estructura.<br>

  En definitiva, “encontrar” la totalidad de los contenidos y conceptos trabajados y estudiados desde el dominio de la teoría de control.<br>
* Descripción, desarrollo y fundamentación de la propuesta: debe ser clara, recomendándose técnicas de escritura conceptual y gráfica.<br>
* Conclusión: A modo de conclusión, establecer la necesidad y ventajas comparativas del sistema de control propuesto. Es importante incluir opiniones propias en cuanto a posibles mejoramientos, limitaciones analíticas, etc., que permitan establecer un cierto criterio ingenieril desde la perspectiva del equipo de trabajo.<br>
* Consideraciones especiales: si aplica, indicar.<br>
* Bibliografía: citar libros, documentos de texto y fotográficos, folletos de dispositivos transductores, actuadores, sitios web y papers consultados.

Drando. Omar Civale

# **2\. Introducción** {#2.-introducción}

Los estabilizadores automáticos de tensión se utilizan en instalaciones con equipos informáticos para mantener la tensión suministrada cerca de un valor de referencia frente a variaciones de la red. Para hacerlo, miden la salida y corrigen la etapa de regulación cuando detectan una desviación.

El caso de estudio es un estabilizador monofásico **PYSEL EK – Serie A de 11 kVA** que alimenta cuatro multifunciones **Xerox WorkCentre 7655** en paralelo, destinadas a tareas de impresión y digitalización en oficinas.

Se utiliza la variante de 220–240 V CA. La [ficha técnica de Xerox](https://www.office.xerox.com/latest/W65SS-01U.pdf#page=17) especifica 198–264 V de alimentación por unidad. La banda regulada del PYSEL, de 215,6 a 224,4 V, queda dentro de ese intervalo. Una caída de red a 190 V permite estudiar el aporte del estabilizador, porque está dentro de su rango de entrada y por debajo del límite de alimentación de las cuatro unidades.

# **3\. Objetivos** {#3.-objetivos}

El objetivo de control es mantener la tensión eficaz de salida del estabilizador alrededor de 220 V para alimentar cuatro Xerox WorkCentre 7655 conectadas en paralelo. En los ensayos de perturbación de red, la consigna se mantiene en 220 V y las cuatro unidades se representan como una carga fija mientras reciben alimentación.

Se estudia la respuesta del lazo ante variaciones de la tensión de entrada dentro del rango de regulación del PYSEL. Para ello se identifican los bloques del lazo cerrado y se analizan sus funciones de transferencia, el error del comparador y las condiciones de estabilidad del modelo. También se evalúa en qué condiciones la protección interrumpe el suministro ante una perturbación de red fuera de ese rango.

# **4\. Alcance** {#4.-alcance}

## **4.1. Contexto y sistema de referencia** {#4.1.-contexto-y-sistema-de-referencia}

El PYSEL EK – Serie A de 11 kVA regula la tensión mediante un servomotor que desplaza una escobilla de grafito sobre el bobinado del autotransformador. El lazo electrónico corrige la salida a partir de la tensión medida.

Los [estabilizadores a relé](https://enertik.com/ar/faq/estabilizadores-de-tension/) corrigen la tensión por escalones al seleccionar distintas derivaciones del transformador. En un equipo servocontrolado como el PYSEL, el motor desplaza la escobilla y permite variar progresivamente la relación de transformación. Por eso el modelo representa la posición de la escobilla como una variable continua e incluye el tiempo que requiere su desplazamiento.

La guía técnica de Fuji Electric3 se utiliza como referencia complementaria para interpretar los estabilizadores servocontrolados que emplean servomotor, autotransformador variable y, en determinadas configuraciones, un transformador de compensación buck-boost. Esta guía describe una arquitectura general y no constituye un esquema eléctrico del modelo PYSEL seleccionado.

## **4.2. Delimitación, entorno y carga** {#4.2.-delimitación,-entorno-y-carga}

El estabilizador completo abarca los bornes de entrada y salida e incluye las funciones de regulación y protección. El lazo de regulación analizado comprende el comparador, el PID, el accionamiento, el servomotor, el autotransformador y la medición de tensión. La red, la instalación eléctrica y las cuatro Xerox WorkCentre 7655 forman parte del entorno.

La protección que interrumpe la alimentación de la carga se representa como una función del estabilizador situada fuera del lazo de regulación. Su actuación constituye una falla del servicio a la carga, incluso si el equipo sigue operativo y el PID es estable.

Se seleccionan cuatro WorkCentre 7655 de 220–240 V CA en paralelo. Para cada unidad, Xerox indica un intervalo de 198 a 264 V CA incluida la tolerancia, 50/60 Hz ±3 %, 10 A para 220/240 V y un máximo de 1,145 kVA durante impresión continua. En el modelo, las cuatro ramas reciben la misma tensión eficaz en la salida común del estabilizador.

La potencia aparente nominal del PYSEL es de 11 kVA. En impresión continua, el máximo conjunto declarado para las cuatro Xerox es 4 × 1,145 \= 4,58 kVA, aproximadamente el 41,6 % de la capacidad nominal del estabilizador.

Los 40 A que resultan de sumar los cuatro requisitos de alimentación equivalen a 8,8 kVA a 220 V y sirven como referencia frente a los 11 kVA nominales del PYSEL. Para verificar el encendido simultáneo hacen falta la magnitud y la duración de la corriente de arranque de las Xerox y la capacidad de sobrecarga transitoria del estabilizador. Las fichas consultadas no especifican esos datos. El análisis se realiza con las cuatro unidades conectadas y en una condición de carga fija.

Al salir de suspensión, [Xerox indica](https://www.office.xerox.com/latest/W65SS-01U.pdf#page=18) menos de 28 s para que cada unidad quede lista para copiar y menos de 130 s para que quede lista para imprimir. Estos tiempos describen la recuperación operativa.

El alcance termina en los bornes de salida del estabilizador. Se considera el corte de alimentación en ese punto. El funcionamiento interno de las Xerox y la alimentación de respaldo frente a apagones quedan fuera del modelo.

### **4.2.1. Calidad de servicio** {#4.2.1.-calidad-de-servicio}

La calidad de servicio se evalúa en la salida común que alimenta las cuatro Xerox. Para evaluar la regulación se consideran el desvío máximo respecto de 220 V y el tiempo acumulado fuera de la banda de 215,6 a 224,4 V. Se considera incumplido el objetivo de regulación si la salida energizada permanece fuera de esa banda durante al menos 1,00 s sin volver a ella. Cuando actúa la protección, el corte se registra como una falla de continuidad del suministro.

## **4.3. Puntos de interconexión con el mundo exterior** {#4.3.-puntos-de-interconexión-con-el-mundo-exterior}

Los principales puntos de interconexión son:

1. La entrada de alimentación monofásica, cuya tensión puede variar por condiciones de la red.<br>
2. La salida regulada en corriente alterna, que alimenta las cuatro Xerox en paralelo mientras el suministro está habilitado.<br>
3. La toma interna de medición, conectada a los bornes de salida para cerrar el lazo.

Los bornes de entrada y salida son las interfaces eléctricas con el entorno. La medición toma una muestra de la tensión eficaz de salida y genera la señal que vuelve al comparador. La posición de la escobilla actúa sobre el proceso de regulación por una conexión mecánica.

## **4.4. Diagrama de bloques y elementos del sistema** {#4.4.-diagrama-de-bloques-y-elementos-del-sistema}

La Figura 1 muestra el lazo de realimentación negativa del modelo adoptado. Sus señales representan desviaciones respecto del punto de operación nominal. Las cuatro Xerox WorkCentre 7655 se conectan en paralelo a los bornes de salida, donde se mide la tensión eficaz común.

![Figura 1. Lazo de realimentación negativa del modelo adoptado.](/tpa-estabilizador/figuras/figura-1.png)

*Figura 1\. Lazo de realimentación negativa del modelo adoptado.*

* C(s) convierte el error E(s) en la orden U(s)<br>
* Ga(s) entrega la señal de accionamiento A(s)<br>
* Gm(s) la convierte en posición X(s)<br>
* Gpos(s) expresa el efecto de esa posición como una tensión equivalente Vc(s)<br>
* Gauto(s) transforma la suma de Vc(s) y D(s) en Y(s)<br>
* H(s) representa la medición

Con la red fija, G(s) reúne los bloques desde la orden de control hasta la salida.

$$
G(s)=G_a(s)G_m(s)G_{\mathrm{pos}}(s)G_{\mathrm{auto}}(s)
$$

Las hipótesis y las ecuaciones del lazo se desarrollan en la sección 4.7.

### **4.4.1. Elementos del sistema** {#4.4.1.-elementos-del-sistema}

| Elemento | Descripción |
| ----- | ----- |
| Referencia R(s) | Señal de referencia del sistema, establecida en 220 V RMS. Representa la tensión que se desea obtener. Esa consigna física es r(t). En Laplace, R(s) representa su desviación respecto de 220 V RMS y vale cero con la consigna fija. |
| Comparador | Compara la referencia con la tensión medida de salida y entrega E(s). |
| Error E(s) | Señal de entrada al controlador, expresada en voltios equivalentes. |
| Controlador PID C(s) | Combina las acciones proporcional, integral y derivativa en paralelo para generar la orden U(s). |
| Etapa de accionamiento Ga(s) | Adapta la orden U(s) y entrega la señal A(s) que acciona el servomotor. |
| Servomotor y escobilla Gm(s) | Convierte A(s) en la variación de posición X(s) de la escobilla. |
| Autotransformador variable | Gpos(s) convierte X(s) en la tensión equivalente Vc(s). El sumador incorpora la perturbación de red D(s) y Gauto(s) transforma la suma en Y(s). |
| Salida Y(s) | Desviación de la tensión eficaz de salida respecto de su valor nominal. |
| Carga del caso de estudio | Cuatro Xerox WorkCentre 7655 de 220–240 V CA, conectadas en paralelo a la salida común del estabilizador. |
| Sistema de medición H(s) | Entrega al comparador la señal medida Vm(s) \= H(s)Y(s). |

### **4.4.2. Perturbaciones** {#4.4.2.-perturbaciones}

| Perturbación | Descripción |
| ----- | ----- |
| Perturbación de red | Excursión transitoria de la tensión eficaz de entrada fuera del rango normal de regulación (160–230 V). Según el criterio adoptado, esa excursión es admisible mientras dure menos que el plazo de corte definido en 5.4. La desviación respecto de 220 V se representa por d₁(t) en el tiempo y por D(s) en Laplace. |

### **4.4.3. Componentes funcionales** {#4.4.3.-componentes-funcionales}

* **Controlador**: determina la acción correctiva necesaria a partir del error.<br>
* **Actuación**: convierte las órdenes del controlador en movimiento mecánico.<br>
* **Proceso de regulación**: modifica la tensión eléctrica mediante el autotransformador.<br>
* **Sistema de medición**: observa la variable controlada y proporciona la señal de realimentación.

## **4.5. Variables y señales del sistema** {#4.5.-variables-y-señales-del-sistema}

La solidaridad entre magnitudes aparece en el efecto de la posición de la escobilla sobre la tensión. En el modelo de 4.7, el bloque Gpos(s) convierte una variación de posición en una tensión equivalente. Si la posición se expresa en milímetros, la ganancia se expresa en voltios por milímetro. Así, la contribución queda en la misma unidad que la variación de red con la que se suma.

### **4.5.1. Identificación de variables** {#4.5.1.-identificación-de-variables}

| Variable | Símbolo | Descripción | Unidad |
| :---: | :---: | :---: | :---: |
| Referencia | r(t) | Valor deseado de tensión de salida | V |
| Entrada eléctrica | Vin(t) | Tensión suministrada por la red | V |
| Salida | Vout(t) | Tensión entregada a la carga | V |
| Medición | vm(t) | Señal que representa la tensión de salida medida | V equivalentes |
| Error | e(t) | Diferencia entre referencia y medición | V equivalentes |
| Control | u(t) | Orden generada por el controlador PID | Según implementación |
| Posición | x(t) | Posición de la escobilla del autotransformador | Posición o valor normalizado |
| Perturbación externa | d₁(t) | Variación de la tensión de red respecto del valor nominal | V |

### **4.5.2. Rangos de funcionamiento** {#4.5.2.-rangos-de-funcionamiento}

Según la documentación comercial consultada, el estabilizador monofásico de 11 kVA presenta las siguientes características:

* Tensión nominal de salida: 220 V.<br>
* Rango de tensión de entrada: 160 a 230 V.<br>
* Regulación de salida declarada: ±2 %.<br>
* Potencia aparente nominal: 11 kVA.

La máxima tensión eficaz de entrada para la que PYSEL declara regulación es de 230 V. La tensión máxima de alimentación especificada para cada Xerox WorkCentre 7655 es de 264 V CA eficaces. Ese límite aplica a la salida común porque las cuatro unidades están conectadas en paralelo.

El margen del 2 % equivale a una diferencia de 4,4 V respecto de la referencia. Por lo tanto, el intervalo de salida correspondiente a la regulación declarada es:

$$
215{,}6\,\mathrm{V}\leq V_{\mathrm{out}}(t)\leq224{,}4\,\mathrm{V}
$$

La banda de regulación queda dentro del intervalo de 198–264 V admitido por cada Xerox. Las desviaciones durante un transitorio dependen de la dinámica del lazo y de la perturbación aplicada.

El estabilizador PYSEL tiene un rango de temperatura de funcionamiento de −20 a \+50 °C a plena carga. La ficha técnica detallada de las Xerox WorkCentre 7655 indica un rango ambiente de 10 a 28 °C. Si todos los equipos comparten el mismo ambiente, el intervalo de funcionamiento del conjunto es de 10 a 28 °C. Para el análisis se adopta una temperatura ambiente de referencia de 23 °C.

Se define la perturbación de red como la diferencia entre la tensión eficaz de entrada y su valor nominal. Su transformada de Laplace se identifica con D(s).

$$
d_1(t)=V_{\mathrm{in}}(t)-220\,\mathrm{V},\qquad D(s)=\mathcal{L}\{d_1(t)\}
$$

Una caída de 220 a 190 V equivale a d₁(t) \= −30 V después del cambio. Los 190 V están dentro del rango de entrada del estabilizador. Si llegaran a la salida, quedarían por debajo del mínimo admitido por las Xerox.

### **4.5.3. Señales de error y realimentación** {#4.5.3.-señales-de-error-y-realimentación}

El comparador trabaja con realimentación negativa. Resta la señal medida vm(t) de la referencia r(t), ambas en la misma escala. Su diferencia alimenta al controlador.

$$
e(t)=r(t)-v_m(t)
$$

Con medición ideal calibrada en voltios y consigna fija de 220 V, el error del comparador coincide con la desviación de la tensión de salida respecto del valor deseado, con signo positivo cuando la salida es inferior a la consigna.

$$
e(t)=220\,\mathrm{V}-V_{\mathrm{out}}(t)
$$

Una variación de red cambia la salida y, a través de la medición, modifica el error. En 4.8 se calculan por separado el efecto de la referencia y el de la red sobre el error y se suman por superposición.

## **4.6. Ley de control y modelo matemático** {#4.6.-ley-de-control-y-modelo-matemático}

### **4.6.1. Ley de control PID** {#4.6.1.-ley-de-control-pid}

La ficha del PYSEL indica un control electrónico de lazo cerrado con acciones proporcional, integral y derivativa. La acción proporcional responde al error presente, la integral a su acumulación y la derivativa a su rapidez de cambio. La ficha no detalla la estructura interna ni publica las ganancias. En 4.7.6 se adopta una representación paralela para el análisis.

### **4.6.2. Etapa de accionamiento y servomotor** {#4.6.2.-etapa-de-accionamiento-y-servomotor}

La etapa de accionamiento adapta la orden u(t) del controlador para obtener la señal a(t) que mueve el servomotor. El motor desplaza la escobilla sobre el bobinado del autotransformador y cambia la toma efectiva. El modelo dinámico desde a(t) hasta la posición x(t) se plantea en 4.7.7.

## **4.7. Funciones de transferencia y cierre del lazo** {#4.7.-funciones-de-transferencia-y-cierre-del-lazo}

### **4.7.1. Modelo adoptado y alcance** {#4.7.1.-modelo-adoptado-y-alcance}

Se estudian pequeñas variaciones alrededor del punto de operación nominal, con suministro habilitado, carga fija y condiciones iniciales nulas para las desviaciones. La posición de la escobilla selecciona una toma del bobinado. La relación de espiras determina la relación ideal de tensiones.

Para analizar el lazo, el modelo del autotransformador combina una conversión de posición a tensión equivalente, un sumador y un proceso eléctrico posterior. Esta estructura es una hipótesis del TP. En Laplace, R(s) e Y(s) representan las desviaciones de la consigna r(t) y de la tensión eficaz de salida Vout(t) respecto de 220 V. D(s) es la perturbación de red definida en 4.5.2.

### **4.7.2. Ecuaciones del lazo** {#4.7.2.-ecuaciones-del-lazo}

La medición Vm(s) vuelve al comparador. Las relaciones de la trayectoria directa permiten escribir la ecuación de salida en función del error y de la perturbación.

$$
V_m(s)=H(s)Y(s),\qquad E(s)=R(s)-H(s)Y(s)
$$

$$
U(s)=C(s)E(s),\qquad A(s)=G_a(s)U(s)
$$

$$
X(s)=G_m(s)A(s),\qquad V_c(s)=G_{\mathrm{pos}}(s)X(s)
$$

$$
Y(s)=G_{\mathrm{auto}}(s)\bigl[D(s)+V_c(s)\bigr]=C(s)G(s)E(s)+G_{\mathrm{auto}}(s)D(s)
$$

Para aislar cada efecto se pasiva la otra entrada manteniendo la realimentación activa. Como las señales describen desviaciones, D(s) \= 0 mantiene la red en 220 V y R(s) \= 0 mantiene la consigna en 220 V.

### **4.7.3. Perturbación pasivada: Transferencia de referencia a salida** {#4.7.3.-perturbación-pasivada:-transferencia-de-referencia-a-salida}

![Figura 2. Lazo equivalente con referencia activa y red en su valor nominal.](/tpa-estabilizador/figuras/figura-2.png)

*Figura 2\. Lazo equivalente con referencia activa y red en su valor nominal.*

Con D(s) \= 0, el término de red desaparece. Al sustituir el error del comparador en la ecuación de salida y despejar Y(s), se obtiene la transferencia de seguimiento.

$$
\bigl[1+C(s)G(s)H(s)\bigr]Y(s)=C(s)G(s)R(s)
$$

$$
T_R(s)=\frac{Y(s)}{R(s)}=\frac{C(s)G(s)}{1+C(s)G(s)H(s)}\qquad\bigl(D(s)=0\bigr)
$$

### **4.7.4. Referencia pasivada: Transferencia de red a salida** {#4.7.4.-referencia-pasivada:-transferencia-de-red-a-salida}

![Figura 3. Lazo equivalente con la perturbación de red activa y consigna fija.](/tpa-estabilizador/figuras/figura-3.png)

*Figura 3\. Lazo equivalente con la perturbación de red activa y consigna fija.*

Con R(s) \= 0, la perturbación entra directamente por Gauto(s). El diagrama equivalente reúne en la rama de retorno los bloques por los que la salida produce la corrección.

$$
\bigl[1+C(s)G(s)H(s)\bigr]Y(s)=G_{\mathrm{auto}}(s)D(s)
$$

$$
T_{\mathrm{in}}(s)=\frac{Y(s)}{D(s)}=\frac{G_{\mathrm{auto}}(s)}{1+C(s)G(s)H(s)}\qquad\bigl(R(s)=0\bigr)
$$

### **4.7.5. Salida por superposición** {#4.7.5.-salida-por-superposición}

Los recorridos de entrada dan numeradores distintos y el lazo de realimentación da un denominador común.

$$
Y(s)=T_R(s)R(s)+T_{\mathrm{in}}(s)D(s)
$$

$$
Y(s)=\frac{C(s)G(s)R(s)+G_{\mathrm{auto}}(s)D(s)}{1+C(s)G(s)H(s)}
$$

### **4.7.6. Representación del PID** {#4.7.6.-representación-del-pid}

Se adopta un PID paralelo ideal. Las tres ramas reciben el mismo error y sus órdenes se suman.

![Figura 4. Representación paralela del controlador adoptado.](/tpa-estabilizador/figuras/figura-4.png)

*Figura 4\. Representación paralela del controlador adoptado.*

$$
U_P(s)=K_pE(s),\qquad U_I(s)=\frac{K_i}{s}E(s),\qquad U_D(s)=K_dsE(s)
$$

$$
C(s)=\frac{U(s)}{E(s)}=K_p+\frac{K_i}{s}+K_ds
$$

Esta expresión sustituye a C(s) en las dos transferencias y en la salida conjunta. Kp, Ki y Kd son las ganancias proporcional, integral y derivativa, respectivamente.

### **4.7.7. Hipótesis para las funciones de transferencia** {#4.7.7.-hipótesis-para-las-funciones-de-transferencia}

El accionamiento y el proceso eléctrico se aproximan mediante ganancias estáticas porque sus tiempos característicos se consideran pequeños frente a la dinámica mecánica. El efecto de la posición se aproxima localmente mediante una ganancia y la medición se supone proporcional e instantánea.

$$
G_a(s)=K_a,\qquad G_{\mathrm{pos}}(s)=K_{\mathrm{pos}},\qquad G_{\mathrm{auto}}(s)=K_{\mathrm{auto}},\qquad H(s)=K_h
$$

Se adopta una dinámica de primer orden para la velocidad v(t) del servomotor. La posición x(t) se obtiene integrando esa velocidad. Con condiciones iniciales nulas, ambas relaciones se combinan en Gm(s).

$$
\tau_m\frac{dv(t)}{dt}+v(t)=K_ma(t),\qquad\frac{dx(t)}{dt}=v(t)
$$

$$
G_m(s)=\frac{X(s)}{A(s)}=\frac{K_m}{s(\tau_ms+1)}
$$

Se supone τm \> 0 y se eligen sentidos y escalas para que las ganancias de planta y medición sean positivas. El caso ideal de medición calibrada en la misma escala que la consigna corresponde a Kh \= 1\. Se conservan los parámetros simbólicos.

$$
K=K_aK_mK_{\mathrm{pos}}K_{\mathrm{auto}},\qquad G(s)=\frac{K}{s(\tau_ms+1)}
$$

### **4.7.8. Transferencias polinómicas** {#4.7.8.-transferencias-polinómicas}

Al sustituir las funciones particulares en las transferencias se obtiene un denominador común PLC(s).

$$
P_{\mathrm{LC}}(s)=\tau_ms^3+(1+KK_hK_d)s^2+KK_hK_ps+KK_hK_i
$$

$$
T_R(s)=\frac{K(K_ds^2+K_ps+K_i)}{P_{\mathrm{LC}}(s)}
$$

$$
T_{\mathrm{in}}(s)=\frac{K_{\mathrm{auto}}s^2(\tau_ms+1)}{P_{\mathrm{LC}}(s)}
$$

La salida se obtiene sustituyendo estas expresiones en la suma de 4.7.5. El factor s²(τms \+ 1\) del numerador de Tin(s) aparece al escribir ambas transferencias con el mismo denominador.

## **4.8. Análisis del error del modelo adoptado** {#4.8.-análisis-del-error-del-modelo-adoptado}

### **4.8.1. Error y contribución de cada entrada** {#4.8.1.-error-y-contribución-de-cada-entrada}

Se estudia el error del comparador con el PID completo. Al sustituir la ecuación de salida de 4.7.2 en E(s) \= R(s) − H(s)Y(s), se obtiene la contribución de la referencia y la de la red.

$$
E(s)=\frac{R(s)-H(s)G_{\mathrm{auto}}(s)D(s)}{1+C(s)G(s)H(s)}
$$

Las transferencias de error se obtienen con la misma pasivación de 4.7.2.

$$
\frac{E(s)}{R(s)}=\frac{1}{1+C(s)G(s)H(s)}\qquad\bigl(D(s)=0\bigr)
$$

$$
\frac{E(s)}{D(s)}=\frac{-H(s)G_{\mathrm{auto}}(s)}{1+C(s)G(s)H(s)}\qquad\bigl(R(s)=0\bigr)
$$

### **4.8.2. Constantes de error y tipo de sistema** {#4.8.2.-constantes-de-error-y-tipo-de-sistema}

El tipo se determina con el producto del lazo L(s). Con Ki distinto de cero y las ganancias de planta y medición elegidas, el numerador tiene término independiente y quedan dos integradores en el origen, uno por la integración de la velocidad de la escobilla y otro por la acción integral del PID.

$$
L(s)=C(s)G(s)H(s)=\frac{KK_h(K_ds^2+K_ps+K_i)}{s^2(\tau_ms+1)}
$$

Las constantes estáticas de error de posición, velocidad y aceleración confirman que es un sistema tipo 2\. El subíndice «err» distingue esas constantes de las ganancias de los bloques.

$$
K_{p,\mathrm{err}}=\lim_{s\to0}L(s)=\infty,\qquad K_{v,\mathrm{err}}=\lim_{s\to0}sL(s)=\infty
$$

$$
K_{a,\mathrm{err}}=\lim_{s\to0}s^2L(s)=KK_hK_i
$$

Para seguimiento con la red fija, el modelo estable tiene error final nulo ante escalón y rampa. Ante una referencia parabólica R(s) \= a/s³, el error final sería a/Ka,err.

### **4.8.3. Condiciones del teorema del valor final** {#4.8.3.-condiciones-del-teorema-del-valor-final}

Al sustituir las hipótesis de 4.7.7 se obtiene la expresión que se usará en los ensayos.

$$
E(s)=\frac{s^2(\tau_ms+1)\bigl[R(s)-K_hK_{\mathrm{auto}}D(s)\bigr]}{P_{\mathrm{LC}}(s)}
$$

$$
e_{\mathrm{ss}}=\lim_{t\to\infty}e(t)=\lim_{s\to0}sE(s)
$$

Se requiere un lazo cerrado estable según 4.10 y que los polos de sE(s) estén en el semiplano izquierdo estricto. El cálculo corresponde al modelo lineal ideal con el suministro habilitado y sin saturación ni límites de recorrido activos. Con la integral activa, PLC(0) \= KKhKi es distinto de cero.

### **4.8.4. Escalón de referencia** {#4.8.4.-escalón-de-referencia}

Se considera un cambio ideal de consigna de amplitud simbólica r₀ alrededor del punto de operación, con la red fija. Es un ensayo teórico de seguimiento alrededor de 220 V.

$$
R(s)=\frac{r_0}{s},\qquad D(s)=0
$$

$$
E_{\mathrm{ref}}(s)=\frac{r_0s(\tau_ms+1)}{P_{\mathrm{LC}}(s)}
$$

### **4.8.5. Escalón de red** {#4.8.5.-escalón-de-red}

Una caída de 220 a 190 V representa un escalón de amplitud d₀ \= −30 V.

$$
R(s)=0,\qquad D(s)=\frac{d_0}{s}
$$

$$
E_{\mathrm{esc}}(s)=\frac{-K_hK_{\mathrm{auto}}d_0s(\tau_ms+1)}{P_{\mathrm{LC}}(s)}
$$

### **4.8.6. Rampa de red** {#4.8.6.-rampa-de-red}

La prueba teórica usa una rampa ideal de pendiente b en V/s, con la consigna fija. En la simulación de 5.1 la subida se detiene y la red permanece en el nivel final.

$$
R(s)=0,\qquad D(s)=\frac{b}{s^2}
$$

$$
E_{\mathrm{rampa}}(s)=\frac{-K_hK_{\mathrm{auto}}b(\tau_ms+1)}{P_{\mathrm{LC}}(s)}
$$

### **4.8.7. Pulso finito de red** {#4.8.7.-pulso-finito-de-red}

La red pasa de 220 a 230 V, se mantiene allí durante un tiempo T \> 0 y vuelve a 220 V. Por superposición, se suma la respuesta al escalón de \+10 V y la respuesta al escalón opuesto, retrasada un tiempo T.

![Figura 5. Tensión de red aplicada en el ensayo de pulso.](/tpa-estabilizador/figuras/figura-5.png)

*Figura 5\. Tensión de red aplicada en el ensayo de pulso.*

$$
R(s)=0,\qquad D(s)=\frac{d_0}{s}(1-e^{-Ts}),\qquad d_0=10\,\mathrm{V}
$$

$$
E_{\mathrm{pulso}}(s)=\frac{-K_hK_{\mathrm{auto}}d_0s(\tau_ms+1)(1-e^{-Ts})}{P_{\mathrm{LC}}(s)}
$$

### **4.8.8. Resultados del error estacionario** {#4.8.8.-resultados-del-error-estacionario}

En los dos escalones, sE(s) contiene un factor s² en el numerador. Para la rampa ideal contiene un factor s. En el pulso se añade el factor $1-e^{-Ts}$, correspondiente al retorno de la red. Como PLC(0) es distinto de cero, los cuatro límites son nulos bajo las condiciones de 4.8.3.

$$
e_{\mathrm{ss,ref}}=e_{\mathrm{ss,esc}}=e_{\mathrm{ss,rampa}}=e_{\mathrm{ss,pulso}}=0
$$

Con la medición ideal calibrada, este resultado también se aplica al error de tensión. Para calcular la desviación máxima y el tiempo de recuperación hacen falta los parámetros de la respuesta temporal.

## **4.9. Perturbaciones y respuesta temporal** {#4.9.-perturbaciones-y-respuesta-temporal}

La conexión de equipos de alto consumo aguas arriba del estabilizador puede provocar una caída de tensión en su entrada. Esa variación ingresa al modelo por D(s). Los tres perfiles de prueba de 4.8 representan una caída persistente, una variación gradual y una excursión temporal.

## **4.10. Estabilidad del modelo** {#4.10.-estabilidad-del-modelo}

La estabilidad del modelo con el PID paralelo ideal y la medición proporcional se determina con el polinomio PLC(s) de 4.7.8. Para el cúbico, el criterio de Routh–Hurwitz exige coeficientes positivos y que el producto de los coeficientes de s² y s sea mayor que el producto de los coeficientes de s³ y del término independiente.

$$
\tau_m>0,\qquad1+KK_hK_d>0,\qquad KK_hK_p>0,\qquad KK_hK_i>0
$$

$$
(1+KK_hK_d)KK_hK_p>\tau_mKK_hK_i
$$

Estas condiciones se aplican al modelo lineal con acción integral activa. Si se elimina una acción o se incorporan dinámicas como el filtro derivativo, debe usarse la ecuación característica resultante.

## **4.11. Medición, actuación y alcance del modelo** {#4.11.-medición,-actuación-y-alcance-del-modelo}

La ficha del PYSEL no especifica cómo se combinan los circuitos analógicos y digitales, ni identifica una ganancia independiente de amplificación del error. La simulación aproxima la evolución continua mediante pasos de integración.

## **4.12. Supervisión IoT y suprasistema** {#4.12.-supervisión-iot-y-suprasistema}

El estabilizador podría ampliarse con una función de supervisión mediante Internet de las cosas (IoT). La propuesta se organiza en las cuatro capas del [modelo de referencia de la Unión Internacional de Telecomunicaciones (UIT)](https://www.itu.int/rec/T-REC-Y.4000/en).

| Capa | Aplicación propuesta al estabilizador |
| :---- | :---- |
| Dispositivos | Medir la tensión de entrada y de salida, la corriente y la temperatura. |
| Red | Transmitir las mediciones mediante Ethernet o Wi-Fi. |
| Soporte de servicios y aplicaciones | Procesar las mediciones, guardar datos históricos y registrar eventos. |
| Aplicación | Mostrar el estado del sistema, los indicadores de calidad de servicio y las alertas en un panel. |

La UIT contempla la gestión y la seguridad como capacidades transversales a las cuatro capas.

El controlador PID y las protecciones seguirían funcionando localmente. La ampliación IoT permitiría supervisar el estado del sistema y registrar eventos. El estabilizador, las cuatro impresoras y la plataforma de monitoreo formarían parte de un suprasistema de supervisión energética de la oficina.

# **5\. Descripción, desarrollo y fundamentación de la propuesta** {#5.-descripción,-desarrollo-y-fundamentación-de-la-propuesta}

La simulación oficial se abre en el [sitio del TP](https://acosta-tomas.github.io/tpa-estabilizador/). Representa un estabilizador monofásico con consigna fija de 220 V y carga fija. Calcula la evolución de la tensión eficaz. Las ganancias y los tiempos son parámetros didácticos del modelo académico.

## **5.1. Perfiles y uso de la simulación** {#5.1.-perfiles-y-uso-de-la-simulación}

Activar o desactivar P, I o D reinicia el ensayo. Se eligen el perfil y la variación de tensión. En la rampa y el pulso también se indica la duración. El botón «Aplicar» inicia la perturbación.

La pausa conserva los estados. Se habilita otra prueba cuando termina el perfil y se cumple el criterio de establecimiento.

## **5.2. Modelo y valores** {#5.2.-modelo-y-valores}

Para el conjunto de actuación y regulación de 4.7 se adopta la siguiente función de transferencia, con medición ideal.

$$
G(s)=\frac{1}{s(0{,}2s+1)},\qquad H(s)=1
$$

El controlador PID completo se representa como sigue.

$$
C(s)=9{,}4+\frac{12}{s}+1{,}4s
$$

La constante de tiempo de 0,2 s y la escala de mando son hipótesis del ejemplo. Las ganancias se calcularon para ubicar los polos del lazo cerrado en −3, −4 y −5.

Con la acción integral activa, el modelo es tipo 2\. P y PD son de tipo 1, y D sola es de tipo 0\. El tipo del sistema y su estabilidad se determinan por separado.

## **5.3. Lectura de resultados y límites del ensayo** {#5.3.-lectura-de-resultados-y-límites-del-ensayo}

Las curvas muestran la tensión de red y la de salida para observar el desvío respecto de 220 V y la recuperación. P responde al error actual, I al acumulado y D a su rapidez de cambio. Con la derivada ideal, los saltos de red generan impulsos. Las marcas D indican cuándo ocurren y su altura es una referencia gráfica.

## **5.4. Protección y criterio de falla de servicio** {#5.4.-protección-y-criterio-de-falla-de-servicio}

Para la ampliación académica se adoptan de un dispositivo similar los siguientes criterios de corte, según la tensión eficaz de entrada.

| Tensión eficaz de entrada | Tiempo continuo que provoca el corte |
| :---- | :---- |
| Menos de 160 V | 3 s |
| Más de 230 V | 0,5 s |

En 160 V y 230 V el conteo permanece en cero. Si la tensión regresa al intervalo de regulación antes de alcanzar el plazo, el temporizador se reinicia. En una rampa se cuenta desde el cruce del umbral correspondiente. Los plazos de corte son supuestos didácticos que se aplican a la tensión de entrada. El criterio de 1,00 s de 4.2.1 evalúa la regulación de la salida energizada.

Cuando actúa la protección, el simulador representa la desconexión con 0 V en la carga, detiene el cálculo del PID e indica la causa del corte. Reiniciar inicia un nuevo ensayo. El modelo deja fuera la reconexión automática del equipo.

Para esta ampliación, el escalón de duración limitada es un cambio brusco de 1 a 10 s con retorno al nivel anterior. La rampa tiene un tiempo de transición de 1 a 10 s y mantiene el nivel alcanzado. El pulso vuelve al nivel anterior y dura hasta 1 s. Con una duración de 0 s, el pulso no se aplica. El escalón limitado y el pulso tienen la misma forma rectangular y se distinguen por su escala temporal.

Según la regla de disparo, a 150 V durante 2 s se mantiene la alimentación y a 150 V durante 4 s se corta a los 3 s. A 250 V durante 0,2 s se mantiene la alimentación y a 250 V durante 1 s se corta a los 0,5 s. Los tiempos de corte se miden desde que la entrada sale del rango.

# **6\. Conclusión** {#6.-conclusión}

Al realizar este trabajo, pudimos entender cómo la realimentación permite corregir las variaciones de tensión que llegan a la carga. La simulación nos permitió comparar la respuesta con el controlador activo y con la escobilla fija. Vimos que el efecto del control depende de la perturbación y que, para evaluar la regulación, importa tanto la desviación de la salida durante el cambio como el tiempo que tarda en recuperarse.

El modelo nos sirvió para relacionar la teoría de control con el funcionamiento del estabilizador y reconocer qué aspectos dependen de las hipótesis adoptadas.

Una de las principales limitaciones del trabajo fue la escasa documentación sobre la dinámica interna del estabilizador. Esto dificulta la elaboración del diagrama de bloques y el planteo de las ecuaciones del lazo. Con la información disponible quedaron sin determinar los coeficientes de las funciones de transferencia de cada etapa del equipo real, necesarios para analizar su respuesta con mayor detalle.

El análisis permitió distinguir entre alcanzar el valor deseado y mantener una respuesta aceptable durante el transitorio. Un error estacionario nulo puede coexistir con oscilaciones y desvíos momentáneos relevantes para la carga. En el modelo adoptado, la integración asociada al movimiento del actuador permitió que el control proporcional compensará una perturbación constante. Esto muestra que el error depende de la estructura completa del lazo, además de las acciones del controlador.

Estas conclusiones corresponden al modelo académico y a los parámetros adoptados. Para trasladarlas al equipo comercial sería necesario identificar su dinámica mediante mediciones y verificar sus límites de actuación y sobrecarga. Para evaluar la continuidad del suministro también deben confirmarse los umbrales y los tiempos de actuación de la protección. El trabajo deja así una base para explicar la regulación y evaluar su desempeño, con un alcance definido por las hipótesis utilizadas.

# **7\. Bibliografía** {#7.-bibliografía}

Para elaborar este trabajo utilizamos Chat GPT en su versión Codex como apoyo en el desarrollo de la simulación y en la redacción de explicaciones en estilo educativo.

El uso principal que le dimos fue para realizar la búsqueda de información, ya que no existen muchas fichas técnicas del dispositivo seleccionado.

Además, su aporte nos permitió avanzar más rápido tanto en el informe como en la simulación. Como equipo teníamos claro qué necesitábamos obtener, lo que nos ayudó a formular pedidos concretos y a revisar las respuestas antes de incorporarlas.

Se descartaron aportes incoherentes, como propuestas excedidas respecto al nivel educativo en el que se desarrolla este trabajo, formulación de ecuaciones alejadas de los conceptos vistos en clase, simulaciones fuera del alcance, entre otras cosas.

En adición, utilizamos las siguientes fuentes de información:

1. PYSEL. «Estabilizadores de línea: Modelo EK – Serie A». Ficha técnica de estabilizadores de 11 a 33 kVA.<br>
   [https\://www\.pysel.com.ar/informes/info\_monofasicos\_esp/estabilizador%2011kva.pdf](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf)<br>
2. PYSEL. «Información de estabilizadores». Catálogo comercial de estabilizadores monofásicos y trifásicos.<br>
   [https\://www\.pysel.com.ar/informes/info\_insumos/info\_estabilizadores.htm](https://www.pysel.com.ar/informes/info_insumos/info_estabilizadores.htm)<br>
3. Fuji Electric India. «Servo Controlled Voltage Stabilizer». Guía técnica de funcionamiento y componentes.<br>
   [https\://www\.india.fujielectric.com/resources/technical-guide/servo-stabilizer](https://www.india.fujielectric.com/resources/technical-guide/servo-stabilizer)<br>
4. Fusario, R.; Risk, M.; Crotti, P.; Bursztyn, A.; Civale, O. Teoría de Control para Informáticos. CEIT, UTN.BA, 2022\.<br>
5. Bolton, W. Ingeniería de Control. 2.ª edición. Alfaomega.<br>
6. Xerox Corporation. «[WorkCentre 7655/7665/7675. Detailed Specifications](https://www.office.xerox.com/latest/W65SS-01U.pdf#page=17)». 2009, pp. 17–18.<br>
7. Enertik Argentina. «[FAQ – Estabilizadores de tensión](https://enertik.com/ar/faq/estabilizadores-de-tension/)».<br>
8. U.S. Department of Energy. «[DOE Fundamentals Handbook: Electrical Science, volumen 4](https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1011-92_VOL4.pdf)». DOE-HDBK-1011/4-92, p. 5\.<br>
9. Staco Energy Products. «[Variable Transformers: Product Design & Engineering Data](https://variac.com/staco/PDFCutSheets/VT%20designengine.pdf)».<br>
10. Sollatek. «[SVS Single Phase Instruction Manual](https://www.sollatek.com/wp-content/uploads/2024/06/SVS20-to-75-Single-Phase-User-Manual-74131704-June-2024-v2.pdf#page=3)». Junio de 2024, sección 2, p. 3\.
