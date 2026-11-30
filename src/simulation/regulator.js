// Modelo académico de §§4.7.8–4.8. Ningún parámetro se identifica como dato del PYSEL.
export const PLANT = Object.freeze({
  nominal: 220, inputMin: 160, inputMax: 230, outputMin: 215.6, outputMax: 224.4,
  gain: 1, motorTime: 0.2,
  step: 0.001, confirmationTime: 0.5, recoveryLimit: 10,
});
// 0.2(s+3)(s+4)(s+5) = 0.2s³+2.4s²+9.4s+12.
export const GAINS = Object.freeze({ kp: 9.4, ki: 12, kd: 1.4 });
export const LIMITS = Object.freeze({
  ramp: Object.freeze({ min: 1, max: 10 }),
  pulse: Object.freeze({ min: 0.5, max: 3 }),
});

const add = (a,b) => {
  const n = Math.max(a.length,b.length);
  return Array.from({length:n},(_,i)=>(a[i-n+a.length]??0)+(b[i-n+b.length]??0));
};
const multiply = (a,b) => {
  const out=Array(a.length+b.length-1).fill(0);
  a.forEach((x,i)=>b.forEach((y,j)=>{out[i+j]+=x*y;}));
  return out;
};
const trim = polynomial => {
  const out=[...polynomial];
  while(out.length>1 && Math.abs(out[0])<1e-12) out.shift();
  return out;
};
const originZeros = polynomial => {
  let count=0;
  for(let i=polynomial.length-1;i>=0 && Math.abs(polynomial[i])<1e-12;i--) count++;
  return count;
};
export function analyzeController(actions={p:true,i:true,d:true}) {
  const kp=actions.p?GAINS.kp:0, ki=actions.i?GAINS.ki:0, kd=actions.d?GAINS.kd:0;
  if(!kp&&!ki&&!kd) return {kp,ki,kd,type:null,order:0,stable:true,polynomial:[1],name:'Sin control'};
  const numerator=trim(ki?[kd,kp,ki]:[kd,kp]);
  const denominator=ki?[1,0]:[1];
  const openDenominator=multiply([PLANT.motorTime,1,0],denominator);
  const type=originZeros(openDenominator)-originZeros(numerator);
  let polynomial=trim(add(openDenominator,numerator.map(x=>PLANT.gain*x)));
  // Cancelar factores de origen comunes al camino de red, con condiciones iniciales nulas.
  while(polynomial.length>1 && Math.abs(polynomial.at(-1))<1e-12) polynomial.pop();
  const order=polynomial.length-1;
  const positive=polynomial.every(x=>x>0);
  let stable=positive;
  if(order===3) {const [a,b,c,d]=polynomial; stable=positive && b*c>a*d;}
  const name=[actions.p?'P':'',actions.i?'I':'',actions.d?'D':''].join('')||'Sin control';
  return {kp,ki,kd,type,order,stable,polynomial,name};
}

export class RegulatorExperiment {
  constructor({actions={p:true,i:true,d:true},step=PLANT.step}={}) {
    this.model=PLANT;
    this.analysis=analyzeController(actions);
    this.actions={...actions}; this.integrationStep=step;
    if(!Number.isFinite(step)||step<=0||step>0.005) throw new RangeError('Paso numérico fuera de rango.');
    this.state=[0,0,0]; // corrección en V, rapidez en V/s, señal I
    this.time=0; this.input=PLANT.nominal; this.profile=null; this.events=[];
    this.ready=true; this.failed=false; this.confirmedFor=0; this.summary=null;
  }

  driveAt(time=this.time) {
    const p=this.profile;
    if(p?.shape==='ramp' && !p.finished) {
      const progress=Math.max(0,Math.min(1,(time-p.startedAt)/p.duration));
      return {input:p.startInput+p.amplitude*progress,rate:p.amplitude/p.duration};
    }
    return {input:this.input,rate:0};
  }

  derivative(state,time) {
    const [correction,velocity,integral]=state;
    const {input,rate}=this.driveAt(time);
    const error=-(correction+input-PLANT.nominal);
    const {kp,ki,kd}=this.analysis;
    const d=-kd*(velocity+rate);
    return [velocity,(PLANT.gain*(kp*error+integral+d)-velocity)/PLANT.motorTime,
      ki*error];
  }

  snapshot() {
    const {input,rate}=this.driveAt();
    const [correction,velocity,integral]=this.state;
    const output=PLANT.nominal+correction+input-PLANT.nominal;
    const error=PLANT.nominal-output;
    const {kp,kd}=this.analysis;
    const p=kp*error, i=integral;
    const d=-kd*(velocity+rate);
    return {time:this.time,input,output,error,correction,velocity,p,i,d,raw:p+i+d,
      ready:this.ready,failed:this.failed,analysis:this.analysis,
      phase:this.failed?'No se confirmó el establecimiento':this.ready?'Preparado':this.profile?.finished?'Esperando establecimiento':this.profile?.shape==='ramp'?'Aplicando rampa':'Aplicando pulso'};
  }

