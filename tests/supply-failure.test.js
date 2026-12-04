import test from 'node:test';
import assert from 'node:assert/strict';
import {ProtectionMonitor,SupplyFailureExperiment,PROTECTION,validateProtection} from '../src/simulation/supply-failure.js';
import {chartWindow,trimHistory} from '../src/simulation/history.js';
import {RegulatorExperiment} from '../src/simulation/regulator.js';
import {targetWithinRange,canAdjustAmplitude} from '../src/simulation/control-settings.js';
import {seriesPath} from '../src/simulation/chart-path.js';
const near=(value,expected,tolerance=1e-7)=>assert.ok(Math.abs(value-expected)<tolerance,`${value} != ${expected}`);

test('160 y 230 V permanecen dentro del rango nominal',()=>{
  for(const amplitude of [-60,10]){
    const e=new SupplyFailureExperiment();e.apply({shape:'step',amplitude});e.advance(12);
    assert.equal(e.monitor.trip,null);assert.equal(e.ready,true);assert.ok(Math.abs(e.snapshot().error)<0.1);
  }
});
test('la baja debe ser continua; recuperar el rango reinicia el temporizador',()=>{
  const m=new ProtectionMonitor();m.observe(0,150);m.observe(2,220);m.observe(3,150);
  m.observe(5.9,150);assert.equal(m.connected,true);m.observe(6,150);
  near(m.trip.time,6);near(m.trip.delay,3);
});
test('pasar de baja a alta usa el plazo de alta desde ese nuevo cruce',()=>{
  const m=new ProtectionMonitor();m.observe(0,150);m.observe(2,250);m.observe(2.49,250);
  assert.equal(m.connected,true);m.observe(2.5,250);near(m.trip.delay,.5);
});
const cases=[
  ['pulso bajo breve',{shape:'pulse',amplitude:-70,duration:2},null],
  ['escalón bajo prolongado',{shape:'step',amplitude:-70},3],
  ['pulso alto breve',{shape:'pulse',amplitude:30,duration:.2},null],
  ['escalón alto',{shape:'step',amplitude:30},.5],
  ['rampa baja',{shape:'ramp',amplitude:-70,duration:7},9],
  ['rampa alta',{shape:'ramp',amplitude:30,duration:3},1.5],
];
for(const [name,settings,cutAt] of cases)test(name,()=>{
  const e=new SupplyFailureExperiment();e.apply(settings);e.advance(20);
  assert.equal(e.failed,false);assert.equal(e.ready,true);
  if(cutAt===null){
    assert.equal(e.monitor.trip,null);assert.equal(e.snapshot().input,220);assert.ok(Math.abs(e.snapshot().error)<.1);
  }else{
    near(e.monitor.trip.time,cutAt);near(e.time,cutAt);
    assert.equal(e.snapshot().output,0);assert.equal(e.snapshot().supplyInput,0);
    assert.equal(e.events.filter(event=>event.kind==='cut').length,1);
  }
});
test('un evento que alcanza exactamente el plazo permitido corta',()=>{
  for(const [shape,amplitude,duration] of [['pulse',-70,3],['pulse',30,.5]]){
    const e=new SupplyFailureExperiment();e.apply({shape,amplitude,duration});e.advance(6);
    near(e.monitor.trip.time,duration);assert.equal(e.snapshot().output,0);
  }
});
test('el pulso admite de 0,1 a 10 s y el escalón permanece aplicado',()=>{
  const pulse=new SupplyFailureExperiment();
  assert.throws(()=>pulse.apply({shape:'pulse',amplitude:5,duration:0}),/Duración/);
  assert.throws(()=>pulse.apply({shape:'pulse',amplitude:5,duration:10.1}),/Duración/);
  pulse.apply({shape:'pulse',amplitude:5,duration:10});pulse.advance(20);
  assert.equal(pulse.snapshot().input,220);assert.equal(pulse.ready,true);
  const step=new SupplyFailureExperiment();step.apply({shape:'step',amplitude:-30});step.advance(20);
  assert.equal(step.snapshot().input,190);assert.equal(step.ready,true);assert.equal(step.monitor.trip,null);
});
test('el reloj avanza desde el estado inicial y después del establecimiento',()=>{
  const e=new SupplyFailureExperiment();e.advance(30);
  near(e.time,30);assert.equal(e.ready,true);assert.equal(e.snapshot().output,220);
  e.apply({shape:'step',amplitude:-30});e.advance(12);
  near(e.time,42);assert.equal(e.ready,true);assert.ok(Math.abs(e.snapshot().error)<1e-6);
  e.advance(8);near(e.time,50);assert.equal(e.snapshot().input,190);
});
test('valida umbrales y demoras sin aceptar valores incompatibles',()=>{
  for(const overrides of [{low:230},{high:210},{low:220,high:220},{lowDelay:0},{highDelay:11},{high:NaN}]){
    assert.throws(()=>validateProtection({...PROTECTION,...overrides}),/umbrales/);
  }
  assert.deepEqual(validateProtection(PROTECTION),PROTECTION);
});
test('la protección usa umbrales y tiempos configurados para baja y alta',()=>{
  const protection={low:180,lowDelay:2,high:250,highDelay:1.5};
  for(const [amplitude,cutAt] of [[-50,2],[40,1.5]]){
    const e=new SupplyFailureExperiment({protection});e.apply({shape:'step',amplitude});e.advance(5);
    near(e.monitor.trip.time,cutAt);assert.equal(e.monitor.trip.threshold,amplitude<0?180:250);
  }
  const normal=new SupplyFailureExperiment({protection});normal.apply({shape:'step',amplitude:25});normal.advance(8);
  assert.equal(normal.monitor.trip,null);near(normal.snapshot().output,220,1e-5);
});
test('cambiar la protección conserva la gráfica temporal y comienza otro conteo',()=>{
  const e=new SupplyFailureExperiment();e.apply({shape:'step',amplitude:-70});e.advance(2);
  e.configureProtection({...PROTECTION,low:170,lowDelay:2});near(e.time,2);near(e.monitor.since,2);
  e.advance(1.9);assert.equal(e.monitor.connected,true);e.advance(.2);near(e.monitor.trip.time,4);
  const state=[...e.regulator.state];e.advance(100);near(e.time,4);assert.deepEqual(e.regulator.state,state);
  assert.throws(()=>e.configureProtection(PROTECTION),/Reiniciá/);
});
test('las rampas usan el umbral configurado al calcular el instante de cruce',()=>{
  const e=new SupplyFailureExperiment({protection:{...PROTECTION,low:180,lowDelay:.7}});
  e.apply({shape:'ramp',amplitude:-50,duration:5});e.advance(10);
  near(e.monitor.trip.time,4.7);assert.equal(e.snapshot().output,0);
});
test('la ventana de los gráficos desplaza el origen y mantiene el historial acotado',()=>{
  const history=[];
  for(let tick=0;tick<=6000;tick++){
    const time=tick/10;history.push({time});trimHistory(history,chartWindow(time).startTime);
    assert.ok(history.length<=201);
  }
  assert.deepEqual(chartWindow(600),{startTime:580,totalTime:20});near(history[0].time,580);
});
test('el corte no depende de las acciones P/I/D ni integra sin alimentación',()=>{
  for(let mask=0;mask<8;mask++)for(const [amplitude,delay] of [[-70,3],[30,.5]]){
    const actions={p:!!(mask&1),i:!!(mask&2),d:!!(mask&4)};
    const e=new SupplyFailureExperiment({actions});e.apply({shape:'step',amplitude});e.advance(6);
    near(e.monitor.trip.time,delay);const state=[...e.regulator.state];
    e.advance(2);assert.deepEqual(e.regulator.state,state);assert.equal(e.snapshot().i,null);
    assert.throws(()=>e.apply({shape:'step',amplitude:5}),/Reiniciá/);
  }
});
test('la rampa detecta el cruce con un paso que no divide exactamente el instante de corte',()=>{
  const e=new SupplyFailureExperiment({step:.003});e.apply({shape:'ramp',amplitude:30,duration:7});e.advance(10,.003);
  near(e.monitor.trip.time,7/3+.5);
});
test('la regulación original coincide con el modelo supervisado para P, PD y PID',()=>{
  for(const actions of [{p:true,i:false,d:false},{p:true,i:false,d:true},{p:true,i:true,d:true}]){
    const previous=new RegulatorExperiment({actions}),current=new SupplyFailureExperiment({actions});
    const settings={shape:'step',amplitude:-30};previous.apply(settings);current.apply(settings);current.advance(10);
    previous.advance(current.time);
    near(current.snapshot().output,previous.snapshot().output,1e-5);
    assert.equal(current.analysis.type,previous.analysis.type);assert.equal(current.monitor.trip,null);
  }
});
test('permite encadenar pruebas asentadas y volver al nivel anterior después de un pulso',()=>{
  const e=new SupplyFailureExperiment();e.apply({shape:'step',amplitude:-30});e.advance(12);
  assert.equal(e.snapshot().input,190);assert.equal(e.ready,true);
  e.apply({shape:'ramp',amplitude:20,duration:4});e.advance(12);
  assert.equal(e.snapshot().input,210);assert.equal(e.ready,true);
  e.apply({shape:'pulse',amplitude:30,duration:.2});e.advance(12);
  assert.equal(e.snapshot().input,210);assert.equal(e.monitor.trip,null);assert.equal(e.ready,true);
});
test('los controles permiten salir del rango nominal y bajar desde el extremo superior',()=>{
  assert.equal(targetWithinRange(220,-70),true);assert.equal(targetWithinRange(220,30),true);
  assert.equal(targetWithinRange(220,85),false);
  assert.equal(canAdjustAmplitude(300,10,-5),true);assert.equal(canAdjustAmplitude(300,0,-5),true);
});
test('el gráfico conserva el cero de un corte y separa señales del PID sin dato',()=>{
  const history=[{time:0,v:220},{time:1,v:null},{time:2,v:0},{time:3,v:10}];
  assert.equal(seriesPath(history,'v',value=>value,value=>value),'M0.00,220.00 M2.00,0.00 L3.00,10.00');
});
