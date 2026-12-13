import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));
const run = (cmd,input='')=>spawnSync(process.execPath,[cli,cmd],{input,encoding:'utf8'});

test('the documented B paper example reproduces both scores and changed items',()=>{
  const source=readFileSync(new URL('../examples/b-retest.json',import.meta.url),'utf8');
  const report=run('compare',source);
  assert.equal(report.status,0,report.stderr);
  const [group]=JSON.parse(report.stdout);
  assert.deepEqual([group.n,group.min,group.max,group.mean],[2,70,100,85]);
  assert.deepEqual(group.hits.flatMap((count,i)=>count===1?[i+1]:[]),[4,5,7]);
});

test('a malformed reply exits with no score and the CLI example scores 90',()=>{
  const sample=run('example');
  assert.equal(sample.status,0);
  assert.equal(JSON.parse(run('score',sample.stdout).stdout).score,90);
  const invalid=run('score',sample.stdout.trim().slice(0,-2));
  assert.equal(invalid.status,1);
  assert.equal(invalid.stdout,'');
});
