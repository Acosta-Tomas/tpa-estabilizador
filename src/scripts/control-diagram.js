document.querySelectorAll('[data-control-diagram]').forEach((diagram) => {
  const nodes = [...diagram.querySelectorAll('[data-block-id]')];
  const panels = [...diagram.querySelectorAll('[data-block-panel]')];
  const current = diagram.querySelector('[data-current-block]');

  function selectBlock(node) {
    const id = node.dataset.blockId;
    const details = diagram.querySelector('[data-block-details]');
    if (details) details.open = true;
    nodes.forEach((item) => item.setAttribute('aria-pressed', String(item === node)));
    panels.forEach((panel) => { panel.hidden = panel.dataset.blockPanel !== id; });
    if (current) current.textContent = node.getAttribute('aria-label');
  }

  nodes.forEach((node) => {
    node.addEventListener('click', () => selectBlock(node));
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectBlock(node);
      }
    });
  });
});
