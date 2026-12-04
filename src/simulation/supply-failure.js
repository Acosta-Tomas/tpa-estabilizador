import {RegulatorExperiment, PLANT, LIMITS} from './regulator.js';

// Política didáctica añadida al modelo: los tiempos NO son datos del PYSEL.
// Los umbrales coinciden con los extremos de su rango nominal de regulación.
export const PROTECTION = Object.freeze({low:160, lowDelay:3, high:230, highDelay:0.5});
// Margen de los controles para explorar desvíos fuera del rango nominal.
export const EXPERIMENT_LIMITS = Object.freeze({inputMin:100,inputMax:300,pulseMin:0.1,pulseMax:10});
const EPS=1e-9;

export function validateProtection(value) {
  const {low,lowDelay,high,highDelay}=value;
  if(![low,lowDelay,high,highDelay].every(Number.isFinite)
    ||low<100||low>220||high<220||high>300||low>=high
    ||lowDelay<.1||lowDelay>10||highDelay<.1||highDelay>10)
    throw new RangeError('Los umbrales deben contener 220 V, entre 100 y 300 V; las demoras deben ser de 0,1 a 10 s.');
  return Object.freeze({low,lowDelay,high,highDelay});
}

export function protectionCondition(input,rate=0,settings=PROTECTION) {
  if(input<settings.low-EPS || (Math.abs(input-settings.low)<=EPS&&rate<0))return 'low';
  if(input>settings.high+EPS || (Math.abs(input-settings.high)<=EPS&&rate>0))return 'high';
  return null;
}

export class ProtectionMonitor {
  constructor(settings=PROTECTION){this.settings=validateProtection(settings);this.connected=true;this.condition=null;this.since=null;this.trip=null;}
  configure(settings){
    if(!this.connected)throw new Error('Reiniciá después del corte para cambiar la protección.');
    this.settings=validateProtection(settings);this.condition=null;this.since=null;
  }
  get delay(){return this.condition==='low'?this.settings.lowDelay:this.settings.highDelay;}
  get deadline(){return this.connected&&this.condition?this.since+this.delay:Infinity;}
  observe(time,input,rate=0) {
    if(!this.connected)return;
    const condition=protectionCondition(input,rate,this.settings);
    if(condition!==this.condition){this.condition=condition;this.since=condition?time:null;}
    if(this.condition&&time>=this.deadline-EPS){
      this.connected=false;
      this.trip={time,cause:this.condition,input,delay:time-this.since,threshold:this.settings[this.condition]};
    }
  }
  snapshot(time){
    return {connected:this.connected,condition:this.condition,
      elapsed:this.trip?this.trip.delay:this.condition?Math.max(0,time-this.since):0,
      delay:this.condition?this.delay:0,trip:this.trip,settings:this.settings};
  }
}

