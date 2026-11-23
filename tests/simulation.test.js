import test from 'node:test';
import assert from 'node:assert/strict';
import { MODEL, DEFAULT_SETTINGS, SCENARIOS, CONTROLLERS, RampExperiment, validateSettings } from '../src/simulation/model.js';
import { summarizeRun } from '../src/simulation/metrics.js';
import { concludeRun } from '../src/simulation/conclusions.js';

const near = (actual, expected, tolerance) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} difiere de ${expected} más de ${tolerance}`);

test('El escenario Red estable permanece en 220 V con todas las acciones nulas', () => {
  const experiment = new RampExperiment(SCENARIOS.find(s => s.id === 'steady'));
  while (!experiment.done) {
    const s = experiment.step();
    near(s.input, 220, 1e-10);
    near(s.output, 220, 1e-10);
    near(s.error, 0, 1e-10);
    near(s.p + s.i + s.d, 0, 1e-10);
    assert.equal(s.phase, 'Régimen estable');
  }
});

test('Una red sin perturbación conserva el equilibrio y no genera acción PID', () => {
  const experiment = new RampExperiment({ targetVoltage: 220 });
  const s = experiment.advance(experiment.totalTime);
  near(s.output, 220, 1e-10);
  near(s.position, MODEL.initialPosition, 1e-10);
  near(s.p + s.i + s.d, 0, 1e-10);
});

test('La rampa respeta inicio, punto medio y valor final', () => {
  const experiment = new RampExperiment();
  near(experiment.inputAt(1), 220, 1e-12);
  near(experiment.inputAt(7), 225, 1e-12);
  near(experiment.inputAt(24), 230, 1e-12);
});

test('Sin control la salida sigue la perturbación con la escobilla fija', () => {
  const experiment = new RampExperiment({ kp: 0, ki: 0, kd: 0 });
  const s = experiment.advance(experiment.totalTime);
  near(s.output, 230, 1e-8);
  near(s.position, MODEL.initialPosition, 1e-10);
  near(s.outsideTime, 17.6, 0.02);
});

test('El PID corrige una subida de red moviendo la escobilla en el sentido esperado', () => {
  const experiment = new RampExperiment();
  const during = experiment.advance(7);
  assert.ok(during.position < MODEL.initialPosition);
  const end = experiment.advance(100);
  assert.ok(Math.abs(end.error) < 0.15, `Error final ${end.error}`);
  assert.ok(end.maxError < 2);
  assert.ok(end.done);
});

test('El modelo también corrige una caída de red', () => {
  const experiment = new RampExperiment({ targetVoltage: 200 });
  const end = experiment.advance(100);
  assert.ok(end.position > MODEL.initialPosition);
  assert.ok(Math.abs(end.error) < 0.3, `Error final ${end.error}`);
});

test('La planta integradora permite error final pequeño con P ante red finalmente constante', () => {
  const experiment = new RampExperiment({ ki: 0, kd: 0 });
  const end = experiment.advance(100);
  assert.ok(Math.abs(end.error) < 0.05, `Error final P ${end.error}`);
  near(end.i, 0, 1e-10);
  near(end.d, 0, 1e-10);
});

test('Reducir el paso a la mitad conserva la respuesta del ensayo', () => {
  const coarse = new RampExperiment().advance(24, 0.005);
  const fine = new RampExperiment().advance(24, 0.0025);
  near(coarse.output, fine.output, 0.0001);
  near(coarse.maxError, fine.maxError, 0.001);
});

test('Retomar el cálculo conserva los estados de una corrida continua', () => {
  const continuous = new RampExperiment().advance(24);
  const paused = new RampExperiment();
  paused.advance(6);
  const before = paused.snapshot();
  assert.deepEqual(paused.snapshot(), before);
  paused.advance(18);
  near(paused.snapshot().output, continuous.output, 1e-8);
  near(paused.snapshot().i, continuous.i, 1e-8);
});

test('La orden y el recorrido permanecen limitados con ganancias extremas admitidas', () => {
  const experiment = new RampExperiment({ targetVoltage: 160, rampDuration: 2, kp: 0.6, ki: 0.2, kd: 0.3 });
  while (!experiment.done) {
    const s = experiment.step();
    assert.ok(Math.abs(s.command) <= 1);
    assert.ok(s.position >= MODEL.positionMin && s.position <= MODEL.positionMax);
    assert.ok(Number.isFinite(s.i));
  }
});

test('280 V se rechaza como fuera de alcance sin inventar una protección', () => {
  assert.match(validateSettings({ ...DEFAULT_SETTINGS, targetVoltage: 280 }), /160 y 230/);
  assert.throws(() => new RampExperiment({ targetVoltage: 280 }), RangeError);
});

test('Todos los escenarios predefinidos permanecen dentro del rango de entrada', () => {
  for (const scenario of SCENARIOS) {
    const experiment = new RampExperiment(scenario);
    while (!experiment.done) {
      const s = experiment.step();
      assert.ok(s.input >= MODEL.inputMin && s.input <= MODEL.inputMax);
    }
  }
});

test('Una caída brusca no mueve instantáneamente la escobilla ni el estado integral', () => {
  const experiment = new RampExperiment(SCENARIOS.find(s => s.id === 'drop'));
  const s = experiment.advance(2);
  near(s.input, 190, 1e-10);
  near(s.output, 190, 1e-8);
  near(s.position, MODEL.initialPosition, 1e-10);
  near(s.i, 0, 1e-10);
  near(s.outsideTime, 0, 1e-8);
  const end = experiment.advance(100);
  assert.ok(Math.abs(end.error) < 0.5, `Error final tras caída ${end.error}`);
});

test('El aumento breve termina sin borrar la posición alcanzada por el actuador', () => {
  const experiment = new RampExperiment(SCENARIOS.find(s => s.id === 'brief'));
  experiment.advance(3);
  const after = experiment.snapshot();
  const before = experiment.signals(experiment.state, 3 - 1e-7);
  near(after.input, 220, 1e-10);
  near(before.output - after.output, 10, 1e-8);
  assert.ok(after.position < MODEL.initialPosition);
});

test('La respuesta a un salto converge al reducir el paso', () => {
  const scenario = SCENARIOS.find(s => s.id === 'drop');
  const coarse = new RampExperiment(scenario).advance(14, 0.005);
  const fine = new RampExperiment(scenario).advance(14, 0.0025);
  near(coarse.output, fine.output, 0.02);
});

test('P actúa con un error pequeño dentro de la banda nominal, sin umbral', () => {
  const experiment = new RampExperiment(CONTROLLERS.find(c => c.id === 'p'));
  experiment.state[0] -= 0.5 / MODEL.positionGain;
  const s = experiment.snapshot();
  assert.ok(s.output > MODEL.outputMin && s.output < MODEL.outputMax);
  near(s.error, 0.5, 1e-10);
  near(s.command, 0.05, 1e-10);
});

test('El aporte I conserva su memoria cuando el error actual es cero', () => {
  const experiment = new RampExperiment(CONTROLLERS.find(c => c.id === 'i'));
  experiment.state[2] = 0.25;
  const s = experiment.snapshot();
  near(s.error, 0, 1e-10);
  near(s.accumulatedError, 10, 1e-10);
  near(s.i, 0.25, 1e-10);
  assert.ok(s.command > 0);
});

test('La derivada se anula tras asentarse el filtro aunque persista un error', () => {
  const experiment = new RampExperiment(CONTROLLERS.find(c => c.id === 'd'));
  experiment.state[0] -= 2 / MODEL.positionGain;
  experiment.state[3] = 2;
  const s = experiment.snapshot();
  near(s.error, 2, 1e-10);
  near(s.d, 0, 1e-10);
});

test('Todas las combinaciones conservan límites y anulan las acciones desactivadas', () => {
  for (const controller of CONTROLLERS) {
    const experiment = new RampExperiment({ ...SCENARIOS.find(s => s.id === 'drop'), ...controller });
    while (!experiment.done) {
      const s = experiment.step();
      assert.ok(Number.isFinite(s.output));
      assert.ok(Math.abs(s.command) <= 1);
      assert.ok(s.position >= MODEL.positionMin && s.position <= MODEL.positionMax);
      for (const action of ['p', 'i', 'd']) if (controller[`k${action}`] === 0) near(s[action], 0, 1e-12);
    }
    if (controller.id === 'none') near(experiment.snapshot().output, 190, 1e-10);
    if (controller.id === 'd') assert.ok(Math.abs(experiment.snapshot().error) > 1);
  }
});

test('Los resultados distinguen el error de la última muestra y la recuperación observada', () => {
  const experiment = new RampExperiment({ ...SCENARIOS.find(s => s.id === 'drop'), ...CONTROLLERS.find(c => c.id === 'p') });
  const history = [experiment.snapshot()];
  while (!experiment.done) history.push(experiment.advance(0.05));
  const summary = summarizeRun(history, experiment);
  assert.equal(summary.status, 'observed');
  assert.ok(summary.recovery > 0);
  near(summary.finalError, experiment.snapshot().error, 1e-12);
  const recoveryPoint = history.find(s => s.time >= experiment.changeEnd + summary.recovery - 1e-8);
  assert.ok(recoveryPoint.output >= MODEL.outputMin && recoveryPoint.output <= MODEL.outputMax);
});

test('Una entrada breve a banda al final no confirma recuperación', () => {
  const experiment = new RampExperiment({ ...SCENARIOS.find(s => s.id === 'drop'), ...CONTROLLERS.find(c => c.id === 'none') });
  assert.equal(summarizeRun([experiment.snapshot()], experiment).status, 'running');
  experiment.advance(100);
  assert.equal(summarizeRun([{time: 2, output: 190}, {time: 13.5, output: 220}, {time: 14, output: 220}], experiment).status, 'unconfirmed');
  assert.equal(summarizeRun([{time: 2, output: 190}, {time: 5, output: 220}, {time: 12, output: 225}, {time: 13.5, output: 220}, {time: 14, output: 220}], experiment).status, 'unconfirmed');
});

test('La conclusión espera a completar el caso y no inventa una comparación en equilibrio', () => {
  const experiment = new RampExperiment(SCENARIOS.find(s => s.id === 'steady'));
  assert.equal(concludeRun(experiment, [experiment.snapshot()]), null);
  experiment.advance(100);
  const conclusion = concludeRun(experiment, [experiment.snapshot()]);
  assert.match(conclusion.result, /220 V/);
  assert.match(conclusion.reading, /no hubo perturbación/);
  assert.equal(conclusion.comparison, '');
});

test('Una conclusión con control débil reconoce que no se confirmó recuperación', () => {
  const experiment = new RampExperiment({ ...SCENARIOS.find(s => s.id === 'drop'), kp: 0.0001, ki: 0, kd: 0 });
  const history = [experiment.snapshot()];
  while (!experiment.done) history.push(experiment.advance(0.05));
  const conclusion = concludeRun(experiment, history);
  assert.ok(experiment.snapshot().output < MODEL.outputMin);
  assert.match(conclusion.reading, /No se confirmó/);
});

test('Los casos y combinaciones generan conclusiones con datos calculados y sin promesas de estado estable', () => {
  const format = n => new Intl.NumberFormat('es-AR', {maximumFractionDigits: 2}).format(Math.abs(n) < 0.005 ? 0 : n);
  for (const scenario of SCENARIOS) {
    for (const controller of CONTROLLERS) {
      const experiment = new RampExperiment({ ...scenario, ...controller });
      const history = [experiment.snapshot()];
      while (!experiment.done) history.push(experiment.advance(0.05));
      const conclusion = concludeRun(experiment, history);
      assert.ok(conclusion.result.includes(`${format(experiment.snapshot().output)} V`));
      assert.ok(conclusion.result.includes(`${format(experiment.snapshot().error)} V`));
      assert.doesNotMatch(JSON.stringify(conclusion), /undefined|NaN|Infinity|error estacionario nulo/);
      if (controller.id === 'none' && scenario.shape !== 'steady') {
        assert.match(conclusion.reading, /escobilla queda fija/);
        assert.equal(conclusion.comparison, '');
      }
      if (['pi', 'pd', 'pid'].includes(controller.id) && scenario.shape !== 'steady') {
        assert.match(conclusion.comparison, /Solo P/);
      }
    }
  }
});
