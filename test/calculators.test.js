import test from 'node:test';import assert from 'node:assert/strict';
import {bisection,newton,gaussian,integrate,ode,regression} from '../public/scripts/calculators.js';
test('root methods converge',()=>{assert.ok(Math.abs(bisection(x=>x*x-2,{a:0,b:2,tol:1e-8,maxIter:100}).value-Math.SQRT2)<1e-7);assert.ok(Math.abs(newton(x=>x*x-2,{x0:1,tol:1e-8}).value-Math.SQRT2)<1e-7)});
test('linear solve',()=>assert.deepEqual(gaussian([[2,1],[1,-1]],[5,1]).value.map(Math.round),[2,1]));
test('integration',()=>assert.ok(Math.abs(integrate(x=>x*x,{a:0,b:1,n:100,method:'simpson13'}).value-1/3)<1e-8));
test('ode and regression',()=>{assert.ok(ode((x,y)=>y,{x0:0,y0:1,h:.1,steps:10,method:'rk4'}).value>2.7);assert.ok(Math.abs(regression([0,1,2],[1,3,5],1).value[1]-2)<1e-9)});
