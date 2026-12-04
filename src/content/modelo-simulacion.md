### Modelo y valores

- Referencia fija de **220 V**, carga fija y tensiones eficaces. No se representa la senoide de corriente alterna.
- Planta académica: $G(s)=1/[s(0{,}2s+1)]$, con medición ideal $H(s)=1$.
- Controlador: $C(s)=9{,}4+12/s+1{,}4s$. Las ganancias se calcularon para esa planta, buscando polos en −3, −4 y −5; no fueron medidas en el PYSEL.
- Con I activa, el modelo es tipo 2. P y PD son tipo 1; D sola es tipo 0. El tipo y la estabilidad son propiedades distintas. Con estas ganancias, I e I+D son inestables.
- No se modelan los límites físicos de recorrido, corriente, temperatura ni mando. Las señales P/I/D usan una escala relativa. D es ideal: los saltos producen impulsos, indicados con marcas en el gráfico.

### Delimitación del sistema

- **Estabilizador completo:** comprende la regulación y una función de protección que puede interrumpir el suministro. **Sistema de regulación estudiado:** comparador, PID, accionamiento, servomotor, autotransformador y medición, con referencia y carga fijas.
- La protección es otra función del estabilizador completo, fuera del lazo PID analizado. Su actuación produce una **pérdida del servicio a la carga**, sin implicar que el PID se haya averiado o vuelto inestable.
- Como referencia de esa separación funcional se usa el **Sollatek SVS**, cuyo [manual, sección 2, p. 3](https://www.sollatek.com/wp-content/uploads/2023/10/SVS20-to-75-Single-Phase-User-Manual-74131704-March-2022.pdf#page=3) documenta regulación y desconexión mediante AVS integrado. Se toma esa idea funcional; no se traslada su tecnología de regulación al PYSEL.
- La ficha disponible del PYSEL no permite verificar esa arquitectura de protección ni sus tiempos. Se incorporan como una **ampliación académica del modelo del equipo completo**. El corte se simplifica interrumpiendo la alimentación de la rama de regulación; no se identifica la ubicación real de un interruptor dentro del PYSEL.

### Regulación y corte del suministro

- El rango de regulación publicado del PYSEL EK–Serie A es **160–230 V**. [Ficha del fabricante](https://www.pysel.com.ar/informes/info_monofasicos_esp/estabilizador%2011kva.pdf).
- Se añade una **política didáctica de protección configurable**, inicialmente con corte por debajo de **160 V durante 3 s continuos**, o por encima de **230 V durante 0,5 s continuos**. **PYSEL no documenta esos tiempos de corte:** son valores adoptados para comparar duración y amplitud de los eventos.
- Los campos **Umbral** y **Demora** permiten modificar baja y alta por separado. Las demoras admiten **0,1–10 s** y los umbrales deben contener los 220 V nominales. Al cambiar la protección se reinicia el conteo de falla, conservando el tiempo y la respuesta del modelo. Estos ajustes no cambian el rango nominal publicado del equipo.
- Estar exactamente en un umbral no inicia el conteo; debe cruzarse hacia fuera del intervalo permitido.
- Recuperar el rango antes del plazo reinicia el conteo. Si el evento dura exactamente el plazo permitido, se representa el corte.
- Antes del corte se sigue calculando la misma planta académica, incluso fuera de 160–230 V. Esa extensión permite estudiar el ensayo; **no acredita que el equipo real regule allí**.
- Al cortar, **Vin al regulador y salida a la carga son 0 V**, el PID deja de calcularse y el ensayo se detiene. La red indicada en el panel es la alimentación anterior a la protección.
- **Reiniciar** vuelve a 220 V y comienza a correr automáticamente, conservando P/I/D y los ajustes de protección aceptados. No representa una reconexión automática ni el tiempo de espera de una protección comercial.

### Cómo probar

- La referencia permanece en **220 V** y el gráfico corre continuamente. Se muestran los **últimos 20 s**, con historial acotado. Al asentarse la salida se habilita otra perturbación, sin detener el reloj.
- Las variaciones se aplican respecto de la red actual. **Escalón:** cambia de golpe y se mantiene, sin duración ni retorno automático. **Rampa:** llega gradualmente al destino en el tiempo elegido y se mantiene. **Pulso:** cambia de golpe y vuelve al nivel anterior al finalizar su duración, si no hubo corte.
- Margen de los controles: **100–300 V**. Es una escala de ensayo, no el rango nominal del equipo. Rampa: **1–10 s**, en pasos de **1 s**. Pulso: **0,1–10 s**, en pasos de **0,1 s**. También se puede escribir el tiempo directamente.
- Pausar congela el reloj y los estados; aplicar una perturbación en pausa no reanuda el tiempo. Cambiar P/I/D reinicia la simulación. Una falla detiene todo y exige reiniciar.
- El error mostrado corresponde a la muestra actual; no es automáticamente el error estacionario teórico.

| Prueba desde 220 V | Preparación | Resultado esperado del corte |
| --- | --- | --- |
| Baja breve | Pulso **−70 V**, **2 s** | Llega a 150 V y vuelve antes de 3 s: no corta |
| Baja sostenida | Escalón **−70 V** | Llega a 150 V: corta a los **3 s** |
| Alta breve | Pulso **+30 V**, **0,2 s** | Llega a 250 V y vuelve antes de 0,5 s: no corta |
| Alta sostenida | Escalón **+30 V** | Llega a 250 V: corta a los **0,5 s** |
| Rampa de baja | **−70 V** en **7 s** | Cruza 160 V a los 6 s y corta a los **9 s** |
| Rampa de alta | **+30 V** en **3 s** | Cruza 230 V a 1 s y corta a **1,5 s** |

- La tabla usa los ajustes iniciales de protección; los resultados cambian al editarlos. Los tiempos se cuentan desde el inicio del evento. No haber cortado indica continuidad del suministro según esta política; no garantiza por sí solo calidad de tensión para la carga.
