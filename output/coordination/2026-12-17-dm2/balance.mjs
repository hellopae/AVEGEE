globalThis.location={search:'?demo=1'};globalThis.Image=class{};
const {createGame}=await import('../../../src/game.js'); const {startDemoBattle}=await import('../../../src/demo-route.js');
let wins=0, n=100, last=[];
for(let j=0;j<n;j++){
 const g=createGame();g.saveSlot=null;g.storySeen['demo-station']=true;
 const b=startDemoBattle(g);let i=0;
 while(!b.over && i++<100){
  if(b.pendingWave)g.advanceFrontierBreachWave();
  const turn=g.beginBattleTurns();
  if(j===0)console.log(b.wave,b.foes[0].hp,b.youHp,turn.id,b.breachFinale);
  const ok=b.breachFinale==='ready'?g.breachFinaleStrike():turn.side==='foe'?g.runEnemyTurn():g.confirmBattleCommand(turn.id==='you'?'atk':'strike');
  if(!ok)throw Error('no action');
  g.finishBattleCommand();
 }
 if(b.over==='win')wins++;
 last.push(b.youHp);
 g.endBattle();
}
console.log({wins,n,min:Math.min(...last),avg:last.reduce((x,y)=>x+y)/n});
