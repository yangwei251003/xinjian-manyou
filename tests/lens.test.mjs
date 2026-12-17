import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scene,changeScene,lenses} from '../src/lens.js';
const stories=JSON.parse(readFileSync(new URL('../content/lessons.json',import.meta.url)));
for(const l of stories)test(l.id+' · 两次选择后揭示线索',()=>{
 assert.equal(lenses[l.id].length,5);
 assert.ok(!scene(l).includes('lens-proof'));
 assert.ok(!changeScene(l,'0').includes('lens-proof'));
 assert.ok(changeScene(l,'1').includes('lens-proof'));
 assert.match(changeScene(l,'2'),/选了第 3 格/);
 assert.ok(!changeScene(l,'back').includes('选了第'));
 assert.ok(!changeScene(l,'clear').includes('lens-proof'));
});
