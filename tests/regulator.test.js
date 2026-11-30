import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RegulatorExperiment,analyzeController,PLANT} from '../src/simulation/regulator.js';
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} difiere de ${b}`);
const actions=mode=>({p:mode.includes('P'),i:mode.includes('I'),d:mode.includes('D')});
const finish=run=>{while(!run.ready&&!run.failed)run.step();assert.equal(run.failed,false);return run.snapshot();};

test('El tipo se obtiene del lazo reducido y no de una curva',()=>{
  for(const [mode,type] of [['PID',2],['PI',2],['PD',1],['P',1],['I',2],['ID',2],['D',0]]) assert.equal(analyzeController(actions(mode)).type,type);
  assert.equal(analyzeController(actions('')).type,null);
});
test('El PID conserva el polinomio diseñado y se verifica estabilidad por separado',()=>{
  const ideal=analyzeController(actions('PID'));
  ideal.polynomial.forEach((x,i)=>near(x,[.2,2.4,9.4,12][i],1e-12));assert.equal(ideal.order,3);
  for(const mode of ['P','PI','PD','PID'])assert.equal(analyzeController(actions(mode)).stable,true);
  for(const mode of ['I','ID'])assert.equal(analyzeController(actions(mode)).stable,false);
});
test('RK4 coincide con 14 referencias matriciales independientes para los tres perfiles',()=>{
  const {fixtures}=JSON.parse(readFileSync(new URL('./fixtures/revised-model.json',import.meta.url),'utf8'));
  assert.equal(fixtures.length,14);
  for(const point of fixtures){
    const run=new RegulatorExperiment();run.apply(point);run.advance(point.time);
    point.state.forEach((x,i)=>near(run.state[i],x,2e-5));
    near(run.snapshot().input,point.input,1e-9);near(run.snapshot().output,point.output,2e-6);
  }
});
test('Sin perturbación se conserva el equilibrio; sin control la salida sigue la red',()=>{
  const run=new RegulatorExperiment();run.advance(5);near(run.snapshot().output,220,1e-12);run.state.forEach(x=>near(x,0,1e-12));
  const open=new RegulatorExperiment({actions:actions('')});open.apply({shape:'step',amplitude:-30});finish(open);
  near(open.snapshot().output,190,1e-12);near(open.state[0],0,1e-12);
});
test('El retorno del pulso conserva posición y memoria; D aplica su salto analítico',()=>{
  const run=new RegulatorExperiment();run.apply({shape:'pulse',amplitude:10,duration:1});run.advance(1);
  assert.equal(run.events.length,2);const event=run.events[1];
  near(event.after.correction,event.before.correction,1e-12);near(event.after.i,event.before.i,1e-12);
  near(event.impulseArea,14,1e-12);near(event.after.velocity-event.before.velocity,70,1e-10);
});
test('Se rechazan voltajes y duraciones fuera de los rangos de los controles',()=>{
  const bad=[{shape:'step',amplitude:15},{shape:'step',amplitude:-65},{shape:'step',amplitude:0},
    {shape:'pulse',amplitude:10,duration:.4},{shape:'pulse',amplitude:10,duration:3.1},
    {shape:'ramp',amplitude:10,duration:.5},{shape:'ramp',amplitude:10,duration:11}];
  bad.forEach(settings=>assert.throws(()=>new RegulatorExperiment().apply(settings),RangeError));
});
test('Los extremos de amplitud y duración mantienen la red dentro del rango',()=>{
  for(const mode of ['P','PI','PD','PID'])for(const amplitude of [-60,10])for(const [shape,durations] of [['step',[0]],['ramp',[1,10]],['pulse',[.5,3]]])for(const duration of durations){
    const run=new RegulatorExperiment({actions:actions(mode)});run.apply({shape,amplitude,duration});
    while(!run.ready&&!run.failed){const s=run.step();assert.ok(s.input>=160-1e-8&&s.input<=230+1e-8);assert.ok(Number.isFinite(s.raw));}
    assert.equal(run.failed,false,`${mode} ${shape} ${amplitude} ${duration}`);
  }
});
test('Encadenar pruebas conserva los estados y exige esperar el establecimiento',()=>{
  const run=new RegulatorExperiment();run.apply({shape:'step',amplitude:-30});
  assert.throws(()=>run.apply({shape:'pulse',amplitude:10,duration:1}),/Esperá/);
  finish(run);const before=[...run.state];run.apply({shape:'ramp',amplitude:30,duration:3});assert.deepEqual(run.state,before);finish(run);
  near(run.snapshot().input,220,1e-8);assert.ok(Math.abs(run.snapshot().error)<.1);
  run.apply({shape:'pulse',amplitude:10,duration:1});finish(run);near(run.snapshot().input,220,1e-8);assert.ok(Math.abs(run.snapshot().error)<.1);
});
test('Reducir el paso a la mitad conserva la respuesta',()=>{
  for(const shape of ['step','ramp','pulse']){
    const profile={shape,amplitude:shape==='step'?-30:10,duration:shape==='ramp'?3:1};
    const a=new RegulatorExperiment({step:.001}),b=new RegulatorExperiment({step:.0005});a.apply(profile);b.apply(profile);a.advance(5);b.advance(5);
    a.state.forEach((x,i)=>near(x,b.state[i],2e-6));
  }
});
test('P puede anular el error de un escalón y D sola puede dejar error constante',()=>{
  const run=new RegulatorExperiment({actions:actions('P')});run.apply({shape:'step',amplitude:-30});run.advance(20);near(run.snapshot().error,0,1e-10);
  const onlyD=new RegulatorExperiment({actions:actions('D')});onlyD.apply({shape:'step',amplitude:-30});onlyD.advance(10);
  near(onlyD.snapshot().error,30/(1+PLANT.gain*1.4),1e-8);
});

test('I e I+D se pueden ejecutar para observar inestabilidad sin bloquear la prueba',()=>{
  for(const mode of ['I','ID']){
    const run=new RegulatorExperiment({actions:actions(mode)});
    assert.equal(run.analysis.stable,false);
    run.apply({shape:'step',amplitude:-30});run.advance(.1);
    assert.ok(run.time>0);assert.equal(run.ready,false);assert.ok(Number.isFinite(run.snapshot().output));
    run.advance(20);assert.equal(run.failed,true);assert.ok(run.time<=10.001);near(run.snapshot().input,190,1e-9);
  }
});
