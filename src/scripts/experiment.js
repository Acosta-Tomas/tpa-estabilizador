import {PLANT} from '../simulation/regulator.js';
import {SupplyFailureExperiment,PROTECTION} from '../simulation/supply-failure.js';
import {chartWindow,trimHistory} from '../simulation/history.js';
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
  const format=(number,digits=1)=>!Number.isFinite(number)?'—':Math.abs(number)>=10000?number.toExponential(2).replace('.',','):new Intl.NumberFormat('es-AR',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(Math.abs(number)<.5*10**-digits?0:number);
  const volts=number=>Number.isFinite(number)?`${format(number)} V`:'—';
  let engine,history,impulses,protectionSettings={...PROTECTION},nextSample=0;
  let frame=null,lastFrame=0,accumulator=0,paused=false,lastPaint=0;
  const selected=()=>({protection:protectionSettings,actions:Object.fromEntries([...controls.querySelectorAll('[data-control-action]')].map(input=>[input.dataset.controlAction,input.checked]))});
  const canRun=()=>engine.monitor.connected&&!engine.failed;
  function stop(){if(frame!==null)cancelAnimationFrame(frame);frame=null;lastFrame=0;}
  function start(){if(!paused&&canRun()&&frame===null)frame=requestAnimationFrame(tick);}
  function collectEvents(){
    for(const event of engine.events.splice(0)){
      history.push(event.before,event.after);
      if(event.impulseArea!==0)impulses.push(event);
    }
  }
  function render(){
    const s=engine.snapshot(),trip=s.protection.trip,cut=!s.serviceAvailable;
    const window=chartWindow(s.time);
    trimHistory(history,window.startTime);trimHistory(impulses,window.startTime);
    controlDiagram(s);
    const samples=!history.length||history.at(-1).time<s.time-1e-9?[...history,s]:history;
    const view={model:PLANT,settings:engine.analysis,profile:engine.profile,
      ...window,now:s.time,protection:s.protection.settings,impulses,trip};
    controls.dispatchEvent(new CustomEvent('controls:state',{detail:{snapshot:s,paused,busy:canRun(),canApply:s.ready&&canRun()}}));
    pauseButtons.forEach(button=>{button.disabled=!canRun();button.textContent=paused?'Continuar':'Pausar';});
    page.querySelectorAll('[data-compact-mains]').forEach(node=>{node.textContent=volts(s.input);});
    page.querySelectorAll('[data-compact-output]').forEach(node=>{node.textContent=volts(s.output);node.classList.toggle('text-red-700',cut);node.classList.toggle('text-blue-700',!cut);});
    page.querySelector('[data-workspace-controller]').textContent=`${s.analysis.name} · ${s.analysis.type===null?'Sin lazo':`Tipo ${s.analysis.type}`}`;
    const output=page.querySelector('[data-new-output]');
    output.textContent=volts(s.output);output.classList.toggle('text-red-700',cut);output.classList.toggle('text-blue-700',!cut);
    page.querySelector('[data-new-error]').textContent=`${format(s.error,2)} V`;
    page.querySelector('[data-status-panel]').dataset.state=cut?'fault':engine.failed||s.protection.condition?'pending':'normal';
    status.textContent=paused?'En pausa.':s.phase;
    const detail=page.querySelector('[data-fault-detail]');detail.hidden=!cut;
    if(cut)detail.textContent=`Red ${trip.cause==='low'?'por debajo':'por encima'} de ${format(trip.threshold,0)} V durante ${format(trip.delay)} s. Salida: 0 V. Reiniciá para continuar.`;
    page.querySelectorAll('[data-control-value]').forEach(node=>{node.textContent=format(s[node.dataset.controlValue],2);});
    page.querySelector('[data-value="maxError"]').textContent=`${format(engine.profile?.maxError??0,2)} V`;
    page.querySelector('[data-value="outsideTime"]').textContent=`${format(engine.profile?.outsideTime??0,2)} s`;
    const derivativeNote=page.querySelector('[data-derivative-note]');
    derivativeNote.textContent=cut?'PID detenido por falta de alimentación.':impulses.length?'Marcas D: impulsos del modelo ideal.':'';
    derivativeNote.hidden=!derivativeNote.textContent;
    const summary=page.querySelector('[data-run-summary]');summary.hidden=!engine.summary||cut;
    if(engine.summary&&!cut)summary.textContent=`Recuperación del último cambio: ${format(engine.summary.recovery,2)} s desde ${engine.summary.shape==='step'?'el escalón':'el final del perfil'}.`;
    voltageChart(samples,view);actionChart(samples,view);
  }
  function reset(){
    stop();engine=new SupplyFailureExperiment(selected());history=[engine.snapshot()];impulses=[];nextSample=.02;
    accumulator=0;paused=false;
    controls.dispatchEvent(new CustomEvent('controls:protection-sync',{detail:protectionSettings}));
    render();start();
  }
  function tick(now){
    frame=null;if(paused)return;
    if(lastFrame)accumulator+=Math.min((now-lastFrame)/1000,.25);
    lastFrame=now;
    while(accumulator>=PLANT.step&&canRun()){
      const s=engine.step();accumulator-=PLANT.step;collectEvents();
      if(s.time>=nextSample-1e-9){history.push(s);nextSample=s.time+.02;}
    }
    if(!canRun()){stop();render();return;}
    if(now-lastPaint>=50){render();lastPaint=now;}
    start();
  }
  controls.addEventListener('controls:controller-change',reset);
  controls.addEventListener('controls:reset',reset);
  controls.addEventListener('controls:protection-change',event=>{
    try{
      if(Object.keys(protectionSettings).every(key=>protectionSettings[key]===event.detail[key]))return;
      engine.configureProtection(event.detail);protectionSettings={...event.detail};render();
    }
    catch(error){status.textContent=error.message;}
  });
  controls.addEventListener('controls:perturbation-request',event=>{
    try{engine.apply(event.detail);collectEvents();render();if(!canRun())stop();else start();}
    catch(error){status.textContent=error.message;}
  });
  pauseButtons.forEach(button=>button.addEventListener('click',()=>{
    if(!canRun())return;
    paused=!paused;if(paused)stop();else start();render();
  }));
  // Volver a una pestaña no adelanta de golpe el intervalo que no se dibujó.
  document.addEventListener('visibilitychange',()=>{lastFrame=0;accumulator=0;});
  window.addEventListener('pagehide',stop);
  reset();
});
