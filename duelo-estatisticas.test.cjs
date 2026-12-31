"use strict";
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/duelo.js','utf8').split('function mountDuel(')[0];
const engine=vm.runInNewContext(source+';duelEngine',{aulas:[],lessonsByLanguage:{}});
const rounds=[{kind:'k',right:0},{kind:'w',right:2},{kind:'k',right:1},{kind:'r',right:3},{kind:'w',right:0}];
test('resume apenas respostas realizadas e mantém a sequência atual',()=>{
 const s=engine.performance(rounds,'021');
 assert.equal(s.correct,3);assert.equal(s.streak,3);assert.equal(s.best,3);
 assert.equal(s.groups.k.total,2);assert.equal(s.groups.w.correct,1);
 assert.equal(s.groups.r,undefined);
});
test('erros e tempo esgotado interrompem a sequência',()=>{
 const s=engine.performance(rounds,'02430');
 assert.equal(s.correct,4);assert.equal(s.streak,2);assert.equal(s.best,2);
 assert.equal(s.groups.k.correct,1);assert.equal(s.groups.k.total,2);
 assert.equal(engine.points(rounds,'02430'),s.correct);
});
test('partida vazia não gera acertos',()=>{
 assert.equal(engine.performance(rounds,'').best,0);
});
