// Resumen de una ventana finita de simulación, sin inferir error estacionario.
// Recuperación: última entrada a la banda tras el último cambio de red,
// sin salidas posteriores y con al menos 1 s observado dentro de banda.
export function summarizeRun(history, experiment) {
  const { model } = experiment;
  if (!experiment.done) return { recovery: null, finalError: null, status: 'running' };
  const finalError = experiment.snapshot().error;
  if (experiment.settings.shape === 'steady') return { recovery: null, finalError, status: 'steady' };
  let entered = null;
  for (const point of history) {
    if (point.time < experiment.changeEnd - 1e-8) continue;
    const within = point.output >= model.outputMin && point.output <= model.outputMax;
    if (!within) entered = null;
    else if (entered === null) entered = point.time;
  }
  if (entered === null || experiment.time - entered < 1 - 1e-8) return { recovery: null, finalError, status: 'unconfirmed' };
  return { recovery: Math.max(0, entered - experiment.changeEnd), finalError, status: 'observed' };
}
