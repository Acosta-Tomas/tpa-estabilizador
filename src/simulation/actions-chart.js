// Todas las curvas comparten tiempo y escala vertical. Se dibujan las mismas
// señales calculadas por el modelo, no respuestas predeterminadas.
export function createActionsChart(svg) {
  const find = selector => svg.querySelector(selector);
  const grids = [...svg.querySelectorAll('[data-action-grid]')];
  const yLabels = [...svg.querySelectorAll('[data-action-y]')];
  const xLabels = [...svg.querySelectorAll('[data-action-x]')];
  const curves = [...svg.querySelectorAll('[data-action-curve]')];
  const format = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
  const set = (node, attrs) => Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  let latest;

  function draw(history, experiment) {
    const svgWidth = Math.max(260, Math.round(svg.getBoundingClientRect().width));
    const left = 52, right = 16, top = 34, bottom = 47;
    const svgHeight = Math.max(160, Math.round(svg.getBoundingClientRect().height));
    const width = svgWidth - left - right, height = svgHeight - top - bottom;
    set(svg, {viewBox: `0 0 ${svgWidth} ${svgHeight}`});
    let peak = 0.1;
    for (const point of history) for (const key of ['p', 'i', 'd', 'raw']) peak = Math.max(peak, Math.abs(point[key]));
    // Escala simétrica y común: conserva el signo y permite comparar magnitudes.
    const magnitude = 10 ** Math.floor(Math.log10(peak));
    const extent = Math.ceil(peak * 1.1 / magnitude) * magnitude;
    const x = time => left + time / experiment.totalTime * width;
    const y = value => top + (extent - value) / (2 * extent) * height;
    grids.forEach((line, index) => {
      const value = -extent + index * extent / 2;
      set(line, {x1: left, x2: left + width, y1: y(value), y2: y(value)});
      set(yLabels[index], {x: left - 10, y: y(value) + 5});
      yLabels[index].textContent = format.format(value);
    });
    xLabels.forEach((label, index) => {
      const time = index * experiment.totalTime / 4;
      set(label, {x: x(time), y: top + height + 23});
      label.textContent = format.format(time);
    });
    set(find('[data-action-axes]'), {d: `M${left} ${top}V${top+height}H${left+width}`});
    set(find('[data-action-zero]'), {x1: left, x2: left + width, y1: y(0), y2: y(0)});
    set(find('[data-action-time-label]'), {x: left + width, y: svgHeight - 5});
    const impulses=find('[data-action-impulses]');
    if(impulses){
      impulses.replaceChildren();
      for(const event of experiment.impulses??[]){
        const group=document.createElementNS('http://www.w3.org/2000/svg','g');
        const line=document.createElementNS('http://www.w3.org/2000/svg','line');
        set(line,{x1:x(event.time),x2:x(event.time),y1:top,y2:top+height,stroke:'#d97706','stroke-dasharray':'3 3','stroke-opacity':.5});
        const title=document.createElementNS('http://www.w3.org/2000/svg','title');
        title.textContent=`Impulso D y suma: área ${format.format(event.impulseArea)} unidades de mando·s. La altura no representa un pico finito.`;
        const label=document.createElementNS('http://www.w3.org/2000/svg','text');
        set(label,{x:x(event.time)+4,y:top+14,fill:'#b45309','font-size':14});label.textContent='D';
        group.append(title,line,label);impulses.append(group);
      }
    }
    curves.forEach(curve => {
      const key = curve.dataset.actionCurve;
      set(curve, {d: history.map((point, index) => `${index ? 'L' : 'M'}${x(point.time).toFixed(2)},${y(point[key]).toFixed(2)}`).join(' ')});
      curve.style.opacity = key === 'raw' || experiment.settings[`k${key}`] > 0 ? '1' : '0.25';
    });
  }

  new ResizeObserver(() => { if (latest) draw(...latest); }).observe(svg);
  return (history, experiment) => { latest = [history, experiment]; draw(history, experiment); };
}
