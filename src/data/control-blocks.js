export const controlBlocks = [
  {
    id: 'red', title: 'Perturbación de red', category: 'Perturbación externa',
    description: 'Una caída o una variación de la red modifica la tensión que recibe el autotransformador. La referencia permanece en 220 V y la carga se mantiene fija.',
    input: 'Red nominal de 220 V y variación d₁(t).',
    output: 'Tensión de alimentación Vin(t).',
    detail: 'Es la perturbación que estudiaremos en la simulación. El intervalo de entrada considerado en el TP es 160–230 V.',
  },
  {
    id: 'referencia', title: 'Referencia fija', category: 'Valor deseado',
    description: 'Establece la tensión eficaz que el lazo intenta mantener en los bornes de salida.',
    input: 'Consigna de 220 V.', output: 'Referencia φᵢ(t) para el comparador.',
    detail: 'Se conserva fija durante los ensayos. La ficha consultada no documenta un ajuste de referencia accesible al usuario.',
  },
  {
    id: 'comparador', title: 'Comparador', category: 'Señal de error',
    description: 'Compara la referencia con la tensión medida. La medición entra con signo negativo para formar el error que recibe el PID.',
    input: 'Referencia φᵢ(t) y medición yₘ(t).', output: 'Error e(t).',
    detail: 'Una medición inferior a la referencia produce error positivo; una superior produce error negativo.',
  },
  {
    id: 'pid', title: 'Controlador PID', category: 'Decisión de control',
    description: 'Combina la acción proporcional al error actual, la acción integral asociada al error acumulado y la acción derivativa asociada a la rapidez de cambio del error.',
    input: 'Error e(t).', output: 'Orden de control u(t).',
    detail: 'PYSEL declara control P+D+I. Los interruptores permiten aislar P, PI, PD y otras combinaciones como experimentos académicos; no son ajustes documentados del producto. Las ganancias son adoptadas y no hay una banda muerta supuesta.',
  },
  {
    id: 'accionamiento', title: 'Etapa de accionamiento', category: 'Actuación eléctrica',
    description: 'Adapta la orden del controlador para accionar el servomotor. Es un bloque funcional del modelo del TP.',
    input: 'Orden de control u(t).', output: 'Señal aplicada al motor a(t).',
    detail: 'La documentación consultada no permite identificar el circuito ni los niveles eléctricos de esta etapa.',
  },
  {
    id: 'motor', title: 'Servomotor y escobilla', category: 'Actuación mecánica',
    description: 'El servomotor desplaza la escobilla sobre el bobinado. Ese desplazamiento modifica la posición utilizada por la etapa de regulación.',
    input: 'Acción eléctrica a(t).', output: 'Posición de la escobilla x(t).',
    detail: 'El TP representa la velocidad del actuador y la integra para obtener la posición. Los tiempos, ganancias y límites usados aquí son parámetros adoptados del modelo didáctico.',
  },
  {
    id: 'regulacion', title: 'Autotransformador variable', category: 'Proceso de regulación',
    description: 'La salida depende de la posición de la escobilla y de la tensión de alimentación. El controlador actúa sobre la posición, mientras la red puede variar externamente.',
    input: 'Posición x(t) y tensión de red Vin(t).', output: 'Tensión eficaz regulada φₒ(t), también llamada Vout.',
    detail: 'El dibujo conserva la representación funcional del TP. No se presenta como un esquema eléctrico verificado del equipo comercial.',
  },
  {
    id: 'medicion', title: 'Medición de tensión', category: 'Realimentación',
    description: 'Toma la tensión en los bornes de salida y la representa en una escala comparable con la referencia. Esa señal vuelve al comparador y cierra el lazo.',
    input: 'Tensión de salida Vout.', output: 'Tensión medida yₘ(t).',
    detail: 'El modelo inicial considera una medición ideal. La electrónica de medición del producto no se identifica en la ficha consultada.',
  },
  {
    id: 'carga', title: 'Cuatro Xerox WorkCentre 7655', category: 'Carga fija del ensayo',
    description: 'Las cuatro unidades están conectadas en paralelo a la salida común. La toma de medición observa la misma tensión que recibe el conjunto.',
    input: 'Tensión de salida común Vout.', output: 'Demanda eléctrica de los equipos.',
    detail: 'Durante el ensayo se mantiene una condición de carga fija. Esta primera versión no incorpora cambios de demanda ni una perturbación de carga variable.',
  },
];
