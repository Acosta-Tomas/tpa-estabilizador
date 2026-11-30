import {PLANT} from './regulator.js';

export function targetWithinRange(input,amplitude) {
  const target=input+amplitude;
  return Number.isFinite(input)&&Number.isFinite(amplitude)
    && target>=PLANT.inputMin-1e-9 && target<=PLANT.inputMax+1e-9;
}

export function canAdjustAmplitude(input,amplitude,change) {
  if(![input,amplitude,change].every(Number.isFinite))return false;
  const next=amplitude+change;
  if(targetWithinRange(input,next))return true;
  const distance=value=>Math.max(PLANT.inputMin-input-value,0,input+value-PLANT.inputMax);
  return distance(next)<distance(amplitude)-1e-9;
}
