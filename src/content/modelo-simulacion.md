### Qué representa

- Estabilizador monofásico con referencia fija en **220 V** y carga fija.
- Se calcula la tensión eficaz; no se dibuja la senoide de corriente alterna.
- Es un modelo académico. Sus ganancias y tiempos no fueron medidos en el PYSEL.

### Modelo y valores

- Planta adoptada: $G(s)=1/[s(0{,}2s+1)]$, con medición ideal $H(s)=1$.
- Controlador del TP: $C(s)=9{,}4+12/s+1{,}4s$.
- La constante de 0,2 s y la escala de mando son hipótesis del ejemplo. Las ganancias PID se calcularon para esa planta, buscando polos en −3, −4 y −5.
- Con I activa, el modelo es tipo 2. P y PD son tipo 1; D sola es tipo 0. El tipo y la estabilidad se calculan por separado.

### Cómo usarla

- Marcá las acciones P/I/D que querés comparar. Cambiarlas reinicia el ensayo.
- Ajustá los voltios y, para rampa o pulso, la duración. **Aplicar** inicia la perturbación.
- El escalón permanece; la rampa llega al valor elegido y permanece; el pulso vuelve al nivel previo.
- Otra prueba se habilita cuando termina el perfil y la respuesta se asienta. Pausar conserva los estados.

### Qué observar

- **Red y salida:** cómo cambia la alimentación y cuánto se aparta la salida de 220 V.
- **P:** reacción al error actual. **I:** reacción al error acumulado. **D:** reacción a la rapidez de cambio del error.
- En D ideal, los saltos producen impulsos. Las marcas D los señalan; su altura no representa un pico finito de mando.
- El error al terminar es el de esa muestra; no es automáticamente el error estacionario teórico.

### Límites del ensayo

- Red: **160–230 V**. Rampa: **1–10 s**. Pulso: **0,5–3 s**.
- Las duraciones y el criterio de establecimiento son elecciones didácticas.
- No se incluyen límites de recorrido ni de mando. Las señales del controlador usan una escala relativa.
- Con estas ganancias, I e I+D son inestables. Se pueden ejecutar para observarlas; el ensayo termina al completar el intervalo de observación.
