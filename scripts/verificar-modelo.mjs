import {RegulatorExperiment,analyzeController,GAINS,PLANT} from '../src/simulation/regulator.js';
const rows=[];
console.log('Modelo académico revisado:',JSON.stringify({gain:PLANT.gain,motorTime:PLANT.motorTime,...GAINS}));
for(const mode of ['P','PI','PD','PID']) {
  const actions={p:mode.includes('P'),i:mode.includes('I'),d:mode.includes('D')};
  for(const profile of [{shape:'step',amplitude:-30},{shape:'ramp',amplitude:10,duration:3},{shape:'pulse',amplitude:10,duration:1}]) {
    const run=new RegulatorExperiment({actions});run.apply(profile);
    while(!run.ready&&!run.failed)run.step();
    if(run.failed)throw new Error(`No se confirmó el establecimiento: ${mode} ${profile.shape}`);
    rows.push({control:mode,D:mode.includes('D')?'ideal':'apagada',perfil:profile.shape,tipo:run.analysis.type,
      recuperacion_s:Number(run.summary.recovery.toFixed(3)),error_muestra_V:Number(run.summary.finalError.toFixed(5))});
  }
}
console.table(rows);
console.log('Clasificación:',JSON.stringify(['P','PI','PD','PID','I','ID','D',''].map(mode=>{
  const a=analyzeController({p:mode.includes('P'),i:mode.includes('I'),d:mode.includes('D')});
  return {modo:mode||'sin control',tipo:a.type,orden:a.order,estable:a.stable};
})));
console.log('El error de esta muestra no es el error estacionario teórico. Los parámetros no identifican al PYSEL.');
