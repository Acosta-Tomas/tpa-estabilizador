// Google Docs exporta los destinos como texto {#id} al final del título.
// Conservamos el destino del enlace como atributo y retiramos solo esa marca.
export default function remarkHeadingAnchors() {
  return tree => {
    function walk(node) {
      if (node.type === 'heading') {
        const tail = node.children.at(-1);
        if (tail?.type === 'text') {
          const match = /\s*\{#([^{}\s]+)\}\s*$/u.exec(tail.value);
          if (match) {
            tail.value = tail.value.slice(0, match.index).trimEnd();
            if (!tail.value) node.children.pop();
            node.data ??= {};
            node.data.hProperties = { ...node.data.hProperties, id: match[1] };
          }
        }
      }
      node.children?.forEach(walk);
    }
    walk(tree);
  };
}
