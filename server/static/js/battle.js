"use strict";/**
 * Pokemon Showdown Battle
 *
 * This is the main file for handling battle animations
 *
 * Licensing note: PS's client has complicated licensing:
 * - The client as a whole is AGPLv3
 * - The battle replay/animation engine (battle-*.ts) by itself is MIT
 *
 * Layout:
 *
 * - Battle
 *   - Side
 *     - Pokemon
 *   - BattleScene
 *     - BattleLog
 *       - BattleTextParser
 *
 * When a Battle receives a message, it splits the message into tokens
 * and parses what happens, updating its own state, and then telling
 * BattleScene to do any relevant animations. The tokens then get
 * passed directly into BattleLog. If the message is an in-battle
 * message, it'll be extracted by BattleTextParser, which adds it to
 * both the battle log itself, as well as the messagebar.
 *
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */var












Pokemon=function(){



















































































































































function Pokemon(data,side){this.name='';this.speciesForme='';this.ident='';this.details='';this.searchid='';this.side=void 0;this.slot=0;this.fainted=false;this.hp=0;this.maxhp=1000;this.level=100;this.gender='N';this.shiny=false;this.appearance='regular';this.hpcolor='g';this.moves=[];this.ability='';this.baseAbility='';this.ability2='';this.baseAbility2='';this.revealedAbility='';this.revealedAbility2='';this.trueAbility='';this.revealedItem='';this.itemCharge=null;this.abilityCharge=null;this.abilityChargeInfo=null;this.itemChargeInfo=null;this.item='';this.itemEffect='';this.prevItem='';this.prevItemEffect='';this.lastEatenBerry='';this.stolenBerry='';this.flyItem='';this.trueItem='';this.terastallized='';this.teraType='';this.boosts={};this.status='';this.statusStage=0;this.volatiles={};this.turnstatuses={};this.movestatuses={};this.lastMove='';this.weaponDurability=0;this.maxWeaponDurability=0;this.weaponRecoveryLeft=0;this.lightCharge=0;this.maxLightCharge=3;this.dragonCheer=0;this.maxDragonCheer=3;this.seedGiftCharges=null;this.maxSeedGiftCharges=6;this.stockpile=0;this.mossArmorBroken=false;this.mudArmorBroken=false;this.webArmorBroken=false;this.webArmorCur=0;this.webArmorMax=0;this.maxStockpile=6;this.toxicTerrainBuildup=0;this.toxicTerrainThreshold=3;this.guardActionMoveId='';this.guardActionBaseId='';this.guardActionCur=0;this.guardActionMax=0;this.dreamerSpecies=[];this.teraShellUsed=[];this.starterDoughState=0;this.currentHeightm=null;this.currentWeightkg=null;this.sizeTier=null;this.moveTrack=[];this.statusData={sleepTurns:0,toxicTurns:0,fearTurns:0};this.timesAttacked=0;this.sprite=void 0;this.holdDownTarget=null;
this.side=side;
this.speciesForme=data.speciesForme;
this.details=data.details;
this.name=data.name;
this.level=data.level;
this.shiny=data.shiny;
this.appearance=data.appearance||(data.shiny?'shiny':'regular');
this.gender=data.gender||'N';
this.ident=data.ident;
this.terastallized=data.terastallized||'';
this.searchid=data.searchid;
this.sprite=side.battle.scene.addPokemonSprite(this);
}var _proto=Pokemon.prototype;_proto.
isActive=function isActive(){return this.side.active.includes(this);};_proto.

getHPColor=function getHPColor(){
if(this.hpcolor)return this.hpcolor;
var ratio=this.hp/this.maxhp;
if(ratio>0.5)return'g';
if(ratio>0.2)return'y';
return'r';
};_proto.

getHPColorClass=function getHPColorClass(){
switch(this.getHPColor()){
case'y':return'hpbar hpbar-yellow';
case'r':return'hpbar hpbar-red';
}
return'hpbar';
};Pokemon.
getPixelRange=function getPixelRange(pixels,color){
var epsilon=0.5/714;
if(pixels===0)return[0,0];
if(pixels===1)return[0+epsilon,2/48-epsilon];
if(color){
if(pixels===9){
if(color==='y'){return[0.2+epsilon,10/48-epsilon];}else
if(color==='r'){return[9/48,0.2];}
}
if(pixels===24){
if(color==='g'){return[0.5+epsilon,25/48-epsilon];}else
if(color==='y'){return[0.5,0.5];}
}
}
if(pixels===48)return[1,1];
return[pixels/48,(pixels+1)/48-epsilon];
};Pokemon.
getFormattedRange=function getFormattedRange(range,precision,separator){
if(range[0]===range[1]){
var percentage=Math.abs(range[0]*100);
if(Math.floor(percentage)===percentage){return percentage+"%";}
return percentage.toFixed(precision)+'%';
}
var lower;
var upper;
if(precision===0){
lower=Math.floor(range[0]*100);
upper=Math.ceil(range[1]*100);
}else{
lower=(range[0]*100).toFixed(precision);
upper=(range[1]*100).toFixed(precision);
}
return""+lower+separator+upper+"%";
};_proto.

getDamageRange=function getDamageRange(damage){
if(damage[1]!==48){
var ratio=damage[0]/damage[1];
return[ratio,ratio];
}else if(damage.length===undefined){


return[damage[2]/100,damage[2]/100];
}

var oldrange=Pokemon.getPixelRange(damage[3],damage[4]);
var newrange=Pokemon.getPixelRange(damage[3]+damage[0],this.hpcolor);
if(damage[0]===0){return[0,newrange[1]-newrange[0]];}
if(oldrange[0]<newrange[0]){
var r=oldrange;
oldrange=newrange;
newrange=r;
}
return[oldrange[0]-newrange[1],oldrange[1]-newrange[0]];
};_proto.
healthParse=function healthParse(hpstring,parsedamage,heal)
{var _hpstring;

if(!((_hpstring=hpstring)!=null&&_hpstring.length))return null;
var parenIndex=hpstring.lastIndexOf('(');
if(parenIndex>=0){

if(parsedamage){
var damage=parseFloat(hpstring);

if(isNaN(damage))damage=50;
if(heal){
this.hp+=this.maxhp*damage/100;
if(this.hp>this.maxhp)this.hp=this.maxhp;
}else{this.hp-=this.maxhp*damage/100;}

var ret=this.healthParse(hpstring);
if(ret&&ret[1]===100){return[damage,100,damage];}

var percent=Math.round(Math.ceil(damage*48/100)/48*100);
var pixels=Math.ceil(damage*48/100);
return[pixels,48,percent];
}
if(hpstring.substr(hpstring.length-1)!==')'){return null;}
hpstring=hpstring.substr(parenIndex+1,hpstring.length-parenIndex-2);
}
var oldhp=this.fainted?0:this.hp||1;
var oldmaxhp=this.maxhp;
var oldwidth=this.hpWidth(100);
var oldcolor=this.hpcolor;
this.side.battle.parseHealth(hpstring,this);
if(oldmaxhp===0){oldmaxhp=oldhp=this.maxhp;}
var oldnum=oldhp?Math.floor(this.maxhp*oldhp/oldmaxhp)||1:0;
var delta=this.hp-oldnum;
var deltawidth=this.hpWidth(100)-oldwidth;
return[delta,this.maxhp,deltawidth,oldnum,oldcolor];
};_proto.
checkDetails=function checkDetails(details){
if(!details)return false;
if(details===this.details)return true;
if(this.searchid)return false;
if(details.includes(', shiny')){if(this.checkDetails(details.replace(', shiny','')))return true;}
if(details.includes(', dull')){if(this.checkDetails(details.replace(', dull','')))return true;}

details=details.replace(/(-[A-Za-z0-9-]+)?(, |$)/,'-*$2');
return details===this.details;
};_proto.
getIdent=function getIdent(){
var slots=['a','b','c','d','e','f'];
return this.ident.substr(0,2)+slots[this.slot]+this.ident.substr(2);
};_proto.
removeVolatile=function removeVolatile(volatile){
if(!this.hasVolatile(volatile))return;
delete this.volatiles[volatile];
this.side.battle.scene.removeEffect(this,volatile);
};_proto.
addVolatile=function addVolatile(volatile){for(var _len=arguments.length,args=new Array(_len>1?_len-1:0),_key=1;_key<_len;_key++){args[_key-1]=arguments[_key];}
if(this.hasVolatile(volatile)&&!args.length)return;
this.volatiles[volatile]=[volatile].concat(args);
this.side.battle.scene.addEffect(this,volatile);
};_proto.
hasVolatile=function hasVolatile(volatile){return!!this.volatiles[volatile];};_proto.
removeTurnstatus=function removeTurnstatus(volatile){
this.side.battle.scene.removeEffect(this,volatile);
if(!this.hasTurnstatus(volatile))return;
delete this.turnstatuses[volatile];
};_proto.
addTurnstatus=function addTurnstatus(volatile){
volatile=toID(volatile);
this.side.battle.scene.addEffect(this,volatile);
if(this.hasTurnstatus(volatile))return;
this.turnstatuses[volatile]=[volatile];
};_proto.
hasTurnstatus=function hasTurnstatus(volatile){return!!this.turnstatuses[volatile];};_proto.
clearTurnstatuses=function clearTurnstatuses(){
for(var id in this.turnstatuses){this.removeTurnstatus(id);}
this.turnstatuses={};
this.side.battle.scene.updateStatbar(this);
};_proto.
removeMovestatus=function removeMovestatus(volatile){
this.side.battle.scene.removeEffect(this,volatile);
if(!this.hasMovestatus(volatile))return;
delete this.movestatuses[volatile];
};_proto.
addMovestatus=function addMovestatus(volatile){
volatile=toID(volatile);
if(this.hasMovestatus(volatile))return;
this.movestatuses[volatile]=[volatile];
this.side.battle.scene.addEffect(this,volatile);
};_proto.
hasMovestatus=function hasMovestatus(volatile){return!!this.movestatuses[volatile];};_proto.
clearMovestatuses=function clearMovestatuses(){
for(var id in this.movestatuses){this.removeMovestatus(id);}
this.movestatuses={};
};_proto.
clearVolatiles=function clearVolatiles(){
this.volatiles={};
this.clearTurnstatuses();
this.clearMovestatuses();
this.side.battle.scene.clearEffects(this);
};_proto.
rememberTrueItem=function rememberTrueItem(itemName){
if(!itemName)return;
if(!this.trueItem)this.trueItem=Dex.items.get(itemName).name;
};_proto.
rememberMove=function rememberMove(moveName){var pp=arguments.length>1&&arguments[1]!==undefined?arguments[1]:1;var recursionSource=arguments.length>2?arguments[2]:undefined;
if(recursionSource===this.ident)return;
moveName=Dex.moves.get(moveName).name;
if(moveName.startsWith('*'))return;
if(moveName==='Struggle')return;
if(this.volatiles.transform){
if(!recursionSource)recursionSource=this.ident;
this.volatiles.transform[1].rememberMove(moveName,0,recursionSource);
moveName='*'+moveName;
}for(var _i2=0,_this$moveTrack2=
this.moveTrack;_i2<_this$moveTrack2.length;_i2++){var entry=_this$moveTrack2[_i2];
if(moveName===entry[0]){
entry[1]+=pp;
if(entry[1]<0)entry[1]=0;
return;
}
}
this.moveTrack.push([moveName,pp]);
};_proto.
rememberAbility=function rememberAbility(ability,isNotBase){var slot=arguments.length>2&&arguments[2]!==undefined?arguments[2]:1;
ability=Dex.abilities.get(ability).name;
if(slot===2){
this.ability2=ability;
if(!this.baseAbility2&&!isNotBase)this.baseAbility2=ability;
return;
}
this.ability=ability;
if(!this.baseAbility&&!isNotBase){this.baseAbility=ability;}
if(!this.trueAbility&&!isNotBase){this.trueAbility=ability;}
};_proto.
swapAbilities=function swapAbilities(other){var _ref=
[other.ability,this.ability];this.ability=_ref[0];other.ability=_ref[1];var _ref2=
[other.baseAbility,this.baseAbility];this.baseAbility=_ref2[0];other.baseAbility=_ref2[1];var _ref3=
[other.ability2,this.ability2];this.ability2=_ref3[0];other.ability2=_ref3[1];var _ref4=
[other.baseAbility2,this.baseAbility2];this.baseAbility2=_ref4[0];other.baseAbility2=_ref4[1];
};_proto.
getBoost=function getBoost(boostStat){
var boostStatTable={atk:'Atk',def:'Def',spa:'SpA',spd:'SpD',spe:'Spe',accuracy:'Accuracy',evasion:'Evasion',spc:'Spc',crit:'Crit Ratio'};
if(!this.boosts[boostStat]){return'1&times;&nbsp;'+boostStatTable[boostStat];}





if(boostStat==='crit'){
var stage=this.boosts.crit||0;
return(stage>0?'+':'')+stage+'&nbsp;'+boostStatTable[boostStat];
}
if(this.boosts[boostStat]>6)this.boosts[boostStat]=6;
if(this.boosts[boostStat]<-6)this.boosts[boostStat]=-6;
var isRBY=this.side.battle.gen<=1&&!this.side.battle.tier.includes('Stadium');
if(!isRBY&&(boostStat==='accuracy'||boostStat==='evasion')){
if(this.boosts[boostStat]>0){
var goodBoostTable=['1&times;','1.33&times;','1.67&times;','2&times;','2.33&times;','2.67&times;','3&times;'];
return''+goodBoostTable[this.boosts[boostStat]]+'&nbsp;'+boostStatTable[boostStat];
}
var _badBoostTable=['1&times;','0.75&times;','0.6&times;','0.5&times;','0.43&times;','0.38&times;','0.33&times;'];

return''+_badBoostTable[-this.boosts[boostStat]]+'&nbsp;'+boostStatTable[boostStat];
}
if(this.boosts[boostStat]>0){
var _goodBoostTable=['1&times;','1.5&times;','2&times;','2.5&times;','3&times;','3.5&times;','4&times;'];
return''+_goodBoostTable[this.boosts[boostStat]]+'&nbsp;'+boostStatTable[boostStat];
}
var badBoostTable=['1&times;','0.67&times;','0.5&times;','0.4&times;','0.33&times;','0.29&times;','0.25&times;'];

return''+badBoostTable[-this.boosts[boostStat]]+'&nbsp;'+boostStatTable[boostStat];
};_proto.
getWeightKg=function getWeightKg(serverPokemon){var _this$volatiles$autot;
var autotomizeFactor=((_this$volatiles$autot=this.volatiles.autotomize)==null?void 0:_this$volatiles$autot[1])*100||0;
return Math.max(this.getSpecies(serverPokemon).weightkg-autotomizeFactor,0.1);
};_proto.
getBoostType=function getBoostType(boostStat){
if(!this.boosts[boostStat])return'neutral';
if(this.boosts[boostStat]>0)return'good';
return'bad';
};_proto.
clearVolatile=function clearVolatile(){
this.ability=this.baseAbility;
this.boosts={};
this.clearVolatiles();
for(var i=0;i<this.moveTrack.length;i++){
if(this.moveTrack[i][0].startsWith('*')){
this.moveTrack.splice(i,1);
i--;
}
}

this.statusStage=0;
this.statusData.toxicTurns=0;
if(this.side.battle.gen===5)this.statusData.sleepTurns=0;
};_proto.





copyVolatileFrom=function copyVolatileFrom(pokemon,copySource){
this.boosts=pokemon.boosts;
this.volatiles=pokemon.volatiles;

if(!copySource){
var volatilesToRemove=['airballoon','attract','autotomize','disable','encore','foresight','imprison','laserfocus','mimic','miracleeye','nightmare','saltcure','smackdown','stockpile1','stockpile2','stockpile3','stockpile4','stockpile5','stockpile6','syrupbomb','torment','typeadd','typechange','yawn'];for(var _i4=0,_Dex$statNamesExceptH2=
Dex.statNamesExceptHP;_i4<_Dex$statNamesExceptH2.length;_i4++){var statName=_Dex$statNamesExceptH2[_i4];
volatilesToRemove.push('protosynthesis'+statName);
volatilesToRemove.push('quarkdrive'+statName);
}for(var _i6=0;_i6<
volatilesToRemove.length;_i6++){var volatile=volatilesToRemove[_i6];delete this.volatiles[volatile];}
}
if(copySource==='shedtail'){
for(var i in this.volatiles){
if(i==='substitute')continue;
delete this.volatiles[i];
}
this.boosts={};
}
delete this.volatiles['transform'];
delete this.volatiles['formechange'];
pokemon.boosts={};
pokemon.volatiles={};
pokemon.side.battle.scene.removeTransform(pokemon);
pokemon.statusStage=0;
};_proto.
copyTypesFrom=function copyTypesFrom(pokemon){var preterastallized=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;
var _pokemon$getTypes=pokemon.getTypes(undefined,preterastallized),types=_pokemon$getTypes[0],addedType=_pokemon$getTypes[1];
this.addVolatile('typechange',types.join('/'));
if(addedType){this.addVolatile('typeadd',addedType);}else
{this.removeVolatile('typeadd');}
};_proto.
getTypes=function getTypes(serverPokemon){var preterastallized=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;
var types;




if(!preterastallized&&this.terastallized&&!this.volatiles.typechange){types=[this.terastallized];}else
if(this.volatiles.typechange){types=this.volatiles.typechange[1].split('/');}else
{types=this.getSpecies(serverPokemon).types;}
if(this.hasTurnstatus('roost')&&types.includes('Flying')){
types=types.filter(function(typeName){return typeName!=='Flying';});
if(!types.length)types=['Normal'];
}
var addedType=this.volatiles.typeadd?this.volatiles.typeadd[1]:'';
return[types,addedType];
};_proto.
isGrounded=function isGrounded(serverPokemon){var forTerrain=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;return this.getGroundingInfo(serverPokemon,forTerrain).grounded;};_proto.

getGroundingInfo=function getGroundingInfo(serverPokemon){var _this=this;var forTerrain=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;
var battle=this.side.battle;
var flying=this.getTypeList(serverPokemon).includes('Flying');
var abilities=[this.effectiveAbility(serverPokemon),this.effectiveAbility2(serverPokemon)].filter(Boolean);
var abilityNames=function(){for(var _len2=arguments.length,ids=new Array(_len2),_key2=0;_key2<_len2;_key2++){ids[_key2]=arguments[_key2];}return abilities.filter(function(name){return ids.includes(toID(name));});};
var item=toID(serverPokemon?serverPokemon.item:this.item);
if(battle.hasPseudoWeather('Magic Room')||this.volatiles['embargo']||abilityNames('klutz').length){item='';}
var weather=battle.abilityActive(['Air Lock','Cloud Nine'])?'':battle.weather;
var windName=weather==='turbulentwinds'?'Turbulent Winds':weather==='deltastream'?'Delta Stream':'';
var groundedBy=[];
if(battle.hasPseudoWeather('Gravity'))groundedBy.push('Gravity');
if(this.volatiles['ingrain']&&battle.gen>=4)groundedBy.push('Ingrain');
if(this.volatiles['smackdown'])groundedBy.push('Smack Down');
if(item==='ironball')groundedBy.push('Iron Ball');
var antigravity=[].concat(abilityNames('antigravitysystem','icestilts','lunamancy'),this.volatiles['roost']?[]:abilityNames('cargoflier'));
if(antigravity.length)return{grounded:false,by:antigravity,viaAbility:false};
var lunamancy=function(mon){return!!mon&&!mon.fainted&&toID(mon.effectiveAbility())==='lunamancy';};
if(['sunnyday','desolateland','eclipse'].includes(weather)&&this.side.foe.active.some(lunamancy)){return{grounded:true,by:['Lunamancy'],viaAbility:false};}
if(flying&&windName)return{grounded:false,by:groundedBy.length?[windName]:[],viaAbility:false};
var airborneBy=abilityNames('aerodynamic','eelevate','levitate','stormswrath');
var viaAbility=!flying&&airborneBy.length>0;
if(!forTerrain&&battle.terrain)airborneBy.push.apply(airborneBy,abilityNames('surgesurfer'));
if(windName&&(this.getTypeList(serverPokemon).includes('Bug')||abilityNames('galeforce').length))airborneBy.push(windName);
if(this.volatiles['discombobulate'])airborneBy.push('Discombobulate');
if(this.volatiles['magnetrise'])airborneBy.push('Magnet Rise');
if(this.volatiles['balloonphysics'])airborneBy.push('Balloon Physics');
if(this.volatiles['airborne'])airborneBy.push('Utility Umbrella');
if(this.volatiles['superconductor']&&['hail','snowscape'].includes(weather))airborneBy.push('Superconductor');
if(item==='airballoon')airborneBy.push('Air Balloon');
if((flying||airborneBy.length)&&this.side.active.some(function(mate){return mate!==_this&&lunamancy(mate);})){return{grounded:false,by:[].concat(airborneBy,['Lunamancy']),viaAbility:false};}
if(groundedBy.length)return{grounded:true,by:groundedBy,viaAbility:false};
return{grounded:!flying&&!airborneBy.length,by:airborneBy,viaAbility:viaAbility};
};_proto.
effectiveAbility=function effectiveAbility(serverPokemon){
var ability=this.side.battle.dex.abilities.get((serverPokemon==null?void 0:serverPokemon.ability)||this.ability||(serverPokemon==null?void 0:serverPokemon.baseAbility)||'');
if(this.fainted||this.volatiles['transform']&&ability.flags['notransform']||!ability.flags['cantsuppress']&&(this.side.battle.ngasActive()||this.volatiles['gastroacid'])){return'';}
return ability.name;
};_proto.
effectiveAbility2=function effectiveAbility2(serverPokemon){
var ability=this.side.battle.dex.abilities.get((serverPokemon==null?void 0:serverPokemon.ability2)||this.ability2||(serverPokemon==null?void 0:serverPokemon.baseAbility2)||'');
if(this.fainted||this.volatiles['transform']&&ability.flags['notransform']||!ability.flags['cantsuppress']&&(this.side.battle.ngasActive()||this.volatiles['gastroacid'])){return'';}
return ability.name;
};_proto.
getTypeList=function getTypeList(serverPokemon){var preterastallized=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;
var _this$getTypes=this.getTypes(serverPokemon,preterastallized),types=_this$getTypes[0],addedType=_this$getTypes[1];
return addedType?types.concat(addedType):types;
};_proto.
getSpeciesForme=function getSpeciesForme(serverPokemon){return this.volatiles.formechange?this.volatiles.formechange[1]:serverPokemon?serverPokemon.speciesForme:this.speciesForme;};_proto.
getSpecies=function getSpecies(serverPokemon){return this.side.battle.dex.species.get(this.getSpeciesForme(serverPokemon));};_proto.
getBaseSpecies=function getBaseSpecies(){return this.side.battle.dex.species.get(this.speciesForme);};_proto.
reset=function reset(){
this.clearVolatile();
this.hp=this.maxhp;
this.fainted=false;
this.status='';
this.moveTrack=[];
this.name=this.name||this.speciesForme;
};_proto.





hpWidth=function hpWidth(maxWidth){
if(this.fainted||!this.hp)return 0;

if(this.hp===1&&this.maxhp>45)return 1;
if(this.maxhp===48){



var range=Pokemon.getPixelRange(this.hp,this.hpcolor);
var ratio=(range[0]+range[1])/2;
return Math.round(maxWidth*ratio)||1;
}
var percentage=Math.ceil(100*this.hp/this.maxhp);
if(percentage===100&&this.hp<this.maxhp){percentage=99;}
return percentage*maxWidth/100;
};_proto.
getHPText=function getHPText(){var precision=arguments.length>0&&arguments[0]!==undefined?arguments[0]:1;return Pokemon.getHPText(this,this.side.battle.reportExactHP,precision);};Pokemon.
getHPText=function getHPText(pokemon,exactHP){var precision=arguments.length>2&&arguments[2]!==undefined?arguments[2]:1;
if(exactHP)return pokemon.hp+"/"+pokemon.maxhp;
if(pokemon.maxhp===100)return pokemon.hp+"%";
if(pokemon.maxhp!==48)return(100*pokemon.hp/pokemon.maxhp).toFixed(precision)+'%';
var range=Pokemon.getPixelRange(pokemon.hp,pokemon.hpcolor);
return Pokemon.getFormattedRange(range,precision,"\u2013");
};_proto.
destroy=function destroy(){
if(this.sprite)this.sprite.destroy();
this.sprite=null;
this.side=null;
};return Pokemon;}();var

