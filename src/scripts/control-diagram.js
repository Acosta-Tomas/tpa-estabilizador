// Los valores provienen de la misma muestra que los gráficos y los controles.
// x(t) conserva su significado físico: no se inventa una posición de escobilla.
export function createControlDiagram(figure) {
  const values = new Map([...figure.querySelectorAll('[data-diagram-value]')]
    .map(node => [node.dataset.diagramValue, node]));
  const branches = [...figure.querySelectorAll('[data-diagram-branch]')].map(node => ({
    node, key: node.dataset.diagramBranch,
    value: node.querySelector('[data-diagram-pid-value]'),
    title: node.querySelector('[data-diagram-pid-title]'),
  }));
  const format = (value, digits = 1) => {
    if(!Number.isFinite(value))return '—';
    if (Math.abs(value) >= 10000) return value.toExponential(2).replace('.', ',');
    const rounded = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value;
    return new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    }).format(rounded);
  };
  return snapshot => {
    const s = snapshot;
    const input=s.supplyInput??s.input;
    const note=figure.querySelector('[data-diagram-supply-note]');
    note.textContent=s.serviceAvailable===false?'Sin alimentación':'';
    note.classList.toggle('text-red-700',s.serviceAvailable===false);
    const text = {
      error: `${format(s.error)} V`,
      raw: format(s.raw, 2),
      input: `Vin(t): ${format(input)} V`,
      output: `${format(s.output)} V`,
      measured: `${format(s.output)} V`,
      disturbance: `d₁(t): ${input >= 220 ? '+' : ''}${format(input - 220)} V`,
      correction: Number.isFinite(s.correction)?`Efecto: ${s.correction > 0 ? '+' : ''}${format(s.correction)} V eq.`:'Efecto: —',
    };
    for (const [key, value] of Object.entries(text)) values.get(key).textContent = value;
    for(const key of ['output','measured'])values.get(key).style.fill=s.serviceAvailable===false?'#b91c1c':'#1d4ed8';
    for (const branch of branches) {
      const active = s.analysis[`k${branch.key}`] !== 0;
      branch.node.dataset.active = String(active&&s.regulationKnown!==false);
      branch.value.textContent = active ? format(s[branch.key], 2) : 'Desactivada';
      branch.title.textContent = `${branch.key.toUpperCase()}: ${s.regulationKnown===false?'sin cálculo del PID en este estado':active ? `activa; señal ${format(s[branch.key], 2)} en mando relativo` : 'desactivada; señal cero'}.${branch.key === 'd' ? ' Se muestra la parte regular; los impulsos se marcan en el gráfico.' : ''}`;
    }
  };
}
