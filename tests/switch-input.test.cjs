const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
function keyboardHarness(){
 const source=readFileSync(join(__dirname,'../app.js'),'utf8');
 const start=source.indexOf("document.addEventListener('keydown'");
 const end=source.indexOf("document.addEventListener('visibilitychange'",start);
 const handlers={};let selections=0;
 const context={state:{scan:true},document:{body:{},documentElement:{},addEventListener:(name,callback)=>handlers[name]=callback},selectScan:()=>selections++,stopBand:()=>{},toggleTrack:()=>{}};
 vm.createContext(context);vm.runInContext(source.slice(start,end),context);
 return {context,press:(key,target={tagName:'BUTTON'})=>{let prevented=false;handlers.keydown({key,code:key===' '?'Space':key,target,preventDefault:()=>prevented=true});return {selections,prevented};}};
}
test('Space selects the scanned edit when a click left focus on a button',()=>{const harness=keyboardHarness();const result=harness.press(' ');assert.equal(result.selections,1);assert.equal(result.prevented,true);});
test('Enter selects the scanned edit without requiring Tab',()=>{const harness=keyboardHarness();const result=harness.press('Enter');assert.equal(result.selections,1);assert.equal(result.prevented,true);});
test('a control reached with Tab keeps its own Space and Enter',()=>{
 for(const tagName of ['BUTTON','A','SUMMARY'])for(const key of [' ','Enter']){
  const harness=keyboardHarness();harness.press('Tab');const result=harness.press(key,{tagName,id:'mute'});
  assert.equal(result.selections,0);assert.equal(result.prevented,false);
 }
});
test('the gold button and the page itself still select after Tab',()=>{const harness=keyboardHarness();harness.press('Tab');harness.press(' ',{tagName:'BUTTON',id:'pick'});assert.equal(harness.press('Enter',{tagName:'BODY'}).selections,2);});
test('text fields and disabled scanning retain native keyboard behavior',()=>{const harness=keyboardHarness();assert.equal(harness.press('Enter',{tagName:'INPUT'}).selections,0);harness.context.state.scan=false;assert.equal(harness.press('Enter').selections,0);});
