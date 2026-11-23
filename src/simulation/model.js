// Modelo didáctico linealizado del TP. Estos parámetros NO son datos de PYSEL.
// x es una posición normalizada; u es una orden normalizada limitada a ±1.
// Δy = Kx (x-x0) + k0 ΔVin; τm v' + v = Km Ka u; x' = v.
// PID paralelo con D filtrada y anti-windup por integración condicionada.
// Funciones, criterios y consecuencias: src/content/modelo-simulacion.md.
export const MODEL = Object.freeze({
  reference: 220, inputMin: 160, inputMax: 230,
  outputMin: 215.6, outputMax: 224.4,
  initialPosition: 0.5, positionMin: 0.15, positionMax: 0.85,
  positionGain: 220, mainsGain: 1, driveGain: 1,
  motorGain: 0.05, motorTime: 0.8, derivativeTime: 0.08,
  step: 0.005, baselineTime: 2, recoveryTime: 12,
});

export const DEFAULT_SETTINGS = Object.freeze({ shape: 'ramp', targetVoltage: 230, rampDuration: 10, pulseDuration: 1, kp: 0.1, ki: 0.025, kd: 0.04 });

// Las comparaciones desactivan acciones sin cambiar la planta ni las ganancias
// restantes. Son experimentos didácticos, no modos configurables del PYSEL.
export const CONTROLLERS = Object.freeze([
  { id: 'pid', name: 'PID completo', kp: 0.1, ki: 0.025, kd: 0.04, description: 'Se suman los aportes del error actual, su acumulación y su rapidez de cambio.' },
  { id: 'p', name: 'Solo P', kp: 0.1, ki: 0, kd: 0, description: 'Solo influye el error actual. Al reducirse el error, se reduce el aporte proporcional; no hay un umbral de activación.' },
  { id: 'pi', name: 'PI', kp: 0.1, ki: 0.025, kd: 0, description: 'Se combinan el error actual y su acumulación. Comparar con P para ver el efecto de agregar I.' },
  { id: 'pd', name: 'PD', kp: 0.1, ki: 0, kd: 0.04, description: 'Se combinan el error actual y su rapidez de cambio. Comparar con P para ver el efecto de agregar D.' },
  { id: 'i', name: 'Solo I', kp: 0, ki: 0.025, kd: 0, description: 'Solo influye el error acumulado. El aporte puede seguir actuando cuando el error actual llega a cero; observar si la salida oscila.' },
  { id: 'd', name: 'Solo D', kp: 0, ki: 0, kd: 0.04, description: 'Solo influye la rapidez de cambio del error, filtrada. Puede quedar una diferencia de tensión cuando deja de cambiar el error.' },
  { id: 'id', name: 'I + D', kp: 0, ki: 0.025, kd: 0.04, description: 'Prueba sin acción proporcional: intervienen la acumulación y la rapidez de cambio del error.' },
  { id: 'none', name: 'Sin control', kp: 0, ki: 0, kd: 0, description: 'La escobilla queda en su posición inicial: permite observar qué pasaría con la misma perturbación sin corrección.' },
]);

export const SCENARIOS = Object.freeze([
  { id: 'steady', name: 'Red estable', description: 'Sin perturbación: la red y la salida se mantienen en 220 V. Las dos curvas coinciden.', shape: 'steady', targetVoltage: 220 },
  { id: 'gradual', name: 'Subida gradual', description: 'La red sube de 220 a 230 V en 10 s y permanece en ese valor.', shape: 'ramp', targetVoltage: 230 },
  { id: 'drop', name: 'Caída brusca', description: 'La red baja de 220 a 190 V de golpe y permanece en ese valor.', shape: 'step', targetVoltage: 190 },
  { id: 'brief', name: 'Aumento breve', description: 'La red sube a 230 V durante 1 s y después vuelve a 220 V.', shape: 'pulse', targetVoltage: 230 },
]);

