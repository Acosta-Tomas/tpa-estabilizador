export const GRAPH_WINDOW=20;

export function chartWindow(time){
  return {startTime:Math.max(0,time-GRAPH_WINDOW),totalTime:GRAPH_WINDOW};
}

export function trimHistory(history,startTime){
  const first=history.findIndex(point=>point.time>=startTime-1e-9);
  if(first<0)history.length=0;
  else if(first>0)history.splice(0,first);
}
