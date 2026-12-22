import test from 'node:test';
import assert from 'node:assert/strict';
import { INPUT_PRESETS } from '../engine/core/input.js';
import { ACTIONS, DEFAULT_BINDS, defaultBinds, sanitizeBinds, assignKey, clearKey, engineKeys, keyLabel, usable, sameAsDefault, emptyActions } from '../keys.js';

const GAME=ACTIONS.map(a=>a.id);
const gameOf=list=>(list||[]).filter(a=>GAME.includes(a)).sort();

test('the default layout plays exactly as v3.1 did for every action the game reads',()=>{
  const old={...INPUT_PRESETS.platformer.keys,KeyM:['map'],KeyN:['journal'],ShiftRight:['dash']},now=engineKeys(defaultBinds());
  for(const code of new Set([...Object.keys(old),...Object.keys(now)]))
    assert.deepEqual(gameOf(now[code]),gameOf(old[code]),code);
  assert.deepEqual(now.Escape,['pause','cancel']);
  assert.ok(sameAsDefault(sanitizeBinds(undefined)));
  assert.deepEqual(sanitizeBinds(JSON.parse(JSON.stringify(DEFAULT_BINDS))),defaultBinds());
});

test('a key taken from another action leaves it; one that would leave it empty trades places',()=>{
  let r=assignKey(defaultBinds(),'jump',0,'KeyJ');
  assert.equal(r.from,'attack');assert.equal(r.traded,null);
  assert.deepEqual(r.binds.jump,['KeyJ','KeyZ','KeyK']);assert.deepEqual(r.binds.attack,['KeyX']);
  r=assignKey(defaultBinds(),'map',0,'KeyN');                        // the journal's only key: the map's M goes over to it
  assert.equal(r.from,'journal');assert.equal(r.traded,'KeyM');
  assert.deepEqual(r.binds.map,['KeyN']);assert.deepEqual(r.binds.journal,['KeyM']);assert.deepEqual(r.empty,[]);
  r=assignKey(defaultBinds(),'interact',2,'KeyM');                   // an empty slot has nothing to hand back: the map is left empty
  assert.deepEqual(r.binds.interact,['KeyE','Enter','KeyM']);assert.deepEqual(r.empty,['map']);
  r=assignKey(defaultBinds(),'jump',2,'KeyZ');                       // its own key, to another of its slots
  assert.deepEqual(r.binds.jump,['Space','KeyK','KeyZ']);assert.equal(r.from,null);assert.equal(r.already,false);
  r=assignKey(defaultBinds(),'left',2,'ArrowLeft');                  // its own key, past its keys: nothing changes, and it says so (Codex)
  assert.deepEqual(r.binds,defaultBinds());assert.equal(r.already,true);
  assert.equal(assignKey(defaultBinds(),'jump',2,'Delete').binds.jump[2],'Delete');
  const before=defaultBinds();assignKey(before,'jump',0,'KeyJ');assert.deepEqual(before,defaultBinds(),'the layout given is not changed');
  r=clearKey(defaultBinds(),'map',0);assert.deepEqual(r.empty,['map']);
  assert.deepEqual(emptyActions(clearKey(defaultBinds(),'jump',1).binds),[]);
});

test('ESC, Backspace, Tab and the keys the browser keeps are never given to an action',()=>{
  for(const k of ['Escape','Backspace','Tab','F5','F11','F12','ControlLeft','AltRight','MetaLeft','ContextMenu','CapsLock','HangulMode','',null,'Key J'])
    assert.equal(usable(k),false,String(k));
  for(const k of ['KeyQ','Digit1','Numpad5','Semicolon','ShiftLeft','Enter','ArrowUp','Space'])assert.equal(usable(k),true,k);
  const r=assignKey(defaultBinds(),'jump',0,'Escape');assert.ok(r.refused);assert.deepEqual(r.binds,defaultBinds());
});

test('either Shift and either Enter are one key; a stored layout is made safe',()=>{
  const r=assignKey(defaultBinds(),'jump',0,'ShiftRight');
  assert.equal(r.binds.jump[0],'ShiftLeft');assert.deepEqual(r.binds.dash,['KeyC','KeyL']);
  const m=engineKeys(r.binds);assert.ok(m.ShiftLeft.includes('jump')&&m.ShiftRight.includes('jump'));
  assert.ok(engineKeys(defaultBinds()).NumpadEnter.includes('interact'));
  const s=sanitizeBinds({jump:['KeyJ','KeyJ','Escape','KeyQ','KeyW','KeyR'],attack:['KeyJ'],fly:['KeyF'],map:'KeyM',journal:[]});
  assert.deepEqual(s.jump,['KeyJ','KeyQ','KeyW']);                    // three at most, no ESC, no twice
  assert.deepEqual(s.attack,[]);                                     // J is the jump's: the attack is left without
  assert.ok(!('fly' in s));assert.deepEqual(s.map,[]);assert.deepEqual(s.journal,[]);
  assert.deepEqual(s.dash,['ShiftLeft','KeyC','KeyL']);               // not stored: its defaults, where still free
  assert.deepEqual(sanitizeBinds('nonsense'),defaultBinds());assert.deepEqual(sanitizeBinds([1,2]),defaultBinds());
});

test('keys are written the way the player sees them',()=>{
  assert.deepEqual(['KeyJ','Digit3','Numpad3','ShiftLeft','ArrowLeft','Space','Semicolon','Enter',undefined].map(keyLabel),['J','3','Num 3','Shift','←','Space',';','Enter','—']);
});