// Conserva la planta y las ganancias originales. Añade la supervisión del suministro.
// Antes del corte se usa el modelo académico, incluso fuera del rango nominal;
// esto no predice la capacidad real de regulación del equipo comercial.
export class SupplyFailureExperiment {
  constructor(options={}) {
    this.regulator=new RegulatorExperiment(options);
    this.analysis=this.regulator.analysis;
    this.integrationStep=this.regulator.integrationStep;
    this.regulator.driveAt=time=>this.driveAt(time);
    this.monitor=new ProtectionMonitor(options.protection);
    this.time=0;this.input=PLANT.nominal;this.profile=null;this.events=[];
    this.ready=true;this.failed=false;this.summary=null;this.confirmedFor=0;
  }
  driveAt(time=this.time) {
    const p=this.profile;
    if(p?.shape==='ramp'&&!p.finished){
      const progress=Math.max(0,Math.min(1,(time-p.startedAt)/p.duration));
      return {input:p.startInput+p.amplitude*progress,rate:p.amplitude/p.duration};
    }
    return {input:this.input,rate:0};
  }
  snapshot(drive=this.driveAt()) {
    const protection=this.monitor.snapshot(this.time);
    const connected=protection.connected;
    const [correction,velocity,integral]=this.regulator.state;
    const output=connected?drive.input+correction:0;
    const error=PLANT.nominal-output;
    const p=connected?this.analysis.kp*error:null;
    const i=connected?integral:null;
    const d=connected?-this.analysis.kd*(velocity+drive.rate):null;
    let phase=this.ready?'En marcha. Podés aplicar una perturbación.':this.profile?.finished?'Esperando establecimiento.':'Aplicando perturbación.';
    if(protection.condition&&connected)phase=`${protection.condition==='low'?'Baja':'Alta'} tensión · ${protection.elapsed.toFixed(1).replace('.',',')} / ${protection.delay.toFixed(1).replace('.',',')} s antes del corte.`;
    if(!connected)phase='Falla: suministro interrumpido';
    if(this.failed)phase='Cálculo detenido: la respuesta del modelo divergió. Reiniciá o cambiá las acciones del controlador.';
    return {time:this.time,input:drive.input,supplyInput:connected?drive.input:0,output,error,
      correction:connected?correction:null,velocity:connected?velocity:null,p,i,d,
      raw:connected?p+i+d:null,ready:this.ready,failed:this.failed,analysis:this.analysis,
      phase,protection,regulationKnown:connected,serviceAvailable:connected};
  }
  record(snapshot) {
    if(this.profile)this.profile.maxError=Math.max(this.profile.maxError,Math.abs(snapshot.error));
  }
  changeInput(value) {
    const before=this.snapshot();
    const change=value-before.input;
    this.input=value;
    const impulseArea=this.monitor.connected?-this.analysis.kd*change:0;
    this.regulator.state[1]+=PLANT.gain*impulseArea/PLANT.motorTime;
    const after=this.snapshot();
    this.events.push({time:this.time,before,after,impulseArea,kind:'grid'});
    this.record(before);this.record(after);
  }
  syncProtection(drive=this.driveAt()) {
    const before=this.snapshot(drive);
    this.monitor.observe(this.time,drive.input,drive.rate);
    if(before.serviceAvailable&&!this.monitor.connected){
      const after=this.snapshot(drive);
      this.events.push({time:this.time,before,after,impulseArea:0,kind:'cut'});
      this.record(after);this.ready=true;
      this.summary={trip:this.monitor.trip};
    }
  }
  configureProtection(settings){
    this.monitor.configure(settings);this.syncProtection();return this.snapshot();
  }
  apply({shape,amplitude,duration=0}) {
    if(!this.monitor.connected)throw new Error('Reiniciá para comenzar otra prueba después del corte.');
    if(!this.ready||this.failed)throw new Error('Esperá a que termine la prueba actual.');
    if(!['step','ramp','pulse'].includes(shape)||!Number.isFinite(amplitude)||amplitude===0)throw new RangeError('Perturbación no válida.');
    const target=this.input+amplitude;
    if(target<EXPERIMENT_LIMITS.inputMin-EPS||target>EXPERIMENT_LIMITS.inputMax+EPS)throw new RangeError('Los controles permiten ensayos de 100 a 300 V.');
    const min=shape==='pulse'?EXPERIMENT_LIMITS.pulseMin:LIMITS.ramp.min;
    const max=shape==='pulse'?EXPERIMENT_LIMITS.pulseMax:LIMITS.ramp.max;
    if(shape!=='step'&&(!Number.isFinite(duration)||duration<min||duration>max))throw new RangeError('Duración fuera de rango.');
    const actualDuration=shape==='step'?0:duration;
    this.profile={shape,amplitude,duration:actualDuration,startedAt:this.time,endAt:this.time+actualDuration,
      startInput:this.input,targetInput:target,finished:shape==='step',maxError:0,outsideTime:0};
    this.ready=false;this.failed=false;this.summary=null;this.confirmedFor=0;
    if(shape!=='ramp')this.changeInput(target);
    this.syncProtection();this.record(this.snapshot());
    return this.snapshot();
  }
  boundaries() {
    const p=this.profile;
    const times=[this.monitor.deadline];
    if(p&&!p.finished)times.push(p.endAt);
    if(p?.shape==='ramp'&&!p.finished){
      for(const voltage of [this.monitor.settings.low,this.monitor.settings.high]){
        const elapsed=(voltage-p.startInput)*p.duration/p.amplitude;
        if(elapsed>0&&elapsed<p.duration)times.push(p.startedAt+elapsed);
      }
    }
    return times.filter(value=>value>this.time+EPS);
  }
  integrate(h,end) {
    const state=this.regulator.state;
    const shift=(s,k,scale)=>s.map((value,index)=>value+k[index]*scale);
    const derivative=(s,t)=>this.regulator.derivative(s,t);
    const k1=derivative(state,this.time),k2=derivative(shift(state,k1,h/2),this.time+h/2);
    const k3=derivative(shift(state,k2,h/2),this.time+h/2),k4=derivative(shift(state,k3,h),end-1e-10);
    this.regulator.state=state.map((value,index)=>value+h*(k1[index]+2*k2[index]+2*k3[index]+k4[index])/6);
  }
  step(requested=this.integrationStep) {
    if(!this.monitor.connected||this.failed)return this.snapshot();
    if(!Number.isFinite(requested)||requested<=0||requested>0.005)throw new RangeError('Paso numérico fuera de rango.');
    const target=this.time+requested;
    while(this.time<target-EPS&&this.monitor.connected&&!this.failed){
      this.syncProtection();if(!this.monitor.connected)break;
      const end=Math.min(target,...this.boundaries());
      const h=end-this.time;
      this.integrate(h,end);
      // Primero evaluar el intervalo transcurrido; un pulso que dura exactamente
      // el tiempo permitido alcanza el corte antes de recuperar la tensión.
      const previousDrive=this.driveAt(end-1e-10);
      this.time=end;this.regulator.time=end;
      this.syncProtection(previousDrive);
      if(!this.monitor.connected)break;
      const p=this.profile;
      if(p&&!p.finished&&this.time>=p.endAt-EPS){
        p.finished=true;
        if(p.shape==='pulse')this.changeInput(p.startInput);
        else this.input=p.targetInput;
      }
      this.syncProtection();
      const s=this.snapshot();
      if(!this.regulator.state.every(Number.isFinite)||Math.abs(s.output)>1e8){this.failed=true;break;}
      this.record(s);
      if(p&&(s.output<PLANT.outputMin||s.output>PLANT.outputMax))p.outsideTime+=h;
      if(p&&!this.ready&&p.finished&&this.monitor.condition===null){
        const derivatives=this.regulator.derivative(this.regulator.state,this.time);
        const quiet=Math.abs(this.regulator.state[1])<.5&&Math.abs(derivatives[1])<1&&Math.abs(derivatives[2])<.5;
        this.confirmedFor=quiet?this.confirmedFor+h:0;
        if(this.confirmedFor>=PLANT.confirmationTime-EPS){
          this.ready=true;
          this.summary={shape:p.shape,output:s.output,finalError:s.error,recovery:this.time-p.endAt};
        }
      }else this.confirmedFor=0;
    }
    return this.snapshot();
  }
  advance(seconds,step=this.integrationStep) {
    if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(step)||step<=0||step>0.005)throw new RangeError('Duración o paso no válido.');
    const end=this.time+seconds;
    while(this.time<end-EPS&&this.monitor.connected&&!this.failed)this.step(Math.min(step,end-this.time));
    return this.snapshot();
  }
}
