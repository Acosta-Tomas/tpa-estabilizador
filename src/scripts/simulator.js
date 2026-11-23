import { MODEL, SCENARIOS, CONTROLLERS, RampExperiment } from '../simulation/model.js';
import { createVoltageChart } from '../simulation/chart.js';
import { createActionsChart } from '../simulation/actions-chart.js';
import { concludeRun } from '../simulation/conclusions.js';

document.querySelectorAll('[data-simulator]').forEach(root => {
  const find = selector => root.querySelector(selector);
  const start = find('[data-start]'), scenarioSelect = find('[data-scenario]');
  const actionSwitches = [...root.querySelectorAll('[data-enable-action]')];
  const values = [...root.querySelectorAll('[data-value]')];
  const diagramValues = [...root.querySelectorAll('[data-diagram-value]')];
  const renderChart = createVoltageChart(find('[data-response-chart]'));
  const renderActions = createActionsChart(find('[data-actions-chart]'));
  const controlValues = [...root.querySelectorAll('[data-control-value]')];
  const formats = new Map();
  function format(value, digits = 1, signed = false) {
    const key = `${digits}-${signed}`;
    if (!formats.has(key)) formats.set(key, new Intl.NumberFormat('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: signed ? 'exceptZero' : 'auto' }));
    return formats.get(key).format(Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value);
  }
  let experiment, history, nextSample, frame = null, lastFrame = 0, accumulator = 0, lastPaint = 0, mode = 'ready', conclusionKey = '';

  function renderControls() {
    start.textContent = mode === 'running' ? 'Pausar' : mode === 'paused' ? 'Continuar' : mode === 'finished' ? 'Repetir' : 'Ejecutar';
    find('[data-total-time]').textContent = `${format(experiment.totalTime)} s`;
  }

  function render() {
    const s = experiment.snapshot();
    const samples = history.at(-1).time < s.time - 1e-8 ? [...history, s] : history;
    const labels = { input: `${format(s.input)} V`, output: `${format(s.output)} V`, error: `${format(s.error, 2, true)} V`, time: `${format(s.time)} s`, maxError: `${format(s.maxError, 2)} V`, outsideTime: `${format(s.outsideTime, 2)} s` };
    values.forEach(node => { node.textContent = labels[node.dataset.value]; });
    controlValues.forEach(node => { node.textContent = format(s[node.dataset.controlValue], 3, true); });
    find('[data-control-applied]').textContent = format(s.command, 3, true);
    const diagram = { input: `Vin(t) = ${format(s.input)} V`, disturbance: `d₁(t) = ${format(s.input - MODEL.reference, 1, true)} V`, output: `${format(s.output)} V`, measured: `Vout = ${format(s.output)} V`, position: `${format(s.position * 100)} %`, command: format(s.command, 3, true) };
    diagramValues.forEach(node => { node.textContent = diagram[node.dataset.diagramValue]; });
    root.querySelectorAll('[data-pid-fill]').forEach(node => {
      const key = node.dataset.pidFill, enabled = experiment.settings[`k${key}`] > 0;
      node.style.fillOpacity = String(enabled ? 0.35 + 0.65 * Math.min(Math.abs(s[key]), 1) : 0.1);
    });
    find('[data-diagram-controller]').textContent = experiment.settings.controllerName;
    const status = find('[data-run-status]');
    const statusText = mode === 'running' ? s.phase : { ready: 'Preparado', paused: 'Pausado', finished: 'Finalizado' }[mode];
    if (status.textContent !== statusText) status.textContent = statusText;
    if (conclusionKey !== mode) {
      conclusionKey = mode;
      const conclusion = concludeRun(experiment, samples);
      find('[data-conclusion-title]').textContent = conclusion?.title ?? (mode === 'ready' ? 'Qué observar en este caso' : mode === 'paused' ? 'Corrida en pausa' : 'Observá la respuesta');
      const questions = { steady: 'Reconocé la salida normal: red y salida se superponen en 220 V.', ramp: 'Observá si la salida acompaña la subida de la red o se mantiene cerca de 220 V.', step: 'Observá la caída inicial y cómo evoluciona la salida mientras la red permanece en 190 V.', pulse: 'Observá qué pasa con la salida durante el aumento y después del retorno de la red a 220 V.' };
      find('[data-conclusion-result]').textContent = conclusion?.result ?? questions[experiment.settings.shape];
      find('[data-conclusion-reading]').textContent = conclusion?.reading ?? (mode === 'ready' ? 'Ejecutá el caso. Al terminar aparecerá una conclusión de la respuesta calculada.' : mode === 'paused' ? 'Continuá para completar el caso y ver su conclusión.' : 'La conclusión aparecerá al completar el ensayo.');
      const comparison = find('[data-conclusion-comparison]');
      comparison.textContent = conclusion?.comparison ?? '';
      comparison.hidden = !conclusion?.comparison;
    }
    renderChart(samples, experiment);
    renderActions(samples, experiment);
  }

  function stopFrame() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastFrame = 0;
  }

  function resetRun() {
    stopFrame();
    const scenario = SCENARIOS.find(item => item.id === scenarioSelect.value) ?? SCENARIOS[0];
    const controllerId = actionSwitches.filter(input => input.checked).map(input => input.dataset.enableAction).join('') || 'none';
    const controller = CONTROLLERS.find(item => item.id === controllerId);
    experiment = new RampExperiment({ ...scenario, ...controller, controllerName: controller.name });
    find('[data-scenario-description]').textContent = scenario.description;
    find('[data-controller-name]').textContent = controller.name;
    find('[data-isolated-warning]').hidden = controller.kp > 0 || controller.id === 'none';
    history = [experiment.snapshot()];
    accumulator = 0;
    nextSample = 0.05;
    mode = 'ready';
    conclusionKey = '';
    renderControls();
    render();
  }

  function pause() {
    stopFrame(); mode = 'paused'; renderControls(); render();
  }

  function tick(now) {
    if (mode !== 'running') return;
    if (lastFrame) accumulator += Math.min((now - lastFrame) / 1000, 0.25);
    lastFrame = now;
    while (accumulator >= MODEL.step && !experiment.done) {
      const s = experiment.step();
      accumulator -= MODEL.step;
      if (s.time + 1e-8 >= nextSample) { history.push(s); nextSample += 0.05; }
    }
    if (experiment.done) {
      mode = 'finished'; stopFrame(); renderControls(); render(); return;
    }
    if (now - lastPaint >= 100) { render(); lastPaint = now; }
    frame = requestAnimationFrame(tick);
  }

  start.addEventListener('click', () => {
    if (mode === 'running') { pause(); return; }
    if (mode === 'finished') resetRun();
    mode = 'running'; lastFrame = 0; renderControls(); render(); frame = requestAnimationFrame(tick);
  });
  find('[data-reset]').addEventListener('click', resetRun);
  scenarioSelect.addEventListener('change', resetRun);
  actionSwitches.forEach(input => input.addEventListener('change', resetRun));
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'running') pause(); });
  window.addEventListener('pagehide', stopFrame);
  root.querySelectorAll('[data-open-model]').forEach(link => {
    link.addEventListener('click', () => { find('[data-model-details]').open = true; });
  });
  resetRun();
});
