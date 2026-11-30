import test from 'node:test';
import assert from 'node:assert/strict';
import {targetWithinRange,canAdjustAmplitude} from '../src/simulation/control-settings.js';

test('Se puede bajar el ajuste preparado después de llegar la red a 230 V',()=>{
  let amplitude=10;
  for(const expected of [5,0,-5,-10]){
    assert.equal(canAdjustAmplitude(230,amplitude,-5),true);
    amplitude-=5;assert.equal(amplitude,expected);
  }
  assert.equal(targetWithinRange(230,amplitude),true);
  assert.equal(230+amplitude,220);
  assert.equal(canAdjustAmplitude(230,10,5),false);
});

test('Se puede subir un ajuste que quedó inválido después de bajar la red a 160 V',()=>{
  let amplitude=-10;
  for(const expected of [-5,0,5,10]){
    assert.equal(canAdjustAmplitude(160,amplitude,5),true);
    amplitude+=5;assert.equal(amplitude,expected);
  }
  assert.equal(targetWithinRange(160,amplitude),true);
  assert.equal(canAdjustAmplitude(160,-10,-5),false);
});

test('Preparar un valor fuera del rango no autoriza aplicarlo',()=>{
  assert.equal(targetWithinRange(230,5),false);
  assert.equal(targetWithinRange(160,-5),false);
  assert.equal(targetWithinRange(220,10),true);
  assert.equal(targetWithinRange(220,-60),true);
  assert.equal(canAdjustAmplitude(230,0,5),false);
  assert.equal(canAdjustAmplitude(160,0,-5),false);
});
