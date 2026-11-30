
export function createVoltageChart(svg) {
  const find = selector => svg.querySelector(selector);
  const grids = [...svg.querySelectorAll('[data-chart-grid]')];
  const yLabels = [...svg.querySelectorAll('[data-chart-y]')];
  const xLabels = [...svg.querySelectorAll('[data-chart-x]')];
  const nodes = Object.fromEntries(['band', 'reference', 'input', 'output', 'point'].map(key => [key, find(`[data-chart-${key}]`)]));
  const format = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
  const set = (element, attrs) => Object.entries(attrs).forEach(([key, value]) => element.setAttribute(key, String(value)));
  let latest;

  function draw(history, experiment) {
    const MODEL=experiment.model;
    const svgWidth = Math.max(260, Math.round(svg.getBoundingClientRect().width));
    const svgHeight = Math.max(160, Math.round(svg.getBoundingClientRect().height));
    const left = 52, top = 44, width = svgWidth - left - 16, height = svgHeight - top - 56;
    set(svg, {viewBox: `0 0 ${svgWidth} ${svgHeight}`});
    const min = Math.floor((Math.min(MODEL.outputMin, Math.min(...history.map(s => s.input)), ...history.map(s => s.output)) - 2) / 2) * 2;
    const max = Math.ceil((Math.max(MODEL.outputMax, Math.max(...history.map(s => s.input)), ...history.map(s => s.output)) + 2) / 2) * 2;
    const x = time => left + time / experiment.totalTime * width;
    const y = value => top + (max - value) / (max - min) * height;
    grids.forEach((line, index) => {
      const value = min + index * (max - min) / 4;
      set(line, {x1: left, x2: left + width, y1: y(value), y2: y(value)});
      set(yLabels[index], {x: left - 10, y: y(value) + 5});
      yLabels[index].textContent = format.format(value);
    });
    xLabels.forEach((label, index) => {
      const value = index * experiment.totalTime / 4;
      set(label, {x: x(value), y: top + height + 25});
      label.textContent = format.format(value);
    });
    set(find('[data-chart-axes]'), {d: `M${left} ${top}V${top+height}H${left+width}`});
    set(find('[data-chart-time-label]'), {x: left + width, y: svgHeight - 9});
    set(nodes.band, {x: left, width, y: y(MODEL.outputMax), height: y(MODEL.outputMin) - y(MODEL.outputMax)});
    set(nodes.reference, {x1: left, x2: left + width, y1: y(MODEL.nominal), y2: y(MODEL.nominal)});
    set(find('[data-chart-target-label]'), {x: left + width - 4, y: y(MODEL.nominal) - 7});
    for (const [id, time] of [['start', experiment.profile?.startedAt ?? 0], ['end', experiment.profile?.endAt ?? 0]]) {
      set(find(`[data-ramp-${id}]`), {x1: x(time), x2: x(time), y1: top, y2: top + height});
      set(find(`[data-ramp-${id}-label]`), {x: x(time) + 5, 'text-anchor': 'start'});
    }
    const shape = experiment.profile?.shape ?? 'steady';
    find('[data-ramp-start-label]').textContent = shape === 'ramp' ? 'Rampa' : shape === 'pulse' ? 'Pulso' : 'Escalón';
    find('[data-ramp-end-label]').textContent = shape === 'ramp' ? 'Fin' : 'Retorno';
    set(find('[data-ramp-start-label]'), {y: 20});
    set(find('[data-ramp-end-label]'), {y: shape === 'pulse' ? 38 : 20});
    find('[data-ramp-end]').style.display = shape === 'step' ? 'none' : '';
    find('[data-ramp-end-label]').style.display = shape === 'step' ? 'none' : '';
    if (shape === 'steady') {
      for (const id of ['start', 'end']) {
        find(`[data-ramp-${id}]`).style.display = 'none';
        find(`[data-ramp-${id}-label]`).style.display = 'none';
      }
    } else {
      find('[data-ramp-start]').style.display = '';
      find('[data-ramp-start-label]').style.display = '';
    }
    const path = key => history.map((s, index) => `${index ? 'L' : 'M'}${x(s.time).toFixed(2)},${y(s[key]).toFixed(2)}`).join(' ');
    set(nodes.input, {d: path('input')});
    set(nodes.output, {d: path('output')});
    const last = history.at(-1);
    set(nodes.point, {cx: x(last.time), cy: y(last.output)});
  }

  new ResizeObserver(() => { if (latest) draw(...latest); }).observe(svg);
  return (history, experiment) => { latest = [history, experiment]; draw(history, experiment); };
}
