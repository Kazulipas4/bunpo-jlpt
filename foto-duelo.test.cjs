"use strict";
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const live=vm.runInNewContext(fs.readFileSync('vivo.js','utf8')+'\nliveRoom',{atob,TextEncoder,TextDecoder});
// Minimal JPEG header with a baseline start-of-frame and end marker.
function image(w,h){
 const bytes=Buffer.from([255,216,255,192,0,8,8,h>>8,h&255,w>>8,w&255,1,255,217]);
 return 'data:image/jpeg;base64,'+bytes.toString('base64');
}
assert.equal(live.validPhoto(image(192,192)),true);
assert.equal(live.validPhoto(image(193,192)),false);
assert.equal(live.validPhoto(image(40,0)),false);
assert.equal(live.validPhoto('data:image/svg+xml;base64,PHN2Zz4='),false);
assert.equal(live.validPhoto('data:image/jpeg;base64,AAAA'),false);
assert.equal(live.validPhoto(image(40,40)+'A'.repeat(48000)),false);
console.log('Validação de fotos da sala OK');