  changeInput(value) {
    const before=this.snapshot();
    const change=value-this.input;
    this.input=value;
    let impulseArea=0;
    if(this.analysis.kd) {
      impulseArea=-this.analysis.kd*change;
      this.state[1]+=PLANT.gain*impulseArea/PLANT.motorTime;
    }
    const after=this.snapshot();
    this.events.push({time:this.time,before,after,impulseArea});
    this.record(after);
  }

  apply({shape,amplitude,duration=0}) {
    if(!this.ready||this.failed) throw new Error('Esperá a que termine la prueba actual.');
    if(!['step','ramp','pulse'].includes(shape)||!Number.isFinite(amplitude)||amplitude===0) throw new RangeError('Perturbación no válida.');
    const target=this.input+amplitude;
    if(target<PLANT.inputMin-1e-9||target>PLANT.inputMax+1e-9) throw new RangeError('La red debe permanecer entre 160 y 230 V.');
    if(shape!=='step'&&(!Number.isFinite(duration)||duration<LIMITS[shape].min||duration>LIMITS[shape].max)) throw new RangeError('Duración fuera de rango.');
    const actualDuration=shape==='step'?0:duration;
    this.profile={shape,amplitude,duration:actualDuration,startedAt:this.time,endAt:this.time+actualDuration,
      startInput:this.input,targetInput:target,finished:shape==='step',maxError:0,outsideTime:0};
    this.ready=false; this.confirmedFor=0; this.summary=null;
    if(shape!=='ramp') this.changeInput(target);
    this.record(this.snapshot());
    return this.snapshot();
  }

  record(snapshot) {
    if(this.profile) this.profile.maxError=Math.max(this.profile.maxError,Math.abs(snapshot.error));
  }

  step(requested=this.integrationStep) {
    if(this.failed) return this.snapshot();
    if(!Number.isFinite(requested)||requested<=0||requested>0.005) throw new RangeError('Paso numérico fuera de rango.');
    const p=this.profile;
    const boundary=p&&!p.finished?p.endAt:Infinity;
    let h=Math.min(requested,boundary-this.time);
    if(h<1e-10) h=requested;
    const end=this.time+h;
    const hitsBoundary=Number.isFinite(boundary)&&Math.abs(end-boundary)<1e-9;
    const finalEvaluation=hitsBoundary?end-1e-10:end;
    const shift=(state,slope,scale)=>state.map((value,i)=>value+slope[i]*scale);
    const k1=this.derivative(this.state,this.time);
    const k2=this.derivative(shift(this.state,k1,h/2),this.time+h/2);
    const k3=this.derivative(shift(this.state,k2,h/2),this.time+h/2);
    const k4=this.derivative(shift(this.state,k3,h),finalEvaluation);
    this.state=this.state.map((value,i)=>value+h*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);
    this.time=hitsBoundary?boundary:end;
    if(hitsBoundary) {
      p.finished=true;
      if(p.shape==='pulse') this.changeInput(p.startInput);
      else this.input=p.targetInput;
    }
    let snapshot=this.snapshot();
    if(!this.state.every(Number.isFinite)||Math.abs(snapshot.output)>1e8) {
      this.failed=true; this.ready=false; return this.snapshot();
    }
    this.record(snapshot);
    if(p&&!this.ready) {
      if(snapshot.output<PLANT.outputMin||snapshot.output>PLANT.outputMax) p.outsideTime+=h;
      if(p.finished) {
        const derivatives=this.derivative(this.state,this.time);
        const quiet=Math.abs(this.state[1])<.5 && Math.abs(derivatives[1])<1 && Math.abs(derivatives[2])<.5;
        this.confirmedFor=quiet?this.confirmedFor+h:0;
        if(this.confirmedFor>=PLANT.confirmationTime-1e-9) {
          this.ready=true;
          this.summary={shape:p.shape,amplitude:p.amplitude,duration:p.duration,
            recovery:this.time-p.endAt,total:this.time-p.startedAt,maxError:p.maxError,
            outsideTime:p.outsideTime,finalError:snapshot.error,output:snapshot.output,input:snapshot.input};
        } else if(this.time-p.endAt>=PLANT.recoveryLimit-1e-9) this.failed=true;
      }
    }
    return this.snapshot();
  }

  advance(seconds,step=this.integrationStep) {
    if(!Number.isFinite(seconds)||seconds<0) throw new RangeError('Duración no válida.');
    const end=this.time+seconds;
    while(this.time<end-1e-9&&!this.failed) this.step(Math.min(step,end-this.time));
    return this.snapshot();
  }
}