export function validateSettings(settings) {
  if (!['steady', 'ramp', 'step', 'pulse'].includes(settings.shape ?? 'ramp')) return 'Tipo de perturbación no válido.';
  if (settings.shape === 'pulse' && (!Number.isFinite(settings.pulseDuration) || settings.pulseDuration <= 0 || settings.pulseDuration > 5)) return 'Duración del aumento breve no válida.';
  if (!Number.isFinite(settings.targetVoltage) || settings.targetVoltage < MODEL.inputMin || settings.targetVoltage > MODEL.inputMax) {
    return 'La tensión final debe estar entre 160 y 230 V. Fuera de ese intervalo no está documentado el comportamiento que puede representar este modelo.';
  }
  if (!Number.isFinite(settings.rampDuration) || settings.rampDuration < 2 || settings.rampDuration > 30) {
    return 'La duración de la rampa debe estar entre 2 y 30 segundos del modelo.';
  }
  for (const [key, label, max] of [['kp', 'Kp', 0.6], ['ki', 'Ki', 0.2], ['kd', 'Kd', 0.3]]) {
    if (!Number.isFinite(settings[key]) || settings[key] < 0 || settings[key] > max) return `${label} debe estar entre 0 y ${max}.`;
  }
  return '';
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export class RampExperiment {
  constructor(settings = DEFAULT_SETTINGS, model = MODEL) {
    this.settings = { ...DEFAULT_SETTINGS, ...settings };
    const error = validateSettings(this.settings);
    if (error) throw new RangeError(error);
    this.model = { ...MODEL, ...model };
    this.time = 0;
    this.state = [this.model.initialPosition, 0, 0, 0]; // x, v, aporte I, error filtrado
    this.maxError = 0;
    this.outsideTime = 0;
    const activeDuration = this.settings.shape === 'ramp' ? this.settings.rampDuration : this.settings.shape === 'pulse' ? this.settings.pulseDuration : 0;
    this.changeEnd = this.model.baselineTime + activeDuration;
    this.totalTime = this.changeEnd + this.model.recoveryTime;
  }

  get done() { return this.time >= this.totalTime - 1e-9; }

  inputAt(time) {
    if (this.settings.shape === 'steady') return this.model.reference;
    if (time < this.model.baselineTime) return this.model.reference;
    if (this.settings.shape === 'step') return this.settings.targetVoltage;
    if (this.settings.shape === 'pulse') return time < this.changeEnd ? this.settings.targetVoltage : this.model.reference;
    const progress = clamp((time - this.model.baselineTime) / this.settings.rampDuration, 0, 1);
    return this.model.reference + (this.settings.targetVoltage - this.model.reference) * progress;
  }

  signals(state = this.state, time = this.time) {
    const m = this.model;
    const [position, velocity, integral, filteredError] = state;
    const input = this.inputAt(time);
    const output = m.reference + m.positionGain * (position - m.initialPosition) + m.mainsGain * (input - m.reference);
    const error = m.reference - output;
    const p = this.settings.kp * error;
    const i = this.settings.ki > 0 ? integral : 0;
    const d = this.settings.kd * (error - filteredError) / m.derivativeTime;
    const raw = p + i + d;
    let command = clamp(raw, -1, 1);
    const atLowerStop = position <= m.positionMin + 1e-10 && command < 0;
    const atUpperStop = position >= m.positionMax - 1e-10 && command > 0;
    if (atLowerStop || atUpperStop) command = 0;
    const accumulatedError = this.settings.ki > 0 ? integral / this.settings.ki : 0;
    const errorRate = (error - filteredError) / m.derivativeTime;
    return { time, input, output, error, accumulatedError, errorRate, p, i, d, raw, command, position, velocity, limited: Math.abs(raw - command) > 1e-5 };
  }

  derivative(state, time) {
    const m = this.model;
    const s = this.signals(state, time);
    const integralRate = this.settings.ki * s.error;
    const pushesLimit = (s.raw > s.command && integralRate > 0) || (s.raw < s.command && integralRate < 0);
    return [
      s.velocity,
      (m.motorGain * m.driveGain * s.command - s.velocity) / m.motorTime,
      this.settings.ki > 0 && !pushesLimit ? integralRate : 0,
      (s.error - state[3]) / m.derivativeTime,
    ];
  }

  step(requestedStep = this.model.step) {
    if (this.done) return this.snapshot();
    if (!Number.isFinite(requestedStep) || requestedStep <= 0 || requestedStep > 0.01) throw new RangeError('Paso de integración no válido.');
    const boundaries = [...new Set([this.model.baselineTime, this.changeEnd])];
    const nextBoundary = boundaries.find(time => time > this.time + 1e-9) ?? this.totalTime;
    let h = Math.min(requestedStep, this.totalTime - this.time, nextBoundary - this.time);
    let endTime = this.time + h;
    const boundary = boundaries.find(time => Math.abs(time - endTime) < 1e-9);
    if (boundary !== undefined) { endTime = boundary; h = endTime - this.time; }
    // Integrar hasta la izquierda de un salto; el estado mecánico es continuo.
    const endEvaluation = this.settings.shape !== 'ramp' && boundary !== undefined ? endTime - 1e-8 : endTime;
    const before = this.signals();
    const add = (state, delta, factor) => state.map((value, index) => value + factor * delta[index]);
    const k1 = this.derivative(this.state, this.time);
    const k2 = this.derivative(add(this.state, k1, h / 2), this.time + h / 2);
    const k3 = this.derivative(add(this.state, k2, h / 2), this.time + h / 2);
    const k4 = this.derivative(add(this.state, k3, h), endEvaluation);
    this.state = this.state.map((value, index) => value + h * (k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]) / 6);
    if (!this.state.every(Number.isFinite)) throw new Error('La integración dejó de producir valores finitos.');
    if (this.state[0] <= this.model.positionMin) {
      this.state[0] = this.model.positionMin;
      this.state[1] = Math.max(0, this.state[1]);
    }
    if (this.state[0] >= this.model.positionMax) {
      this.state[0] = this.model.positionMax;
      this.state[1] = Math.min(0, this.state[1]);
    }
    this.time = Math.min(this.totalTime, endTime);
    const after = this.signals();
    this.maxError = Math.max(this.maxError, Math.abs(after.error));
    const intervalEnd = this.signals(this.state, endEvaluation);
    if ((before.output + intervalEnd.output) / 2 < this.model.outputMin || (before.output + intervalEnd.output) / 2 > this.model.outputMax) this.outsideTime += h;
    return this.snapshot();
  }

  // Útil para ensayos reproducibles; el navegador usa step() con paso fijo.
  advance(seconds, step = this.model.step) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Duración no válida.');
    const end = Math.min(this.totalTime, this.time + seconds);
    while (this.time < end - 1e-9) this.step(Math.min(step, end - this.time));
    return this.snapshot();
  }

  snapshot() {
    const s = this.signals();
    const phase = this.settings.shape === 'steady' ? 'Régimen estable' : this.time < this.model.baselineTime ? 'Equilibrio inicial' : this.settings.shape === 'step' ? 'Regulando tras la caída' : this.time < this.changeEnd ? this.settings.shape === 'pulse' ? 'Aumento breve de red' : 'Variación gradual' : this.settings.shape === 'pulse' ? 'Red nuevamente en 220 V' : 'Red fija al valor final';
    return { ...s, phase, done: this.done, maxError: this.maxError, outsideTime: this.outsideTime, totalTime: this.totalTime };
  }
}
