// Un dato desconocido corta el trazo; 0 V sigue siendo un dato válido.
export function seriesPath(history,key,x,y) {
  let connected=false;
  return history.map(point=>{
    if(!Number.isFinite(point[key])){connected=false;return '';}
    const command=connected?'L':'M';connected=true;
    return `${command}${x(point.time).toFixed(2)},${y(point[key]).toFixed(2)}`;
  }).filter(Boolean).join(' ');
}