Side=function(){





























function Side(battle,n){this.battle=void 0;this.name='';this.id='';this.sideid=void 0;this.n=void 0;this.isFar=void 0;this.foe=null;this.ally=null;this.teamsheetItems=[];this.setKnowledge=[];this.avatar='unknown';this.badges=[];this.rating='';this.totalPokemon=6;this.x=0;this.y=0;this.z=0;this.missedPokemon=null;this.wisher=null;this.active=[null];this.lastPokemon=null;this.pokemon=[];this.fullTeam=[];this.sidebarPokemon=[];this.sideConditions={};this.faintCounter=0;
this.battle=battle;
this.n=n;
this.sideid=['p1','p2','p3','p4'][n];
this.isFar=!!(n%2);
}var _proto2=Side.prototype;_proto2.
rollTrainerSprites=function rollTrainerSprites(){
var sprites=['lucas','dawn','ethan','lyra','hilbert','hilda'];
this.avatar=sprites[Math.floor(Math.random()*sprites.length)];
};_proto2.
behindx=function behindx(offset){return this.x+(!this.isFar?-1:1)*offset;};_proto2.
behindy=function behindy(offset){return this.y+(!this.isFar?1:-1)*offset;};_proto2.
leftof=function leftof(offset){return(!this.isFar?-1:1)*offset;};_proto2.
behind=function behind(offset){return this.z+(!this.isFar?-1:1)*offset;};_proto2.
snapshotKnowledge=function snapshotKnowledge(){
for(var i=0;i<this.pokemon.length;i++){
var pokemon=this.pokemon[i];
var known=this.setKnowledge[i]||{};
if(pokemon.trueItem)known.item=pokemon.trueItem;
if(pokemon.trueAbility)known.ability=pokemon.trueAbility;
if(pokemon.teraType)known.teraType=pokemon.teraType;
if(pokemon.speciesForme)known.species=pokemon.speciesForme;
var newMoves=pokemon.moveTrack.map(function(entry){return entry[0];}).filter(function(name){return!name.startsWith('*');});
if(newMoves.length){known.moves=Array.from(new Set([].concat(known.moves||[],newMoves)));}
this.setKnowledge[i]=known;
}
};_proto2.
clearPokemon=function clearPokemon(){for(var _i8=0,_this$pokemon2=
this.pokemon;_i8<_this$pokemon2.length;_i8++){var pokemon=_this$pokemon2[_i8];pokemon.destroy();}
this.pokemon=[];
this.fullTeam=[];
this.sidebarPokemon=[];
for(var i=0;i<this.active.length;i++)this.active[i]=null;
this.lastPokemon=null;
};_proto2.
reset=function reset(){
this.clearPokemon();
this.sideConditions={};
this.faintCounter=0;
};_proto2.
setAvatar=function setAvatar(avatar){this.avatar=avatar;};_proto2.
setName=function setName(name,avatar){
if(name)this.name=name;
this.id=toID(this.name);
if(avatar){this.setAvatar(avatar);}else
{
this.rollTrainerSprites();
if(this.foe&&this.avatar===this.foe.avatar)this.rollTrainerSprites();
}
};_proto2.
addSideCondition=function addSideCondition(effect,persist){
var condition=effect.id;
if(this.sideConditions[condition]){
if(condition==='spikes'||condition==='toxicspikes'){this.sideConditions[condition][1]++;}
this.battle.scene.addSideCondition(this.n,condition);
return;
}

switch(condition){
case'auroraveil':
this.sideConditions[condition]=[effect.name,1,5,8];
break;
case'reflect':
this.sideConditions[condition]=[effect.name,1,5,this.battle.gen>=4?8:0];
break;
case'safeguard':
this.sideConditions[condition]=[effect.name,1,persist?7:5,0];
break;
case'lightscreen':
this.sideConditions[condition]=[effect.name,1,5,this.battle.gen>=4?8:0];
break;
case'mist':
this.sideConditions[condition]=[effect.name,1,5,0];
break;
case'tailwind':
this.sideConditions[condition]=[effect.name,1,this.battle.gen>=5?persist?6:4:persist?5:3,0];
break;
case'luckychant':
this.sideConditions[condition]=[effect.name,1,5,0];
break;
case'magicdust':
case'silverdust':
case'fairylock':
this.sideConditions[condition]=[effect.name,1,3,0];
break;
case'stealthrock':
case'spikes':
case'toxicspikes':
case'stickyweb':
this.sideConditions[condition]=[effect.name,1,0,0];
break;
case'gmaxwildfire':
case'gmaxvolcalith':
case'gmaxvinelash':
case'gmaxcannonade':
this.sideConditions[condition]=[effect.name,1,4,0];
break;
case'grasspledge':
this.sideConditions[condition]=['Swamp',1,4,0];
break;
case'waterpledge':
this.sideConditions[condition]=['Rainbow',1,4,0];
break;
case'firepledge':
this.sideConditions[condition]=['Sea of Fire',1,4,0];
break;
default:
this.sideConditions[condition]=[effect.name,1,0,0];
break;
}
this.battle.scene.addSideCondition(this.n,condition);
};_proto2.
removeSideCondition=function removeSideCondition(condition,instant){
var id=toID(condition);
if(!this.sideConditions[id])return;
delete this.sideConditions[id];
this.battle.scene.removeSideCondition(this.n,id,instant);
};_proto2.
addPokemon=function addPokemon(name,ident,details){var replaceSlot=arguments.length>3&&arguments[3]!==undefined?arguments[3]:-1;
var oldPokemon=replaceSlot>=0?this.pokemon[replaceSlot]:undefined;
var data=this.battle.parseDetails(name,ident,details);
var poke=new Pokemon(data,this);
if(oldPokemon){
poke.item=oldPokemon.item;
poke.baseAbility=oldPokemon.baseAbility;
poke.baseAbility2=oldPokemon.baseAbility2;
poke.ability2=oldPokemon.ability2;
poke.teraType=oldPokemon.teraType;
poke.trueAbility=oldPokemon.trueAbility;
poke.trueItem=oldPokemon.trueItem;
}
if(!poke.ability&&poke.baseAbility)poke.ability=poke.baseAbility;
if(!poke.ability2&&poke.baseAbility2)poke.ability2=poke.baseAbility2;
poke.reset();
if(oldPokemon!=null&&oldPokemon.moveTrack.length)poke.moveTrack=oldPokemon.moveTrack;
if(replaceSlot>=0){this.pokemon[replaceSlot]=poke;}else
{this.pokemon.push(poke);}
if(this.pokemon.length>this.totalPokemon||this.battle.speciesClause){

var existingTable={};
var toRemove=-1;
for(var poke1i=0;poke1i<this.pokemon.length;poke1i++){
var poke1=this.pokemon[poke1i];
if(!poke1.searchid)continue;
if(poke1.searchid in existingTable){
var poke2i=existingTable[poke1.searchid];
var poke2=this.pokemon[poke2i];
if(poke===poke1){toRemove=poke2i;}else
if(poke===poke2){toRemove=poke1i;}else
if(this.active.includes(poke1)){toRemove=poke2i;}else
if(this.active.includes(poke2)){toRemove=poke1i;}else
if(poke1.fainted&&!poke2.fainted){toRemove=poke2i;}else
{toRemove=poke1i;}
break;
}
existingTable[poke1.searchid]=poke1i;
}
if(toRemove>=0){
if(this.pokemon[toRemove].fainted){

var illusionFound=null;for(var _i10=0,_this$pokemon4=
this.pokemon;_i10<_this$pokemon4.length;_i10++){var curPoke=_this$pokemon4[_i10];
if(curPoke===poke)continue;
if(curPoke.fainted)continue;
if(this.active.includes(curPoke))continue;
if(curPoke.speciesForme==='Zoroark'||curPoke.speciesForme==='Zorua'||curPoke.ability==='Illusion'||curPoke.ability2==='Illusion'){
illusionFound=curPoke;
break;
}
}
if(!illusionFound){for(var _i12=0,_this$pokemon6=


this.pokemon;_i12<_this$pokemon6.length;_i12++){var _curPoke=_this$pokemon6[_i12];
if(_curPoke===poke)continue;
if(_curPoke.fainted)continue;
if(this.active.includes(_curPoke))continue;
illusionFound=_curPoke;
break;
}
}
if(illusionFound){
illusionFound.fainted=true;
illusionFound.hp=0;
illusionFound.status='';
}
}
this.pokemon.splice(toRemove,1);
}
}
this.battle.scene.updateSidebars();
return poke;
};_proto2.
switchIn=function switchIn(pokemon,kwArgs){var slot=arguments.length>2&&arguments[2]!==undefined?arguments[2]:pokemon.slot;
this.active[slot]=pokemon;
pokemon.slot=slot;
pokemon.clearVolatile();
pokemon.lastMove='';
this.battle.lastMove='switch-in';
var effect=Dex.getEffect(kwArgs.from);
if(['batonpass','zbatonpass','shedtail'].includes(effect.id)){pokemon.copyVolatileFrom(this.lastPokemon,effect.id==='shedtail'?'shedtail':false);}else
if(this.battle.tier.includes("Relay Race")&&!effect.id){if(this.lastPokemon&&!this.lastPokemon.fainted)pokemon.copyVolatileFrom(this.lastPokemon,false);}
this.battle.scene.animSummon(pokemon,slot);
};_proto2.
dragIn=function dragIn(pokemon){var slot=arguments.length>1&&arguments[1]!==undefined?arguments[1]:pokemon.slot;
var oldpokemon=this.active[slot];
if(oldpokemon===pokemon)return;
this.lastPokemon=oldpokemon;
if(oldpokemon){
this.battle.scene.animDragOut(oldpokemon);
oldpokemon.clearVolatile();
}
pokemon.clearVolatile();
pokemon.lastMove='';
this.battle.lastMove='switch-in';
this.active[slot]=pokemon;
pokemon.slot=slot;
this.battle.scene.animDragIn(pokemon,slot);
};_proto2.
replace=function replace(pokemon){var slot=arguments.length>1&&arguments[1]!==undefined?arguments[1]:pokemon.slot;
var oldpokemon=this.active[slot];
if(pokemon===oldpokemon)return;
this.lastPokemon=oldpokemon;
pokemon.clearVolatile();
if(oldpokemon){
pokemon.lastMove=oldpokemon.lastMove;
pokemon.hp=oldpokemon.hp;
pokemon.maxhp=oldpokemon.maxhp;
pokemon.hpcolor=oldpokemon.hpcolor;
pokemon.status=oldpokemon.status;
pokemon.copyVolatileFrom(oldpokemon,true);
pokemon.statusData=Object.assign({},oldpokemon.statusData);
if(oldpokemon.terastallized){
pokemon.terastallized=oldpokemon.terastallized;
pokemon.teraType=oldpokemon.terastallized;
oldpokemon.terastallized='';
oldpokemon.teraType='';
}

oldpokemon.fainted=false;
oldpokemon.hp=oldpokemon.maxhp;
oldpokemon.status='???';
}
this.active[slot]=pokemon;
pokemon.slot=slot;
if(oldpokemon){this.battle.scene.animUnsummon(oldpokemon,true);}
this.battle.scene.animSummon(pokemon,slot,true);
};_proto2.
switchOut=function switchOut(pokemon,kwArgs){var slot=arguments.length>2&&arguments[2]!==undefined?arguments[2]:pokemon.slot;
var effect=Dex.getEffect(kwArgs.from);
if(!['batonpass','zbatonpass','shedtail'].includes(effect.id)&&
!(this.battle.tier.includes("Relay Race")&&!effect.id)){
pokemon.clearVolatile();
}else{
pokemon.removeVolatile('transform');
pokemon.removeVolatile('formechange');
}
if(!['batonpass','zbatonpass','shedtail','teleport'].includes(effect.id)&&!(this.battle.tier.includes("Relay Race")&&!effect.id)){this.battle.log(['switchout',pokemon.ident],{from:effect.id});}
pokemon.statusData.toxicTurns=0;
if(this.battle.gen===5)pokemon.statusData.sleepTurns=0;
this.lastPokemon=pokemon;
this.active[slot]=null;
this.battle.scene.animUnsummon(pokemon);
};_proto2.
swapTo=function swapTo(pokemon,slot){
if(pokemon.slot===slot)return;
var target=this.active[slot];
var oslot=pokemon.slot;
pokemon.slot=slot;
if(target)target.slot=oslot;
this.active[slot]=pokemon;
this.active[oslot]=target;
this.battle.scene.animUnsummon(pokemon,true);
if(target)this.battle.scene.animUnsummon(target,true);
this.battle.scene.animSummon(pokemon,slot,true);
if(target)this.battle.scene.animSummon(target,oslot,true);
};_proto2.
swapWith=function swapWith(pokemon,target,kwArgs){
if(pokemon===target)return;
var oslot=pokemon.slot;
var nslot=target.slot;
pokemon.slot=nslot;
target.slot=oslot;
this.active[nslot]=pokemon;
this.active[oslot]=target;
this.battle.scene.animUnsummon(pokemon,true);
this.battle.scene.animUnsummon(target,true);
this.battle.scene.animSummon(pokemon,nslot,true);
this.battle.scene.animSummon(target,oslot,true);
};_proto2.
faint=function faint(pokemon){var slot=arguments.length>1&&arguments[1]!==undefined?arguments[1]:pokemon.slot;
pokemon.clearVolatile();
this.lastPokemon=pokemon;
this.active[slot]=null;
pokemon.fainted=true;
pokemon.hp=0;
pokemon.terastallized='';
pokemon.details=pokemon.details.replace(/, tera:[a-z]+/i,'');
pokemon.searchid=pokemon.searchid.replace(/, tera:[a-z]+/i,'');
if(pokemon.side.faintCounter<100)pokemon.side.faintCounter++;
this.battle.scene.updateNecrozmaBgm();
this.battle.scene.animFaint(pokemon);
};_proto2.
destroy=function destroy(){
this.clearPokemon();
this.battle=null;
this.foe=null;
};return Side;}();var













































































