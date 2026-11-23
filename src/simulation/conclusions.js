import { CONTROLLERS, RampExperiment } from './model.js';
import { summarizeRun } from './metrics.js';

const number = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
const value = n => number.format(Math.abs(n) < 0.005 ? 0 : n);

// Se ejecuta al terminar. La comparación usa el mismo modelo y perturbación,
// cambiando solo las acciones: no es una medición ni una conclusión universal.
export function concludeRun(experiment, history) {
  if (!experiment.done) return null;
  const s = experiment.snapshot();
  const settings = experiment.settings;
  const enabled = ['p', 'i', 'd'].filter(key => settings[`k${key}`] > 0).join('') || 'none';
  const controller = CONTROLLERS.find(item => item.id === enabled);
  const summary = summarizeRun(history, experiment);
  const lastResult = `La salida terminó en ${value(s.output)} V, con un error de ${value(s.error)} V respecto de 220 V.`;
  const result = settings.shape === 'steady'
    ? `La red se mantuvo en 220 V. ${lastResult}`
    : settings.shape === 'ramp'
      ? `La red subió gradualmente y quedó en ${value(s.input)} V. ${lastResult}`
      : settings.shape === 'step'
        ? `La red cayó y quedó en ${value(s.input)} V. ${lastResult}`
        : `La red volvió a 220 V después de ${value(settings.pulseDuration)} s de aumento. ${lastResult}`;

  let reading;
  if (settings.shape === 'steady') reading = 'Partiendo del equilibrio, no hubo perturbación ni necesidad de corrección. Este caso permite reconocer la salida normal antes de comparar los demás ensayos.';
  else if (enabled === 'none') reading = 'Con las acciones apagadas, la escobilla queda fija y la salida sigue la variación de la red en este modelo.';
  else if (enabled === 'd') reading = 'D responde a la rapidez de cambio del error. Cuando el error deja de variar, D no produce una corrección sostenida por sí sola.';
  else if (settings.shape === 'step') reading = 'La caída inicial afecta la salida antes de que la escobilla se desplace. La corrección posterior depende del movimiento del motor y de las acciones elegidas.';
  else if (settings.shape === 'pulse') reading = 'El retorno de la red a 220 V no borra el desplazamiento de la escobilla: la salida puede seguir variando después de que termine la perturbación.';
  else reading = 'La separación entre la curva de red y la de salida permite observar la compensación producida por el movimiento de la escobilla.';

  if (settings.shape !== 'steady') {
    if (s.outsideTime < 0.005) reading += ' La salida permaneció en la banda nominal durante toda la corrida.';
    else if (summary.status === 'observed') reading += ' Se observó el retorno a la banda nominal durante el intervalo final del ensayo.';
    else reading += ' No se confirmó un retorno sostenido a la banda nominal en el tiempo simulado.';
  }

  let comparison = '';
  if (settings.shape !== 'steady') {
    const referenceId = settings.kp > 0 && (settings.ki > 0 || settings.kd > 0) ? 'p' : 'none';
    if (referenceId !== enabled) {
      const reference = CONTROLLERS.find(item => item.id === referenceId);
      const run = new RampExperiment({ ...settings, ...reference }, experiment.model);
      const other = run.advance(run.totalTime);
      comparison = `Comparación calculada para este mismo caso: ${controller.name}, ${value(s.outsideTime)} s fuera de banda; ${reference.name}, ${value(other.outsideTime)} s. Error al terminar: ${value(s.error)} V y ${value(other.error)} V, respectivamente.`;
    }
  }
  return { title: `Conclusión · ${controller.name}`, result, reading, comparison };
}
