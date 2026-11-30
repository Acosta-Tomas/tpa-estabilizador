import {RegulatorExperiment,PLANT} from '../simulation/regulator.js';
import {createVoltageChart} from '../simulation/chart.js';
import {createActionsChart} from '../simulation/actions-chart.js';
import {createControlDiagram} from './control-diagram.js';

document.querySelectorAll('[data-revised-experiment]').forEach(page=>{
  const controls=page.querySelector('[data-new-controls]');
  const status=page.querySelector('[data-controls-preview-status]');
  const pauseButtons=[...page.querySelectorAll('[data-pause-experiment]')];
  const voltageChart=createVoltageChart(page.querySelector('[data-response-chart]'));
  const actionChart=createActionsChart(page.querySelector('[data-actions-chart]'));
  const controlDiagram=createControlDiagram(page.querySelector('[data-live-diagram]'));
  const format=(number,digits=1)=>Math.abs(number)>=10000?number.toExponential(2).replace('.',','):new Intl.NumberFormat('es-AR',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(Math.abs(number)<.5*10**-digits?0:number);
  let engine,history,lastEvent=0,nextSample=0,frame=null,lastFrame=0,accumulator=0,paused=false,lastPaint=0;
  const selected=()=>({
    actions:Object.fromEntries([...controls.querySelectorAll('[data-control-action]')].map(input=>[input.dataset.controlAction,input.checked])),
  });

  function stop(){if(frame!==null)cancelAnimationFrame(frame);frame=null;lastFrame=0;}
  function collectEvents(){
    for(const event of engine.events.slice(lastEvent))history.push(event.before,event.after);
    lastEvent=engine.events.length;
  }
  function render(){
    const s=engine.snapshot();
    controlDiagram(s);
    const samples=history.at(-1).time<s.time-1e-9?[...history,s]:history;
    const view={model:PLANT,settings:engine.analysis,profile:engine.profile,
      totalTime:Math.max(6,Math.ceil((s.time+1)/5)*5,engine.profile?engine.profile.endAt+4:0),
      impulses:engine.events.filter(event=>event.impulseArea!==0),
    };
    controls.dispatchEvent(new CustomEvent('controls:state',{detail:{snapshot:s,paused,busy:!s.ready&&!s.failed,canApply:s.ready&&!s.failed}}));
    pauseButtons.forEach(button=>{button.disabled=s.ready||s.failed;button.textContent=paused?'Continuar':'Pausar';});
    page.querySelectorAll('[data-compact-mains]').forEach(node=>{node.textContent=`${format(s.input)} V`;});
    page.querySelectorAll('[data-compact-output]').forEach(node=>{node.textContent=`${format(s.output)} V`;});
    page.querySelector('[data-workspace-controller]').textContent=`${s.analysis.name} · ${s.analysis.type===null?'Sin lazo':`Tipo ${s.analysis.type}`}`;

    page.querySelector('[data-new-output]').textContent=`${format(s.output)} V`;
    page.querySelector('[data-new-error]').textContent=`${format(s.error,2)} V`;
    page.querySelectorAll('[data-control-value]').forEach(node=>{node.textContent=format(s[node.dataset.controlValue],2);});
    page.querySelector('[data-value="maxError"]').textContent=`${format(engine.profile?.maxError??0,2)} V`;
    page.querySelector('[data-value="outsideTime"]').textContent=`${format(engine.profile?.outsideTime??0,2)} s`;
    page.querySelector('[data-derivative-note]').textContent=engine.events.some(event=>event.impulseArea!==0)
      ? 'Las marcas D señalan impulsos del modelo ideal; su altura no representa un pico finito.'
      : 'Señales del controlador en escala relativa.';
    const summary=page.querySelector('[data-run-summary]');
    summary.hidden=!engine.summary;
    if(engine.summary){
      const result=engine.summary;
      summary.textContent=`Prueba terminada: salida ${format(result.output,2)} V; error en esta muestra ${format(result.finalError,3)} V. Nueva prueba habilitada tras ${format(result.recovery,2)} s de recuperación${result.shape==='step'?'':', después de terminar la perturbación'}.`;
    }
    voltageChart(samples,view);actionChart(samples,view);
  }
  function reset(){
    stop();engine=new RegulatorExperiment(selected());history=[engine.snapshot()];lastEvent=0;nextSample=.02;
    accumulator=0;paused=false;
    status.textContent=engine.analysis.stable?'Preparado. Aplicá una perturbación.':'Esta combinación es inestable con estos valores. Podés ejecutar para observar su respuesta.';
    status.classList.toggle('text-amber-800',!engine.analysis.stable);
    render();
  }
  function tick(now){
    if(paused)return;
    if(lastFrame)accumulator+=Math.min((now-lastFrame)/1000,.25);
    lastFrame=now;
    while(accumulator>=PLANT.step&&!engine.ready&&!engine.failed){
      const s=engine.step();accumulator-=PLANT.step;collectEvents();
      if(s.time>=nextSample-1e-9){history.push(s);nextSample=s.time+.02;}
    }
    if(engine.ready||engine.failed){
      stop();status.textContent=engine.failed?(engine.analysis.stable?'No se confirmó el establecimiento en el tiempo de observación. Reiniciá el ensayo.':'Terminó el intervalo de observación. Esta configuración es inestable con estos valores; podés reiniciar.'):'Respuesta asentada. Podés aplicar otra perturbación.';
      render();return;
    }
    if(now-lastPaint>=50){status.textContent=engine.snapshot().phase;render();lastPaint=now;}
    frame=requestAnimationFrame(tick);
  }
  controls.addEventListener('controls:controller-change',reset);
  controls.addEventListener('controls:reset',reset);
  controls.addEventListener('controls:perturbation-request',event=>{
    try{
      engine.apply(event.detail);collectEvents();paused=false;accumulator=0;lastFrame=0;
      status.textContent=engine.snapshot().phase;render();frame=requestAnimationFrame(tick);
    }catch(error){status.textContent=error.message;}
  });
  pauseButtons.forEach(button=>button.addEventListener('click',()=>{
    if(engine.ready||engine.failed)return;
    paused=!paused;
    if(paused){stop();status.textContent='En pausa.';render();}
    else{lastFrame=0;render();frame=requestAnimationFrame(tick);}
  }));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&!engine.ready&&!engine.failed&&!paused){paused=true;stop();status.textContent='En pausa.';render();}
  });
  window.addEventListener('pagehide',stop);
  reset();
});
