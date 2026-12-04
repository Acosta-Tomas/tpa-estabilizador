
import {seriesPath} from './chart-path.js';
import {PROTECTION} from './supply-failure.js';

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
    const values=history.flatMap(s=>[s.input,s.output]).filter(Number.isFinite);
    const protection=experiment.protection??PROTECTION;
    const activeThresholds={low:history.some(s=>s.input<protection.low),high:history.some(s=>s.input>protection.high)};
    const thresholds=Object.keys(activeThresholds).filter(side=>activeThresholds[side]).map(side=>protection[side]);
    const lowest=Math.min(MODEL.outputMin,...values,...thresholds);
    const min = lowest>=0?Math.max(0,Math.floor((lowest-2)/2)*2):Math.floor((lowest-2)/2)*2;
    const max = Math.ceil((Math.max(MODEL.outputMax,...values,...thresholds) + 2) / 2) * 2;
    const startTime=experiment.startTime??0;
    const x = time => left + (time-startTime) / experiment.totalTime * width;
    const y = value => top + (max - value) / (max - min) * height;
    grids.forEach((line, index) => {
      const value = min + index * (max - min) / 4;
      set(line, {x1: left, x2: left + width, y1: y(value), y2: y(value)});
      set(yLabels[index], {x: left - 10, y: y(value) + 5});
      yLabels[index].textContent = format.format(value);
    });
    xLabels.forEach((label, index) => {
      const value = startTime+index * experiment.totalTime / 4;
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
      const atRight=x(time)>left+width-90;
      set(find(`[data-ramp-${id}-label]`), {x: x(time)+(atRight?-5:5), 'text-anchor': atRight?'end':'start'});
    }
    const shape = experiment.profile?.shape ?? 'steady';
    find('[data-ramp-start-label]').textContent = shape === 'ramp' ? 'Rampa' : shape === 'pulse' ? 'Pulso' : 'Escalón';
    find('[data-ramp-end-label]').textContent = shape === 'ramp' ? 'Fin de rampa' : 'Retorno';
    set(find('[data-ramp-start-label]'), {y: 20});
    set(find('[data-ramp-end-label]'), {y: shape === 'pulse' ? 38 : 20});
    const hideEnd=shape==='step'&&!experiment.profile?.finite || (experiment.trip&&experiment.profile.endAt>experiment.trip.time+1e-9);
    const endVisible=!hideEnd&&experiment.profile?.endAt>=startTime&&experiment.profile?.endAt<=startTime+experiment.totalTime;
    find('[data-ramp-end]').style.display = endVisible?'':'none';
    find('[data-ramp-end-label]').style.display = endVisible?'':'none';
    if (shape === 'steady') {
      for (const id of ['start', 'end']) {
        find(`[data-ramp-${id}]`).style.display = 'none';
        find(`[data-ramp-${id}-label]`).style.display = 'none';
      }
    } else {
      const startVisible=experiment.profile.startedAt>=startTime;
      find('[data-ramp-start]').style.display = startVisible?'':'none';
      find('[data-ramp-start-label]').style.display = startVisible?'':'none';
    }
    set(nodes.input, {d: seriesPath(history,'input',x,y)});
    set(nodes.output, {d: seriesPath(history,'output',x,y)});
    const thresholdGroup=find('[data-chart-thresholds]');
    if(thresholdGroup){
      thresholdGroup.style.display=thresholds.length?'':'none';
      for(const side of ['low','high']){
        const line=find(`[data-chart-threshold="${side}"]`);
        line.style.display=activeThresholds[side]?'':'none';
        set(line,{x1:left,x2:left+width,y1:y(protection[side]),y2:y(protection[side])});
      }
    }
    const cut=find('[data-chart-cut]');
    if(cut){
      cut.style.display=experiment.trip?'':'none';
      if(experiment.trip){
        const position=x(experiment.trip.time);
        set(find('[data-chart-cut-line]'),{x1:position,x2:position,y1:top,y2:top+height});
        set(find('[data-chart-cut-label]'),{x:Math.min(position+5,left+width-36),y:top+14});
      }
    }
    const last = history.at(-1);
    nodes.point.style.display=Number.isFinite(last.output)?'':'none';
    nodes.point.setAttribute('fill',experiment.trip?'#dc2626':'#2563eb');
    if(Number.isFinite(last.output))set(nodes.point, {cx: x(last.time), cy: y(last.output)});
  }

  new ResizeObserver(() => { if (latest) draw(...latest); }).observe(svg);
  return (history, experiment) => { latest = [history, experiment]; draw(history, experiment); };
}