Battle=function(){
































































































































function Battle()










{var _this2=this;var options=arguments.length>0&&arguments[0]!==undefined?arguments[0]:{};this.scene=void 0;this.viewpointSwitched=false;this.stepQueue=void 0;this.preemptStepQueue=[];this.waitForAnimations=true;this.currentStep=0;this.seeking=null;this.activeMoveIsSpread=null;this.subscription=void 0;this.mute=false;this.messageFadeTime=300;this.messageShownTime=1;this.turnsSinceMoved=0;this.turn=-1;this.atQueueEnd=false;this.started=false;this.ended=false;this.isReplay=false;this.usesUpkeep=false;this.weather='';this.pseudoWeather=[];this.weatherTimeLeft=0;this.weatherMinTimeLeft=0;this.terrain='';this.terrainTimeLeft=0;this.terrainMinTimeLeft=0;this.terrainBoosted=false;this.mySide=null;this.nearSide=null;this.farSide=null;this.p1=null;this.p2=null;this.p3=null;this.p4=null;this.pokemonControlled=0;this.sides=null;this.myPokemon=null;this.myAllyPokemon=null;this.lastMove='';this.gen=8;this.dex=Dex;this.teamPreviewCount=0;this.speciesClause=false;this.tier='';this.inTeamPreview=false;this.gameNumber=0;this.bestOf=0;this.p1wins=0;this.p2wins=0;this.winnerName=undefined;this.lastGameWinnerSeat=null;this.bestOfWait=null;this.gameType='singles';this.compatMode=true;this.rated=false;this.rules={};this.isBlitz=false;this.reportExactHP=false;this.endLastTurnPending=false;this.totalTimeLeft=0;this.graceTimeLeft=0;this.kickingInactive=false;this.id='';this.roomid='';this.hardcoreMode=false;this.ignoreNicks=!!Dex.prefs('ignorenicks');this.ignoreOpponent=!!Dex.prefs('ignoreopp');this.ignoreSpects=!!Dex.prefs('ignorespects');this.debug=void 0;this.joinButtons=false;this.autoresize=void 0;this.paused=void 0;this.
























onResize=function(){
var width=$(window).width();
if(width<950||_this2.hardcoreMode){_this2.messageShownTime=500;}else
{_this2.messageShownTime=1;}
if(width&&width<640){var _this2$scene$$frame,_this2$scene$$frame2,_this2$scene$$frame3;
var scale=width/640;
(_this2$scene$$frame=_this2.scene.$frame)==null||_this2$scene$$frame.css('transform',"scale("+scale+")");
(_this2$scene$$frame2=_this2.scene.$frame)==null||_this2$scene$$frame2.css('transform-origin','top left');
(_this2$scene$$frame3=_this2.scene.$frame)==null||_this2$scene$$frame3.css('margin-bottom',540*scale-540+"px");

}else{var _this2$scene$$frame4,_this2$scene$$frame5;
(_this2$scene$$frame4=_this2.scene.$frame)==null||_this2$scene$$frame4.css('transform','none');

(_this2$scene$$frame5=_this2.scene.$frame)==null||_this2$scene$$frame5.css('margin-bottom','0');
}
};this.id=options.id||'';if(options.$frame&&options.$logFrame){this.scene=new BattleScene(this,options.$frame,options.$logFrame);}else if(!options.$frame&&!options.$logFrame){this.scene=new BattleSceneStub();}else{throw new Error("You must specify $frame and $logFrame simultaneously");}this.paused=!!options.paused;this.started=!this.paused;this.debug=!!options.debug;if(typeof options.log==='string')options.log=options.log.split('\n');this.stepQueue=options.log||[];this.subscription=options.subscription||null;this.autoresize=!!options.autoresize;this.p1=new Side(this,0);this.p2=new Side(this,1);this.sides=[this.p1,this.p2];this.p2.foe=this.p1;this.p1.foe=this.p2;this.nearSide=this.mySide=this.p1;this.farSide=this.p2;this.resetStep();if(this.autoresize){window.addEventListener('resize',this.onResize);this.onResize();}}var _proto3=Battle.prototype;_proto3.syncServerItem=function syncServerItem(poke,itemId){var _this$mySide;var list=poke.side===this.mySide?this.myPokemon:poke.side===((_this$mySide=this.mySide)==null?void 0:_this$mySide.ally)?this.myAllyPokemon:null;if(!list)return;var serverPoke=list[poke.side.pokemon.indexOf(poke)];if(serverPoke&&serverPoke.ident.slice(serverPoke.ident.indexOf(': ')+2)===poke.name)serverPoke.item=itemId;};_proto3.
subscribe=function subscribe(listener){this.subscription=listener;};_proto3.
removePseudoWeather=function removePseudoWeather(weather){
for(var i=0;i<this.pseudoWeather.length;i++){
if(this.pseudoWeather[i][0]===weather){
this.pseudoWeather.splice(i,1);
this.scene.updateWeather();
return;
}
}
};_proto3.
addPseudoWeather=function addPseudoWeather(weather,minTimeLeft,timeLeft){
this.pseudoWeather.push([weather,minTimeLeft,timeLeft]);
this.scene.updateWeather();
};_proto3.
hasPseudoWeather=function hasPseudoWeather(weather){for(var _i14=0,_this$pseudoWeather2=
this.pseudoWeather;_i14<_this$pseudoWeather2.length;_i14++){var _ref5=_this$pseudoWeather2[_i14];var pseudoWeatherName=_ref5[0];if(weather===pseudoWeatherName){return true;}}
return false;
};_proto3.
isTerrain=function isTerrain(terrain){
return this.terrain===toID(terrain);
};_proto3.
getAllActive=function getAllActive(){
var pokemonList=[];

for(var i=0;i<2;i++){
var side=this.sides[i];for(var _i16=0,_side$active2=
side.active;_i16<_side$active2.length;_i16++){var active=_side$active2[_i16];if(active&&!active.fainted){pokemonList.push(active);}}
}
return pokemonList;
};_proto3.

ngasActive=function ngasActive(){for(var _i18=0,_this$getAllActive2=
this.getAllActive();_i18<_this$getAllActive2.length;_i18++){var active=_this$getAllActive2[_i18];if((active.ability==='Neutralizing Gas'||active.ability2==='Neutralizing Gas')&&!active.volatiles['gastroacid']){return true;}}
return false;
};_proto3.
abilityActive=function abilityActive(abilities){
if(typeof abilities==='string')abilities=[abilities];
var ids=abilities.map(toID);for(var _i20=0,_this$getAllActive4=
this.getAllActive();_i20<_this$getAllActive4.length;_i20++){var active=_this$getAllActive4[_i20];
var a1=toID(active.effectiveAbility());
var a2=toID((active.effectiveAbility2==null?void 0:active.effectiveAbility2())||'');
if(ids.includes(a1)||a2&&ids.includes(a2)){return true;}
}
return false;
};_proto3.
reset=function reset(){var _this$subscription;
this.paused=true;
this.scene.pause();
this.resetStep();
(_this$subscription=this.subscription)==null||_this$subscription.call(this,'paused');
};_proto3.
resetStep=function resetStep(){

this.turn=-1;
this.started=!this.paused;
this.ended=false;
this.atQueueEnd=false;
this.weather='';
this.weatherTimeLeft=0;
this.weatherMinTimeLeft=0;
this.terrain='';
this.terrainTimeLeft=0;
this.terrainMinTimeLeft=0;
this.terrainBoosted=false;
this.pseudoWeather=[];
this.lastMove='';for(var _i22=0,_this$sides2=
this.sides;_i22<_this$sides2.length;_i22++){var side=_this$sides2[_i22];if(side)side.reset();}
this.myPokemon=null;
this.myAllyPokemon=null;

this.scene.reset();

this.activeMoveIsSpread=null;
this.currentStep=0;
this.resetTurnsSinceMoved();
this.nextStep();
};_proto3.
destroy=function destroy(){
if(this.autoresize){window.removeEventListener('resize',this.onResize);}
this.scene.destroy();
for(var i=0;i<this.sides.length;i++){
if(this.sides[i])this.sides[i].destroy();
this.sides[i]=null;
}
this.mySide=null;
this.nearSide=null;
this.farSide=null;
this.p1=null;
this.p2=null;
this.p3=null;
this.p4=null;
};_proto3.
log=function log(args,kwArgs,preempt){this.scene.log.add(args,kwArgs,preempt);};_proto3.
resetToCurrentTurn=function resetToCurrentTurn(){this.seekTurn(this.ended?Infinity:this.turn,true);};_proto3.
switchViewpoint=function switchViewpoint(){this.setViewpoint(this.viewpointSwitched?'p1':'p2');};_proto3.
setViewpoint=function setViewpoint(sideid){
if(this.mySide.sideid===sideid)return;
if(sideid.length!==2||!sideid.startsWith('p'))return;
var side=this[sideid];
if(!side)return;
this.mySide=side;
if(side.n%2===this.p1.n){
this.viewpointSwitched=false;
this.nearSide=this.p1;
this.farSide=this.p2;
}else{
this.viewpointSwitched=true;
this.nearSide=this.p2;
this.farSide=this.p1;
}
this.nearSide.isFar=false;
this.farSide.isFar=true;
if(this.sides.length>2){
this.sides[this.nearSide.n+2].isFar=false;
this.sides[this.farSide.n+2].isFar=true;
}
this.resetToCurrentTurn();
};_proto3.

start=function start(){
this.log(['start']);
this.resetTurnsSinceMoved();
};_proto3.
winner=function winner(_winner){var _this$subscription2;
this.log(['win',_winner||'']);
this.ended=true;
this.winnerName=_winner;
(_this$subscription2=this.subscription)==null||_this$subscription2.call(this,'ended');
};_proto3.
prematureEnd=function prematureEnd(){var _this$subscription3;
this.log(['message','This replay ends here.']);
this.ended=true;
(_this$subscription3=this.subscription)==null||_this$subscription3.call(this,'ended');
};_proto3.
endLastTurn=function endLastTurn(){
if(this.endLastTurnPending){
this.endLastTurnPending=false;
this.scene.updateStatbars();
}
};_proto3.
setHardcoreMode=function setHardcoreMode(mode){
this.hardcoreMode=mode;
this.scene.updateSidebars();
this.scene.updateWeather(true);
};_proto3.
setTurn=function setTurn(turnNum){
if(turnNum===this.turn+1){this.endLastTurnPending=true;}
if(this.turn&&!this.usesUpkeep)this.updateTurnCounters();
this.turn=turnNum;
this.started=true;
if(this.seeking===null)this.turnsSinceMoved++;
this.scene.incrementTurn();
if(this.seeking!==null){if(turnNum>=this.seeking){this.stopSeeking();}}else
{var _this$subscription4;(_this$subscription4=this.subscription)==null||_this$subscription4.call(this,'turn');}
};_proto3.
resetTurnsSinceMoved=function resetTurnsSinceMoved(){
this.turnsSinceMoved=0;
this.scene.updateAcceleration();
};_proto3.
changeWeather=function changeWeather(weatherName,poke,isUpkeep,ability,exactDuration){
var weather=toID(weatherName);
if(!weather||weather==='none'){weather='';}
if(isUpkeep){
if(exactDuration!==undefined){
this.weatherTimeLeft=exactDuration;
this.weatherMinTimeLeft=0;
}else if(this.weather&&this.weatherTimeLeft){
this.weatherTimeLeft--;
if(this.weatherMinTimeLeft!==0)this.weatherMinTimeLeft--;
}
if(this.seeking===null){this.scene.upkeepWeather();}
return;
}
if(weather){
if(exactDuration!==undefined){
this.weatherTimeLeft=exactDuration;
this.weatherMinTimeLeft=0;
}else{
var isExtremeWeather=weather==='deltastream'||weather==='desolateland'||weather==='primordialsea'||weather==='eclipse';
if(poke){
if(ability){this.activateAbility(poke,ability.name);}
this.weatherTimeLeft=this.gen<=5||isExtremeWeather?0:8;
this.weatherMinTimeLeft=this.gen<=5||isExtremeWeather?0:5;
}else if(isExtremeWeather){
this.weatherTimeLeft=0;
this.weatherMinTimeLeft=0;
}else{
this.weatherTimeLeft=this.gen<=3?5:8;
this.weatherMinTimeLeft=this.gen<=3?0:5;
}
}
}
this.weather=weather;
this.scene.updateWeather();
};_proto3.
changeTerrain=function changeTerrain(terrainName,poke,isUpkeep,ability,exactDuration){
var terrain=toID(terrainName);
if(!terrain||terrain==='none'){terrain='';}
if(isUpkeep){
if(exactDuration!==undefined){
this.terrainTimeLeft=exactDuration;
this.terrainMinTimeLeft=0;
}else if(this.terrain&&this.terrainTimeLeft){
this.terrainTimeLeft--;
if(this.terrainMinTimeLeft!==0)this.terrainMinTimeLeft--;
}
if(this.seeking===null){this.scene.upkeepWeather();}
return;
}
if(terrain){
if(poke&&ability){this.activateAbility(poke,ability.name);}
if(exactDuration!==undefined){
this.terrainTimeLeft=exactDuration;
this.terrainMinTimeLeft=0;
}else{
this.terrainTimeLeft=this.gen>6?8:5;
this.terrainMinTimeLeft=this.gen>6?5:0;
}
}
this.terrainBoosted=false;
this.terrain=terrain;
this.scene.updateWeather();
};_proto3.
swapSideConditions=function swapSideConditions(){
var sideConditions=['mist','lightscreen','reflect','spikes','safeguard','tailwind','toxicspikes','stealthrock','waterpledge','firepledge','grasspledge','stickyweb','auroraveil','gmaxsteelsurge','gmaxcannonade','gmaxvinelash','gmaxwildfire'];
if(this.gameType==='freeforall'){


var sides=[this.sides[0],this.sides[3],this.sides[1],this.sides[2]];
var temp={0:{},1:{},2:{},3:{}};for(var _i24=0;_i24<
sides.length;_i24++){var side=sides[_i24];
for(var id in side.sideConditions){
if(!sideConditions.includes(id))continue;
temp[side.n][id]=side.sideConditions[id];
side.removeSideCondition(id);
}
}
for(var i=0;i<4;i++){
var sourceSide=sides[i];
var sourceSideConditions=temp[sourceSide.n];
var targetSide=sides[(i+1)%4];
for(var _id in sourceSideConditions){
targetSide.sideConditions[_id]=sourceSideConditions[_id];
this.scene.addSideCondition(targetSide.n,_id);
}
}
return;
}
var side1=this.sides[0];
var side2=this.sides[1];for(var _i26=0;_i26<
sideConditions.length;_i26++){var _id2=sideConditions[_i26];
if(side1.sideConditions[_id2]&&side2.sideConditions[_id2]){var _ref6=
[side2.sideConditions[_id2],side1.sideConditions[_id2]];side1.sideConditions[_id2]=_ref6[0];side2.sideConditions[_id2]=_ref6[1];
this.scene.addSideCondition(side1.n,_id2);
this.scene.addSideCondition(side2.n,_id2);
}else if(side1.sideConditions[_id2]&&!side2.sideConditions[_id2]){
side2.sideConditions[_id2]=side1.sideConditions[_id2];
this.scene.addSideCondition(side2.n,_id2);
side1.removeSideCondition(_id2);
}else if(side2.sideConditions[_id2]&&!side1.sideConditions[_id2]){
side1.sideConditions[_id2]=side2.sideConditions[_id2];
this.scene.addSideCondition(side1.n,_id2);
side2.removeSideCondition(_id2);
}
}
};_proto3.
updateTurnCounters=function updateTurnCounters(){

var timebreakActive=this.pseudoWeather.some(function(_ref7){var name=_ref7[0];return toID(name)==='timebreak';});
if(!timebreakActive){for(var _i28=0,_this$pseudoWeather4=
this.pseudoWeather;_i28<_this$pseudoWeather4.length;_i28++){var pWeather=_this$pseudoWeather4[_i28];
if(pWeather[1])pWeather[1]--;
if(pWeather[2])pWeather[2]--;
}for(var _i30=0,_this$sides4=
this.sides;_i30<_this$sides4.length;_i30++){var side=_this$sides4[_i30];
for(var id in side.sideConditions){
var cond=side.sideConditions[id];
if(cond[2])cond[2]--;
if(cond[3])cond[3]--;
}
}
}for(var _i32=0,_ref9=[].concat(
this.nearSide.active,this.farSide.active);_i32<_ref9.length;_i32++){var poke=_ref9[_i32];
if(poke){
if(!timebreakActive&&poke.status==='tox')poke.statusData.toxicTurns++;
poke.clearTurnstatuses();
}
}
this.scene.updateWeather();
};_proto3.
useMove=function useMove(pokemon,move,target,kwArgs){
var fromeffect=Dex.getEffect(kwArgs.from);
this.activateAbility(pokemon,fromeffect);
pokemon.clearMovestatuses();



if(move.id==='triplekick'&&pokemon.sprite){
pokemon.sprite.tripleKickLastTarget=null;
pokemon.sprite.tripleKickHitCount=0;
}
if(move.id==='focuspunch'){pokemon.removeTurnstatus('focuspunch');}
this.scene.updateStatbar(pokemon);
if(fromeffect.id==='sleeptalk'){pokemon.rememberMove(move.name,0);}
var callerMoveForPressure=null;

if(fromeffect.id&&kwArgs.from.startsWith("move:")){callerMoveForPressure=fromeffect;}
if(!fromeffect.id||callerMoveForPressure||fromeffect.id==='pursuit'){
var moveName=move.name;
var pp=1;
if(this.abilityActive('Pressure')&&move.id!=='stickyweb'){
var foeTargets=[];
var moveTarget=move.pressureTarget;
if(!target&&this.gameType==='singles'&&!['self','allies','allySide','adjacentAlly','adjacentAllyOrSelf','allyTeam'].includes(moveTarget)){

foeTargets.push(pokemon.side.foe.active[0]);
}else if(['all','allAdjacent','allAdjacentFoes','foeSide'].includes(moveTarget)){for(var _i34=0,_this$getAllActive6=
this.getAllActive();_i34<_this$getAllActive6.length;_i34++){var active=_this$getAllActive6[_i34];
if(active===pokemon)continue;

if(this.gen<=4||active.side!==pokemon.side&&active.side.ally!==pokemon.side){foeTargets.push(active);}
}
}else if(target&&target.side!==pokemon.side){foeTargets.push(target);}for(var _i36=0;_i36<
foeTargets.length;_i36++){var foe=foeTargets[_i36];if(foe&&!foe.fainted&&foe.effectiveAbility()==='Pressure'){pp+=1;}}
}
if(!callerMoveForPressure){pokemon.rememberMove(moveName,pp);}else
{pokemon.rememberMove(callerMoveForPressure.name,pp-1);}
}
pokemon.lastMove=move.id;
this.lastMove=move.id;
if(move.id==='wish'||move.id==='healingwish'){pokemon.side.wisher=pokemon;}
};_proto3.
animateMove=function animateMove(pokemon,move,target,kwArgs){
this.activeMoveIsSpread=kwArgs.spread;
if(this.seeking!==null||kwArgs.still)return;
if(!target)target=pokemon.side.foe.active[0];
if(!target)target=pokemon.side.foe.missedPokemon;
if(kwArgs.miss&&target.side){target=target.side.missedPokemon;}
if(kwArgs.notarget){return;}
if(kwArgs.prepare||kwArgs.anim==='prepare'){
this.scene.runPrepareAnim(move.id,pokemon,target);
return;
}
var usedMove=kwArgs.anim?Dex.moves.get(kwArgs.anim):move;
if(!kwArgs.spread){
this.scene.runMoveAnim(usedMove.id,[pokemon,target]);
return;
}
var targets=[pokemon];
if(kwArgs.spread==='.'){targets.push(target.side.missedPokemon);}else
{for(var _i38=0,_kwArgs$spread$split2=
kwArgs.spread.split(',');_i38<_kwArgs$spread$split2.length;_i38++){var hitTarget=_kwArgs$spread$split2[_i38];
var curTarget=this.getPokemon(hitTarget+': ?');
if(!curTarget){
this.log(['error',"Invalid spread move target: \""+hitTarget+"\""]);
continue;
}
targets.push(curTarget);
}
}
this.scene.runMoveAnim(usedMove.id,targets);
};_proto3.
cantUseMove=function cantUseMove(pokemon,effect,move,kwArgs){
pokemon.clearMovestatuses();
this.scene.updateStatbar(pokemon);
if(effect.id in BattleStatusAnims){this.scene.runStatusAnim(effect.id,[pokemon]);}
this.activateAbility(pokemon,effect);
this.revealItemEffect(pokemon,effect);
if(move.id)pokemon.rememberMove(move.name,0);
switch(effect.id){
case'par':
this.scene.resultAnim(pokemon,'Paralyzed','par');
break;
case'frz':
this.scene.resultAnim(pokemon,'Frozen','frz');
break;
case'slp':
this.scene.resultAnim(pokemon,'Asleep','slp');
pokemon.statusData.sleepTurns++;
break;
case'fear':
this.scene.resultAnim(pokemon,'Afraid','fear');
pokemon.statusData.fearTurns++;
break;
case'truant':
this.scene.resultAnim(pokemon,'Loafing around','neutral');
break;
case'recharge':
this.scene.runOtherAnim('selfstatus',[pokemon]);
this.scene.resultAnim(pokemon,'Must recharge','neutral');
break;
case'focuspunch':
this.scene.resultAnim(pokemon,'Lost focus','neutral');
pokemon.removeTurnstatus('focuspunch');
break;
case'shelltrap':
this.scene.resultAnim(pokemon,'Trap failed','neutral');
pokemon.removeTurnstatus('shelltrap');
break;
case'flinch':
this.scene.resultAnim(pokemon,'Flinched','neutral');
pokemon.removeTurnstatus('focuspunch');
break;
case'attract':
this.scene.resultAnim(pokemon,'Immobilized','neutral');
break;
}
this.scene.animReset(pokemon);
};_proto3.

inferGuardActionSource=function inferGuardActionSource(poke,usedId,baseId){var _this3=this;
if(baseId===usedId)return;

var produces=function(source){var _source$guardActionUp;return baseId?
((_source$guardActionUp=source.guardActionUpgrades)==null?void 0:_source$guardActionUp[baseId])===usedId||source.guardActionConditions.some(function(c){return c.upgrades[baseId]===usedId;}):
toID(source.forcedGuardAction)===usedId;};
var known=[poke.item&&this.dex.items.get(poke.item),poke.ability&&this.dex.abilities.get(poke.ability),
poke.ability2&&this.dex.abilities.get(poke.ability2)];
if(known.some(function(source){return source&&source.exists&&produces(source);}))return;
var species=this.dex.species.get(poke.getSpeciesForme());
var speciesAbilities=Object.values(species.abilities);
var abilitiesKnown=!!poke.ability&&(!!poke.ability2||speciesAbilities.length<2);
var abilityCandidates=abilitiesKnown?[]:speciesAbilities.map(function(name){return _this3.dex.abilities.get(name);}).
filter(function(ability,i,all){return ability.exists&&produces(ability)&&all.findIndex(function(a){return a.id===ability.id;})===i;});
var itemNames=poke.item?[]:poke.side.teamsheetItems.filter(function(name){return!!name;});
if(!poke.item&&!itemNames.length)itemNames=Object.keys(window.BattleItems||{});for(var _i40=0,_poke$side$pokemon2=
poke.side.pokemon;_i40<_poke$side$pokemon2.length;_i40++){var teammate=_poke$side$pokemon2[_i40];
if(teammate===poke||!teammate.item)continue;
var teammateItemId=toID(teammate.item);
for(var i=0;i<itemNames.length;i++){
if(toID(itemNames[i])!==teammateItemId)continue;
itemNames.splice(i,1);
break;
}
}
var itemCandidates=itemNames.map(function(name){return _this3.dex.items.get(name);}).
filter(function(item,i,all){return item.exists&&produces(item)&&all.findIndex(function(it){return it.id===item.id;})===i;});
if(abilityCandidates.length+itemCandidates.length!==1)return;
if(itemCandidates.length){
poke.item=itemCandidates[0].name;
poke.revealedItem=itemCandidates[0].name;
poke.rememberTrueItem(itemCandidates[0].name);
this.scene.updateTeamBar();
return;
}
var ability=abilityCandidates[0];
var slot=speciesAbilities.findIndex(function(name){return toID(name)===ability.id;})%2===1?2:1;
poke.rememberAbility(ability.name,false,slot);
if(slot===2){poke.revealedAbility2=ability.name;}else{poke.revealedAbility=ability.name;}
};_proto3.
activateAbility=function activateAbility(pokemon,effectOrName,isNotBase){var slot=arguments.length>3&&arguments[3]!==undefined?arguments[3]:1;var isCounter=arguments.length>4?arguments[4]:undefined;
if(!pokemon||!effectOrName)return;
if(typeof effectOrName!=='string'){
if(effectOrName.effectType!=='Ability')return;
effectOrName=effectOrName.name;
}
this.scene.abilityActivateAnim(pokemon,effectOrName,isCounter);
pokemon.rememberAbility(effectOrName,isNotBase,slot);
var revealedName=Dex.abilities.get(effectOrName).name;
if(slot===2){pokemon.revealedAbility2=revealedName;}else{pokemon.revealedAbility=revealedName;}
};_proto3.
revealAbilitiesFromChain=function revealAbilitiesFromChain(poke,kwArgs){var _kwArgs$chain;
var entriesStr=(_kwArgs$chain=kwArgs.chain)==null?void 0:_kwArgs$chain.split('##')[1];
if(!entriesStr)return;for(var _i42=0,_entriesStr$split2=
entriesStr.split(';');_i42<_entriesStr$split2.length;_i42++){var entry=_entriesStr$split2[_i42];
var effectLabel=entry.split('~')[4];
if(!effectLabel)continue;
var bar=effectLabel.indexOf(':');
if(bar===-1)continue;
var tag=effectLabel.slice(0,bar);
var abilityName=effectLabel.slice(bar+1).split(':')[0];
if(!abilityName)continue;
if(tag==='ABILITY_IMMUNE'||tag==='ABILITY_QUIRK'){poke.rememberAbility(abilityName);}
}
};_proto3.

revealItemEffect=function revealItemEffect(pokemon,effect){
if(!pokemon||effect.effectType!=='Item')return;
if(pokemon.prevItem===effect.name||['eaten','popped','consumed','held up'].includes(pokemon.prevItemEffect))return;
pokemon.item=effect.name;
pokemon.rememberTrueItem(effect.name);
};_proto3.

revealItemFromMessage=function revealItemFromMessage(args,kwArgs){
if(['-damage','-heal','-status','-item','-enditem'].includes(args[0]))return;
if(kwArgs.from){this.revealItemEffect(this.getPokemon(kwArgs.of)||this.getPokemon(args[1]),Dex.getEffect(kwArgs.from));}
if(['-activate','-block','-start','-end','-fail'].includes(args[0])&&args[2]){this.revealItemEffect(this.getPokemon(args[1]),Dex.getEffect(args[2]));}
};_proto3.
runMinor=function runMinor(args,kwArgs,nextArgs,nextKwargs){
this.revealItemFromMessage(args,kwArgs);
if(nextArgs&&nextKwargs){
if(args[2]==='Sturdy'&&args[0]==='-activate'){args[2]='ability: Sturdy';}
if(['-crit','-supereffective','-resisted'].includes(args[0])||args[2]==='ability: Sturdy'){kwArgs.then='.';}



if(args[0]==='-message'&&args[1]==="It's neutrally effective"){kwArgs.then='.';}
if(args[0]==='-damage'&&!kwArgs.from&&args[1]!==nextArgs[1]&&(['-crit','-supereffective','-resisted'].includes(nextArgs[0])||nextArgs[0]==='-damage'&&!nextKwargs.from)){kwArgs.then='.';}
if(args[0]==='-damage'&&nextArgs[0]==='-damage'&&kwArgs.from&&kwArgs.from===nextKwargs.from){kwArgs.then='.';}
if(args[0]==='-heal'&&nextArgs[0]==='-heal'&&kwArgs.from&&kwArgs.from===nextKwargs.from){kwArgs.then='.';}
if(args[0]==='-ability'&&(args[2]==='Intimidate'||args[4]==='boost')){kwArgs.then='.';}
if(args[0]==='-unboost'&&nextArgs[0]==='-unboost'){kwArgs.then='.';}
if(args[0]==='-boost'&&nextArgs[0]==='-boost'){kwArgs.then='.';}
if(args[0]==='-damage'&&kwArgs.from==='Leech Seed'&&nextArgs[0]==='-heal'&&nextKwargs.silent){kwArgs.then='.';}
if(args[0]==='detailschange'&&nextArgs[0]==='-mega'){
if(this.scene.closeMessagebar()){
this.currentStep--;
return;
}
kwArgs.simult='.';
}
}
if(kwArgs.then)this.waitForAnimations=false;
if(kwArgs.simult)this.waitForAnimations='simult';
var CONSUMED=['eaten','popped','consumed','held up'];
switch(args[0]){
case'-damage':{
var poke=this.getPokemon(args[1]);
var damage=poke.healthParse(args[2],true);
if(damage===null)break;
var range=poke.getDamageRange(damage);
if(kwArgs.from){
var effect=Dex.getEffect(kwArgs.from);
var ofpoke=this.getPokemon(kwArgs.of);
this.activateAbility(ofpoke,effect);
if(effect.effectType==='Item'){
var itemPoke=ofpoke||poke;
if(itemPoke.prevItem!==effect.name&&itemPoke.stolenBerry!==effect.name&&!CONSUMED.includes(itemPoke.prevItemEffect)){
itemPoke.item=effect.name;
itemPoke.rememberTrueItem(effect.name);
}
}
switch(effect.id){
case'brn':
this.scene.runStatusAnim('brn',[poke]);
break;
case'psn':
this.scene.runStatusAnim('psn',[poke]);
break;
case'baddreams':
this.scene.runStatusAnim('cursed',[poke]);
break;
case'curse':
this.scene.runStatusAnim('cursed',[poke]);
break;
case'confusion':
this.scene.runStatusAnim('confusedselfhit',[poke]);
break;
case'leechseed':
this.scene.runOtherAnim('leech',[ofpoke,poke]);
break;
case'bind':
case'wrap':
this.scene.runOtherAnim('bound',[poke]);
break;
}
}else{
if(this.dex.moves.get(this.lastMove).category!=='Status'){poke.timesAttacked++;}
var damageinfo=''+Pokemon.getFormattedRange(range,damage[1]===100?0:1,"\u2013");
if(damage[1]!==100){
var hover=""+(damage[0]<0?"\u2212":'')+Math.abs(damage[0])+"/"+damage[1];
if(damage[1]===48){hover+=' pixels';}

damageinfo='||'+hover+'||'+damageinfo+'||';
}
args[3]=damageinfo;
}
this.scene.damageAnim(poke,Pokemon.getFormattedRange(range,0,' to '));
this.log(args,kwArgs);
break;
}
case'-heal':{
var _poke=this.getPokemon(args[1],Dex.getEffect(kwArgs.from).id==='revivalblessing');
var _damage=_poke.healthParse(args[2],true,true);
if(_damage===null)break;
var _range=_poke.getDamageRange(_damage);
if(kwArgs.from){
var _effect=Dex.getEffect(kwArgs.from);
var _ofpoke=this.getPokemon(kwArgs.of);
this.activateAbility(_ofpoke||_poke,_effect);
if(_effect.effectType==='Item'&&!CONSUMED.includes(_poke.prevItemEffect)){
if(_poke.prevItem!==_effect.name&&_poke.stolenBerry!==_effect.name){_poke.item=_effect.name;_poke.rememberTrueItem(_effect.name);}
}
switch(_effect.id){
case'lunardance':for(var _i44=0,_poke$moveTrack2=
_poke.moveTrack;_i44<_poke$moveTrack2.length;_i44++){var trackedMove=_poke$moveTrack2[_i44];trackedMove[1]=0;}

case'healingwish':
this.lastMove='healing-wish';
this.scene.runResidualAnim('healingwish',_poke);
_poke.side.wisher=null;
_poke.statusData.sleepTurns=0;
_poke.statusData.toxicTurns=0;
break;
case'wish':
this.scene.runResidualAnim('wish',_poke);
break;
case'revivalblessing':
this.scene.runResidualAnim('wish',_poke);
var _this$parsePokemonId=this.parsePokemonId(args[1]),siden=_this$parsePokemonId.siden;
var side=this.sides[siden];
_poke.fainted=false;
_poke.status='';
this.scene.updateSidebars();
break;
}
}
this.scene.runOtherAnim('heal',[_poke]);
this.scene.healAnim(_poke,Pokemon.getFormattedRange(_range,0,' to '));
this.log(args,kwArgs);
break;
}
case'-sethp':{
for(var k=0;k<2;k++){
var cpoke=this.getPokemon(args[1+2*k]);
if(cpoke){
var _damage2=cpoke.healthParse(args[2+2*k]);
var _range2=cpoke.getDamageRange(_damage2);
var formattedRange=Pokemon.getFormattedRange(_range2,0,' to ');
var diff=_damage2[0];
if(diff>0){this.scene.healAnim(cpoke,formattedRange);}else
{this.scene.damageAnim(cpoke,formattedRange);}
}
}
this.log(args,kwArgs);
break;
}
case'-boost':{
var _poke2=this.getPokemon(args[1]);
var stat=args[2];
if(this.gen===1&&stat==='spd')break;
if(this.gen===1&&stat==='spa')stat='spc';
var amount=parseInt(args[3],10);
if(amount===0){
this.scene.resultAnim(_poke2,'already '+_poke2.getBoost(stat),'neutral');
this.log(args,kwArgs);
break;
}
if(!_poke2.boosts[stat]){_poke2.boosts[stat]=0;}
_poke2.boosts[stat]+=amount;
if(!kwArgs.silent&&kwArgs.from){
var _effect2=Dex.getEffect(kwArgs.from);
var _ofpoke2=this.getPokemon(kwArgs.of);
if(!(_effect2.id==='weakarmor'&&stat==='spe')){this.activateAbility(_ofpoke2||_poke2,_effect2);}
}
this.scene.resultAnim(_poke2,_poke2.getBoost(stat),'good');
this.log(args,kwArgs);
break;
}
case'-unboost':{
var _poke3=this.getPokemon(args[1]);
var _stat=args[2];
if(this.gen===1&&_stat==='spd')break;
if(this.gen===1&&_stat==='spa')_stat='spc';
var _amount=parseInt(args[3],10);
if(_amount===0){
this.scene.resultAnim(_poke3,'already '+_poke3.getBoost(_stat),'neutral');
this.log(args,kwArgs);
break;
}
if(!_poke3.boosts[_stat]){_poke3.boosts[_stat]=0;}
_poke3.boosts[_stat]-=_amount;
if(!kwArgs.silent&&kwArgs.from){
var _effect3=Dex.getEffect(kwArgs.from);
var _ofpoke3=this.getPokemon(kwArgs.of);
this.activateAbility(_ofpoke3||_poke3,_effect3);
}
this.scene.resultAnim(_poke3,_poke3.getBoost(_stat),'bad');
this.log(args,kwArgs);
break;
}
case'-setboost':{
var _poke4=this.getPokemon(args[1]);
var _stat2=args[2];
var _amount2=parseInt(args[3],10);
_poke4.boosts[_stat2]=_amount2;
this.scene.resultAnim(_poke4,_poke4.getBoost(_stat2),_amount2>0?'good':'bad');
this.log(args,kwArgs);
break;
}
case'-swapboost':{
var _poke5=this.getPokemon(args[1]);
var poke2=this.getPokemon(args[2]);
var stats=args[3]?args[3].split(', '):['atk','def','spa','spd','spe','accuracy','evasion'];for(var _i46=0;_i46<
stats.length;_i46++){var _stat3=stats[_i46];
var tmp=_poke5.boosts[_stat3];
_poke5.boosts[_stat3]=poke2.boosts[_stat3];
if(!_poke5.boosts[_stat3])delete _poke5.boosts[_stat3];
poke2.boosts[_stat3]=tmp;
if(!poke2.boosts[_stat3])delete poke2.boosts[_stat3];
}
this.scene.resultAnim(_poke5,'Stats swapped','neutral');
this.scene.resultAnim(poke2,'Stats swapped','neutral');
this.log(args,kwArgs);
break;
}
case'-clearpositiveboost':{
var _poke6=this.getPokemon(args[1]);
var _ofpoke4=this.getPokemon(args[2]);
var _effect4=Dex.getEffect(args[3]);
for(var _stat4 in _poke6.boosts){if(_poke6.boosts[_stat4]>0)delete _poke6.boosts[_stat4];}
this.scene.resultAnim(_poke6,'Boosts lost','bad');
if(_effect4.id){
switch(_effect4.id){
case'spectralthief':

this.scene.runOtherAnim('spectralthiefboost',[_ofpoke4,_poke6]);
break;
}
}
this.log(args,kwArgs);
break;
}
case'-clearnegativeboost':{
var _poke7=this.getPokemon(args[1]);
for(var _stat5 in _poke7.boosts){if(_poke7.boosts[_stat5]<0)delete _poke7.boosts[_stat5];}
this.scene.resultAnim(_poke7,'Restored','good');
this.log(args,kwArgs);
break;
}
case'-copyboost':{
var _poke8=this.getPokemon(args[1]);
var frompoke=this.getPokemon(args[2]);
if(!kwArgs.silent&&kwArgs.from){
var _effect5=Dex.getEffect(kwArgs.from);
this.activateAbility(_poke8,_effect5);
}
var _stats=args[3]?args[3].split(', '):['atk','def','spa','spd','spe','accuracy','evasion'];for(var _i48=0;_i48<
_stats.length;_i48++){var _stat6=_stats[_i48];
_poke8.boosts[_stat6]=frompoke.boosts[_stat6];
if(!_poke8.boosts[_stat6])delete _poke8.boosts[_stat6];
}
if(this.gen>=6){
var volatilesToCopy=['focusenergy','gmaxchistrike','laserfocus'];for(var _i50=0;_i50<
volatilesToCopy.length;_i50++){var volatile=volatilesToCopy[_i50];
if(frompoke.volatiles[volatile]){_poke8.addVolatile(volatile);}else
{_poke8.removeVolatile(volatile);}
}
}
this.scene.resultAnim(_poke8,'Stats copied','neutral');
this.log(args,kwArgs);
break;
}
case'-clearboost':{
var _poke9=this.getPokemon(args[1]);
_poke9.boosts={};
if(!kwArgs.silent&&kwArgs.from){
var _effect6=Dex.getEffect(kwArgs.from);
var _ofpoke5=this.getPokemon(kwArgs.of);
this.activateAbility(_ofpoke5||_poke9,_effect6);
}
this.scene.resultAnim(_poke9,'Stats reset','neutral');
this.log(args,kwArgs);
break;
}
case'-invertboost':{
var _poke10=this.getPokemon(args[1]);
for(var _stat7 in _poke10.boosts){_poke10.boosts[_stat7]=-_poke10.boosts[_stat7];}
this.scene.resultAnim(_poke10,'Stats inverted','neutral');
this.log(args,kwArgs);
break;
}
case'-clearallboost':{
var timeOffset=this.scene.timeOffset;for(var _i52=0,_this$getAllActive8=
this.getAllActive();_i52<_this$getAllActive8.length;_i52++){var active=_this$getAllActive8[_i52];
active.boosts={};
this.scene.timeOffset=timeOffset;
this.scene.resultAnim(active,'Stats reset','neutral');
}
this.log(args,kwArgs);
break;
}
case'-crit':{
var _poke11=this.getPokemon(args[1]);
if(_poke11)this.scene.resultAnim(_poke11,'Critical hit','bad');
if(this.activeMoveIsSpread)kwArgs.spread='.';
this.log(args,kwArgs);
break;
}
case'-supereffective':{
var _poke12=this.getPokemon(args[1]);
if(_poke12){
this.scene.resultAnim(_poke12,'Weak','bad');
if(Dex.afdMode===true){this.scene.runOtherAnim('hitmark',[_poke12]);}
this.revealAbilitiesFromChain(_poke12,kwArgs);
}
if(this.activeMoveIsSpread)kwArgs.spread='.';
this.log(args,kwArgs);
break;
}
case'-resisted':{
var _poke13=this.getPokemon(args[1]);
if(_poke13){
var isActuallyImmune=args[2]==="It's immune..."||args[2]==="It doesn't affect [POKEMON]...";
this.scene.resultAnim(_poke13,isActuallyImmune?'Immune':'Resist','neutral');
this.revealAbilitiesFromChain(_poke13,kwArgs);
}
if(kwArgs.from&&_poke13){this.activateAbility(this.getPokemon(kwArgs.of)||_poke13,Dex.getEffect(kwArgs.from));}
if(this.activeMoveIsSpread)kwArgs.spread='.';
this.log(args,kwArgs);
break;
}
case'-immune':{
var _poke14=this.getPokemon(args[1]);
var fromeffect=Dex.getEffect(kwArgs.from);
this.activateAbility(this.getPokemon(kwArgs.of)||_poke14,fromeffect);
this.log(args,kwArgs);
this.scene.resultAnim(_poke14,'Immune','neutral');
break;
}
case'-guardactioncd':{
var _poke15=this.getPokemon(args[1]);
if(_poke15){
_poke15.guardActionCur=parseInt(args[2],10)||0;
_poke15.guardActionMax=parseInt(args[3],10)||0;
if(args[4])_poke15.guardActionMoveId=toID(args[4]);
if(args[5])_poke15.guardActionBaseId=toID(args[5]);
if(args[4])this.inferGuardActionSource(_poke15,toID(args[4]),toID(args[5]));
}
break;
}
case'-webarmorcd':{
var _poke16=this.getPokemon(args[1]);
if(_poke16){
_poke16.webArmorCur=parseInt(args[2],10)||0;
_poke16.webArmorMax=parseInt(args[3],10)||0;
}
break;
}
case'-dreamerdream':{
var _poke17=this.getPokemon(args[1]);
if(_poke17){_poke17.dreamerSpecies=args[2]?args[2].split(','):[];}
break;
}
case'-belchitem':{
var _poke18=this.getPokemon(args[1]);
if(_poke18)_poke18.lastEatenBerry=Dex.items.get(args[2]).name;
break;
}
case'-itemcharge':{
var _poke19=this.getPokemon(args[1]);
if(_poke19){
_poke19.itemCharge=args[2]==='1'?true:args[2]==='0'?false:null;
var info={};for(var _i54=0,_split2=
(args[3]||'').split(',');_i54<_split2.length;_i54++){var part=_split2[_i54];
var key=part.slice(0,part.indexOf(':'));
var value=part.slice(part.indexOf(':')+1);
if(key==='env')info.cause=value;else
if(key==='hit')info.turns=parseInt(value,10);else
if(key==='count'){var _value$split=value.split('/'),count=_value$split[0],max=_value$split[1];info.count=parseInt(count,10);info.max=parseInt(max,10);}
}
_poke19.itemChargeInfo=info.cause||info.turns||info.max?info:null;
}
break;
}
case'-abilitycharge':{
var _poke20=this.getPokemon(args[1]);
if(_poke20){
_poke20.abilityCharge=args[2]&&args[2]!=='-'?args[2]:null;
var _count;
var _max;for(var _i56=0,_split4=
(args[3]||'').split(',');_i56<_split4.length;_i56++){var _part=_split4[_i56];
var _key3=_part.slice(0,_part.indexOf(':'));
var _value=_part.slice(_part.indexOf(':')+1);
if(_key3==='count'){var _value$split2=_value.split('/'),c=_value$split2[0],m=_value$split2[1];_count=parseInt(c,10);_max=parseInt(m,10);}
}
_poke20.abilityChargeInfo=_poke20.abilityCharge&&_max?{count:_count,max:_max}:null;
}
break;
}
case'-heightweight':{
var _poke21=this.getPokemon(args[1]);
if(_poke21){
var heightm=Number(args[2])/100;
var weightkg=Number(args[3])/10;
_poke21.currentHeightm=heightm;
_poke21.currentWeightkg=weightkg;
_poke21.sizeTier=args[4]||'M';
this.scene.updateHeightScale(_poke21);
}
break;
}
case'-miss':{
var target=this.getPokemon(args[2]);
if(target){this.scene.resultAnim(target,'Missed','neutral');}
this.log(args,kwArgs);
break;
}
case'-fail':{
var _poke22=this.getPokemon(args[1]);
var _effect7=Dex.getEffect(args[2]);
var _fromeffect=Dex.getEffect(kwArgs.from);
var _ofpoke6=this.getPokemon(kwArgs.of);
if(_fromeffect.id==='clearamulet'){_ofpoke6.item='Clear Amulet';_ofpoke6.rememberTrueItem('Clear Amulet');}else
{this.activateAbility(_ofpoke6||_poke22,_fromeffect);}
switch(_effect7.id){
case'brn':
this.scene.resultAnim(_poke22,'Already burned','neutral');
break;
case'tox':
case'psn':
this.scene.resultAnim(_poke22,'Already poisoned','neutral');
break;
case'slp':
if(_fromeffect.id==='uproar'){this.scene.resultAnim(_poke22,'Failed','neutral');}else
{this.scene.resultAnim(_poke22,'Already asleep','neutral');}
break;
case'par':
this.scene.resultAnim(_poke22,'Already paralyzed','neutral');
break;
case'frz':
this.scene.resultAnim(_poke22,'Already frozen','neutral');
break;
case'unboost':
this.scene.resultAnim(_poke22,'Stat drop blocked','neutral');
break;
default:
if(_poke22){this.scene.resultAnim(_poke22,'Failed','neutral');}
break;
}
this.scene.animReset(_poke22);
this.log(args,kwArgs);
break;
}
case'-block':{
var _poke23=this.getPokemon(args[1]);
var _ofpoke7=this.getPokemon(kwArgs.of);
var _effect8=Dex.getEffect(args[2]);
this.activateAbility(_ofpoke7||_poke23,_effect8);
switch(_effect8.id){
case'quickguard':
_poke23.addTurnstatus('quickguard');
this.scene.resultAnim(_poke23,'Quick Guard','good');
break;
case'wideguard':
_poke23.addTurnstatus('wideguard');
this.scene.resultAnim(_poke23,'Wide Guard','good');
break;
case'craftyshield':
_poke23.addTurnstatus('craftyshield');
this.scene.resultAnim(_poke23,'Crafty Shield','good');
break;
case'protect':
_poke23.addTurnstatus('protect');
this.scene.resultAnim(_poke23,'Protected','good');
break;
case'safetygoggles':
_poke23.item='Safety Goggles';
_poke23.rememberTrueItem('Safety Goggles');
break;
case'protectivepads':
_poke23.item='Protective Pads';
_poke23.rememberTrueItem('Protective Pads');
break;
case'abilityshield':
_poke23.item='Ability Shield';
_poke23.rememberTrueItem('Ability Shield');
break;
}
this.log(args,kwArgs);
break;
}
case'-center':case'-notarget':case'-ohko':
case'-combine':case'-hitcount':case'-waiting':case'-zbroken':{
this.log(args,kwArgs);
break;
}
case'-zpower':{
var _poke24=this.getPokemon(args[1]);
this.scene.runOtherAnim('zpower',[_poke24]);
this.log(args,kwArgs);
break;
}
case'-prepare':{
var _poke25=this.getPokemon(args[1]);
var moveid=toID(args[2]);
var _target=this.getPokemon(args[3])||_poke25.side.foe.active[0]||_poke25;
if(moveid==='holddown'){_poke25.holdDownTarget=_target;}
this.scene.runPrepareAnim(moveid,_poke25,_target);
this.log(args,kwArgs);
break;
}
case'-mustrecharge':{
var _poke26=this.getPokemon(args[1]);
_poke26.addMovestatus('mustrecharge');
this.scene.updateStatbar(_poke26);
break;
}
case'-status':{
var _poke27=this.getPokemon(args[1]);
var _effect9=Dex.getEffect(kwArgs.from);
var _ofpoke8=this.getPokemon(kwArgs.of)||_poke27;
_poke27.status=args[2];
if(_poke27.status==='aura'&&kwArgs.time){_poke27.auraTime=Number(kwArgs.time)||0;}
this.activateAbility(_ofpoke8||_poke27,_effect9);
if(_effect9.effectType==='Item'){_ofpoke8.item=_effect9.name;_ofpoke8.rememberTrueItem(_effect9.name);}
switch(args[2]){
case'brn':
this.scene.resultAnim(_poke27,'Burned','brn');
this.scene.runStatusAnim('brn',[_poke27]);
break;
case'tox':
this.scene.resultAnim(_poke27,'Toxic poison','psn');
this.scene.runStatusAnim('psn',[_poke27]);
_poke27.statusData.toxicTurns=_effect9.name==="Toxic Orb"?-1:0;
break;
case'psn':
this.scene.resultAnim(_poke27,'Poisoned','psn');
this.scene.runStatusAnim('psn',[_poke27]);
break;
case'slp':
this.scene.resultAnim(_poke27,'Asleep','slp');
if(_effect9.id==='rest'){_poke27.statusData.sleepTurns=0;}
break;
case'par':
this.scene.resultAnim(_poke27,'Paralyzed','par');
this.scene.runStatusAnim('par',[_poke27]);
break;
case'frz':
this.scene.resultAnim(_poke27,'Frozen','frz');
this.scene.runStatusAnim('frz',[_poke27]);
break;
default:
this.scene.updateStatbar(_poke27);
break;
}
this.log(args,kwArgs);
break;
}
case'-curestatus':{
var _poke28=this.getPokemon(args[1]);
var _effect10=Dex.getEffect(kwArgs.from);
if(_effect10.id){
switch(_effect10.id){
case'flamewheel':
case'flareblitz':
case'fusionflare':
case'sacredfire':
case'scald':
case'steameruption':
kwArgs.thaw='.';
break;
}
}
if(_poke28){
_poke28.status='';

if(args[2]==='aura'){
_poke28.auraTime=0;
_poke28.auraStartTurn=0;
_poke28.auraDuration=0;
}
switch(args[2]){
case'brn':
this.scene.resultAnim(_poke28,'Burn cured','good');
break;
case'tox':
case'psn':
_poke28.statusData.toxicTurns=0;
this.scene.resultAnim(_poke28,'Poison cured','good');
break;
case'slp':
this.scene.resultAnim(_poke28,'Woke up','good');
_poke28.statusData.sleepTurns=0;
break;
case'par':
this.scene.resultAnim(_poke28,'Paralysis cured','good');
break;
case'frz':
this.scene.resultAnim(_poke28,'Thawed','good');
break;
default:
_poke28.removeVolatile('confusion');
this.scene.resultAnim(_poke28,'Cured','good');
}
}
this.log(args,kwArgs);
break;
}
case'-cureteam':{
var _poke29=this.getPokemon(args[1]);for(var _i58=0,_poke29$side$pokemon2=
_poke29.side.pokemon;_i58<_poke29$side$pokemon2.length;_i58++){var _target2=_poke29$side$pokemon2[_i58];
_target2.status='';
this.scene.updateStatbarIfExists(_target2);
}
this.scene.resultAnim(_poke29,'Team Cured','good');
this.log(args,kwArgs);
break;
}
case'-weapon':{
var _poke30=this.getPokemon(args[1]);
if(!_poke30)break;
var durabilityText=args[2]||'';
if(!durabilityText)break;
var _durabilityText$split=durabilityText.split('|'),durabilityPart=_durabilityText$split[0],recoverPart=_durabilityText$split[1];
var _durabilityPart$split=durabilityPart.split('/'),currentText=_durabilityPart$split[0],maxText=_durabilityPart$split[1];
_poke30.weaponDurability=parseInt(currentText||'0',10)||0;
_poke30.maxWeaponDurability=parseInt(maxText||'0',10)||0;
_poke30.weaponRecoveryLeft=0;
if(recoverPart!=null&&recoverPart.startsWith('[recover]')){_poke30.weaponRecoveryLeft=parseInt(recoverPart.slice(9),10)||0;}
this.scene.updateStatbar(_poke30);
break;
}
case'-lightcharge':{
var _poke31=this.getPokemon(args[1]);
if(!_poke31)break;
var _split5=(args[2]||'').split('/'),_currentText=_split5[0],_maxText=_split5[1];
_poke31.lightCharge=parseInt(_currentText||'0',10)||0;
_poke31.maxLightCharge=parseInt(_maxText||'3',10)||3;
this.scene.updateStatbarIfExists(_poke31);
break;
}
case'-dragoncheer':{
var _poke32=this.getPokemon(args[1]);
if(!_poke32)break;
var _split6=(args[2]||'').split('/'),_currentText2=_split6[0],_maxText2=_split6[1];
_poke32.dragonCheer=parseInt(_currentText2||'0',10)||0;
_poke32.maxDragonCheer=parseInt(_maxText2||'3',10)||3;
this.scene.updateStatbarIfExists(_poke32);
break;
}
case'-seedgift':{
var _poke33=this.getPokemon(args[1]);
if(!_poke33)break;
var _split7=(args[2]||'').split('/'),_currentText3=_split7[0],_maxText3=_split7[1];
_poke33.seedGiftCharges=parseInt(_currentText3||'0',10)||0;
_poke33.maxSeedGiftCharges=parseInt(_maxText3||'6',10)||6;
this.scene.updateStatbarIfExists(_poke33);
break;
}
case'-stockpile':{
var _poke34=this.getPokemon(args[1]);
if(!_poke34)break;
var _split8=(args[2]||'').split('/'),_currentText4=_split8[0],_maxText4=_split8[1];
_poke34.stockpile=parseInt(_currentText4||'0',10)||0;
_poke34.maxStockpile=parseInt(_maxText4||'6',10)||6;
this.scene.updateStatbarIfExists(_poke34);
break;
}
case'-toxicterrainbuildup':{
var _poke35=this.getPokemon(args[1]);
if(!_poke35)break;
var _split9=(args[2]||'').split('/'),_currentText5=_split9[0],_maxText5=_split9[1];
_poke35.toxicTerrainBuildup=parseInt(_currentText5||'0',10)||0;
_poke35.toxicTerrainThreshold=parseInt(_maxText5||'3',10)||3;
break;
}
case'-terashell':{
var _poke36=this.getPokemon(args[1]);
if(_poke36){_poke36.teraShellUsed=args[2]?args[2].split(','):[];}
break;
}
case'-item':{
var _poke37=this.getPokemon(args[1]);
var item=Dex.items.get(args[2]);
var _effect11=Dex.getEffect(kwArgs.from);
var _ofpoke9=this.getPokemon(kwArgs.of);
if(!_poke37){
if(_effect11.id==='frisk'){
var possibleTargets=_ofpoke9.side.foe.active.filter(function(p){return p!==null;});
if(possibleTargets.length===1){_poke37=possibleTargets[0];}else
{
this.activateAbility(_ofpoke9,"Frisk");
this.log(args,kwArgs);
break;
}
}else{throw new Error('No Pokemon in -item message');}
}
_poke37.item=item.name;
_poke37.revealedItem=item.name;
_poke37.itemEffect='';
this.syncServerItem(_poke37,item.id);
_poke37.removeVolatile('airballoon');
if(item.id==='airballoon')_poke37.addVolatile('airballoon');
if(!_effect11.id||['frisk','recycle','harvest'].includes(_effect11.id)){_poke37.rememberTrueItem(item.name);}
if(_effect11.id){
switch(_effect11.id){
case'pickup':
this.activateAbility(_poke37,"Pickup");

case'recycle':
_poke37.itemEffect='found';
this.scene.resultAnim(_poke37,item.name,'neutral');
break;
case'frisk':
this.activateAbility(_ofpoke9,"Frisk");
if(_poke37&&_poke37!==_ofpoke9){
_poke37.itemEffect='frisked';
this.scene.resultAnim(_poke37,item.name,'neutral');
}
break;
case'magician':
case'pickpocket':
this.activateAbility(_poke37,_effect11.name);

case'thief':
case'covet':
_ofpoke9.item='';
_ofpoke9.itemEffect='';
_ofpoke9.prevItem=item.name;
_ofpoke9.prevItemEffect='stolen';
_ofpoke9.addVolatile('itemremoved');
_ofpoke9.rememberTrueItem(item.name);
_poke37.itemEffect='stolen';
this.scene.resultAnim(_poke37,item.name,'neutral');
this.scene.resultAnim(_ofpoke9,'Item Stolen','bad');
break;
case'harvest':
_poke37.itemEffect='harvested';
this.activateAbility(_poke37,"Harvest");
this.scene.resultAnim(_poke37,item.name,'neutral');
break;
case'bestow':
_poke37.itemEffect='bestowed';
this.scene.resultAnim(_poke37,item.name,'neutral');
break;
case'switcheroo':
case'trick':
_poke37.itemEffect='tricked';

default:
break;
}
}else{
switch(item.id){
case'airballoon':
this.scene.resultAnim(_poke37,'Balloon','good');
break;
}
}
this.log(args,kwArgs);
break;
}
case'-enditem':{
var _poke38=this.getPokemon(args[1]);
var _item=Dex.items.get(args[2]);
var _effect12=Dex.getEffect(kwArgs.from);
_poke38.rememberTrueItem(_item.name);
if(this.gen>4||_effect12.id!=='knockoff'){
_poke38.item='';
_poke38.revealedItem='';
_poke38.itemEffect='';
_poke38.prevItem=_item.name;
_poke38.prevItemEffect='';
this.syncServerItem(_poke38,'');
}
_poke38.removeVolatile('airballoon');
_poke38.addVolatile('itemremoved');
if(kwArgs.eat){
_poke38.prevItemEffect='eaten';
this.scene.runOtherAnim('consume',[_poke38]);
this.lastMove=_item.id;
}else if(kwArgs.broken){
_poke38.prevItemEffect='broken';
}else if(kwArgs.weaken){
_poke38.prevItemEffect='eaten';
this.lastMove=_item.id;
}else if(_effect12.id){
switch(_effect12.id){
case'fling':
_poke38.prevItemEffect='flung';
break;
case'knockoff':
if(this.gen<=4){_poke38.itemEffect='knocked off';}else
{_poke38.prevItemEffect='knocked off';}
this.scene.runOtherAnim('itemoff',[_poke38]);
this.scene.resultAnim(_poke38,'Item knocked off','neutral');
break;
case'stealeat':{
_poke38.prevItemEffect='stolen';
var thief=this.getPokemon(kwArgs.of);
if(thief){
thief.stolenBerry=_item.name;
if(kwArgs.item){
var heldItem=Dex.items.get(kwArgs.item);
thief.item=heldItem.name;
thief.revealedItem=heldItem.name;
thief.rememberTrueItem(heldItem.name);
thief.flyItem=_item.name;
}
}
break;
}
case'gem':
_poke38.prevItemEffect='consumed';
break;
case'incinerate':
_poke38.prevItemEffect='incinerated';
break;
}
}else{
switch(_item.id){
case'airballoon':
_poke38.prevItemEffect='popped';
_poke38.removeVolatile('airballoon');
this.scene.resultAnim(_poke38,'Balloon popped','neutral');
break;
case'focussash':
_poke38.prevItemEffect='consumed';
this.scene.resultAnim(_poke38,'Sash','neutral');
break;
case'focusband':
this.scene.resultAnim(_poke38,'Focus Band','neutral');
break;
case'redcard':
_poke38.prevItemEffect='held up';
break;
default:
_poke38.prevItemEffect='consumed';
break;
}
}
this.log(args,kwArgs);
break;
}
case'-ability':{
var _poke39=this.getPokemon(args[1]);
var ability=Dex.abilities.get(args[2]);
var oldAbility=Dex.abilities.get(args[3]);
var _effect13=Dex.getEffect(kwArgs.from);
var isCounterAbility=_effect13.effectType==='Ability';
var _ofpoke10=this.getPokemon(kwArgs.of);
var slot=kwArgs.slot==='2'?2:1;

if(_effect13.id==='aura')slot=2;
if(_effect13.id==='mummy'||_effect13.id==='lingeringaroma'||_effect13.id==='wanderingspirit')slot=1;

if(!kwArgs.slot){
var oldId=toID(oldAbility.name);
var a2=toID(_poke39.ability2||'');
var b2=toID(_poke39.baseAbility2||'');
if(oldId&&(oldId===a2||oldId===b2))slot=2;
}

if(_effect13.id==='trace'||_effect13.id==='powerofalchemy'||_effect13.id==='receiver'){
var effId=toID(_effect13.id);
var s2=toID(_poke39.ability2||_poke39.baseAbility2||'');
slot=s2===effId?2:1;
}
_poke39.rememberAbility(ability.name,_effect13.id&&!kwArgs.fail,slot);
if(kwArgs.silent){}else
if(oldAbility.id){
this.activateAbility(_poke39,oldAbility.name,undefined,slot);
this.scene.wait(500);
this.activateAbility(_poke39,ability.name,true,slot);
_ofpoke10==null||_ofpoke10.rememberAbility(ability.name,undefined,slot);
}else if(_effect13.id){
switch(_effect13.id){
case'desolateland':
case'primordialsea':
case'deltastream':
if(kwArgs.fail){this.activateAbility(_poke39,ability.name,undefined,slot);;}
break;
default:
this.activateAbility(_poke39,ability.name,undefined,slot);;
break;
}
}else{this.activateAbility(_poke39,ability.name,undefined,slot);;}
this.scene.updateWeather();
this.log(args,kwArgs);
break;
}
case'-endability':{

var _poke40=this.getPokemon(args[1]);
var _ability=Dex.abilities.get(args[2]);
_poke40.ability='(suppressed)';
_poke40.ability2='(suppressed)';
if(_ability.id){
if(!_poke40.baseAbility)_poke40.baseAbility=_ability.name;
if(!_poke40.baseAbility2)_poke40.baseAbility2=_ability.name;
}
this.log(args,kwArgs);
break;
}
case'detailschange':{
var _poke41=this.getPokemon(args[1]);
_poke41.removeVolatile('formechange');
_poke41.removeVolatile('typeadd');
_poke41.removeVolatile('typechange');
var newSpeciesForme=args[2];
var commaIndex=newSpeciesForme.indexOf(',');
if(commaIndex!==-1){
var level=newSpeciesForme.substr(commaIndex+1).trim();
if(level.startsWith('L')){_poke41.level=parseInt(level.substr(1),10);}
newSpeciesForme=args[2].substr(0,commaIndex);
}
var species=this.dex.species.get(newSpeciesForme);
if(nextArgs){
if(nextArgs[0]==='-mega'){species=this.dex.species.get(this.dex.items.get(nextArgs[3]).megaStone);}else
if(nextArgs[0]==='-primal'&&nextArgs.length>2){
if(nextArgs[2]==='Red Orb')species=this.dex.species.get('Groudon-Primal');
if(nextArgs[2]==='Blue Orb')species=this.dex.species.get('Kyogre-Primal');
}
}
_poke41.speciesForme=newSpeciesForme;
_poke41.ability=_poke41.baseAbility=species.abilities?species.abilities['0']:'';
_poke41.details=args[2];
_poke41.searchid=args[1].substr(0,2)+args[1].substr(args[1].indexOf(':'))+'|'+args[2];
this.scene.animTransform(_poke41,true,true);
this.scene.updateNecrozmaBgm();
this.log(args,kwArgs);
break;
}
case'-transform':{
var _poke42=this.getPokemon(args[1]);
var tpoke=this.getPokemon(args[2]);
var _effect14=Dex.getEffect(kwArgs.from);
if(_poke42===tpoke)throw new Error("Transforming into self");
if(!kwArgs.silent){this.activateAbility(_poke42,_effect14);}
_poke42.boosts=Object.assign({},tpoke.boosts);
_poke42.copyTypesFrom(tpoke,true);
_poke42.ability=tpoke.ability;
_poke42.timesAttacked=tpoke.timesAttacked;
var targetForme=tpoke.volatiles.formechange;
var speciesForme=targetForme&&!targetForme[1].endsWith('-Gmax')?targetForme[1]:tpoke.speciesForme;
var pokemon=tpoke;
var shiny=tpoke.shiny;
var appearance=tpoke.appearance;
var gender=tpoke.gender;
var _level=tpoke.level;
_poke42.addVolatile('transform',pokemon,shiny,gender,_level,appearance);
_poke42.addVolatile('formechange',speciesForme);for(var _i60=0,_tpoke$moveTrack2=
tpoke.moveTrack;_i60<_tpoke$moveTrack2.length;_i60++){var _trackedMove=_tpoke$moveTrack2[_i60];_poke42.rememberMove(_trackedMove[0],0);}
this.scene.animTransform(_poke42);
this.scene.resultAnim(_poke42,'Transformed','good');
this.log(['-transform',args[1],args[2],tpoke.speciesForme],kwArgs);
break;
}







case'-formechange':{
var _poke43=this.getPokemon(args[1]);
var _species=Dex.species.get(args[2]);
var _fromeffect2=Dex.getEffect(kwArgs.from);
if(!_poke43.getSpeciesForme().endsWith('-Gmax')&&!_species.name.endsWith('-Gmax')){
_poke43.removeVolatile('typeadd');
_poke43.removeVolatile('typechange');
if(this.gen>=6)_poke43.removeVolatile('autotomize');
}

if(!kwArgs.silent){this.activateAbility(_poke43,_fromeffect2);}
_poke43.addVolatile('formechange',_species.name);
this.scene.animTransform(_poke43,true);
this.scene.updateNecrozmaBgm();
this.log(args,kwArgs);
break;
}
case'-mega':{
var _poke44=this.getPokemon(args[1]);
var _item2=Dex.items.get(args[3]);
if(args[3]){_poke44.item=_item2.name;_poke44.rememberTrueItem(_item2.name);}
this.log(args,kwArgs);
break;
}
case'-primal':case'-burst':{
this.log(args,kwArgs);
break;
}
case'-terastallize':{
var _poke45=this.getPokemon(args[1]);
var type=Dex.types.get(args[2]).name;
var lockForme=false;
_poke45.removeVolatile('typeadd');
_poke45.teraType=type;
_poke45.terastallized=type;
_poke45.details+=", tera:"+type;
_poke45.searchid+=", tera:"+type;
if(_poke45.speciesForme.startsWith("Morpeko")){
lockForme=true;
_poke45.speciesForme=_poke45.getSpeciesForme();
_poke45.details=_poke45.details.replace("Morpeko",_poke45.speciesForme);
_poke45.searchid=_poke45.ident+"|"+_poke45.details;
delete _poke45.volatiles['formechange'];
}
this.scene.animTransform(_poke45,true,lockForme);
this.scene.resetStatbar(_poke45);
this.scene.updateTeamBar();
this.log(args,kwArgs);
break;
}
case'-unterastallize':{
var _poke46=this.getPokemon(args[1]);
_poke46.terastallized='';
_poke46.details=_poke46.details.replace(/, tera:[^,]+/i,'');
_poke46.searchid=_poke46.searchid.replace(/, tera:[^,]+/i,'');

this.scene.animTransform(_poke46,true);
this.scene.resetStatbar(_poke46);
this.scene.updateTeamBar();
this.log(args,kwArgs);
break;
}
case'-start':{
var _poke47=this.getPokemon(args[1]);
var _effect15=Dex.getEffect(args[2]);
var _ofpoke11=this.getPokemon(kwArgs.of);
var _fromeffect3=Dex.getEffect(kwArgs.from);
this.activateAbility(_poke47,_effect15);
this.activateAbility(_ofpoke11||_poke47,_fromeffect3);
switch(_effect15.id){
case'typechange':
if(_poke47.terastallized&&_fromeffect3.id!=='terashell')break;
if(_ofpoke11&&_fromeffect3.id==='reflecttype'){_poke47.copyTypesFrom(_ofpoke11);}else
{
var types=Dex.sanitizeName(args[3]||'???');
_poke47.removeVolatile('typeadd');
_poke47.addVolatile('typechange',types);
if(!kwArgs.silent){this.scene.typeAnim(_poke47,types);}
}
this.scene.updateStatbar(_poke47);
break;
case'typeadd':
var _type=Dex.sanitizeName(args[3]);
_poke47.addVolatile('typeadd',_type);
if(kwArgs.silent)break;
this.scene.typeAnim(_poke47,_type);
break;
case'dynamax':
_poke47.addVolatile('dynamax',!!args[3]);
this.scene.animTransform(_poke47,true);
break;
case'powertrick':
this.scene.resultAnim(_poke47,'Power Trick','neutral');
break;
case'foresight':
case'miracleeye':
this.scene.resultAnim(_poke47,'Identified','bad');
break;
case'confusion':
if(!kwArgs.already){
this.scene.runStatusAnim('confused',[_poke47]);
this.scene.resultAnim(_poke47,'Confused','bad');
}
break;
case'leechseed':
this.scene.updateStatbar(_poke47);
break;
case'healblock':
this.scene.resultAnim(_poke47,'Heal Block','bad');
break;
case'taunt':
this.scene.resultAnim(_poke47,'Taunted','bad');
break;
case'imprison':
this.scene.resultAnim(_poke47,'Imprisoning','good');
break;
case'disable':
this.scene.resultAnim(_poke47,'Disabled','bad');
break;
case'embargo':
this.scene.resultAnim(_poke47,'Embargo','bad');
break;
case'torment':
this.scene.resultAnim(_poke47,'Tormented','bad');
break;
case'ingrain':
this.scene.resultAnim(_poke47,'Ingrained','good');
break;
case'aquaring':
this.scene.resultAnim(_poke47,'Aqua Ring','good');
break;
case'stockpile1':
this.scene.resultAnim(_poke47,'Stockpile','good');
break;
case'stockpile2':
_poke47.removeVolatile('stockpile1');
this.scene.resultAnim(_poke47,'Stockpile&times;2','good');
break;
case'stockpile3':
_poke47.removeVolatile('stockpile2');
this.scene.resultAnim(_poke47,'Stockpile&times;3','good');
break;
case'stockpile4':
_poke47.removeVolatile('stockpile3');
this.scene.resultAnim(_poke47,'Stockpile&times;4','good');
break;
case'stockpile5':
_poke47.removeVolatile('stockpile4');
this.scene.resultAnim(_poke47,'Stockpile&times;5','good');
break;
case'stockpile6':
_poke47.removeVolatile('stockpile5');
this.scene.resultAnim(_poke47,'Stockpile&times;6','good');
break;
case'perish0':
_poke47.removeVolatile('perish1');
break;
case'perish1':
_poke47.removeVolatile('perish2');
this.scene.resultAnim(_poke47,'Perish next turn','bad');
break;
case'perish2':
_poke47.removeVolatile('perish3');
this.scene.resultAnim(_poke47,'Perish in 2','bad');
break;
case'perish3':
if(!kwArgs.silent)this.scene.resultAnim(_poke47,'Perish in 3','bad');
break;
case'encore':
this.scene.resultAnim(_poke47,'Encored','bad');
break;
case'bide':
this.scene.resultAnim(_poke47,'Bide','good');
break;
case'attract':
this.scene.resultAnim(_poke47,'Attracted','bad');
break;
case'autotomize':
this.scene.resultAnim(_poke47,'Lightened','good');
if(_poke47.volatiles.autotomize){_poke47.volatiles.autotomize[1]++;}else
{_poke47.addVolatile('autotomize',1);}
break;
case'focusenergy':
this.scene.resultAnim(_poke47,'+Crit rate','good');
break;
case'curse':
this.scene.resultAnim(_poke47,'Cursed','bad');
break;
case'nightmare':
this.scene.resultAnim(_poke47,'Nightmare','bad');
break;
case'magnetrise':
this.scene.resultAnim(_poke47,'Magnet Rise','good');
break;
case'smackdown':
this.scene.resultAnim(_poke47,'Smacked Down','bad');
_poke47.removeVolatile('magnetrise');
_poke47.removeVolatile('discombobulate');
if(_poke47.lastMove==='fly'||_poke47.lastMove==='bounce')this.scene.animReset(_poke47);
break;
case'substitute':
if(kwArgs.damage){this.scene.resultAnim(_poke47,'Damage','bad');}else
if(kwArgs.block){this.scene.resultAnim(_poke47,'Blocked','neutral');}else
if(kwArgs.clonespecies){




_poke47.sprite.animSub(false,false,kwArgs.clonespecies);
}
break;

case'mist':
this.scene.resultAnim(_poke47,'Mist','good');
break;

case'lightscreen':
this.scene.resultAnim(_poke47,'Light Screen','good');
break;
case'reflect':
this.scene.resultAnim(_poke47,'Reflect','good');
break;
}
if(!(_effect15.id==='typechange'&&_poke47.terastallized)){_poke47.addVolatile.apply(_poke47,[_effect15.id].concat(args.slice(3)));}
this.scene.updateStatbar(_poke47);
this.log(args,kwArgs);
break;
}
case'-end':{
var _poke48=this.getPokemon(args[1]);
var _effect16=Dex.getEffect(args[2]);
var _fromeffect4=Dex.getEffect(kwArgs.from);
_poke48.removeVolatile(_effect16.id);
if(kwArgs.silent&&!(_effect16.id==='protosynthesis'||_effect16.id==='quarkdrive'||_effect16.id==='leap'||_effect16.id==='burrow'||_effect16.id==='disperse')){}else
{
switch(_effect16.id){
case'dynamax':
this.scene.animTransform(_poke48);
break;
case'powertrick':
this.scene.resultAnim(_poke48,'Power Trick','neutral');
break;
case'leap':
case'burrow':
case'disperse':
this.scene.anim(_poke48,{time:100});
break;
case'skydrop':
case'abduct':
if(kwArgs.interrupt){this.scene.anim(_poke48,{time:100});}
break;
case'confusion':
this.scene.resultAnim(_poke48,'Confusion&nbsp;ended','good');
break;
case'leechseed':
if(_fromeffect4.id==='rapidspin'){this.scene.resultAnim(_poke48,'De-seeded','good');}
break;
case'healblock':
this.scene.resultAnim(_poke48,'Heal Block ended','good');
break;
case'attract':
this.scene.resultAnim(_poke48,'Attract&nbsp;ended','good');
break;
case'taunt':
this.scene.resultAnim(_poke48,'Taunt&nbsp;ended','good');
break;
case'disable':
this.scene.resultAnim(_poke48,'Disable&nbsp;ended','good');
break;
case'embargo':
this.scene.resultAnim(_poke48,'Embargo ended','good');
break;
case'torment':
this.scene.resultAnim(_poke48,'Torment&nbsp;ended','good');
break;
case'encore':
this.scene.resultAnim(_poke48,'Encore&nbsp;ended','good');
break;
case'bide':
this.scene.runOtherAnim('bideunleash',[_poke48]);
break;
case'illusion':
this.scene.resultAnim(_poke48,'Illusion ended','bad');
_poke48.rememberAbility('Illusion');
break;
case'slowstart':
this.scene.resultAnim(_poke48,'Slow Start ended','good');
break;
case'magnetrise':
this.scene.resultAnim(_poke48,'Magnet Rise ended','good');
break;
case'perishsong':
_poke48.removeVolatile('perish3');
break;
case'substitute':
this.scene.resultAnim(_poke48,'Faded','bad');
break;
case'shadowclone':for(var _i62=0,_ref11=
['substitute','transform','formechange','typechange','typeadd'];_i62<_ref11.length;_i62++){var id=_ref11[_i62];_poke48.removeVolatile(id);}
_poke48.ability=_poke48.baseAbility;
_poke48.ability2=_poke48.baseAbility2;
this.scene.resultAnim(_poke48,'Clone faded','bad');
break;
case'stockpile':
_poke48.removeVolatile('stockpile1');
_poke48.removeVolatile('stockpile2');
_poke48.removeVolatile('stockpile3');
_poke48.removeVolatile('stockpile4');
_poke48.removeVolatile('stockpile5');
_poke48.removeVolatile('stockpile6');
break;
case'protosynthesis':
_poke48.removeVolatile('protosynthesisatk');
_poke48.removeVolatile('protosynthesisdef');
_poke48.removeVolatile('protosynthesisspa');
_poke48.removeVolatile('protosynthesisspd');
_poke48.removeVolatile('protosynthesisspe');
break;
case'quarkdrive':
_poke48.removeVolatile('quarkdriveatk');
_poke48.removeVolatile('quarkdrivedef');
_poke48.removeVolatile('quarkdrivespa');
_poke48.removeVolatile('quarkdrivespd');
_poke48.removeVolatile('quarkdrivespe');
break;
default:
if(_effect16.effectType==='Move'){
if(_effect16.name==='Doom Desire'){this.scene.runOtherAnim('doomdesirehit',[_poke48]);}
if(_effect16.name==='Future Sight'){this.scene.runOtherAnim('futuresighthit',[_poke48]);}
}
}
}
this.scene.updateStatbar(_poke48);
this.log(args,kwArgs);
break;
}
case'-singleturn':{
var _poke49=this.getPokemon(args[1]);
var _effect17=Dex.getEffect(args[2]);
if(_effect17.id==='roost'&&!_poke49.getTypeList().includes('Flying')){break;}
_poke49.addTurnstatus(_effect17.id);
switch(_effect17.id){
case'roost':
this.scene.resultAnim(_poke49,'Landed','neutral');
break;
case'quickguard':
this.scene.resultAnim(_poke49,'Quick Guard','good');
break;
case'wideguard':
this.scene.resultAnim(_poke49,'Wide Guard','good');
break;
case'craftyshield':
this.scene.resultAnim(_poke49,'Crafty Shield','good');
break;
case'matblock':
this.scene.resultAnim(_poke49,'Mat Block','good');
break;
case'protect':
this.scene.resultAnim(_poke49,'Protected','good');
break;
case'endure':
this.scene.resultAnim(_poke49,'Enduring','good');
break;
case'helpinghand':
this.scene.resultAnim(_poke49,'Helping Hand','good');
break;
case'focuspunch':
this.scene.resultAnim(_poke49,'Focusing','neutral');
_poke49.rememberMove(_effect17.name,0);
break;
case'shelltrap':
this.scene.resultAnim(_poke49,'Trap set','neutral');
_poke49.rememberMove(_effect17.name,0);
break;
case'beakblast':
this.scene.runOtherAnim('bidecharge',[_poke49]);
this.scene.resultAnim(_poke49,'Beak Blast','neutral');
break;
}
this.scene.updateStatbar(_poke49);
this.log(args,kwArgs);
break;
}
case'-singlemove':{
var _poke50=this.getPokemon(args[1]);
var _effect18=Dex.getEffect(args[2]);
_poke50.addMovestatus(_effect18.id);
switch(_effect18.id){
case'grudge':
this.scene.resultAnim(_poke50,'Grudge','neutral');
break;
case'destinybond':
this.scene.resultAnim(_poke50,'Destiny Bond','neutral');
break;
}
this.scene.updateStatbar(_poke50);
this.log(args,kwArgs);
break;
}
case'-activate':{
var _poke51=this.getPokemon(args[1]);
var _effect19=Dex.getEffect(args[2]);
var _target3=this.getPokemon(args[3]);
this.activateAbility(_poke51,_effect19);
switch(_effect19.id){
case'mossarmor':
_poke51.mossArmorBroken=true;
break;
case'mudarmor':
_poke51.mudArmorBroken=true;
break;
case'webarmor':


_poke51.webArmorBroken=!_poke51.webArmorBroken;
if(!_poke51.webArmorBroken){_poke51.webArmorCur=0;_poke51.webArmorMax=0;}
break;
case'starterdough':

_poke51.starterDoughState=_poke51.starterDoughState>=2?2:_poke51.starterDoughState+1;
break;
case'poltergeist':
_poke51.item=kwArgs.item;
_poke51.itemEffect='disturbed';
_poke51.rememberTrueItem(kwArgs.item);
break;
case'symbiosis':


_poke51.item='';
_poke51.itemEffect='';
_poke51.prevItem=kwArgs.item;
_poke51.prevItemEffect='given away';
_poke51.rememberTrueItem(kwArgs.item);
_target3.item=kwArgs.item;
_target3.itemEffect='shared';
break;
case'grudge':
_poke51.rememberMove(kwArgs.move,Infinity);
break;
case'substitute':
if(kwArgs.damage){this.scene.resultAnim(_poke51,'Damage','bad');}else
if(kwArgs.block){this.scene.resultAnim(_poke51,'Blocked','neutral');}
break;
case'attract':
this.scene.runStatusAnim('attracted',[_poke51]);
break;
case'bide':
this.scene.runOtherAnim('bidecharge',[_poke51]);
break;

case'aromatherapy':
this.scene.resultAnim(_poke51,'Team Cured','good');
break;
case'healbell':
this.scene.resultAnim(_poke51,'Team Cured','good');
break;
case'brickbreak':
_target3.side.removeSideCondition('Reflect');
_target3.side.removeSideCondition('LightScreen');
break;
case'hyperspacefury':
case'hyperspacehole':
case'phantomforce':
case'shadowforce':
case'feint':
this.scene.resultAnim(_poke51,'Protection broken','bad');
_poke51.removeTurnstatus('protect');for(var _i64=0,_poke51$side$pokemon2=
_poke51.side.pokemon;_i64<_poke51$side$pokemon2.length;_i64++){var curTarget=_poke51$side$pokemon2[_i64];
curTarget.removeTurnstatus('wideguard');
curTarget.removeTurnstatus('quickguard');
curTarget.removeTurnstatus('craftyshield');
curTarget.removeTurnstatus('matblock');
this.scene.updateStatbar(curTarget);
}
break;
case'eeriespell':
case'gmaxdepletion':
case'spite':
var move=Dex.moves.get(kwArgs.move).name;
var pp=Number(kwArgs.number);
if(isNaN(pp))pp=4;
_poke51.rememberMove(move,pp);
break;
case'gravity':
_poke51.removeVolatile('magnetrise');
_poke51.removeVolatile('discombobulate');
this.scene.anim(_poke51,{time:100});
break;
case'skillswap':
if(this.gen<=4)break;
if(_target3){

_poke51.swapAbilities(_target3);
if(_poke51.side!==_target3.side){
this.activateAbility(_poke51,_poke51.ability,true);
this.activateAbility(_target3,_target3.ability,true);
}
}
break;

case'electromorphosis':
case'windpower':
_poke51.addMovestatus('charge');
break;
case'forewarn':
if(_target3){_target3.rememberMove(kwArgs.move,0);}else
{
var foeActive=[];for(var _i66=0,_poke51$side$foe$acti2=
_poke51.side.foe.active;_i66<_poke51$side$foe$acti2.length;_i66++){var maybeTarget=_poke51$side$foe$acti2[_i66];if(maybeTarget&&!maybeTarget.fainted)foeActive.push(maybeTarget);}
if(foeActive.length===1){foeActive[0].rememberMove(kwArgs.move,0);}
}
break;
case'anticipation':
if(_target3){_target3.rememberMove(kwArgs.move,0);}
break;
case'lingeringaroma':
case'mummy':
case'wanderingspirit':
if(!kwArgs.ability)break;
var _ability2=Dex.abilities.get(kwArgs.ability);
this.activateAbility(_target3,_ability2.name);
this.activateAbility(_poke51,_effect19.name);
this.scene.wait(700);
this.activateAbility(_target3,_effect19.name,true);
break;

case'leppaberry':
case'mysteryberry':
_poke51.rememberMove(kwArgs.move,_effect19.id==='leppaberry'?-10:-5);
break;
case'focusband':
_poke51.item='Focus Band';
_poke51.rememberTrueItem('Focus Band');
break;
case'quickclaw':
_poke51.item='Quick Claw';
_poke51.rememberTrueItem('Quick Claw');
break;
case'abilityshield':
_poke51.item='Ability Shield';
_poke51.rememberTrueItem('Ability Shield');
break;
default:
if(kwArgs.broken){this.scene.resultAnim(_poke51,'Protection broken','bad');}
}
this.log(args,kwArgs);
break;
}
case'-sidestart':{
var _side=this.getSide(args[1]);
var _effect20=Dex.getEffect(args[2]);


var returning=_effect20.id==='stealthrock'&&
['turbulentwinds','deltastream'].includes(toID(kwArgs.from));
_side.addSideCondition(_effect20,!!kwArgs.persistent);
if(returning){
this.scene.removeSideCondition(_side.n,_effect20.id,true);
this.scene.addSideCondition(_side.n,_effect20.id,false,true);
}
switch(_effect20.id){
case'tailwind':
case'auroraveil':
case'reflect':
case'lightscreen':
case'safeguard':
case'mist':
case'magicdust':
case'silverdust':
case'fairylock':
case'gmaxwildfire':
case'gmaxvolcalith':
case'gmaxvinelash':
case'gmaxcannonade':
case'grasspledge':
case'firepledge':
case'waterpledge':
this.scene.updateWeather();
break;
}
this.log(args,kwArgs);
break;
}
case'-sideend':{
var _side2=this.getSide(args[1]);
var _effect21=Dex.getEffect(args[2]);
var windSwept=_effect21.id==='stealthrock'&&
['turbulentwinds','deltastream'].includes(toID(kwArgs.from));
_side2.removeSideCondition(_effect21.name,_effect21.id==='stealthrock'&&!windSwept);
this.log(args,kwArgs);
break;
}
case'-swapsideconditions':{
this.swapSideConditions();
this.scene.updateWeather();
this.log(args,kwArgs);
break;
}
case'-weather':{
var _effect22=Dex.getEffect(args[1]);
var _poke52=this.getPokemon(kwArgs.of)||undefined;
var _ability3=Dex.getEffect(kwArgs.from);
if(!_effect22.id||_effect22.id==='none'){kwArgs.from=this.weather;}
var exactDuration=kwArgs.duration!==undefined?Number(kwArgs.duration):undefined;
this.changeWeather(_effect22.name,_poke52,!!kwArgs.upkeep,_ability3,exactDuration);
this.log(args,kwArgs);
break;
}
case'-terrain':{
var _effect23=Dex.getEffect(args[1]);
var _poke53=this.getPokemon(kwArgs.of)||undefined;
var _ability4=Dex.getEffect(kwArgs.from);
if(!_effect23.id||_effect23.id==='none'){kwArgs.from=this.terrain;}
var _exactDuration=kwArgs.duration!==undefined?Number(kwArgs.duration):undefined;
this.changeTerrain(_effect23.name,_poke53,!!kwArgs.upkeep,_ability4,_exactDuration);
this.log(args,kwArgs);
break;
}
case'-fieldstart':{
var _effect24=Dex.getEffect(args[1]);
var _poke54=this.getPokemon(kwArgs.of);
var _fromeffect5=Dex.getEffect(kwArgs.from);
this.activateAbility(_poke54,_fromeffect5);
var _minTimeLeft=kwArgs.persistent?0:kwArgs.duration?Number(kwArgs.duration):5;
var _maxTimeLeft=0;
this.addPseudoWeather(_effect24.name,_minTimeLeft,_maxTimeLeft);
switch(_effect24.id){
case'gravity':
if(this.seeking!==null)break;for(var _i68=0,_this$getAllActive10=
this.getAllActive();_i68<_this$getAllActive10.length;_i68++){var _active=_this$getAllActive10[_i68];this.scene.runOtherAnim('gravity',[_active]);}
break;
}
this.log(args,kwArgs);
break;
}
case'-fieldend':{
var _effect25=Dex.getEffect(args[1]);

this.removePseudoWeather(_effect25.name);
this.log(args,kwArgs);
break;
}
case'-fieldactivate':{
var _effect26=Dex.getEffect(args[1]);
switch(_effect26.id){
case'perishsong':
this.scene.updateStatbars();
break;
case'psychicterrainparticlesboosted':
case'psychicterrainparticlesamplified':
this.terrainBoosted=true;
this.scene.updateWeather();
break;
}
this.log(args,kwArgs);
break;
}
case'-anim':{
var _poke55=this.getPokemon(args[1]);
var _move=Dex.moves.get(args[2]);
if(this.checkActive(_poke55))return;
var _poke56=this.getPokemon(args[3]);
this.scene.beforeMove(_poke55);
this.animateMove(_poke55,_move,_poke56,kwArgs);
this.scene.afterMove(_poke55);
break;
}
case'-hint':case'-message':case'-candynamax':{
if(args[0]==='-message'&&kwArgs.chain){var _kwArgs$chain$split$;
var targetName=(_kwArgs$chain$split$=kwArgs.chain.split('##')[0])==null?void 0:_kwArgs$chain$split$.split('~')[5];
var _poke57=targetName?this.getAllActive().find(function(p){return p.name===targetName;}):null;
if(_poke57)this.revealAbilitiesFromChain(_poke57,kwArgs);
}
this.log(args,kwArgs);
break;
}
default:{
throw new Error("Unrecognized minor action: "+args[0]);
break;
}
}
};_proto3.






parseDetails=function parseDetails(name,pokemonid,details){var output=arguments.length>3&&arguments[3]!==undefined?arguments[3]:{};
var isTeamPreview=!name;
output.details=details;
output.name=name;
output.speciesForme=name;
output.level=100;
output.shiny=false;
output.appearance='regular';
output.gender='';
output.ident=!isTeamPreview?pokemonid:'';
output.searchid=!isTeamPreview?pokemonid+"|"+details:'';
var splitDetails=details.split(', ');
if(splitDetails[splitDetails.length-1].startsWith('tera:')){
output.terastallized=splitDetails[splitDetails.length-1].slice(5);
splitDetails.pop();
}
if(splitDetails[splitDetails.length-1]==='shiny'){
output.shiny=true;
output.appearance='shiny';
splitDetails.pop();
}
if(splitDetails[splitDetails.length-1]==='dull'){
output.appearance='dull';
splitDetails.pop();
}
if(splitDetails[splitDetails.length-1]==='M'||splitDetails[splitDetails.length-1]==='F'){
output.gender=splitDetails[splitDetails.length-1];
splitDetails.pop();
}
if(splitDetails[1]){output.level=parseInt(splitDetails[1].substr(1),10)||100;}
if(splitDetails[0]){output.speciesForme=splitDetails[0];}
return output;
};_proto3.
parseHealth=function parseHealth(hpstring){var output=arguments.length>1&&arguments[1]!==undefined?arguments[1]:{};
var _hpstring$split=hpstring.split(' '),hp=_hpstring$split[0],status=_hpstring$split[1];

output.hpcolor='';
if(hp==='0'||hp==='0.0'){
if(!output.maxhp)output.maxhp=100;
output.hp=0;
}else if(hp.indexOf('/')>0){
var _hp$split=hp.split('/'),curhp=_hp$split[0],maxhp=_hp$split[1];
if(isNaN(parseFloat(curhp))||isNaN(parseFloat(maxhp))){return null;}
output.hp=parseFloat(curhp);
output.maxhp=parseFloat(maxhp);
if(output.hp>output.maxhp)output.hp=output.maxhp;
var colorchar=maxhp.slice(-1);
if(colorchar==='r'||colorchar==='y'||colorchar==='g'){output.hpcolor=colorchar;}
}else if(!isNaN(parseFloat(hp))){
if(!output.maxhp)output.maxhp=100;
output.hp=output.maxhp*parseFloat(hp)/100;
}

if(!status){
output.status='';
}else
if(status==='par'||status==='brn'||status==='slp'||status==='frz'||status==='tox'){output.status=status;}else
if(status==='psn'&&output.status!=='tox'){output.status=status;}else
if(status==='fnt'){
output.hp=0;
output.fainted=true;
}
return output;
};_proto3.
parsePokemonId=function parsePokemonId(pokemonid){
var name=pokemonid;
var siden=-1;
var slot=-1;
if(/^p[1-9]($|: )/.test(name)){
siden=parseInt(name.charAt(1),10)-1;
name=name.slice(4);
}else if(/^p[1-9][a-f]: /.test(name)){
var slotChart={a:0,b:1,c:2,d:3,e:4,f:5};
siden=parseInt(name.charAt(1),10)-1;
slot=slotChart[name.charAt(2)];
name=name.slice(5);
pokemonid="p"+(siden+1)+": "+name;
}
return{name:name,siden:siden,slot:slot,pokemonid:pokemonid};
};_proto3.
getSwitchedPokemon=function getSwitchedPokemon(pokemonid,details){
if(pokemonid==='??')throw new Error("pokemonid not passed");
var _this$parsePokemonId2=this.parsePokemonId(pokemonid),name=_this$parsePokemonId2.name,siden=_this$parsePokemonId2.siden,slot=_this$parsePokemonId2.slot,parsedPokemonid=_this$parsePokemonId2.pokemonid;
pokemonid=parsedPokemonid;
var searchid=pokemonid+"|"+details;
var side=this.sides[siden];

for(var i=0;i<side.pokemon.length;i++){
var _pokemon=side.pokemon[i];
if(_pokemon.fainted)continue;
if(_pokemon.searchid===searchid){
if(slot>=0)_pokemon.slot=slot;
return _pokemon;
}

if(side.active.includes(_pokemon))continue;

if(_pokemon===side.lastPokemon&&!side.active[slot])continue;
if(!_pokemon.searchid&&_pokemon.checkDetails(details)){
_pokemon=side.addPokemon(name,pokemonid,details,i);
if(slot>=0)_pokemon.slot=slot;
return _pokemon;
}
}

var pokemon=side.addPokemon(name,pokemonid,details);
if(slot>=0)pokemon.slot=slot;
return pokemon;
};_proto3.
rememberTeamPreviewPokemon=function rememberTeamPreviewPokemon(sideid,details){
var _this$parsePokemonId3=this.parsePokemonId(sideid),siden=_this$parsePokemonId3.siden;
var side=this.sides[siden];
var pokemon=side.addPokemon('','',details);
side.sidebarPokemon.push(pokemon);
var known=side.setKnowledge[side.pokemon.length-1];
if(known){
if(known.item){pokemon.item=known.item;pokemon.trueItem=known.item;}
if(known.ability){pokemon.rememberAbility(known.ability);pokemon.trueAbility=known.ability;}
if(known.teraType)pokemon.teraType=known.teraType;
if(known.moves){for(var _i70=0,_known$moves2=known.moves;_i70<_known$moves2.length;_i70++){var moveName=_known$moves2[_i70];pokemon.rememberMove(moveName,0);}}
}
return pokemon;
};_proto3.
findCorrespondingPokemon=function findCorrespondingPokemon(serverPokemon){
var _this$parsePokemonId4=this.parsePokemonId(serverPokemon.ident),siden=_this$parsePokemonId4.siden;
var searchid=serverPokemon.ident+"|"+serverPokemon.details;for(var _i72=0,_this$sides$siden$pok2=
this.sides[siden].pokemon;_i72<_this$sides$siden$pok2.length;_i72++){var pokemon=_this$sides$siden$pok2[_i72];if(pokemon.searchid===searchid){return pokemon;}}
return null;
};_proto3.
getPokemon=function getPokemon(pokemonid){var faintedOnly=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;
if(!pokemonid||pokemonid==='??'||pokemonid==='null'||pokemonid==='false'){return null;}
var _this$parsePokemonId5=this.parsePokemonId(pokemonid),siden=_this$parsePokemonId5.siden,slot=_this$parsePokemonId5.slot,parsedPokemonid=_this$parsePokemonId5.pokemonid;
pokemonid=parsedPokemonid;

var isInactive=slot<0;
var side=this.sides[siden];

if(!isInactive&&side.active[slot])return side.active[slot];for(var _i74=0,_side$pokemon2=
side.pokemon;_i74<_side$pokemon2.length;_i74++){var pokemon=_side$pokemon2[_i74];
if(isInactive&&!this.compatMode&&side.active.includes(pokemon))continue;
if(faintedOnly&&pokemon.hp)continue;
if(pokemon.ident===pokemonid){
if(slot>=0)pokemon.slot=slot;
return pokemon;
}
}
return null;
};_proto3.
getSide=function getSide(sidename){
if(sidename==='p1'||sidename.startsWith('p1:'))return this.p1;
if(sidename==='p2'||sidename.startsWith('p2:'))return this.p2;
if((sidename==='p3'||sidename.startsWith('p3:'))&&this.p3)return this.p3;
if((sidename==='p4'||sidename.startsWith('p4:'))&&this.p4)return this.p4;
if(this.nearSide.id===sidename)return this.nearSide;
if(this.farSide.id===sidename)return this.farSide;
if(this.nearSide.name===sidename)return this.nearSide;
if(this.farSide.name===sidename)return this.farSide;
return{
name:sidename,
id:sidename.replace(/ /g,'')
};
};_proto3.
add=function add(command){
if(command)this.stepQueue.push(command);
if(this.atQueueEnd&&this.currentStep<this.stepQueue.length){
this.atQueueEnd=false;
this.nextStep();
}
};_proto3.







instantAdd=function instantAdd(command){
this.run(command,true);
this.preemptStepQueue.push(command);
this.add(command);
};_proto3.
resetBattleState=function resetBattleState(){
this.turn=-1;
this.started=false;
this.ended=false;
this.weather='';
this.weatherTimeLeft=0;
this.weatherMinTimeLeft=0;
this.pseudoWeather=[];
this.lastMove='';for(var _i76=0,_this$sides6=
this.sides;_i76<_this$sides6.length;_i76++){var side=_this$sides6[_i76];if(side)side.reset();}
this.myPokemon=null;
this.myAllyPokemon=null;
};_proto3.
runMajor=function runMajor(args,kwArgs,preempt){
switch(args[0]){
case'start':{
this.nearSide.active[0]=null;
this.farSide.active[0]=null;
this.scene.resetSides();
this.inTeamPreview=false;
this.start();
break;
}
case'upkeep':{
this.usesUpkeep=true;
this.updateTurnCounters();for(var _i78=0,_this$sides8=

this.sides;_i78<_this$sides8.length;_i78++){var side=_this$sides8[_i78];
side.lastPokemon=null;
}
break;
}
case'turn':{for(var _i80=0,_this$sides10=
this.sides;_i80<_this$sides10.length;_i80++){var _side3=_this$sides10[_i80];for(var _i82=0,_side3$pokemon2=_side3.pokemon;_i82<_side3$pokemon2.length;_i82++){var pokemon=_side3$pokemon2[_i82];pokemon.stolenBerry='';pokemon.flyItem='';}}
this.setTurn(parseInt(args[1],10));
this.log(args);
break;
}
case'tier':{
this.tier=args[1];
if(this.tier.endsWith('Random Battle')){this.speciesClause=true;}
if(this.tier.endsWith(' (Blitz)')){
this.messageFadeTime=40;
this.isBlitz=true;
}
if(this.tier.includes("Let's Go")){this.dex=Dex.mod('gen7letsgo');}
if(this.tier.includes('Super Staff Bros')){this.dex=Dex.mod('gen9ssb');}
if(this.tier.includes('Indigo Starstorm')||this.tier.includes('ISL Regulation Set')){
this.dex=Dex.mod('gen9indigostarstorm');
if(this.scene instanceof BattleScene)this.scene.mod='gen9indigostarstorm';
}
this.log(args);
break;
}
case'gamenum':{var _this$subscription5;for(var _i84=0,_this$sides12=

this.sides;_i84<_this$sides12.length;_i84++){var _side4=_this$sides12[_i84];
_side4==null||_side4.snapshotKnowledge();
_side4==null||_side4.reset();
}
this.weather='';
this.weatherTimeLeft=0;
this.weatherMinTimeLeft=0;
this.terrain='';
this.terrainTimeLeft=0;
this.terrainMinTimeLeft=0;
this.terrainBoosted=false;
this.pseudoWeather=[];
this.scene.clearFieldForNewGame();
this.gameNumber=parseInt(args[1],10)||0;
this.bestOf=parseInt(args[2],10)||0;
this.p1wins=parseInt(args[3],10)||0;
this.p2wins=parseInt(args[4],10)||0;
this.ended=false;
this.winnerName=undefined;
this.bestOfWait=null;

this.turn=-1;
this.scene.resetBgmForNewGame();
this.scene.updateTeamBar();
(_this$subscription5=this.subscription)==null||_this$subscription5.call(this,'bestof');
break;
}
case'bestofwait':{var _this$subscription6;
var _ref12=[args[5],args[6]],endRaw=_ref12[0],remainingRaw=_ref12[1];
this.bestOfWait={
gameNum:parseInt(args[1],10)||0,
bestOf:parseInt(args[2],10)||0,
p1wins:parseInt(args[3],10)||0,
p2wins:parseInt(args[4],10)||0,
paused:!!remainingRaw,
endTime:endRaw?parseInt(endRaw.slice(1),10):null,
remainingMs:remainingRaw?parseInt(remainingRaw.slice(1),10):null,
p1ready:args[7]==='1',
p2ready:args[8]==='1',
pauseRequestedBy:args[9]||null,
setRoomId:args[10]||''
};
this.scene.setWaitingMusic(true);
(_this$subscription6=this.subscription)==null||_this$subscription6.call(this,'bestof');
break;
}
case'bestofwaitend':{var _this$subscription7;
this.bestOfWait=null;
this.scene.setWaitingMusic(false);
(_this$subscription7=this.subscription)==null||_this$subscription7.call(this,'bestof');
break;
}
case'bestofscore':{var _this$subscription8;
this.p1wins=parseInt(args[1],10)||0;
this.p2wins=parseInt(args[2],10)||0;
this.lastGameWinnerSeat=args[3]||null;
this.scene.updateTeamBar();
(_this$subscription8=this.subscription)==null||_this$subscription8.call(this,'bestof');
break;
}
case'bestofset':{
break;
}
case'gametype':{
this.gameType=args[1];
this.compatMode=false;
switch(args[1]){
case'multi':
case'freeforall':
this.pokemonControlled=1;
if(!this.p3)this.p3=new Side(this,2);
if(!this.p4)this.p4=new Side(this,3);
this.p3.foe=this.p2;
this.p4.foe=this.p1;
if(args[1]==='multi'){
this.p4.ally=this.p2;
this.p3.ally=this.p1;
this.p1.ally=this.p3;
this.p2.ally=this.p4;
}
this.p3.isFar=this.p1.isFar;
this.p4.isFar=this.p2.isFar;
this.sides=[this.p1,this.p2,this.p3,this.p4];

this.p1.active=this.p3.active=[null,null];
this.p2.active=this.p4.active=[null,null];
break;
case'doubles':
this.nearSide.active=[null,null];
this.farSide.active=[null,null];
break;
case'rotation':
this.nearSide.active=[null,null,null];
this.farSide.active=[null,null,null];
break;
default:for(var _i86=0,_this$sides14=
this.sides;_i86<_this$sides14.length;_i86++){var _side5=_this$sides14[_i86];_side5.active=[null];}
break;
}
if(!this.pokemonControlled)this.pokemonControlled=this.nearSide.active.length;
this.scene.updateGen();
this.scene.resetSides();
break;
}
case'rule':{
var ruleName=args[1].split(': ')[0];
if(ruleName==='Species Clause')this.speciesClause=true;
if(ruleName==='Blitz'){
this.messageFadeTime=40;
this.isBlitz=true;
}
if(ruleName==='Exact HP Mod')this.reportExactHP=true;
this.rules[ruleName]=1;
this.log(args);
break;
}
case'rated':{
this.rated=args[1]||true;
this.scene.updateGen();
this.log(args);
break;
}
case'inactive':{
if(!this.kickingInactive)this.kickingInactive=true;
if(args[1].startsWith("Time left: ")){
var _args$1$split=args[1].split(' | '),time=_args$1$split[0],totalTime=_args$1$split[1],graceTime=_args$1$split[2];
this.kickingInactive=parseInt(time.slice(11),10)||true;
this.totalTimeLeft=parseInt(totalTime,10);
this.graceTimeLeft=parseInt(graceTime||'',10)||0;
if(this.totalTimeLeft===this.kickingInactive)this.totalTimeLeft=0;
return;
}else if(args[1].startsWith("You have ")){



this.kickingInactive=parseInt(args[1].slice(9),10)||true;
return;
}else if(args[1].endsWith(' seconds left.')){var _window$app,_window$PS;
var hasIndex=args[1].indexOf(' has ');
var userid=((_window$app=window.app)==null||(_window$app=_window$app.user)==null?void 0:_window$app.get('userid'))||((_window$PS=window.PS)==null?void 0:_window$PS.user.userid);
if(toID(args[1].slice(0,hasIndex))===userid){this.kickingInactive=parseInt(args[1].slice(hasIndex+5),10)||true;}
}else if(args[1].endsWith(' 15 seconds left this turn.')){if(this.isBlitz)return;}
this.log(args,undefined,preempt);
break;
}
case'inactiveoff':{
this.kickingInactive=false;
this.log(args,undefined,preempt);
break;
}
case'join':case'j':case'J':{
if(this.roomid){
var room=app.rooms[this.roomid];
var user=BattleTextParser.parseNameParts(args[1]);
var _userid=toUserid(user.name);
if(!room.users[_userid])room.userCount.users++;
room.users[_userid]=user;
room.userList.add(_userid);
room.userList.updateUserCount();
room.userList.updateNoUsersOnline();
}
this.log(args,undefined,preempt);
break;
}
case'leave':case'l':case'L':{
if(this.roomid){
var _room=app.rooms[this.roomid];
var _user=args[1];
var _userid2=toUserid(_user);
if(_room.users[_userid2])_room.userCount.users--;
delete _room.users[_userid2];
_room.userList.remove(_userid2);
_room.userList.updateUserCount();
_room.userList.updateNoUsersOnline();
}
this.log(args,undefined,preempt);
break;
}
case'name':case'n':case'N':{
if(this.roomid){
var _room2=app.rooms[this.roomid];
var _user2=BattleTextParser.parseNameParts(args[1]);
var oldid=args[2];
if(toUserid(oldid)===app.user.get('userid')){
app.user.set({
away:_user2.away,
status:_user2.status
});
}
var _userid3=toUserid(_user2.name);
_room2.users[_userid3]=_user2;
_room2.userList.remove(oldid);
_room2.userList.add(_userid3);
}
if(!this.ignoreSpects){this.log(args,undefined,preempt);}
break;
}
case'player':{
var _side6=this.getSide(args[1]);
_side6.setName(args[2]);
if(args[3])_side6.setAvatar(args[3]);
if(args[4])_side6.rating=args[4];
if(this.joinButtons)this.scene.hideJoinButtons();
this.log(args);
this.scene.updateSidebars();
break;
}
case'badge':{
var _side7=this.getSide(args[1]);

var badge=args.slice(2).join('|');

if(!_side7.badges.includes(badge))_side7.badges.push(badge);
this.scene.updateSidebars();
break;
}
case'teamsize':{
var _side8=this.getSide(args[1]);
_side8.totalPokemon=parseInt(args[2],10);
this.scene.updateSidebars();
break;
}
case'win':case'tie':{
this.winner(args[0]==='tie'?undefined:args[1]);
break;
}
case'prematureend':{
this.prematureEnd();
break;
}
case'itemreveal':{
var _this$parsePokemonId6=this.parsePokemonId(args[1]),siden=_this$parsePokemonId6.siden;
this.sides[siden].teamsheetItems=args[2].split(',');
break;
}
case'teareveal':{
var _this$parsePokemonId7=this.parsePokemonId(args[1]),_siden=_this$parsePokemonId7.siden;
var _side9=this.sides[_siden];
var types=args[2].split(',');
for(var i=0;i<types.length;i++){if(types[i]&&_side9.pokemon[i])_side9.pokemon[i].teraType=types[i];}
break;
}
case'clearpoke':{
this.inTeamPreview=true;
this.p1.clearPokemon();
this.p2.clearPokemon();
break;
}
case'poke':{
var _pokemon2=this.rememberTeamPreviewPokemon(args[1],args[2]);

if(args[3]==='mail'){_pokemon2.item='(mail)';}else
if(args[3]){
var _this$parsePokemonId8=this.parsePokemonId(args[1]),_siden2=_this$parsePokemonId8.siden;
var _side10=this.sides[_siden2];
var idx=_side10.pokemon.indexOf(_pokemon2);
if(idx>=0)_side10.teamsheetItems[idx]=args[3];
}
break;
}
case'updatepoke':{
var _this$parsePokemonId9=this.parsePokemonId(args[1]),_siden3=_this$parsePokemonId9.siden;
var _side11=this.sides[_siden3];
for(var _i87=0;_i87<_side11.pokemon.length;_i87++){
var _pokemon3=_side11.pokemon[_i87];
if(_pokemon3.details!==args[2]&&_pokemon3.checkDetails(args[2])){
_side11.addPokemon('','',args[2],_i87);
break;
}
}
break;
}
case'teampreview':{
this.teamPreviewCount=parseInt(args[1],10);
this.scene.teamPreview();
break;
}
case'showteam':{
var team=Teams.unpack(args[2]);
if(!team.length)return;
var _side12=this.getSide(args[1]);
_side12.clearPokemon();
_side12.teamsheetItems=[];for(var _i89=0;_i89<
team.length;_i89++){var set=team[_i89];
var appearance=set.appearance||(set.shiny?'shiny':'regular');
var appearanceToken=appearance==='dull'?', dull':appearance==='shiny'?', shiny':'';
var details=set.species+(!set.level||set.level===100?'':", L"+set.level)+(!set.gender||set.gender==='N'?'':", "+set.gender)+appearanceToken;
var _pokemon4=_side12.addPokemon('','',details);


_side12.teamsheetItems.push(set.item||null);
if(set.ability)_pokemon4.rememberAbility(set.ability);for(var _i91=0,_set$moves2=
set.moves;_i91<_set$moves2.length;_i91++){var move=_set$moves2[_i91];_pokemon4.rememberMove(move,0);}
if(set.teraType)_pokemon4.teraType=set.teraType;
}
this.log(args,kwArgs);
break;
}
case'switch':case'drag':case'replace':{var _exec;
this.endLastTurn();
var poke=this.getSwitchedPokemon(args[1],args[2]);
var slot=poke.slot;
poke.healthParse(args[3]);
poke.removeVolatile('itemremoved');
poke.terastallized=((_exec=/tera:([a-z]+)$/i.exec(args[2]))==null?void 0:_exec[1])||'';
if(args[0]==='switch'){
if(poke.side.active[slot]){poke.side.switchOut(poke.side.active[slot],kwArgs);}
poke.side.switchIn(poke,kwArgs);
}else
if(args[0]==='replace'){poke.side.replace(poke);}else
{poke.side.dragIn(poke);}
this.scene.updateNecrozmaBgm();
this.scene.updateWeather();
this.log(args,kwArgs);
break;
}
case'faint':{
var _poke58=this.getPokemon(args[1]);
_poke58.side.faint(_poke58);
this.log(args,kwArgs);
break;
}
case'swap':{
if(isNaN(Number(args[2]))){
var _poke59=this.getPokemon(args[1]);
_poke59.side.swapWith(_poke59,this.getPokemon(args[2]),kwArgs);
}else{
var _poke60=this.getPokemon(args[1]);
var targetIndex=parseInt(args[2],10);
if(kwArgs.from){
var target=_poke60.side.active[targetIndex];
if(target)args[2]=target.ident;
}
_poke60.side.swapTo(_poke60,targetIndex);
}
this.log(args,kwArgs);
break;
}
case'move':{
this.endLastTurn();
this.resetTurnsSinceMoved();
var _poke61=this.getPokemon(args[1]);
var _move2=Dex.moves.get(args[2]);
if(this.checkActive(_poke61))return;
var poke2=this.getPokemon(args[3]);
this.scene.beforeMove(_poke61);
this.useMove(_poke61,_move2,poke2,kwArgs);
this.animateMove(_poke61,_move2,poke2,kwArgs);
this.scene.afterMove(_poke61);
this.log(args,kwArgs);
break;
}
case'cant':{
this.endLastTurn();
this.resetTurnsSinceMoved();
var _poke62=this.getPokemon(args[1]);
var effect=Dex.getEffect(args[2]);
var _move3=Dex.moves.get(args[3]);
this.cantUseMove(_poke62,effect,_move3,kwArgs);
this.log(args,kwArgs);
break;
}
case'gen':{
this.gen=parseInt(args[1],10);
this.dex=Dex.forGen(this.gen);
this.scene.updateGen();
this.log(args);
break;
}
case'callback':{var _this$subscription9;
(_this$subscription9=this.subscription)==null||_this$subscription9.call(this,'callback');
break;
}
case'fieldhtml':{
this.scene.setFrameHTML(BattleLog.sanitizeHTML(args[1]));
break;
}
case'controlshtml':{
this.scene.setControlsHTML(BattleLog.sanitizeHTML(args[1]));
break;
}
case'custom':{
if(args[1]==='-endterastallize'){
var _poke63=this.getPokemon(args[2]);
_poke63.removeVolatile('terastallize');
_poke63.terastallized='';
_poke63.details=_poke63.details.replace(/, tera:[a-z]+/i,'');
_poke63.searchid=_poke63.searchid.replace(/, tera:[a-z]+/i,'');
this.scene.animTransform(_poke63);
this.scene.resetStatbar(_poke63);
this.log(args,kwArgs);
}
break;
}
default:{
this.log(args,kwArgs,preempt);
break;
}
}
};_proto3.
run=function run(str,preempt){
if(!preempt&&this.preemptStepQueue.length&&str===this.preemptStepQueue[0]){
this.preemptStepQueue.shift();
this.scene.preemptCatchup();
return;
}
if(!str)return;
var _BattleTextParser$par=BattleTextParser.parseBattleLine(str),args=_BattleTextParser$par.args,kwArgs=_BattleTextParser$par.kwArgs;
if(this.scene.maybeCloseMessagebar(args,kwArgs)){
this.currentStep--;
this.activeMoveIsSpread=null;
return;
}

var nextArgs=[''];
var nextKwargs={};
var nextLine=this.stepQueue[this.currentStep+1]||'';
if(nextLine.startsWith('|-')){var _BattleTextParser$par2=BattleTextParser.parseBattleLine(nextLine);nextArgs=_BattleTextParser$par2.args;nextKwargs=_BattleTextParser$par2.kwArgs;}
if(this.debug){
if(args[0].startsWith('-')||args[0]==='detailschange'){this.runMinor(args,kwArgs,nextArgs,nextKwargs);}else
{this.runMajor(args,kwArgs,preempt);}
}else{
try{
if(args[0].startsWith('-')||args[0]==='detailschange'){this.runMinor(args,kwArgs,nextArgs,nextKwargs);}else
{this.runMajor(args,kwArgs,preempt);}
}catch(err){var _this$subscription10;
this.log(['majorerror','Error parsing: '+str+' ('+err+')']);
if(err.stack){
var stack=(''+err.stack).split('\n');for(var _i93=0;_i93<
stack.length;_i93++){var line=stack[_i93];
if(/\brun\b/.test(line)){break;}
this.log(['error',line]);
}
}
(_this$subscription10=this.subscription)==null||_this$subscription10.call(this,'error');
}
}
if(nextLine.startsWith('|start')||args[0]==='teampreview'){
if(this.turn===-1){
this.turn=0;
this.scene.updateBgm();
}
}
};_proto3.
checkActive=function checkActive(poke){
if(!poke.side.active[poke.slot]){poke.side.replace(poke);}
return false;
};_proto3.
pause=function pause(){var _this$subscription11;
this.paused=true;
this.scene.pause();
(_this$subscription11=this.subscription)==null||_this$subscription11.call(this,'paused');
};_proto3.







play=function play(){var _this$subscription12;
this.paused=false;
this.started=true;
this.scene.resume();
this.nextStep();
(_this$subscription12=this.subscription)==null||_this$subscription12.call(this,'playing');
};_proto3.
skipTurn=function skipTurn(){this.seekBy(1);};_proto3.
seekBy=function seekBy(deltaTurn){var _this$seeking;
if(this.seeking===Infinity&&deltaTurn<0){return this.seekTurn(this.turn+1);}
this.seekTurn(((_this$seeking=this.seeking)!=null?_this$seeking:this.turn)+deltaTurn);
};_proto3.
seekTurn=function seekTurn(turn,forceReset){
if(isNaN(turn))return;
turn=Math.max(Math.floor(turn),0);
if(this.seeking!==null&&turn>this.turn&&!forceReset){
this.seeking=turn;
return;
}
if(turn===0){var _this$subscription13;
this.seeking=null;
this.resetStep();
this.scene.animationOn();
if(this.paused)(_this$subscription13=this.subscription)==null||_this$subscription13.call(this,'paused');
return;
}
this.seeking=turn;
if(turn<=this.turn||forceReset){
this.scene.animationOff();
this.resetStep();
}else if(this.atQueueEnd){
this.scene.animationOn();
this.seeking=null;
}else{
this.scene.animationOff();
this.nextStep();
}
};_proto3.
stopSeeking=function stopSeeking(){var _this$subscription14;
this.seeking=null;
this.scene.animationOn();
(_this$subscription14=this.subscription)==null||_this$subscription14.call(this,this.paused?'paused':'playing');
};_proto3.
shouldStep=function shouldStep(){
if(this.atQueueEnd)return false;
if(this.seeking!==null)return true;
return!(this.paused&&this.turn>=0);
};_proto3.
nextStep=function nextStep(){var _this4=this;
if(!this.shouldStep())return;
var time=Date.now();
this.scene.startAnimations();
var animations=undefined;
var interruptionCount;
do{
this.waitForAnimations=true;
if(this.currentStep>=this.stepQueue.length){var _this$subscription15;
this.atQueueEnd=true;
if(!this.ended&&this.isReplay)this.prematureEnd();
this.stopSeeking();
if(this.ended){this.scene.updateBgm();}
(_this$subscription15=this.subscription)==null||_this$subscription15.call(this,'atqueueend');
return;
}
this.run(this.stepQueue[this.currentStep]);
this.currentStep++;
if(this.waitForAnimations===true){animations=this.scene.finishAnimations();}else
if(this.waitForAnimations==='simult'){this.scene.timeOffset=0;}
if(Date.now()-time>300){
interruptionCount=this.scene.interruptionCount;
setTimeout(function(){if(interruptionCount===_this4.scene.interruptionCount){_this4.nextStep();}},1);
return;
}
}while(!animations&&this.shouldStep());
if(this.paused&&this.turn>=0&&this.seeking===null){

this.scene.pause();
return;
}
if(!animations)return;
interruptionCount=this.scene.interruptionCount;
animations.done(function(){if(interruptionCount===_this4.scene.interruptionCount){_this4.nextStep();}});
};_proto3.
setQueue=function setQueue(queue){
this.stepQueue=queue;
this.resetStep();
};_proto3.
setMute=function setMute(mute){this.scene.setMute(mute);};return Battle;}();



if(typeof require==='function'){
global.Battle=Battle;
global.Pokemon=Pokemon;
}
//# sourceMappingURL=battle.js.map