"use strict";/**
 * Pokemon Showdown Tooltips
 * A file for generating tooltips for battles. This should be IE7+ and
 * use the DOM directly.
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */var






ModifiableValue=function(){











function ModifiableValue(battle,pokemon,serverPokemon){this.value=0;this.maxValue=0;this.comment=void 0;this.battle=void 0;this.pokemon=void 0;this.serverPokemon=void 0;this.itemName=void 0;this.abilityName=void 0;this.abilityName2=void 0;this.weatherName=void 0;this.isAccuracy=false;
this.comment=[];
this.battle=battle;
this.pokemon=pokemon;
this.serverPokemon=serverPokemon;
this.itemName=this.battle.dex.items.get(serverPokemon.item).name;
var ability=serverPokemon.ability||(pokemon==null?void 0:pokemon.ability)||serverPokemon.baseAbility;
var ability2=serverPokemon.ability2||(pokemon==null?void 0:pokemon.ability2)||serverPokemon.baseAbility2;
this.abilityName=this.battle.dex.abilities.get(ability).name;
this.abilityName2=ability2?this.battle.dex.abilities.get(ability2).name:'';
this.weatherName=this.battle.dex.moves.get(battle.weather).exists?
this.battle.dex.moves.get(battle.weather).name:this.battle.dex.abilities.get(battle.weather).name;
}var _proto=ModifiableValue.prototype;_proto.
reset=function reset(){var value=arguments.length>0&&arguments[0]!==undefined?arguments[0]:0;var isAccuracy=arguments.length>1?arguments[1]:undefined;
this.value=value;
this.maxValue=0;
this.isAccuracy=!!isAccuracy;
this.comment=[];
};_proto.
tryItem=function tryItem(itemName){var _this$pokemon;
if(itemName!==this.itemName)return false;
if(this.battle.hasPseudoWeather('Magic Room')){
this.comment.push(" ("+itemName+" suppressed by Magic Room)");
return false;
}
if((_this$pokemon=this.pokemon)!=null&&_this$pokemon.volatiles['embargo']){
this.comment.push(" ("+itemName+" suppressed by Embargo)");
return false;
}
var ignoreKlutz=["Macho Brace","Power Anklet","Power Band","Power Belt","Power Bracer","Power Lens","Power Weight"];
if(this.tryAbility('Klutz')&&!ignoreKlutz.includes(itemName)){
this.comment.push(" ("+itemName+" suppressed by Klutz)");
return false;
}
return true;
};_proto.
tryAbility=function tryAbility(abilityName){var _this$pokemon2;
var slot=abilityName===this.abilityName?1:abilityName===this.abilityName2?2:0;
if(!slot)return false;
if((_this$pokemon2=this.pokemon)!=null&&_this$pokemon2.volatiles['gastroacid']){
this.comment.push(" ("+abilityName+" suppressed by Gastro Acid)");
return false;
}
if(slot===1){var _this$pokemon3;if(!((_this$pokemon3=this.pokemon)!=null&&_this$pokemon3.effectiveAbility(this.serverPokemon)))return false;}else
{var _this$pokemon4;if(!((_this$pokemon4=this.pokemon)!=null&&_this$pokemon4.effectiveAbility2(this.serverPokemon)))return false;}
return true;
};_proto.
tryWeather=function tryWeather(weatherName){
if(!this.weatherName)return false;
if(!weatherName)weatherName=this.weatherName;else
if(weatherName!==this.weatherName)return false;for(var _i2=0,_this$battle$sides2=
this.battle.sides;_i2<_this$battle$sides2.length;_i2++){var side=_this$battle$sides2[_i2];for(var _i4=0,_side$active2=
side.active;_i4<_side$active2.length;_i4++){var active=_side$active2[_i4];
if(active&&['Air Lock','Cloud Nine'].includes(active.ability)){
this.comment.push(" ("+weatherName+" suppressed by "+active.ability+")");
return false;
}
}
}
return true;
};_proto.
itemModify=function itemModify(factor,itemName){
if(!itemName)itemName=this.itemName;
if(!itemName)return false;
if(!this.tryItem(itemName))return false;
return this.modify(factor,itemName);
};_proto.
abilityModify=function abilityModify(factor,abilityName){
if(!this.tryAbility(abilityName))return false;
return this.modify(factor,abilityName);
};_proto.
weatherModify=function weatherModify(factor,weatherName,name){
if(!weatherName)weatherName=this.weatherName;
if(!weatherName)return false;
if(!this.tryWeather(weatherName))return false;
return this.modify(factor,name||weatherName);
};_proto.
modify=function modify(factor,name){
if(factor===0){
if(name)this.comment.push(" ("+name+")");
this.value=0;
this.maxValue=0;
return true;
}
if(name)this.comment.push(" ("+this.round(factor)+"&times; from "+name+")");
this.value*=factor;
if(!(name==='Technician'&&this.maxValue>60))this.maxValue*=factor;
if(this.battle.tier.includes('Super Staff Bros')&&!(name==='Confirmed Town'&&this.maxValue>60))this.maxValue*=factor;
return true;
};_proto.
set=function set(value,reason){
if(reason)this.comment.push(" ("+reason+")");
this.value=value;
this.maxValue=0;
return true;
};_proto.
setRange=function setRange(value,maxValue,reason){
if(reason)this.comment.push(" ("+reason+")");
this.value=value;
this.maxValue=maxValue;
return true;
};_proto.
round=function round(value){return value?Number(value.toFixed(2)):0;};_proto.
toString=function toString(){
var valueString;
if(this.isAccuracy){valueString=this.value?this.round(this.value)+"%":"can't miss";}else
{valueString=this.value?""+this.round(this.value):"";}
if(this.maxValue){valueString+=" to "+this.round(this.maxValue)+(this.isAccuracy?'%':'');}
return valueString+this.comment.join('');
};return ModifiableValue;}();














var ABILITY_EFFECTIVENESS={

'Superconductor':[{type:'Electric',mult:0}],
'Ore Eater':[{type:'Steel',mult:0}],
'Rock Body':[{type:'Rock',mult:0}],
'Flash Fire':[{type:'Fire',mult:0}],
'Lightning Rod':[{type:'Electric',mult:0}],
'Plus':[{type:'Electric',mult:0}],
'Volt Absorb':[{type:'Electric',mult:0}],
'Water Absorb':[{type:'Water',mult:0}],
'Dry Skin':[{type:'Water',mult:0}],
'Ice Body':[{type:'Ice',mult:0}],
'Motor Drive':[{type:'Electric',mult:0}],
'Storm Drain':[{type:'Water',mult:0}],
'Water Compaction':[{type:'Water',mult:0}],
'Teravolt':[{type:'Fire',mult:0}],
'Turboblaze':[{type:'Electric',mult:0}],
'Earth Eater':[{type:'Ground',mult:0}],
'Well-Baked Body':[{type:'Fire',mult:0}],
'Sap Sipper':[{type:'Grass',mult:0}],

'Hardtop Carapace':[{flag:'bomb',mult:0},{flag:'crush',mult:0}],
'Ramparts':[{flag:'pierce',mult:0}],
'Soundproof':[{flag:'sound',mult:0}],
'Filter':[{flag:'powder',mult:0}],
'Solid Rock':[{flag:'slicing',mult:0}],
'Overcoat':[{flag:'powder',mult:0}],
'Bulletproof':[{flag:'bullet',mult:0}],
'Prism Armor':[{flag:'beam',mult:0},{flag:'light',mult:0}],
'Shadow Shield':[{flag:'shadow',mult:0}],
'Aura Master':[{flag:'aura',mult:0}],
'Balloon Physics':[{flag:'launch',mult:0},{flag:'sweep',mult:0}],
"Storm's Eye":[{flag:'wind',mult:0}],
'Wind Rider':[{flag:'wind',mult:0}],

'Astral Aspect':[{flag:'aura',mult:0},{flag:'lunar',mult:0},{flag:'solar',mult:0}],
'Lunar Aspect':[{flag:'lunar',mult:0},{flag:'solar',mult:2}],
'Nightbloom':[{flag:'lunar',mult:0}],
'Solar Aspect':[{flag:'solar',mult:0},{flag:'lunar',mult:2}],
'Resonance':[{flag:'sound',mult:0},{flag:'wind',mult:0}],
'Justified':[{type:'Dark',mult:0},{flag:'binding',mult:0.5},{flag:'sweep',mult:0.5},{flag:'shadow',mult:0.5}],
'Magma Armor':[{type:'Water',mult:0},{type:'Fire',mult:0.5},{type:'Ice',mult:0.5}],

'Moss Armor':[{type:'Electric',mult:0.5},{type:'Ground',mult:0.5},{type:'Water',mult:0.5}],
'Mud Armor':[{type:'Electric',mult:0.5},{type:'Fire',mult:0.5},{type:'Rock',mult:0.5}],
'Magnetic Pulse':[{type:'Electric',mult:0.5}],
'Thick Fat':[{type:'Ice',mult:0.5},{type:'Fire',mult:0.5},{flag:'punch',mult:0.5}],
'Heatproof':[{type:'Fire',mult:0.5},{type:'Ice',mult:0.5}],
'Flare Boost':[{type:'Fire',mult:0.5}],
'Dragon Skin':[
{type:'Dragon',mult:0.5},{type:'Electric',mult:0.5},
{type:'Fire',mult:0.5},{type:'Grass',mult:0.5},{type:'Water',mult:0.5}],

'Purifying Salt':[{type:'Ghost',mult:0.5},{type:'Water',mult:0.5}],
'Water Bubble':[{type:'Fire',mult:0.5},{flag:'crush',mult:0.5},{flag:'explosive',mult:0.5},{flag:'sound',mult:0.5}],
'Fluffy':[{type:'Fire',mult:2},{flag:'contact',mult:0.5}],
'Illuminate':[{type:'Dark',mult:0.5},{flag:'shadow',mult:0.5}],


'Rampart':[{flag:'breath',mult:0.5},{flag:'contact',mult:0.5},{flag:'wind',mult:0.5},{flag:'bomb',mult:2},{flag:'bullet',mult:2},{flag:'explosive',mult:2}],
'Marvel Scale':[{flag:'light',mult:0.5}],
'Magic Guard':[{flag:'magic',mult:0.5}],
'Cursed Body':[{flag:'magic',mult:1.5}],
'Heavy Metal':[{flag:'sweep',mult:2}],
'Light Metal':[{flag:'wind',mult:2}],
'Fur Coat':[{flag:'claw',mult:2},{flag:'slicing',mult:2}],
'Full Metal Body':[
{flag:'bullet',mult:0.5},{flag:'kick',mult:0.5},{flag:'pierce',mult:0.5},
{flag:'punch',mult:0.5},{flag:'slicing',mult:0.5}],

'Power of Alchemy':[{flag:'magic',mult:0.75}],
'Good as Gold':[{flag:'slicing',mult:2}],
'Punk Rock':[{flag:'sound',mult:0.5}],
'Volvation':[
{flag:'bullet',mult:0.5},{flag:'bite',mult:0.5},{flag:'bomb',mult:0.5},{flag:'claw',mult:0.5},
{flag:'explosive',mult:0.5},{flag:'kick',mult:0.5},{flag:'pierce',mult:0.5},{flag:'punch',mult:0.5},{flag:'slicing',mult:0.5}]

};

















var VOLATILE_EFFECTIVENESS={
harden:{
name:'Harden',
entries:[
{flag:'sweep',mult:1.5},
{flag:'claw',mult:0.75},{flag:'crush',mult:0.75},{flag:'explosive',mult:0.75},
{flag:'kick',mult:0.75},{flag:'punch',mult:0.75},{flag:'slicing',mult:0.75},
{flag:'throw',mult:0.75},{flag:'weapon',mult:0.75}]

},


disperse:{
name:'Disperse',
entries:[
{flag:'breath',mult:0.75},{flag:'wing',mult:0.75},
{flag:'explosive',mult:1.5},{flag:'wind',mult:1.5}]

},
tarshot:{name:'Tar Shot',entries:[{type:'Fire',mult:2}]},
defensecurl:{name:'Defense Curl',entries:[{flag:'spin',mult:1.5}]},


discombobulate:{name:'Discombobulate',entries:[{type:'Ground',mult:0}]},

magnetrise:{name:'Magnet Rise',entries:[{type:'Ground',mult:0}]}
};var
BattleTooltips=function(){

function BattleTooltips(battle){var _this=this;this.battle=void 0;this.






















































































clickTooltipEvent=function(e){
if(BattleTooltips.isLocked){
e.preventDefault();
e.stopImmediatePropagation();
}
};this.

holdLockTooltipEvent=function(e){
if(BattleTooltips.isLocked)BattleTooltips.hideTooltip();
var target=e.currentTarget;
_this.showTooltip(target);
var isClick=e.type==='mousedown'&&target.tagName==='BUTTON';
BattleTooltips.longTapTimeout=setTimeout(function(){
BattleTooltips.longTapTimeout=0;
_this.lockTooltip();
},isClick?BattleTooltips.LONG_CLICK_DELAY:BattleTooltips.LONG_TAP_DELAY);
if(isClick){$('#tooltipwrapper').addClass('tooltip-locking-click');}else
{$('#tooltipwrapper').addClass('tooltip-locking-tap');}
};this.
showTooltipEvent=function(e){
if(BattleTooltips.isLocked)return;
_this.showTooltip(e.currentTarget);
};this.battle=battle;}var _proto2=BattleTooltips.prototype;_proto2.renderStatusIcon=function renderStatusIcon(status){var file=BattleTooltips.STATUS_ICON_FILE[status];if(!file)return'';return"<img class=\"status-icon tooltip-status-icon\" src=\""+BattleTooltips.STATUS_ICON_PATH+file+"\" alt=\""+status+"\" />";};BattleTooltips.hideTooltip=function hideTooltip(){BattleTooltips.cancelLongTap();if(!BattleTooltips.elem)return;BattleTooltips.elem.parentNode.removeChild(BattleTooltips.elem);BattleTooltips.elem=null;BattleTooltips.parentElem=null;BattleTooltips.isLocked=false;$('#tooltipwrapper').removeClass('tooltip-locked tooltip-locking-click tooltip-locking-tap');};BattleTooltips.cancelLongTap=function cancelLongTap(){if(BattleTooltips.longTapTimeout){clearTimeout(BattleTooltips.longTapTimeout);BattleTooltips.longTapTimeout=0;}$('#tooltipwrapper').removeClass('tooltip-locking-click tooltip-locking-tap');};_proto2.lockTooltip=function lockTooltip(){if(BattleTooltips.elem&&!BattleTooltips.isLocked){BattleTooltips.isLocked=true;if(BattleTooltips.isPressed){$(BattleTooltips.parentElem).removeClass('pressed');BattleTooltips.isPressed=false;}$('#tooltipwrapper').addClass('tooltip-locked');}};_proto2.handleTouchEnd=function handleTouchEnd(e){BattleTooltips.cancelLongTap();if(!BattleTooltips.isLocked)BattleTooltips.hideTooltip();};_proto2.listen=function listen(elem){var _this2=this;var $elem=$(elem);$elem.on('mouseover','.has-tooltip',this.showTooltipEvent);$elem.on('click','.has-tooltip',this.clickTooltipEvent);$elem.on('focus','.has-tooltip',this.showTooltipEvent);$elem.on('mouseout','.has-tooltip',BattleTooltips.unshowTooltip);$elem.on('mousedown','.has-tooltip',this.holdLockTooltipEvent);$elem.on('blur','.has-tooltip',BattleTooltips.unshowTooltip);$elem.on('mouseup','.has-tooltip',BattleTooltips.unshowTooltip);$elem.on('touchstart','.has-tooltip',function(e){e.preventDefault();_this2.holdLockTooltipEvent(e);if(!BattleTooltips.parentElem){BattleTooltips.parentElem=e.currentTarget;}$(BattleTooltips.parentElem).addClass('pressed');BattleTooltips.isPressed=true;});$elem.on('touchend','.has-tooltip',function(e){e.preventDefault();if(e.currentTarget===BattleTooltips.parentElem&&BattleTooltips.isPressed){BattleTooltips.parentElem.click();}BattleTooltips.unshowTooltip();});$elem.on('touchleave','.has-tooltip',BattleTooltips.unshowTooltip);$elem.on('touchcancel','.has-tooltip',BattleTooltips.unshowTooltip);};BattleTooltips.

unshowTooltip=function unshowTooltip(){
if(BattleTooltips.isLocked)return;
if(BattleTooltips.isPressed){
$(BattleTooltips.parentElem).removeClass('pressed');
BattleTooltips.isPressed=false;
}
BattleTooltips.hideTooltip();
};_proto2.
showTooltip=function showTooltip(elem){
var args=(elem.dataset.tooltip||'').split('|');
var type=args[0];





var ownHeight=!!elem.dataset.ownheight;
var buf;
switch(type){
case'move':{
var move=this.battle.dex.moves.get(args[1]);
var teamIndex=parseInt(args[2],10);
var pokemon=this.battle.nearSide.active[teamIndex+this.battle.pokemonControlled*Math.floor(this.battle.mySide.n/2)];
var gmaxMove=args[3]?this.battle.dex.moves.get(args[3]):undefined;
if(!pokemon)return false;
var serverPokemon=this.battle.myPokemon[teamIndex];



var previewTeraType=args[4]||undefined;
buf=this.showMoveTooltip(move,type,pokemon,serverPokemon,gmaxMove,undefined,previewTeraType);
break;
}
case'guardaction':{
var _move=this.battle.dex.moves.get(args[1]);
var _teamIndex=parseInt(args[2],10);
var _pokemon=this.battle.nearSide.active[_teamIndex+this.battle.pokemonControlled*Math.floor(this.battle.mySide.n/2)];
if(!_pokemon)return false;
var _serverPokemon=this.battle.myPokemon[_teamIndex];
var cur=parseInt(args[3],10)||0;
var max=parseInt(args[4],10)||0;
buf=this.showGuardActionCDTooltip(_move,_pokemon,_serverPokemon,cur,max);
break;
}
case'megacharge':{
var _cur=parseInt(args[1],10)||0;
var _max=parseInt(args[2],10)||0;
var _teamIndex2=args[3]?parseInt(args[3],10):null;
buf=this.showMegaChargeTooltip(_cur,_max,_teamIndex2);
break;
}
case'teracharge':{
var _cur2=parseInt(args[1],10)||0;
var _max2=parseInt(args[2],10)||0;
var alreadyTera=args[3]==='1';
var teraType=args[4]||'';
var _teamIndex3=args[5]?parseInt(args[5],10):null;
var canEmpower=args[6]==='1';
buf=this.showTeraChargeTooltip(_cur2,_max2,alreadyTera,teraType,_teamIndex3,canEmpower);
break;
}
case'itemcard':{
var item=this.battle.dex.items.get(args[1]);
buf=this.showItemCardTooltip(item);
break;
}
case'effectiveness':{
buf=this.showEffectivenessTooltip(args[1]||'');
break;
}
case'pokemon':{

var sideIndex=parseInt(args[1],10);
var side=this.battle.sides[sideIndex];
var pokemonIndex=parseInt(args[2],10);
var _pokemon2=side.pokemon[pokemonIndex];
var _serverPokemon2=null;
if(side===this.battle.mySide&&this.battle.myPokemon){_serverPokemon2=this.battle.myPokemon[pokemonIndex];}
if(side===this.battle.mySide.ally&&this.battle.myAllyPokemon){_serverPokemon2=this.battle.myAllyPokemon[pokemonIndex];}
if(args[3]==='illusion'){
buf='';
var species=_pokemon2.getBaseSpecies().baseSpecies;
var index=1;for(var _i6=0,_side$pokemon2=
side.pokemon;_i6<_side$pokemon2.length;_i6++){var otherPokemon=_side$pokemon2[_i6];
if(otherPokemon.getBaseSpecies().baseSpecies===species){
buf+=this.showPokemonTooltip(otherPokemon,null,false,index);
index++;
}
}
}else{buf=this.showPokemonTooltip(_pokemon2,_serverPokemon2);}
break;
}
case'teambar':{var _s$fullTeam,_s$sidebarPokemon;
var _sideIndex=parseInt(args[1],10);
var _side=this.battle.sides[_sideIndex];
var _pokemonIndex=parseInt(args[2],10);
var s=_side;
var livePokemon=_side.pokemon[_pokemonIndex];
var fullTeam=((_s$fullTeam=s.fullTeam)!=null&&_s$fullTeam.length?s.fullTeam:null)||((_s$sidebarPokemon=s.sidebarPokemon)!=null&&_s$sidebarPokemon.length?s.sidebarPokemon:null)||_side.pokemon||[];
var _pokemon3=(livePokemon!=null&&livePokemon.ident?livePokemon:null)||fullTeam[_pokemonIndex];
if(!_pokemon3){buf='';break;}
buf=this.showPokemonTooltip(_pokemon3,null,false,undefined,true);
break;
}
case'activepokemon':{


var _sideIndex2=parseInt(args[1],10);
var _side2=this.battle.sides[+this.battle.viewpointSwitched^_sideIndex2];
var activeIndex=parseInt(args[2],10);
var _pokemonIndex2=activeIndex;
if(activeIndex>=1&&this.battle.sides.length>2){
_pokemonIndex2-=1;
_side2=this.battle.sides[_side2.n+2];
}
var _pokemon4=_side2.active[activeIndex];
var _serverPokemon3=null;
if(_side2===this.battle.mySide&&this.battle.myPokemon){_serverPokemon3=this.battle.myPokemon[_pokemonIndex2];}
if(_side2===this.battle.mySide.ally&&this.battle.myAllyPokemon){_serverPokemon3=this.battle.myAllyPokemon[_pokemonIndex2];}
if(!_pokemon4)return false;
buf=this.showPokemonTooltip(_pokemon4,_serverPokemon3,true);
break;
}
case'switchpokemon':{


var _activeIndex=parseInt(args[1],10);
var _serverPokemon4=this.battle.myPokemon[_activeIndex];





var _pokemon5=_serverPokemon4?this.battle.findCorrespondingPokemon(_serverPokemon4):null;
buf=this.showPokemonTooltip(_pokemon5,_serverPokemon4);
break;
}
case'allypokemon':{



var _activeIndex2=parseInt(args[1],10);
var _pokemon6=null;



var _serverPokemon5=this.battle.myAllyPokemon?this.battle.myAllyPokemon[_activeIndex2]:null;
buf=this.showPokemonTooltip(_pokemon6,_serverPokemon5);
break;
}
case'field':{
buf=this.showFieldTooltip();
break;
}
default:

Promise.resolve(new Error("unrecognized type"));
buf="<p class=\"message-error\" style=\"white-space: pre-wrap\">"+new Error("unrecognized type").stack+"</p>";
}
this.placeTooltip(buf,elem,ownHeight,type);
return true;
};_proto2.
placeTooltip=function placeTooltip(innerHTML,hoveredElem,notRelativeToParent,type){
var $elem;
if(hoveredElem){$elem=$(hoveredElem);}else
{
$elem=this.battle.scene.$turn;
notRelativeToParent=true;
}
var hoveredX1=$elem.offset().left;
if(!notRelativeToParent){$elem=$elem.parent();}
var hoveredY1=$elem.offset().top;
var hoveredY2=hoveredY1+$elem.outerHeight();


var x=Math.max(hoveredX1-2,0);
var y=Math.max(hoveredY1-5,0);
var $wrapper=$('#tooltipwrapper');
if(!$wrapper.length){
$wrapper=$("<div id=\"tooltipwrapper\" role=\"tooltip\"></div>");
$(document.body).append($wrapper);
$wrapper.on('click',function(e){
try{
var selection=window.getSelection();
if(selection.type==='Range')return;
}catch(_unused){}
BattleTooltips.hideTooltip();
});
}else{$wrapper.removeClass('tooltip-locked');}
var hasPanel=innerHTML.includes('tooltip-with-panel');
var tooltipWidth=hasPanel?546:300;
$wrapper.css({
left:Math.min(x,document.documentElement.clientWidth-(tooltipWidth+100)),
top:y
});
var widthOverride=hasPanel?" style=\"width:"+tooltipWidth+"px;\"":'';
innerHTML="<div class=\"tooltipinner\"><div class=\"tooltip tooltip-"+type+"\""+widthOverride+">"+innerHTML+"</div></div>";
$wrapper.html(innerHTML).appendTo(document.body);
BattleTooltips.elem=$wrapper.find('.tooltip')[0];
BattleTooltips.isLocked=false;
var height=$(BattleTooltips.elem).outerHeight();
if(y-height<1){


y=hoveredY2+height+5;
if(y>document.documentElement.clientHeight){y=height+1;}
$wrapper.css('top',y);
}else if(y<75){

y=hoveredY2+height+5;
if(y<document.documentElement.clientHeight){$wrapper.css('top',y);}
}
var width=$(BattleTooltips.elem).outerWidth();
var availableWidth=document.documentElement.clientWidth+window.scrollX;
if(x>availableWidth-width-2){
x=availableWidth-width-2;
$wrapper.css('left',x);
}else if(x>document.documentElement.clientWidth-400){$wrapper.css('left',x);}
BattleTooltips.parentElem=hoveredElem||null;
return true;
};_proto2.
hideTooltip=function hideTooltip(){BattleTooltips.hideTooltip();};_proto2.








showMoveTooltip=function showMoveTooltip(
move,isZOrMax,pokemon,serverPokemon,
gmaxMove,cooldownText,previewTeraType)
{var _this3=this;
var text='';
var zEffect='';
var foeActive=pokemon.side.foe.active;
if(this.battle.gameType==='freeforall'){foeActive=[].concat(foeActive,pokemon.side.active).filter(function(active){return active!==pokemon;});}

if(pokemon.ability==='(suppressed)')serverPokemon.ability='(suppressed)';
var ability=toID(serverPokemon.ability||pokemon.ability||serverPokemon.baseAbility);
var item=this.battle.dex.items.get(serverPokemon.item);
var value=new ModifiableValue(this.battle,pokemon,serverPokemon);
var _this$getMoveType=this.getMoveType(move,value,gmaxMove||isZOrMax==='maxmove'),moveType=_this$getMoveType[0],category=_this$getMoveType[1];



var previewFlags=null;
if(previewTeraType&&move.id==='terablast'){
var previewType=this.battle.dex.types.get(previewTeraType);
if(previewType.exists)moveType=previewType.name;



var teraBlastTypeFlags={
Dark:['aura'],Dragon:['breath'],Fairy:['explosive'],Fighting:['punch'],
Fire:['breath'],Flying:['wind'],Grass:['beam','light'],
Ground:['explosive'],Normal:['beam','light']
};
var extraFlags=teraBlastTypeFlags[previewTeraType];
if(extraFlags){
previewFlags=Object.assign({},move.flags);for(var _i8=0;_i8<
extraFlags.length;_i8++){var flag=extraFlags[_i8];previewFlags[flag]=1;}
}
}
var categoryDiff=move.category!==category;
if(categoryDiff||previewFlags){
move=new Move(move.id,move.name,Object.assign({},
move,{
category:category},
previewFlags?{flags:previewFlags}:{})
);
}








var headerFlagIcons=Object.keys(move.flags||{}).
filter(function(f){return move.flags[f];}).
map(function(f){return _this3.renderSmallFlagIcon(f);}).
filter(function(html){return html!==null;});
var flagGridHtml='';
if(headerFlagIcons.length){
var rows=[];
for(var i=0;i<headerFlagIcons.length;i+=2){
rows.push("<span class=\"movetooltip-flagrow\">"+headerFlagIcons.slice(i,i+2).join('')+"</span>");
}
flagGridHtml="<span class=\"movetooltip-flaggrid\">"+rows.join('')+"</span>";
}
text+="<h2 style=\"position:relative;\">"+move.name+"<br />";
text+=Dex.getTypeIcon(moveType,false,move.type2||null);
text+=" "+Dex.getCategoryIcon(category);
text+=flagGridHtml;
text+="</h2>";

var showingMultipleBasePowers=false;
if(category!=='Status'&&foeActive.length>1){



var prevBasePower=null;
var basePower='';
var difference=false;
var basePowers=[];for(var _i10=0,_foeActive2=
foeActive;_i10<_foeActive2.length;_i10++){var active=_foeActive2[_i10];
if(!active)continue;
value=this.getMoveBasePower(move,moveType,value,active);
basePower=""+value;
if(prevBasePower===null)prevBasePower=basePower;
if(prevBasePower!==basePower)difference=true;
basePowers.push("Base power vs "+active.name+": "+basePower);
}
if(difference){
text+='<p>'+basePowers.join('<br />')+'</p>';
showingMultipleBasePowers=true;
}

}
if(!showingMultipleBasePowers&&category!=='Status'){
var activeTarget=foeActive[0]||foeActive[1]||foeActive[2];
value=this.getMoveBasePower(move,moveType,value,activeTarget);
text+="<p>Base power: "+value+"</p>";
}
var accuracy=this.getMoveAccuracy(move,value);

if(move.id==='naturepower'){
var calls;
if(this.battle.gen>5){
if(this.battle.isTerrain('Electric Terrain')){calls='Thunderbolt';}else
if(this.battle.isTerrain('Grassy Terrain')){calls='Energy Ball';}else
if(this.battle.isTerrain('Misty Terrain')){calls='Moonblast';}else
if(this.battle.isTerrain('Psychic Terrain')){calls='Psychic';}else
{calls='Tri Attack';}
}else if(this.battle.gen>3){calls='Earthquake';}else
{calls='Swift';}
var calledMove=this.battle.dex.moves.get(calls);
text+="Calls "+Dex.getTypeIcon(this.getMoveType(calledMove,value)[0])+" "+calledMove.name;
}
text+="<p>Accuracy: "+accuracy+"</p>";
if(cooldownText)text+="<p>"+cooldownText+"</p>";
if(zEffect)text+="<p>Z-Effect: "+zEffect+"</p>";
if(this.battle.hardcoreMode){text+="<p class=\"tooltip-section\">"+move.shortDesc+"</p>";}else
{
text+='<p class="tooltip-section">';
if(move.priority>1){text+="Nearly always moves first <em>(priority +"+move.priority+")</em>.</p><p>";}else
if(move.priority<=-1){text+="Nearly always moves last <em>(priority &minus;"+-move.priority+")</em>.</p><p>";}else
if(move.priority===1){text+="Usually moves first <em>(priority +"+move.priority+")</em>.</p><p>";}else
{if(move.id==='grassyglide'&&this.battle.isTerrain('Grassy Terrain')){text+='Usually moves first <em>(priority +1)</em>.</p><p>';}}
text+=''+(move.desc||move.shortDesc||'')+'</p>';
if(this.battle.gameType==='doubles'||this.battle.gameType==='multi'){
if(move.target==='allAdjacent'){text+='<p>&#x25ce; Hits both foes and ally.</p>';}else
if(move.target==='allAdjacentFoes'){text+='<p>&#x25ce; Hits both foes.</p>';}
}else if(this.battle.gameType==='triples'){
if(move.target==='allAdjacent'){text+='<p>&#x25ce; Hits adjacent foes and allies.</p>';}else
if(move.target==='allAdjacentFoes'){text+='<p>&#x25ce; Hits adjacent foes.</p>';}else
if(move.target==='any'){text+='<p>&#x25ce; Can target distant Pok&eacute;mon in Triples.</p>';}
}else if(this.battle.gameType==='freeforall'){
if(move.target==='allAdjacent'||move.target==='allAdjacentFoes'){text+='<p>&#x25ce; Hits all foes.</p>';}else
if(move.target==='adjacentAlly'){text+='<p>&#x25ce; Can target any foe in Free-For-All.</p>';}
}
if(move.flags.defrost){text+="<p class=\"movetag\">The user thaws out if it is frozen.</p>";}
if(!move.flags.protect&&!['self','allySide'].includes(move.target)){text+="<p class=\"movetag\">Not blocked by Protect <small>(and Detect, King's Shield, Spiky Shield)</small></p>";}
if(move.flags.bypasssub){text+="<p class=\"movetag\">Bypasses Substitute <small>(but does not break it)</small></p>";}
if(!move.flags.reflectable&&!['self','allySide'].includes(move.target)&&move.category==='Status'){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('nonreflectable')+" <small>(can't be bounced by Magic Coat/Bounce)</small></p>";}
if(move.flags.contact){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('contact')+" <small>(triggers Iron Barbs, Spiky Shield, etc)</small></p>";}
if(move.flags.sound){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('sound')+" <small>(doesn't affect Soundproof pokemon)</small></p>";}
if(move.flags.powder&&this.battle.gen>5){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('powder')+" <small>(doesn't affect Grass, Overcoat, Safety Goggles)</small></p>";}
if(move.flags.punch&&ability==='ironfist'){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('punch')+" <small>(boosted by Iron Fist)</small></p>";}
if(move.flags.pulse&&ability==='megalauncher'){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('pulse')+" <small>(boosted by Mega Launcher)</small></p>";}
if(move.flags.bite&&ability==='strongjaw'){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('bite')+" <small>(boosted by Strong Jaw)</small></p>";}
if((move.recoil||move.hasCrashDamage)&&ability==='reckless'){text+="<p class=\"movetag\">&#x2713; Recoil <small>(boosted by Reckless)</small></p>";}
if(move.flags.bullet){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('bullet')+" <small>(doesn't affect Bulletproof pokemon)</small></p>";}
if(move.flags.slicing){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('slicing')+" <small>(boosted by Sharpness)</small></p>";}
if(move.flags.wind){text+="<p class=\"movetag\">"+this.renderSmallFlagIcon('wind')+" <small>(activates Wind Power and Wind Rider)</small></p>";}

if(this.battle.gen===1&&!toID(this.battle.tier).includes('stadium')&&
['recover','softboiled','rest'].includes(move.id)){
var hpValues=[];

var hp=serverPokemon.maxhp-255;
if(hp>0&&hp%256!==0){
hpValues.push(hp);
if(hp-256>0){hpValues.push(hp-256);}
}
var failMessage=hpValues.length?"Fails if current HP is "+hpValues.join(' or ')+".":'';
if(hpValues.includes(serverPokemon.hp))failMessage="<strong class=\"message-error\">"+failMessage+"</strong>";
if(failMessage)text+="<p>"+failMessage+"</p>";
}
if(this.battle.gen===1&&!toID(this.battle.tier).includes('stadium')&&
move.id==='substitute'){
var selfKO=serverPokemon.maxhp%4===0?serverPokemon.maxhp/4:null;
var _failMessage=selfKO?"KOs yourself if current HP is exactly "+selfKO+".":'';
if(selfKO===serverPokemon.hp)_failMessage="<strong class=\"message-error\">"+_failMessage+"</strong>";
if(_failMessage)text+="<p>"+_failMessage+"</p>";
}
}
return text;
};_proto2.
showGuardActionCDTooltip=function showGuardActionCDTooltip(move,pokemon,serverPokemon,cur,max){
var remaining=Math.max(0,max-cur);
var cooldownText=cur>=max?"Guard Action Cooldown: Ready":"Guard Action Cooldown: "+

remaining+" more action"+(remaining===1?'':'s')+" <small>("+cur+"/"+max+")</small>";
return this.showMoveTooltip(move,'',pokemon,serverPokemon,undefined,cooldownText);
};_proto2.

getMegaTarget=function getMegaTarget(teamIndex){var _this$battle$myPokemo,_item$megaStone;
if(teamIndex==null)return null;
var serverPokemon=(_this$battle$myPokemo=this.battle.myPokemon)==null?void 0:_this$battle$myPokemo[teamIndex];
if(!serverPokemon)return null;
var base=this.battle.dex.species.get(serverPokemon.speciesForme);
var item=this.battle.dex.items.get(serverPokemon.item);
var targetName=(_item$megaStone=item.megaStone)==null?void 0:_item$megaStone[base.baseSpecies];
if(!targetName)return null;
var target=this.battle.dex.species.get(targetName);
return target.exists?{target:target,base:base}:null;
};_proto2.

getTeraFormeTarget=function getTeraFormeTarget(teamIndex,teraType){var _this$battle$myPokemo2;
if(teamIndex==null)return null;
var serverPokemon=(_this$battle$myPokemo2=this.battle.myPokemon)==null?void 0:_this$battle$myPokemo2[teamIndex];
if(!serverPokemon)return null;
var base=this.battle.dex.species.get(serverPokemon.speciesForme);
var root=this.battle.dex.species.get(base.baseSpecies||base.name);
if(root.name==='Terapagos'){
var target=this.battle.dex.species.get('Terapagos-Stellar');
return target.exists?{target:target,compareBase:base}:null;
}
if(root.name==='Ogerpon'){for(var _i12=0,_ref2=
root.otherFormes||[];_i12<_ref2.length;_i12++){var formeName=_ref2[_i12];
var forme=this.battle.dex.species.get(formeName);
var battleOnly=Array.isArray(forme.battleOnly)?forme.battleOnly:forme.battleOnly?[forme.battleOnly]:[];
if(forme.exists&&battleOnly.some(function(s){return toID(s)===toID(base.name);})&&forme.forme.endsWith('-Tera')){
return{target:forme,compareBase:base};
}
}
return null;
}
if(/^Mega(-[A-Z])?$/.test(base.forme||'')&&teraType){
var comboForme=base.forme+"-"+teraType;for(var _i14=0,_ref4=
root.otherFormes||[];_i14<_ref4.length;_i14++){var _formeName=_ref4[_i14];
var _forme=this.battle.dex.species.get(_formeName);
if(_forme.exists&&_forme.baseSpecies===base.baseSpecies&&_forme.forme===comboForme){
return{target:_forme,compareBase:base};
}
}
}
return null;
};_proto2.
renderFormeCardHeader=function renderFormeCardHeader(target){
var iconStyle=Dex.getPokemonIcon(target.name);
var typeHTML=target.types.map(function(t){return Dex.getTypeIcon(t);}).join('');
return"<p style=\"display:flex;align-items:center;gap:4px;margin-bottom:2px;\"><span class=\"picon\" style=\""+iconStyle+"\"></span><strong>"+BattleLog.escapeHTML(target.name)+"</strong> "+typeHTML+"</p>";
};_proto2.
renderFormeStatRows=function renderFormeStatRows(target,compareBase){
var statList=[
['HP','hp'],['Atk','atk'],['Def','def'],['SpA','spa'],['SpD','spd'],['Spe','spe']];

var buf='<table style="border-collapse:collapse;font-size:11px;">';for(var _i16=0;_i16<
statList.length;_i16++){var _ref5=statList[_i16];var label=_ref5[0];var key=_ref5[1];
var oldValue=compareBase.baseStats[key]||0;
var newValue=target.baseStats[key]||0;
var color=newValue>oldValue?'#3b82f6':newValue<oldValue?'#dc2626':'inherit';
buf+="<tr><td style=\"font-weight:bold;padding-right:6px;\">"+label+"</td><td style=\"text-align:right;\">"+oldValue+"</td>"+("<td style=\"padding:0 4px;\">&rarr;</td><td style=\"text-align:right;color:"+
color+";font-weight:bold;\">"+newValue+"</td></tr>");
}
buf+='</table>';
return buf;
};_proto2.
showMegaChargeTooltip=function showMegaChargeTooltip(cur,max,teamIndex){var _this4=this;
var text="<p><strong>Mega Charge</strong> <small>("+cur+"/"+max+")</small></p>";
var info=this.getMegaTarget(teamIndex);
if(info){var _target$guardAction;
var target=info.target,base=info.base;
text+=this.renderFormeCardHeader(target);
text+=this.renderFormeStatRows(target,base);
text+="<p class=\"tooltip-section\"><b>Ability:</b> "+BattleLog.escapeHTML(target.abilities[0]||'Unknown')+"</p>";
if((_target$guardAction=target.guardAction)!=null&&_target$guardAction.length){
var guardNames=target.guardAction.map(function(id){return _this4.battle.dex.moves.get(id).name;}).join(', ');
text+="<p class=\"tooltip-section\"><b>Guard Action:</b> "+BattleLog.escapeHTML(guardNames)+"</p>";
}
var comboForme=target.forme+"-Stellar";
var hasStellarCombo=(this.battle.dex.species.get(target.baseSpecies).otherFormes||[]).
some(function(f){return _this4.battle.dex.species.get(f).forme===comboForme;});
if(hasStellarCombo){
text+="<p class=\"tooltip-section\">"+BattleLog.escapeHTML(base.baseSpecies||base.name)+"'s Mega forme has a Stellar "+"upgrade. To use, first Mega Evolve, then while in the mega forme, Terastallize into the Stellar type.</p>";

}
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
}
text+="<p class=\"tooltip-section\">Mega Evolution is a powerful mid-battle transformation that can alter type, ";
text+="abilities, and boost stats, but requires a certain Mega Stone to be held, and "+max+" Mega Charge to activate. ";
text+="20 charge is gained per turn while no Mega is on the field. Drain rates depend on the letter associated ";
text+="with that Mega Evolution. While Terastallized, your Mega Charge does not drain. Mega stones cannot be ";
text+="destroyed or knocked off.</p>";
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
};_proto2.
showTeraChargeTooltip=function showTeraChargeTooltip(
cur,max,alreadyTera,teraType)

{var _this5=this;var teamIndex=arguments.length>4&&arguments[4]!==undefined?arguments[4]:null;var canEmpower=arguments.length>5?arguments[5]:undefined;
var text="<p><strong>Tera Charge</strong> <small>("+cur+"/"+max+")</small></p>";
if(alreadyTera&&!canEmpower){
text+="<p class=\"tooltip-section\">Only one of your Pokemon may be Terastallized at a time - this button ";
text+="is disabled until it reverts.</p>";
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
}
if(alreadyTera&&canEmpower){


text+="<p class=\"tooltip-section\">Terastallize is unavailable - another Pokemon is already ";
text+="Terastallized - but Tera Empower still works, since it doesn't Terastallize this Pokemon.</p>";
}
var info=cur>=max?this.getTeraFormeTarget(teamIndex,teraType||''):null;
if(info){var _target$guardAction2;
var target=info.target,compareBase=info.compareBase;
text+=this.renderFormeCardHeader(target);
text+=this.renderFormeStatRows(target,compareBase);
text+="<p class=\"tooltip-section\"><b>Ability:</b> "+BattleLog.escapeHTML(target.abilities[0]||'Unknown')+"</p>";
if((_target$guardAction2=target.guardAction)!=null&&_target$guardAction2.length){
var guardNames=target.guardAction.map(function(id){return _this5.battle.dex.moves.get(id).name;}).join(', ');
text+="<p class=\"tooltip-section\"><b>Guard Action:</b> "+BattleLog.escapeHTML(guardNames)+"</p>";
}
var stellarComboMoves={
Glimmora:['Tera Cannon','Meteor Beam'],Baxcalibur:['Tera Sever','Glaive Rush']
};
var comboPair=target.forme.endsWith('-Stellar')?stellarComboMoves[target.baseSpecies]:null;
if(comboPair){
text+="<p class=\"tooltip-section\"><b>Unique Move:</b> If this Pok\xE9mon knows "+comboPair[1]+", it becomes "+comboPair[0]+".</p>";
}else{
text+="<p class=\"tooltip-section\">"+BattleLog.escapeHTML(compareBase.name)+" changes forme when Terastallized into its required Tera type.</p>";
}
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
}
if(cur<max){
text+="<p class=\"tooltip-section\">Tera Empower spends 10 Tera Charge to make Tera Blast or Tera Starstorm ";
text+="strike as though you'd Terastallized into your Tera type - changing their type and possibly their ";
text+="category or target - without actually Terastallizing, so your own type stays the same. Usable any ";
text+="time your Tera Charge is at least 10 but not yet full; once it's full, Terastallize instead.</p>";
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
}
text+="<p class=\"tooltip-section\">Terastallizing changes your Pokemon's type and boosts STAB, and requires ";
text+=max+" Tera Charge to activate. Charge builds passively each turn, more slowly if an ally has already ";
text+="Terastallized this battle, and drains each turn your Pokemon stays Terastallized at a rate depending ";
text+="on its form. Charge is restored to 0 once it hits empty, reverting the Terastallization.</p>";
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
};_proto2.
showItemCardTooltip=function showItemCardTooltip(item){var _searchCtor$prototype;
var searchCtor=window.BattleSearch;
if(searchCtor!=null&&(_searchCtor$prototype=searchCtor.prototype)!=null&&_searchCtor$prototype.renderItemGridRow){
return"<div class=\"tooltipinner-wrapper\">"+searchCtor.prototype.renderItemGridRow(item,0,0,'','',true)+"</div>";
}
var text="<p><strong>"+item.name+"</strong></p><p>"+BattleLog.escapeHTML(item.shortDesc||item.desc||'')+"</p>";
return"<div class=\"tooltipinner-wrapper\">"+text+"</div>";
};_proto2.
showEffectivenessTooltip=function showEffectivenessTooltip(payload){var _this6=this,_this$battle$dex$move;
var esc=function(s){return BattleLog.escapeHTML(s);};
var POS_COLOR='#3d7dca';
var NEG_COLOR='#c43b3b';
var MAGIC_COLOR='#ff5fa9';
var MAGIC_TEXT_COLOR='#a3155f';
var ABILITY_TEXT_COLOR='#136b3a';
var TERA_COLOR='#0d9488';
var TERA_TEXT_COLOR='#0f766e';
var styledCaption=function(effectLabel){return BattleLog.effectivenessCaption(effectLabel,targetName);};
var TYPE_COLORS={
Normal:'#A8A878',Fire:'#F08030',Water:'#6890F0',Electric:'#F8D030',Grass:'#78C850',
Ice:'#98D8D8',Fighting:'#C03028',Poison:'#A040A0',Ground:'#E0C068',
Flying:'#A890F0',Psychic:'#F85888',Bug:'#A8B820',Rock:'#B8A038',
Ghost:'#705898',Dragon:'#7038F8',Dark:'#705848',Steel:'#B8B8D0',Fairy:'#EE99AC'
};
var cardBg=function(t1,t2){
var c1=TYPE_COLORS[t1]||'#888';
var c2=t2?TYPE_COLORS[t2]||'#888':c1;
return"background:linear-gradient(135deg, "+c1+"55, "+c2+"55);";
};
var typeIcon=function(type){return _this6.renderSmallTypeIcon(type);};
var flagIcon=function(flag){return _this6.renderSmallFlagIcon(flag);};
var badgeFor=function(mod){
var positive=mod>0;
var absMod=Math.abs(mod);
var icon;
if(absMod>=2)icon='quatro.png';else
if(absMod>=1.5)icon='tres.png';else
if(absMod>=1)icon='dos.png';else
icon='uno.png';
var iconUrl="https://play.pokemonshowdown.com/sprites/misc/"+icon;
var style=positive?
'filter: brightness(0) saturate(100%) invert(37%) sepia(93%) saturate(1247%) hue-rotate(199deg) brightness(97%) contrast(101%);':
'filter: brightness(0) saturate(100%) invert(20%) sepia(87%) saturate(3492%) hue-rotate(353deg) brightness(94%) contrast(93%); transform: scaleY(-1);';
return"<img src=\""+iconUrl+"\" style=\"position:absolute;top:-4px;right:-6px;width:10px;height:10px;"+style+"\" />";
};
var multLabel=function(mult){return'×'+(mult>=10?mult.toFixed(0):mult.toFixed(2)).replace(/\.?0+$/,'');};
var multText=function(mult,mod){
var color=mod>0?POS_COLOR:mod<0?NEG_COLOR:'inherit';
return"<strong style=\"color:"+color+";\">"+multLabel(mult)+"</strong>";
};
var stepMult=function(mod){return mod===0?1:Math.pow(2,mod);};
var tierText=function(mult){
if(mult>1){
if(mult>=Math.sqrt(4*5))return'Supremely effective!';
if(mult>=Math.sqrt(3*4))return'Extremely effective!';
if(mult>=Math.sqrt(2*3))return'Severely effective!';
if(mult>=Math.sqrt(1.5*2))return'Super effective!';
return'Very effective!';
}
if(mult<1){
if(mult<=Math.sqrt(0.2*0.25))return'Ineffective...';
if(mult<=Math.sqrt(0.25*(1/3)))return'Barely effective...';
if(mult<=Math.sqrt(1/3*0.5))return'Hardly effective...';
if(mult<=Math.sqrt(0.5*(1/1.5)))return'Not very effective...';
return'Mostly effective...';
}
return'Neutral';
};
var _split=(payload||'').split('##'),headerStr=_split[0],entriesStr=_split[1];
var _split2=(headerStr||'').split('~'),moveName=_split2[0],moveType=_split2[1],moveType2=_split2[2],moveCategory=_split2[3],moveFlagsStr=_split2[4],targetName=_split2[5],targetSpecies=_split2[6],targetType1=_split2[7],targetType2=_split2[8],totalModStr=_split2[9],targetIsTeraStr=_split2[10];var totalMod=parseFloat(totalModStr)||0;
var targetIsTerastallized=targetIsTeraStr==='1';
var moveFlags=(moveFlagsStr?moveFlagsStr.split(',').filter(Boolean):[]).
map(function(f){return flagIcon(f);}).filter(function(html){return html!==null;});
var cardStyle=function(t1,t2){var basis=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'50%';return"position:relative;border:1px solid #999;border-radius:5px;padding:4px 6px;flex:1 1 "+basis+";min-width:0;"+cardBg(t1,t2);};var flagsWrap='display:flex;flex-wrap:wrap;gap:3px;max-width:132px;margin-top:2px;';
var title="<div style=\"font-weight:bold;font-size:12px;padding-bottom:4px;margin-bottom:6px;border-bottom:1px solid #ccc;\">Effectiveness</div>";
var header="<div style=\"display:flex;align-items:stretch;gap:6px;\">";
header+="<div style=\""+cardStyle(moveType,moveType2,'58%')+"\">";
header+="<div style=\"position:absolute;top:3px;right:3px;\">"+Dex.getCategoryIcon(moveCategory)+"</div>";
header+="<strong style=\"display:block;padding-right:34px;\">"+esc(moveName||(moveType?moveType+' Attack':'Attack'))+"</strong>";
header+="<div style=\"display:flex;gap:3px;margin-top:2px;\">"+typeIcon(moveType)+(moveType2?typeIcon(moveType2):'')+"</div>";
if(moveFlags.length)header+="<div style=\""+flagsWrap+"\">"+moveFlags.join('')+"</div>";
header+="</div>";
header+="<div style=\"align-self:center;font-weight:bold;font-size:11px;\">VS.</div>";
header+="<div style=\""+cardStyle(targetType1,targetType2,'38%')+"text-align:center;\">";
header+="<span class=\"picon\" style=\""+Dex.getPokemonIcon(targetSpecies||targetName)+"\"></span>";
header+="<div><strong>"+esc(targetName||'?')+"</strong></div>";
header+="<div style=\"display:flex;gap:3px;margin-top:2px;justify-content:center;\">"+typeIcon(targetType1)+(targetType2?typeIcon(targetType2):'')+"</div>";
header+="</div></div>";
var entries=(entriesStr||'').split(';').filter(Boolean).map(function(entry){
var _entry$split=entry.split('~'),kind=_entry$split[0],label=_entry$split[1],defendingType=_entry$split[2],modStr=_entry$split[3],effectLabel=_entry$split[4],immuneStr=_entry$split[5],rawModStr=_entry$split[6];
return{
kind:kind,label:label,defendingType:defendingType,mod:parseFloat(modStr)||0,effectLabel:effectLabel||'',
immune:immuneStr==='1',
rawMod:rawModStr!==undefined&&rawModStr!==''?parseFloat(rawModStr):undefined
};
}).sort(function(a,b){return(b.immune?-100:b.mod)-(a.immune?-100:a.mod);});
var rows='';for(var _i18=0;_i18<
entries.length;_i18++){var _e$effectLabel,_e$effectLabel2,_e$effectLabel3;var e=entries[_i18];
if(!e.mod&&!e.immune&&!e.effectLabel)continue;
var flagHtml=e.kind==='flag'?flagIcon(e.label):null;
var sourceIcon=e.kind==='type'?typeIcon(e.label):flagHtml;
var isStackedMagic=e.effectLabel==='Magic Move + Magic Dust';
var isMagicBypass=isStackedMagic||e.effectLabel==='Magic Move'||e.effectLabel==='Magic Dust';
var magicBadgeText=isStackedMagic?'MAGIC²(1x)':"MAGIC("+(e.kind==='flag'?'0.75':'0.5')+"x)";
var levitateParts=(_e$effectLabel=e.effectLabel)!=null&&_e$effectLabel.startsWith('LEVITATE_STYLE:')?e.effectLabel.split(':'):null;
var levitateWouldBeMod=levitateParts?parseFloat(levitateParts[2])||0:0;



var levitateWouldBeText=levitateWouldBeMod<=-99?'0x':multLabel(stepMult(levitateWouldBeMod));




var quirkStyle=e.effectLabel&&!isMagicBypass?styledCaption(e.effectLabel):null;
var hasQuirkChange=e.kind==='type'&&e.rawMod!==undefined&&e.rawMod!==e.mod&&!!quirkStyle;
var quirkName=hasQuirkChange?e.effectLabel.slice(e.effectLabel.indexOf(':')+1).split(':')[0]||'Quirk':'';
var iconStack=sourceIcon?"<span style=\"position:relative;display:inline-block;\">"+
sourceIcon+(e.immune?'':badgeFor(e.mod))+"</span>":"<small"+(
quirkStyle?" style=\"color:"+quirkStyle.color+";\"":'')+">"+esc(e.label)+"</small>";




var defendingTypeIsAbility=
!!((_e$effectLabel2=e.effectLabel)!=null&&_e$effectLabel2.startsWith('EFFECT_QUIRK:'))||!!((_e$effectLabel3=e.effectLabel)!=null&&_e$effectLabel3.startsWith('ABILITY_QUIRK:'));
var targetIcon=!e.defendingType?'':
defendingTypeIsAbility?"<small>"+esc(e.defendingType)+"</small>":typeIcon(e.defendingType);
var rowMult=levitateParts?"<strong style=\"color:"+(
(quirkStyle==null?void 0:quirkStyle.color)||ABILITY_TEXT_COLOR)+";margin-right:6px;\">"+esc((levitateParts[1]||'Levitate').toUpperCase())+"(0x)</strong> <s style=\"opacity:0.6;\">"+levitateWouldBeText+"</s>":
e.immune?multText(0,-1):
isMagicBypass?"<strong style=\"color:"+MAGIC_TEXT_COLOR+";margin-right:6px;\">"+magicBadgeText+"</strong> <s style=\"opacity:0.6;\">0x</s>":
hasQuirkChange?"<strong style=\"color:"+
quirkStyle.color+";margin-right:6px;\">"+esc(quirkName)+" ("+multLabel(Math.pow(2,e.mod))+")</strong> <s style=\"opacity:0.6;\">"+(e.rawMod<=-99?'0x':multLabel(Math.pow(2,e.rawMod)))+"</s>":
e.kind==='type'?multText(Math.pow(2,e.mod),e.mod):
e.kind==='flag'?multText(e.mod>0?1.5:0.75,e.mod):
multText(Math.pow(2,e.mod),e.mod);
rows+="<div style=\"display:flex;flex-direction:column;gap:1px;padding:1px 0;\">";
rows+="<span style=\"display:flex;align-items:center;gap:4px;\">";
rows+=iconStack;
if(targetIcon){rows+=" <small>vs</small> "+targetIcon;}
rows+="<span style=\"margin-left:auto;flex:0 0 auto;min-width:34px;font-size:11px;display:flex;align-items:center;justify-content:flex-end;\">"+rowMult+"</span>";
rows+="</span></div>";
}
if(!rows)rows="<p class=\"tooltip-section\">No individual contributions recorded.</p>";


var magicLabels=new Set(entries.map(function(e){return e.effectLabel;}).filter(
function(l){return l==='Magic Move'||l==='Magic Dust'||l==='Magic Move + Magic Dust'||
l==='Magic Dust flips this resistance into a weakness';}
));







var dynamicMagicFlag=!!(moveFlagsStr!=null&&moveFlagsStr.split(',').includes('magic'))&&
!((_this$battle$dex$move=this.battle.dex.moves.get(moveName||'').flags)!=null&&_this$battle$dex$move.magic);
var magicNote='';
if(magicLabels.size||dynamicMagicFlag){
var lines=[];
if(dynamicMagicFlag)lines.push('Metronome adds Magic to its called move');
if(magicLabels.has('Magic Move'))lines.push('Magic Moves ignore type based immunities');
if(magicLabels.has('Magic Dust'))lines.push('Magic Dust removes your type based immunities');
if(magicLabels.has('Magic Move + Magic Dust')){
lines.push('Magic Moves + Magic Dust together turn a type based immunity fully neutral');
}
if(magicLabels.has('Magic Dust flips this resistance into a weakness')){
lines.push("Magic Dust turns a Ghost-type's contact resistance into a weakness");
}
magicNote="<div style=\"margin-top:4px;padding:3px 5px;border-radius:4px;font-size:10px;font-style:italic;"+("color:"+
MAGIC_TEXT_COLOR+";background:"+MAGIC_COLOR+"22;border:1px solid "+MAGIC_COLOR+"66;\">")+
lines.map(esc).join('<br />')+"</div>";
}




var teraFlagNote='';
if(targetIsTerastallized&&entries.some(function(e){return e.kind==='flag';})){
teraFlagNote="<div style=\"margin-top:4px;padding:3px 5px;border-radius:4px;font-size:10px;font-style:italic;"+("color:"+
TERA_TEXT_COLOR+";background:"+TERA_COLOR+"22;border:1px solid "+TERA_COLOR+"66;\">")+"Move-flag weaknesses/resistances are always based on a Pok\xE9mon's own type and are never changed by Terastallizing."+"</div>";


}




var quirkTexts=new Map();for(var _i20=0;_i20<
entries.length;_i20++){var _e=entries[_i20];
var isBypass=_e.effectLabel==='Magic Move + Magic Dust'||_e.effectLabel==='Magic Move'||
_e.effectLabel==='Magic Dust'||_e.effectLabel==='Magic Dust flips this resistance into a weakness';
if(!_e.effectLabel||isBypass)continue;
var styled=styledCaption(_e.effectLabel);
if(styled&&!quirkTexts.has(styled.text))quirkTexts.set(styled.text,styled);
}
var quirkNote='';



quirkTexts.forEach(function(styled){
quirkNote+="<div style=\"margin-top:4px;padding:3px 5px;border-radius:4px;font-size:10px;font-style:italic;"+("color:"+
styled.color+";background:"+styled.bg+";border:1px solid "+styled.border+";\">"+esc(styled.text)+"</div>");
});




var isFullyImmuneOverall=totalMod<=-99;
var overallMult=isFullyImmuneOverall?0:stepMult(totalMod);
var overallTierText=isFullyImmuneOverall?'Immune':tierText(overallMult);
var overallMultText=isFullyImmuneOverall?multText(0,-1):multText(overallMult,totalMod);
var overall="<div style=\"display:flex;align-items:center;gap:8px;margin-top:6px;padding-top:6px;border-top:1px solid #ccc;\">"+"<strong style=\"font-size:11px;\">Overall</strong>"+"<div style=\"width:1px;align-self:stretch;background:#ccc;\"></div>"+("<span style=\"font-size:11px;\">"+


overallTierText+"</span>")+("<span style=\"margin-left:auto;flex:0 0 auto;font-size:16px;display:flex;align-items:center;\">"+
overallMultText+"</span>")+"</div>";

return"<div class=\"tooltipinner-wrapper\">"+title+header+magicNote+teraFlagNote+quirkNote+rows+overall+"</div>";
};_proto2.





showPokemonTooltip=function showPokemonTooltip(clientPokemon,serverPokemon,isActive,illusionIndex,restricted){var _this7=this;



var pokemon=(clientPokemon!=null&&clientPokemon.searchid?clientPokemon:null)||serverPokemon||clientPokemon;
var text='';
var genderBuf='';
var gender=pokemon.gender;
if(gender==='M'||gender==='F'){genderBuf=" <img src=\""+Dex.fxPrefix+"gender-"+gender.toLowerCase()+".png\" alt=\""+gender+"\" width=\"7\" height=\"10\" class=\"pixelated\" /> ";}
var ignoreNicks=this.battle.ignoreNicks||this.battle.ignoreOpponent;
var nickname=ignoreNicks?Dex.species.get(pokemon.speciesForme).baseSpecies:pokemon.name;
var name=BattleLog.escapeHTML(nickname);
if(pokemon.speciesForme!==nickname){name+=" <small>("+BattleLog.escapeHTML(pokemon.speciesForme)+")</small>";}
var levelBuf=pokemon.level!==100?" <small>L"+pokemon.level+"</small>":"";
if(!illusionIndex||illusionIndex===1){
text+="<h2 style=\"position:relative;\">"+this.renderSizeInfo(pokemon,clientPokemon,serverPokemon)+name+genderBuf+(illusionIndex?'':levelBuf)+"<br />";
if(clientPokemon!=null&&clientPokemon.volatiles.formechange){
if(clientPokemon.volatiles.transform){text+="<small>(Transformed into "+clientPokemon.volatiles.formechange[1]+")</small><br />";}else
{text+="<small>(Changed forme: "+clientPokemon.volatiles.formechange[1]+")</small><br />";}
}
var types=serverPokemon!=null&&serverPokemon.terastallized?[serverPokemon.teraType]:this.getPokemonTypes(pokemon);
var knownPokemon=serverPokemon||clientPokemon;
if(pokemon.terastallized){text+="<small>(Terastallized)</small><br />";}else
if(clientPokemon!=null&&clientPokemon.volatiles.typechange||clientPokemon!=null&&clientPokemon.volatiles.typeadd){text+="<small>(Type changed)</small><br />";}
text+="<span class=\"textaligned-typeicons\">"+types.map(function(type){return Dex.getTypeIcon(type);}).join(' ')+"</span>";
if(pokemon.terastallized){text+="&nbsp; &nbsp; <small>(base: <span class=\"textaligned-typeicons\">"+this.getPokemonTypes(pokemon,true).map(function(type){return Dex.getTypeIcon(type);}).join(' ')+"</span>)</small>";}else
if(knownPokemon.teraType&&!this.battle.rules['Terastal Clause']){text+="&nbsp; &nbsp; <small>(Tera Type: <span class=\"textaligned-typeicons\">"+Dex.getTypeIcon(knownPokemon.teraType)+"</span>)</small>";}
text+="</h2>";
}
if(illusionIndex){text+="<p class=\"tooltip-section\"><strong>Possible Illusion #"+illusionIndex+"</strong>"+levelBuf+"</p>";}
if(pokemon.fainted){text+='<p><small>HP:</small> (fainted)</p>';}else
if(this.battle.hardcoreMode){
if(serverPokemon){
var auraTurns=pokemon.status==='aura'?Number(clientPokemon==null?void 0:clientPokemon.auraTime)||0:0;
var status=pokemon.status?" "+
this.renderStatusIcon(pokemon.status)+(auraTurns?" <small>- "+auraTurns+" Turn"+(auraTurns===1?'':'s')+"</small>":''):
'';
text+="<p><small>HP:</small> "+serverPokemon.hp+"/"+serverPokemon.maxhp+status+"</p>";
}
}else{
var exacthp='';
if(serverPokemon){exacthp=" ("+serverPokemon.hp+"/"+serverPokemon.maxhp+")";}else
if(pokemon.maxhp===48){exacthp=" <small>("+pokemon.hp+"/"+pokemon.maxhp+" pixels)</small>";}
var _auraTurns=pokemon.status==='aura'?Number(clientPokemon==null?void 0:clientPokemon.auraTime)||0:0;
var _status=pokemon.status?" "+
this.renderStatusIcon(pokemon.status)+(_auraTurns?" <small>- "+_auraTurns+" Turn"+(_auraTurns===1?'':'s')+"</small>":''):
'';
text+="<p><small>HP:</small> "+Pokemon.getHPText(pokemon,this.battle.reportExactHP)+exacthp+_status;
if(clientPokemon){
if(pokemon.status==='tox'){
if(pokemon.ability==='Poison Heal'||pokemon.ability==='Magic Guard'){text+=" <small>Would take if ability removed: "+Math.floor(100/16*Math.min(clientPokemon.statusData.toxicTurns+1,15))+"%</small>";}else
{text+=" Next damage: "+Math.floor(100/(clientPokemon.volatiles['dynamax']?32:16)*Math.min(clientPokemon.statusData.toxicTurns+1,15))+"%";}
}else if(pokemon.status==='slp'){text+=" Turns asleep: "+clientPokemon.statusData.sleepTurns;}
}
text+='</p>';
}
var supportsAbilities=this.battle.gen>2&&!this.battle.tier.includes("Let's Go");
var abilityText='';
if(supportsAbilities){abilityText=this.getPokemonAbilityText(clientPokemon,serverPokemon,isActive,!!illusionIndex&&illusionIndex>1,restricted);}
var itemText='';
var resolvedItemId='';
if(serverPokemon&&!restricted){
var item='';
var itemEffect='';
if(clientPokemon!=null&&clientPokemon.prevItem){
item='None';
var prevItem=this.battle.dex.items.get(clientPokemon.prevItem).name;
itemEffect+=clientPokemon.prevItemEffect?prevItem+' was '+clientPokemon.prevItemEffect:'was '+prevItem;
}
if(serverPokemon.item){item=this.battle.dex.items.get(serverPokemon.item).name;resolvedItemId=serverPokemon.item;}
if(itemEffect)itemEffect=' ('+itemEffect+')';
if(item)itemText='<small>Item:</small> '+item+itemEffect;
}else if(clientPokemon){
var _item='';
var _itemEffect=clientPokemon.itemEffect||'';
if(clientPokemon.prevItem){
_item='None';
if(_itemEffect)_itemEffect+='; ';
var _prevItem=this.battle.dex.items.get(clientPokemon.prevItem).name;
_itemEffect+=clientPokemon.prevItemEffect?_prevItem+' was '+clientPokemon.prevItemEffect:'was '+_prevItem;
}
var knownItem=restricted?clientPokemon.revealedItem:pokemon.item;
if(knownItem){_item=this.battle.dex.items.get(knownItem).name;resolvedItemId=knownItem;}
if(_itemEffect)_itemEffect=' ('+_itemEffect+')';
if(_item)itemText='<small>Item:</small> '+_item+_itemEffect;
}
text+=this.renderWeaponState(clientPokemon,restricted?null:serverPokemon);
text+=this.renderStats(clientPokemon,restricted?null:serverPokemon,!isActive);
if(abilityText){text+="<p>"+abilityText+"</p>";}
if(itemText){
var iconOf=function(item){return"<span style=\"display:inline-block;width:24px;height:24px;vertical-align:middle;"+Dex.getItemIcon(item,24/96)+"\"></span> ";};
var itemIcon=resolvedItemId?iconOf(resolvedItemId):'';
text+="<p>"+itemIcon+itemText+"</p>";
}
if(!restricted){
text+=this.renderGuardActionBadge(clientPokemon);


text+=this.renderDragonCheerBadge(clientPokemon);
text+=this.renderDreamerBadge(clientPokemon);
text+=this.renderLightChargeBadge(clientPokemon);
text+=this.renderStockpileBadge(clientPokemon);
}
if(serverPokemon&&!isActive&&!restricted){

text+="<p class=\"tooltip-section\">";
var battlePokemon=clientPokemon||this.battle.findCorrespondingPokemon(pokemon);
var currentGuardActionId=clientPokemon!=null&&clientPokemon.guardActionMoveId?toID(clientPokemon.guardActionMoveId):null;for(var _i22=0,_serverPokemon$moves2=
serverPokemon.moves;_i22<_serverPokemon$moves2.length;_i22++){var moveid=_serverPokemon$moves2[_i22];
if(currentGuardActionId&&toID(moveid)===currentGuardActionId)continue;
var move=this.battle.dex.moves.get(moveid);
var moveName="&#8226; "+move.name;
if(battlePokemon!=null&&battlePokemon.moveTrack){for(var _i24=0,_battlePokemon$moveTr2=
battlePokemon.moveTrack;_i24<_battlePokemon$moveTr2.length;_i24++){var row=_battlePokemon$moveTr2[_i24];
if(moveName===row[0]){
moveName=this.getPPUseText(row,true);
break;
}
}
}
text+=moveName+"<br />";
}
text+='</p>';
}else if(!this.battle.hardcoreMode&&clientPokemon!=null&&clientPokemon.moveTrack.length){

text+="<p class=\"tooltip-section\">";for(var _i26=0,_clientPokemon$moveTr2=
clientPokemon.moveTrack;_i26<_clientPokemon$moveTr2.length;_i26++){var _row=_clientPokemon$moveTr2[_i26];text+=this.getPPUseText(_row)+"<br />";}
if(clientPokemon.moveTrack.filter(function(_ref6){var moveName=_ref6[0];
if(moveName.startsWith('*'))return false;
var move=_this7.battle.dex.moves.get(moveName);
return move.name!=='Mimic';
}).length>4){text+="(More than 4 moves is usually a sign of Illusion Zoroark/Zorua.) ";}
if(this.battle.gen===3){text+="(Pressure is not visible in Gen 3, so in certain situations, more PP may have been lost than shown here.) ";}
if(this.pokemonHasClones(clientPokemon)){text+="(Your opponent has two indistinguishable Pok\xE9mon, making it impossible for you to tell which one has which moves/ability/item.) ";}
text+="</p>";
}











var matchupsBody=this.renderTypeMatchups(clientPokemon,restricted?null:serverPokemon);
if(!matchupsBody)return text;
return(
"<div class=\"tooltip-with-panel\" style=\"display:flex;\">"+("<div style=\"flex:1 1 auto;min-width:0;\">"+
text+"</div>")+"<div style=\"flex:0 0 232px;width:232px;border-left:1px solid #888888;padding-left:6px;\">"+

matchupsBody+"</div>"+"</div>");



};_proto2.
showFieldTooltip=function showFieldTooltip(){
var scene=this.battle.scene;
var buf="<table style=\"border: 0; border-collapse: collapse; vertical-align: top; padding: 0; width: 100%\"><tr>";
var atLeastOne=false;for(var _i28=0,_this$battle$sides4=
this.battle.sides;_i28<_this$battle$sides4.length;_i28++){var side=_this$battle$sides4[_i28];
var sideConditions=scene.sideConditionsLeft(side,true);
if(sideConditions)atLeastOne=true;
buf+="<td><p class=\"tooltip-section\"><strong>"+BattleLog.escapeHTML(side.name)+"</strong>"+(sideConditions||"<br />(no conditions)")+"</p></td>";
}
buf+="</tr><table>";
if(!atLeastOne)buf="";
var weatherbuf=scene.weatherLeft()+scene.terrainLeft();for(var _i30=0,_this$battle$pseudoWe2=
this.battle.pseudoWeather;_i30<_this$battle$pseudoWe2.length;_i30++){var pseudoWeather=_this$battle$pseudoWe2[_i30];weatherbuf+=scene.pseudoWeatherLeft(pseudoWeather);}
if(!weatherbuf)weatherbuf="(no weather)";
if(weatherbuf.startsWith('<br />')){weatherbuf=weatherbuf.slice(6);}
buf="<p>"+weatherbuf+"</p>"+buf;
return"<p>"+buf+"</p>";
};_proto2.

pokemonHasClones=function pokemonHasClones(pokemon){
var side=pokemon.side;
if(side.battle.speciesClause)return false;for(var _i32=0,_side$pokemon4=
side.pokemon;_i32<_side$pokemon4.length;_i32++){var ally=_side$pokemon4[_i32];if(pokemon!==ally&&pokemon.searchid===ally.searchid){return true;}}
return false;
};_proto2.
calculateModifiedStats=function calculateModifiedStats(clientPokemon,serverPokemon,statStagesOnly){var _clientPokemon$effect,_clientPokemon$volati;
var stats=Object.assign({},serverPokemon.stats);
var pokemon=clientPokemon||serverPokemon;
var isPowerTrick=clientPokemon==null?void 0:clientPokemon.volatiles['powertrick'];for(var _i34=0,_Dex$statNamesExceptH2=
Dex.statNamesExceptHP;_i34<_Dex$statNamesExceptH2.length;_i34++){var statName=_Dex$statNamesExceptH2[_i34];
var sourceStatName=statName;
if(isPowerTrick){
if(statName==='atk')sourceStatName='def';
if(statName==='def')sourceStatName='atk';
}
stats[statName]=serverPokemon.stats[sourceStatName];
if(!clientPokemon)continue;
var clientStatName=clientPokemon.boosts.spc&&(statName==='spa'||statName==='spd')?'spc':statName;
var boostLevel=clientPokemon.boosts[clientStatName];
if(boostLevel){
var boostTable=[1,1.5,2,2.5,3,3.5,4];
if(boostLevel>0){stats[statName]*=boostTable[boostLevel];}else
{
if(this.battle.gen<=2)boostTable=[1,100/66,2,2.5,100/33,100/28,4];
stats[statName]/=boostTable[-boostLevel];
}
stats[statName]=Math.floor(stats[statName]);
}
}
if(statStagesOnly)return stats;
var ability=toID((_clientPokemon$effect=clientPokemon==null?void 0:clientPokemon.effectiveAbility(serverPokemon))!=null?_clientPokemon$effect:serverPokemon.ability||serverPokemon.baseAbility);

if(pokemon.status){
if(this.battle.gen>2&&ability==='guts'){stats.atk=Math.floor(stats.atk*1.5);}else
if(this.battle.gen<2&&pokemon.status==='brn'){stats.atk=Math.floor(stats.atk*0.5);}

if(this.battle.gen<=2&&pokemon.status==='par'){stats.spe=Math.floor(stats.spe*0.25);}
}

if(this.battle.gen<=1){for(var _i36=0,_Dex$statNamesExceptH4=
Dex.statNamesExceptHP;_i36<_Dex$statNamesExceptH4.length;_i36++){var _statName=_Dex$statNamesExceptH4[_i36];if(stats[_statName]>999)stats[_statName]=999;}
return stats;
}
var item=toID(serverPokemon.item);
var speedHalvingEVItems=['machobrace','poweranklet','powerband','powerbelt','powerbracer','powerlens','powerweight'];
if(
ability==='klutz'&&!speedHalvingEVItems.includes(item)||
this.battle.hasPseudoWeather('Magic Room')||
clientPokemon!=null&&clientPokemon.volatiles['embargo'])
{item='';}
var species=this.battle.dex.species.get(serverPokemon.speciesForme).baseSpecies;
var isTransform=clientPokemon==null?void 0:clientPokemon.volatiles.transform;
var speciesName=isTransform&&clientPokemon!=null&&(_clientPokemon$volati=clientPokemon.volatiles.formechange)!=null&&_clientPokemon$volati[1]&&this.battle.gen<=4?this.battle.dex.species.get(clientPokemon.volatiles.formechange[1]).baseSpecies:species;
var attackModifiers=[];
var defenseModifiers=[];
var spattackModifiers=[];
var spdefenseModifiers=[];
var speedModifiers=[];


if(item==='lightball'&&speciesName==='Pikachu'&&this.battle.gen!==4){
if(this.battle.gen>4)stats.atk*=2;
stats.spa*=2;
}
if(item==='thickclub'){if(speciesName==='Marowak'||speciesName==='Cubone'){stats.atk*=2;}}
if(speciesName==='Ditto'&&!(clientPokemon&&'transform'in clientPokemon.volatiles)){
if(item==='quickpowder'){speedModifiers.push(2);}
if(item==='metalpowder'){
if(this.battle.gen===2){
stats.def=Math.floor(stats.def*1.5);
stats.spd=Math.floor(stats.spd*1.5);
}else{stats.def*=2;}
}
}


if(this.battle.gen<=2){return stats;}
var weather=this.battle.weather;
if(this.battle.abilityActive(['Air Lock','Cloud Nine'])){weather='';}
if(item==='choiceband'&&!(clientPokemon!=null&&clientPokemon.volatiles['dynamax'])){stats.atk=Math.floor(stats.atk*1.5);}
if(ability==='purepower'||ability==='hugepower'){stats.atk*=2;}
if(ability==='hustle'||ability==='gorillatactics'){stats.atk=Math.floor(stats.atk*1.5);}
if(weather){
if(this.pokemonHasType(pokemon,'Rock')&&weather==='sandstorm'){stats.spd=Math.floor(stats.spd*1.5);}
if(weather==='sandstorm'&&ability==='sandveil'){stats.def*=1.2,spdefenseModifiers.push(4915);}
if(this.pokemonHasType(pokemon,'Ice')&&weather==='snowscape'){stats.def=Math.floor(stats.def*1.5);}
if(ability==='sandrush'&&weather==='sandstorm'){speedModifiers.push(2);}
if(ability==='slushrush'&&(weather==='hail'||weather==='snowscape')){speedModifiers.push(2);}
if(item!=='utilityumbrella'){
if(weather==='sunnyday'||weather==='desolateland'){
if(ability==='chlorophyll'){speedModifiers.push(2);}
if(ability==='solarpower'){stats.spa=Math.floor(stats.spa*1.5);}
if(ability==='orichalcumpulse'){stats.atk=Math.floor(stats.atk*1.3333);}
var allyActive=clientPokemon==null?void 0:clientPokemon.side.active;
if(allyActive){for(var _i38=0;_i38<
allyActive.length;_i38++){var ally=allyActive[_i38];
if(!ally||ally.fainted)continue;
var allyAbility=this.getAllyAbility(ally);
if(allyAbility==='Flower Gift'&&(ally.getSpecies().baseSpecies==='Cherrim'||this.battle.gen<=4)){
stats.atk=Math.floor(stats.atk*1.5);
stats.spd=Math.floor(stats.spd*1.5);
}
}
}
}
if(weather==='raindance'||weather==='primordialsea'){if(ability==='swiftswim'){speedModifiers.push(2);}}
}
}
if(ability==='defeatist'&&serverPokemon.hp<=serverPokemon.maxhp/2){
stats.atk=Math.floor(stats.atk*0.5);
stats.spa=Math.floor(stats.spa*0.5);
}
if(ability==='lightmetal'){speedModifiers.push(1.2);}
if(clientPokemon){
if(clientPokemon.volatiles['slowstart']){
stats.atk=Math.floor(stats.atk*0.5);
speedModifiers.push(0.5);
}
if(ability==='unburden'&&clientPokemon.volatiles['itemremoved']&&!item){speedModifiers.push(2);}for(var _i40=0,_Dex$statNamesExceptH6=
Dex.statNamesExceptHP;_i40<_Dex$statNamesExceptH6.length;_i40++){var _statName2=_Dex$statNamesExceptH6[_i40];if(clientPokemon.volatiles['protosynthesis'+_statName2]||clientPokemon.volatiles['quarkdrive'+_statName2]){stats[_statName2]=Math.floor(stats[_statName2]*1.3);}}
}
if(pokemon.status){
if(ability==='marvelscale'){stats.def=Math.floor(stats.def*1.5);}
if(ability==='quickfeet'){speedModifiers.push(1.5);}
}
if(item==='eviolite'&&this.battle.dex.species.get(serverPokemon.speciesForme).nfe){
stats.def=Math.floor(stats.def*1.5);
stats.spd=Math.floor(stats.spd*1.5);
}
if(ability==='grasspelt'&&this.battle.isTerrain('Grassy Terrain')){stats.def=Math.floor(stats.def*1.5);}
if(this.battle.isTerrain('Electric Terrain')){
if(ability==='surgesurfer'){speedModifiers.push(2);}
if(ability==='hadronengine'){stats.spa=Math.floor(stats.spa*1.3333);}
}
if(item==='choicespecs'&&!(clientPokemon!=null&&clientPokemon.volatiles['dynamax'])){stats.spa=Math.floor(stats.spa*1.5);}
if(item==='deepseatooth'&&species==='Clamperl'){stats.spa*=2;}
if(item==='souldew'&&this.battle.gen<=6&&(species==='Latios'||species==='Latias')){
stats.spa=Math.floor(stats.spa*1.5);
stats.spd=Math.floor(stats.spd*1.5);
}
if(clientPokemon&&(ability==='plus'||ability==='minus')){
var _allyActive=clientPokemon.side.active;
if(_allyActive.length>1){
var abilityName=ability==='plus'?'Plus':'Minus';for(var _i42=0;_i42<
_allyActive.length;_i42++){var _ally=_allyActive[_i42];
if(!_ally||_ally===clientPokemon||_ally.fainted)continue;
var _allyAbility=this.getAllyAbility(_ally);
if(_allyAbility!=='Plus'&&_allyAbility!=='Minus')continue;
if(this.battle.gen<=4&&_allyAbility===abilityName)continue;
stats.spa=Math.floor(stats.spa*1.5);
break;
}
}
}
if(item==='assaultvest'){stats.spd=Math.floor(stats.spd*1.5);}
if(item==='deepseascale'&&species==='Clamperl'){stats.spd*=2;}
if(item==='choicescarf'&&!(clientPokemon!=null&&clientPokemon.volatiles['dynamax'])){speedModifiers.push(1.5);}
if(item==='ironball'||speedHalvingEVItems.includes(item)){speedModifiers.push(0.5);}
if(ability==='furcoat'){stats.def*=2;}
if(this.battle.abilityActive('Vessel of Ruin')){if(ability!=='vesselofruin'){stats.spa=Math.floor(stats.spa*0.75);}}
if(this.battle.abilityActive('Sword of Ruin')){if(ability!=='swordofruin'){stats.def=Math.floor(stats.def*0.75);}}
if(this.battle.abilityActive('Tablets of Ruin')){if(ability!=='tabletsofruin'){stats.atk=Math.floor(stats.atk*0.75);}}
if(this.battle.abilityActive('Beads of Ruin')){
if(ability!=='beadsofruin'){stats.spd=Math.floor(stats.spd*0.75);}}
var sideConditions=this.battle.mySide.sideConditions;
if(sideConditions['tailwind']){speedModifiers.push(2);}
if(sideConditions['grasspledge']){speedModifiers.push(0.25);}
var chainedSpeedModifier=1;for(var _i44=0;_i44<
speedModifiers.length;_i44++){var modifier=speedModifiers[_i44];chainedSpeedModifier*=modifier;}

stats.spe*=chainedSpeedModifier;
stats.spe=stats.spe%1>0.5?Math.ceil(stats.spe):Math.floor(stats.spe);
if(pokemon.status==='par'&&ability!=='quickfeet'){
if(this.battle.gen>6){stats.spe=Math.floor(stats.spe*0.5);}else
{stats.spe=Math.floor(stats.spe*0.25);}
}
return stats;
};_proto2.
renderStats=function renderStats(clientPokemon,serverPokemon,short){
var isTransformed=clientPokemon==null?void 0:clientPokemon.volatiles.transform;
if(!serverPokemon||isTransformed){
if(!clientPokemon)throw new Error('Must pass either clientPokemon or serverPokemon');
var _this$getSpeedRange=this.getSpeedRange(clientPokemon),min=_this$getSpeedRange[0],max=_this$getSpeedRange[1];
var _buf='';
_buf+="<p><small>Spe</small> "+min+" to "+max+" <small>(before items/abilities/modifiers)</small></p>";
return _buf;
}
var stats=serverPokemon.stats;
var modifiedStats=this.calculateModifiedStats(clientPokemon,serverPokemon);
var buf='';
buf+='<p>';
if(!short){
var hasModifiedStat=false;for(var _i46=0,_Dex$statNamesExceptH8=
Dex.statNamesExceptHP;_i46<_Dex$statNamesExceptH8.length;_i46++){var _BattleText,_BattleText2,_ref7,_entry$statShortName;var statName=_Dex$statNamesExceptH8[_i46];
if(this.battle.gen===1&&statName==='spd')continue;
var statLabel=this.battle.gen===1&&statName==='spa'?'spc':statName;
buf+=statName==='atk'?'<small>':'<small> / ';
var fallbackShort={hp:'HP',atk:'Atk',def:'Def',spa:'SpA',spd:'SpD',spe:'Spe',spc:'Spc'};
var entry=((_BattleText=globalThis.BattleText)==null?void 0:_BattleText[statLabel])||((_BattleText2=globalThis.BattleText)==null||(_BattleText2=_BattleText2.stats)==null?void 0:_BattleText2[statLabel]);
var shortName=(_ref7=(_entry$statShortName=entry==null?void 0:entry.statShortName)!=null?_entry$statShortName:fallbackShort[statLabel])!=null?_ref7:statLabel.toUpperCase();
buf+=shortName+"&nbsp;</small>";
buf+=""+stats[statName];
if(modifiedStats[statName]!==stats[statName])hasModifiedStat=true;
}
buf+='</p>';
if(!hasModifiedStat)return buf;
buf+='<p><small>(After stat modifiers:)</small></p>';
buf+='<p>';
}for(var _i48=0,_Dex$statNamesExceptH10=
Dex.statNamesExceptHP;_i48<_Dex$statNamesExceptH10.length;_i48++){var _BattleText3,_BattleText4,_ref8,_entry$statShortName2;var _statName3=_Dex$statNamesExceptH10[_i48];
if(this.battle.gen===1&&_statName3==='spd')continue;
var _statLabel=this.battle.gen===1&&_statName3==='spa'?'spc':_statName3;
buf+=_statName3==='atk'?'<small>':'<small> / ';
var _fallbackShort={hp:'HP',atk:'Atk',def:'Def',spa:'SpA',spd:'SpD',spe:'Spe',spc:'Spc'};
var _entry=((_BattleText3=globalThis.BattleText)==null?void 0:_BattleText3[_statLabel])||((_BattleText4=globalThis.BattleText)==null||(_BattleText4=_BattleText4.stats)==null?void 0:_BattleText4[_statLabel]);
var _shortName=(_ref8=(_entry$statShortName2=_entry==null?void 0:_entry.statShortName)!=null?_entry$statShortName2:_fallbackShort[_statLabel])!=null?_ref8:_statLabel.toUpperCase();
buf+=_shortName+"&nbsp;</small>";
if(modifiedStats[_statName3]===stats[_statName3]){buf+=""+modifiedStats[_statName3];}else
if(modifiedStats[_statName3]<stats[_statName3]){buf+="<strong class=\"stat-lowered\">"+modifiedStats[_statName3]+"</strong>";}else
{buf+="<strong class=\"stat-boosted\">"+modifiedStats[_statName3]+"</strong>";}
}
buf+='</p>';
return buf;
};_proto2.
renderWeaponState=function renderWeaponState(clientPokemon,serverPokemon){
var pokemon=clientPokemon||serverPokemon;
var current=(pokemon==null?void 0:pokemon.weaponDurability)||0;
var max=(pokemon==null?void 0:pokemon.maxWeaponDurability)||0;
var recoveryLeft=(pokemon==null?void 0:pokemon.weaponRecoveryLeft)||0;
if(!pokemon||max<=0)return'';
var text="<p><small>Weapon:</small> "+current+"/"+max;
if(current<=0&&recoveryLeft>0){text+=" <small>(recovers in "+recoveryLeft+" turn"+(recoveryLeft===1?'':'s')+")</small>";}
return text+'</p>';
};_proto2.
renderGuardActionBadge=function renderGuardActionBadge(clientPokemon){
var cur=(clientPokemon==null?void 0:clientPokemon.guardActionCur)||0;
var max=(clientPokemon==null?void 0:clientPokemon.guardActionMax)||0;
if(!max)return'';
var remaining=Math.max(0,max-cur);



return"<p style=\"display:flex; align-items:center; gap:4px;\">"+"<small style=\"white-space:nowrap;\">Guard Action cooldown</small>"+"<span style=\"position:relative; display:inline-block; width:20px; height:20px;\">"+("<img src=\""+


Dex.resourcePrefix+"sprites/misc/GuardIcon.png\" style=\"width:20px; height:20px; display:block;\" />")+("<span style=\"position:absolute; inset:0; display:flex; align-items:center; justify-content:center; bottom:1px; font-size:12px; font-weight:bold; color:#fff; text-shadow:0 0 2px #000, 0 0 2px #000, 1px 1px 0 #000;\">"+
remaining+"</span>")+"</span></p>";

};_proto2.




renderSizeInfo=function renderSizeInfo(pokemon,clientPokemon,serverPokemon){
var curHeightm,curWeightkg;
var origHeightm=null;
var origWeightkg=null;
var sizeTier='M';
if(clientPokemon&&clientPokemon.currentHeightm!==null&&clientPokemon.currentWeightkg!==null){


curHeightm=clientPokemon.currentHeightm;
curWeightkg=clientPokemon.currentWeightkg;
origHeightm=clientPokemon.originalHeightm;
origWeightkg=clientPokemon.originalWeightkg;
sizeTier=clientPokemon.sizeTier||'M';
}else if(serverPokemon!=null&&serverPokemon.heightmm&&serverPokemon!=null&&serverPokemon.weighthg){

curHeightm=serverPokemon.heightmm/1000;
curWeightkg=serverPokemon.weighthg/10;
sizeTier=serverPokemon.size||'M';
}else{

var species=this.battle.dex.species.get(pokemon.speciesForme);
curHeightm=species.heightm||0;
curWeightkg=species.weightkg||0;
}
if(!curHeightm&&!curWeightkg)return'';
var fmt=function(cur,orig,unit,decimals){
var curText=""+cur.toFixed(decimals)+unit;
if(orig===null||orig===cur)return curText;
var color=cur>orig?'#00BFFF':'#DC3545';
return"<s style=\"opacity:0.6;\">"+orig.toFixed(decimals)+unit+"</s> <span style=\"color:"+color+";\">"+curText+"</span>";
};
return"<div style=\"position:absolute;top:2px;right:4px;text-align:right;font-size:9px;line-height:1.3;white-space:nowrap;font-weight:normal;\">"+("<div>"+
fmt(curHeightm,origHeightm,'m',2)+"</div>")+("<div>"+
fmt(curWeightkg,origWeightkg,'kg',1)+"</div>")+("<div>Size ("+
sizeTier+")</div>")+"</div>";

};_proto2.



renderLightChargeBadge=function renderLightChargeBadge(clientPokemon){
if(!clientPokemon)return'';
var speciesId=toID(clientPokemon.speciesForme);
if(!['necrozma','necrozmadawnwings','necrozmaduskmane'].includes(speciesId))return'';
var max=clientPokemon.maxLightCharge||3;
var remaining=Math.max(0,max-(clientPokemon.lightCharge||0));
return"<p><small>Light Charge:</small> "+("<span class=\"tooltip-light-badge"+(remaining===0?' ready':'')+"\">")+"<i class=\"fa fa-sun-o\"></i>"+("<span class=\"tooltip-light-badge-count\">"+
remaining+"</span>")+"</span></p>";
};_proto2.







renderDragonCheerBadge=function renderDragonCheerBadge(clientPokemon){
if(!clientPokemon||!clientPokemon.dragonCheer)return'';
var stacks=clientPokemon.dragonCheer;
var max=clientPokemon.maxDragonCheer||3;
var pips=Array.from({length:max},function(_,i){return"<i class=\"fa "+(
i<stacks?'fa-star':'fa-star-o')+"\" style=\"color:#7038F8;font-size:11px;\"></i>";}
).join('');
return"<p style=\"display:flex;align-items:center;gap:4px;\">"+("<small>Dragon Cheer:</small><span style=\"display:inline-flex;align-items:center;gap:2px;\">"+
pips+"</span>")+("<small style=\"opacity:0.75;\">("+
stacks+"/"+max+")</small></p>");
};_proto2.







renderDreamerBadge=function renderDreamerBadge(clientPokemon){
if(!(clientPokemon!=null&&clientPokemon.dreamerSpecies.length))return'';
var count=clientPokemon.dreamerSpecies.length;
var pips=clientPokemon.dreamerSpecies.map(function(speciesId){
var iconStyle=Dex.getPokemonIcon(speciesId);
return"<span style=\"position:relative;display:inline-block;width:32px;height:32px;border-radius:50%;overflow:hidden;background:#C060A0;\">"+("<span class=\"picon\" style=\""+
iconStyle+";opacity:0.6;filter:grayscale(100%);position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);\"></span>")+"</span>";

}).join('');
var explanation='Every 3 dreams consumed, create a Shadow Clone of the most common species consumed, or a random species if tied.';
return"<p style=\"display:flex;align-items:center;gap:4px;\">"+("<small>Dreams collected ("+
count+"/3):</small>")+("<i class=\"fa fa-info-circle info-hover\" data-tooltip-text=\""+
explanation+"\" style=\"opacity:0.6;\"></i>")+("<span style=\"display:inline-flex;align-items:center;gap:3px;\">"+
pips+"</span></p>");
};_proto2.




renderStockpileBadge=function renderStockpileBadge(clientPokemon){
if(!clientPokemon)return'';
var max=clientPokemon.maxStockpile||6;
var stacks=clientPokemon.stockpile||0;
if(!stacks)return'';
var pips=Array.from({length:max},function(_,i){return"<i class=\"fa "+(
i<stacks?'fa-circle':'fa-circle-o')+"\" style=\"color:#78C850;font-size:11px;\"></i>";}
).join('');
return"<p style=\"display:flex;align-items:center;gap:4px;\">"+("<small>Stockpile:</small><span style=\"display:inline-flex;align-items:center;gap:2px;\">"+
pips+"</span>")+("<small style=\"opacity:0.75;\">("+
stacks+"/"+max+")</small></p>");
};_proto2.







renderSmallTypeIcon=function renderSmallTypeIcon(type){return"<span class=\"tooltip-matchup-icon type\">"+Dex.getTypeIcon(type)+"</span>";};_proto2.
renderSmallFlagIcon=function renderSmallFlagIcon(flag){
if(!BattleTooltips.KNOWN_FLAG_ICONS.has(flag.toLowerCase()))return null;
return"<span class=\"tooltip-matchup-icon flag\">"+Dex.getFlagIcon(flag)+"</span>";
};_proto2.


computeTypeFlagBuckets=function computeTypeFlagBuckets(types){var _this8=this;var sources=arguments.length>1&&arguments[1]!==undefined?arguments[1]:[];
var attackTypes=this.battle.dex.types.names().map(function(n){return n;});
var allFlags=new Set();for(var _i50=0,_this$battle$dex$move3=
this.battle.dex.moves.all();_i50<_this$battle$dex$move3.length;_i50++){var move=_this$battle$dex$move3[_i50];
if(!move.flags)continue;
for(var flagId in move.flags){if(move.flags[flagId])allFlags.add(flagId);}
}for(var _i52=0;_i52<
sources.length;_i52++){var src=sources[_i52];for(var _i54=0,_src$entries2=src.entries;_i54<_src$entries2.length;_i54++){var e=_src$entries2[_i54];if(e.flag)allFlags.add(e.flag);}}
var sourceMult=function(sourceEntries,type,flag){
var m=1;for(var _i56=0;_i56<
sourceEntries.length;_i56++){var _e2=sourceEntries[_i56];
if(type&&_e2.type===type)m*=_e2.mult;
if(flag&&_e2.flag===flag)m*=_e2.mult;
}
return m;
};
var damageTakenOf=function(defType){var _types;return(_types=_this8.battle.dex.types)==null||_types.get==null||(_types=_types.get(defType))==null?void 0:_types.damageTaken;};
var typeBuckets=new Map();
var flagBuckets=new Map();
var typeAlteredBy=new Map();
var flagAlteredBy=new Map();for(var _i58=0;_i58<
attackTypes.length;_i58++){var atkType=attackTypes[_i58];
var mult=1;for(var _i60=0;_i60<
types.length;_i60++){var _dt$key;var defType=types[_i60];
var dt=damageTakenOf(defType);
if(!dt)continue;

var key=toID(atkType);
var val=(_dt$key=dt[key])!=null?_dt$key:dt[atkType];

if(val===1)mult*=2;else
if(val===2)mult*=0.5;else
if(val===3){mult=0;break;}
}
var altering=new Set();for(var _i62=0;_i62<
sources.length;_i62++){var _src=sources[_i62];
var m=sourceMult(_src.entries,atkType,undefined);
if(m!==1){mult*=m;altering.add(_src.name);}
}
if(mult===1)continue;
if(!typeBuckets.has(mult))typeBuckets.set(mult,[]);
typeBuckets.get(mult).push(atkType);
if(altering.size)typeAlteredBy.set(atkType,altering);
}
allFlags.forEach(function(flag){
var mult=1;for(var _i64=0;_i64<
types.length;_i64++){var _defType=types[_i64];
var _dt=damageTakenOf(_defType);
if(!_dt)continue;
var _val=_dt[flag];
if(_val===1)mult*=1.5;else
if(_val===2)mult*=0.75;else
if(_val===3){mult=0;break;}
}
var altering=new Set();for(var _i66=0;_i66<
sources.length;_i66++){var _src2=sources[_i66];
var _m=sourceMult(_src2.entries,undefined,flag);
if(_m!==1){mult*=_m;altering.add(_src2.name);}
}
if(mult===1)return;
if(!flagBuckets.has(mult))flagBuckets.set(mult,[]);
flagBuckets.get(mult).push(flag);
if(altering.size)flagAlteredBy.set(flag,altering);
});
return{typeBuckets:typeBuckets,flagBuckets:flagBuckets,typeAlteredBy:typeAlteredBy,flagAlteredBy:flagAlteredBy};
};_proto2.
renderBucketLines=function renderBucketLines(
typeBuckets,flagBuckets,
typeAlteredBy,flagAlteredBy,compact)
{var _this9=this;
var renderIcons=function(){var types=arguments.length>0&&arguments[0]!==undefined?arguments[0]:[];var flags=arguments.length>1&&arguments[1]!==undefined?arguments[1]:[];return"<span class=\"tooltip-matchup-icons\">"+
[].concat(
types.map(function(t){return _this9.renderSmallTypeIcon(t);}),
flags.map(function(f){return _this9.renderSmallFlagIcon(f)||"<small style=\"opacity:0.75;\">"+BattleLog.escapeHTML(f)+"</small>";})).
join('')+"</span>";};
var fmtMult=function(m){return(
m===0.25?'¼×':m===0.5?'½×':m===0.75?'¾×':m===1.5?'1.5×':m===2?'2×':m===4?'4×':m+"\xD7");};

var seenMults=new Set();
var allMultsArr=[];
typeBuckets.forEach(function(_list,m){if(!seenMults.has(m)){seenMults.add(m);allMultsArr.push(m);}});
flagBuckets.forEach(function(_list,m){if(!seenMults.has(m)){seenMults.add(m);allMultsArr.push(m);}});
var weakMults=allMultsArr.filter(function(m){return m>1;}).sort(function(a,b){return b-a;});
var resistMults=allMultsArr.filter(function(m){return m>0&&m<1;}).sort(function(a,b){return b-a;});
var isImmune=seenMults.has(0);
var lineFor=function(mults){return mults.map(function(m){return"<small>"+fmtMult(m)+"</small> "+renderIcons(typeBuckets.get(m),flagBuckets.get(m));});};
var weakParts=lineFor(weakMults);
var resistParts=lineFor(resistMults);
var immuneLine=isImmune?renderIcons(typeBuckets.get(0),flagBuckets.get(0)):'';
if(compact){
var parts=[].concat(weakParts,resistParts);
if(isImmune)parts.push("<small>0\xD7</small> "+immuneLine);
if(!parts.length)return'';
return"<p>"+parts.join('&nbsp; ')+"</p>";
}
if(!weakParts.length&&!resistParts.length&&!isImmune)return'';



var sourcesFor=function(mults){
var names=new Set();for(var _i68=0;_i68<
mults.length;_i68++){var m=mults[_i68];for(var _i70=0,_ref10=
typeBuckets.get(m)||[];_i70<_ref10.length;_i70++){var _typeAlteredBy$get;var t=_ref10[_i70];typeAlteredBy==null||(_typeAlteredBy$get=typeAlteredBy.get(t))==null||_typeAlteredBy$get.forEach(function(n){return names.add(n);});}for(var _i72=0,_ref12=
flagBuckets.get(m)||[];_i72<_ref12.length;_i72++){var _flagAlteredBy$get;var f=_ref12[_i72];flagAlteredBy==null||(_flagAlteredBy$get=flagAlteredBy.get(f))==null||_flagAlteredBy$get.forEach(function(n){return names.add(n);});}
}
return Array.from(names);
};
var sectionHeader=function(label,mults){
var srcs=sourcesFor(mults);
var suffix=srcs.length?" - (Including "+srcs.map(function(s){return BattleLog.escapeHTML(s);}).join(', ')+")":'';
return"<p class=\"tooltip-matchup-header\"><strong style=\"font-size:9pt;\">"+label+suffix+"</strong></p>";
};
var rowsFor=function(mults){return mults.map(function(m){return"<p class=\"tooltip-matchup-row\" style=\"display:flex;align-items:center;gap:4px;\"><small style=\"min-width:24px;\">"+
fmtMult(m)+"</small>"+renderIcons(typeBuckets.get(m),flagBuckets.get(m))+"</p>";}
).join('');};
var noneRow="<p class=\"tooltip-matchup-row\"><small>(none)</small></p>";
return(
sectionHeader('Weaknesses',weakMults)+(weakMults.length?rowsFor(weakMults):noneRow)+
sectionHeader('Resistances',resistMults)+(resistMults.length?rowsFor(resistMults):noneRow)+
sectionHeader('Immunities',[0])+(isImmune?"<p class=\"tooltip-matchup-row\">"+immuneLine+"</p>":noneRow));

};_proto2.



getEffectivenessSources=function getEffectivenessSources(clientPokemon,serverPokemon){
var sources=[];for(var _i74=0,_this$getConfirmedAbi2=
this.getConfirmedAbilityNames(clientPokemon,serverPokemon);_i74<_this$getConfirmedAbi2.length;_i74++){var abilityName=_this$getConfirmedAbi2[_i74];


if(abilityName==='Moss Armor'&&clientPokemon!=null&&clientPokemon.mossArmorBroken)continue;
if(abilityName==='Mud Armor'&&clientPokemon!=null&&clientPokemon.mudArmorBroken)continue;
var entries=ABILITY_EFFECTIVENESS[abilityName];
if(entries!=null&&entries.length)sources.push({name:abilityName,entries:entries});
}
if(clientPokemon){
for(var id in clientPokemon.volatiles){
var v=VOLATILE_EFFECTIVENESS[id];
if(v)sources.push(v);
}


for(var _id in clientPokemon.turnstatuses){
var _v=VOLATILE_EFFECTIVENESS[_id];
if(_v)sources.push(_v);
}
}
return sources;
};_proto2.
renderTypeMatchups=function renderTypeMatchups(clientPokemon,serverPokemon,compact){

var pokemon=clientPokemon||serverPokemon;
if(!pokemon)return'';
var types=serverPokemon!=null&&serverPokemon.terastallized?[serverPokemon.teraType]:this.getPokemonTypes(pokemon);
var sources=this.getEffectivenessSources(clientPokemon,serverPokemon);
var _this$computeTypeFlag=this.computeTypeFlagBuckets(types,sources),typeBuckets=_this$computeTypeFlag.typeBuckets,flagBuckets=_this$computeTypeFlag.flagBuckets,typeAlteredBy=_this$computeTypeFlag.typeAlteredBy,flagAlteredBy=_this$computeTypeFlag.flagAlteredBy;
return this.renderBucketLines(typeBuckets,flagBuckets,typeAlteredBy,flagAlteredBy,compact);
};_proto2.
getConfirmedAbilityNames=function getConfirmedAbilityNames(clientPokemon,serverPokemon){
var names=[];
var a1=(clientPokemon==null?void 0:clientPokemon.ability)||(clientPokemon==null?void 0:clientPokemon.baseAbility)||(serverPokemon==null?void 0:serverPokemon.ability)||(serverPokemon==null?void 0:serverPokemon.baseAbility)||'';
if(a1)names.push(a1);
var cp=clientPokemon;
var sp=serverPokemon;
var a2=(cp==null?void 0:cp.ability2)||(cp==null?void 0:cp.baseAbility2)||(sp==null?void 0:sp.ability2)||(sp==null?void 0:sp.baseAbility2)||'';
if(a2&&a2!==a1)names.push(a2);
return names;
};_proto2.

getPPUseText=function getPPUseText(moveTrackRow,showKnown){
var moveName=moveTrackRow[0],ppUsed=moveTrackRow[1];
var move;
var maxpp;
if(moveName.startsWith('*')){

move=this.battle.dex.moves.get(moveName.substr(1));
maxpp=5;
}else{move=this.battle.dex.moves.get(moveName);}
var bullet=moveName.startsWith('*')?'<span style="color:#888">&#8226;</span>':'&#8226;';
if(ppUsed===Infinity){return bullet+" "+move.name+" <small>(0/"+move.pp+")</small>";}
if(ppUsed||moveName.startsWith('*')){return bullet+" "+move.name+" <small>("+(move.pp-ppUsed)+"/"+move.pp+")</small>";}
return bullet+" "+move.name+" "+(showKnown?' <small>(revealed)</small>':'');
};_proto2.
ppUsed=function ppUsed(move,pokemon){for(var _i76=0,_pokemon$moveTrack2=
pokemon.moveTrack;_i76<_pokemon$moveTrack2.length;_i76++){var _ref13=_pokemon$moveTrack2[_i76];var moveName=_ref13[0];var _ppUsed=_ref13[1];
if(moveName.startsWith('*'))moveName=moveName.substr(1);
if(move.name===moveName)return _ppUsed;
}
return 0;
};_proto2.


getSpeedRange=function getSpeedRange(pokemon){var _pokemon$volatiles$tr;
var tr=Math.trunc||Math.floor;
var species=pokemon.getSpecies();
var rules=this.battle.rules;
var baseSpe=species.baseStats.spe;
if(rules['Scalemons Mod']){
var bstWithoutHp=species.bst-species.baseStats.hp;
var scale=600-species.baseStats.hp;
baseSpe=tr(baseSpe*scale/bstWithoutHp);
if(baseSpe<1)baseSpe=1;
if(baseSpe>255)baseSpe=255;
}
if(rules['Frantic Fusions Mod']){
var fusionSpecies=this.battle.dex.species.get(pokemon.name);
if(fusionSpecies.exists&&fusionSpecies.name!==species.name){
baseSpe+=tr(fusionSpecies.baseStats.spe/4);
if(baseSpe<1)baseSpe=1;
if(baseSpe>255)baseSpe=255;
}
}
if(rules['Flipped Mod']){
baseSpe=species.baseStats.hp;
if(baseSpe<1)baseSpe=1;
if(baseSpe>255)baseSpe=255;
}
if(rules['350 Cup Mod']&&species.bst<=350){
baseSpe*=2;
if(baseSpe<1)baseSpe=1;
if(baseSpe>255)baseSpe=255;
}
var level=((_pokemon$volatiles$tr=pokemon.volatiles.transform)==null?void 0:_pokemon$volatiles$tr[4])||pokemon.level;
var tier=this.battle.tier;
var gen=this.battle.gen;
var isCGT=tier.includes('Computer-Generated Teams');
var isRandomBattle=tier.includes('Random Battle')||
tier.includes('Random')&&tier.includes('Battle')&&gen>=6||isCGT;
var minNature=isRandomBattle||gen<3?1:0.9;
var maxNature=isRandomBattle||gen<3?1:1.1;
var maxIv=gen<3?30:31;
var min;
var max;
if(tier.includes("Let's Go")){
min=tr(tr(tr(2*baseSpe*level/100+5)*minNature)*tr((70/255/10+1)*100)/100);
max=tr(tr(tr((2*baseSpe+maxIv)*level/100+5)*maxNature)*tr((70/255/10+1)*100)/100);
if(tier.includes('No Restrictions'))max+=200;else
if(tier.includes('Random'))max+=20;
}else{
var maxIvEvOffset=maxIv+(isRandomBattle&&gen>=3?21:63);
max=tr(tr((2*baseSpe+maxIvEvOffset)*level/100+5)*maxNature);
min=isCGT?max:tr(tr(2*baseSpe*level/100+5)*minNature);
}
return[min,max];
};_proto2.


getMoveType=function getMoveType(move,value,forMaxMove)
{
var pokemon=value.pokemon;
var serverPokemon=value.serverPokemon;
var moveType=move.type;
var category=move.category;
if(category==='Status'&&forMaxMove)return['Normal','Status'];

if(!pokemon)return[moveType,category];
var pokemonTypes=pokemon.getTypeList(serverPokemon);
value.reset();
if(move.id==='revelationdance'){moveType=pokemonTypes[0];}

var item=this.battle.dex.items.get(value.itemName);
if(move.id==='multiattack'&&item.onMemory){if(value.itemModify(0))moveType=item.onMemory;}
if(move.id==='judgment'&&item.onPlate){if(value.itemModify(0))moveType=item.onPlate;}
if(move.id==='technoblast'&&item.onDrive){if(value.itemModify(0))moveType=item.onDrive;}
if(move.id==='naturalgift'&&item.naturalGift){if(value.itemModify(0))moveType=item.naturalGift.type;}

if(move.id==='weatherball'&&value.weatherModify(0)){
switch(this.battle.weather){
case'sunnyday':
case'desolateland':
if(item.id==='utilityumbrella')break;
moveType='Fire';
break;
case'raindance':
case'primordialsea':
if(item.id==='utilityumbrella')break;
moveType='Water';
break;
case'sandstorm':
moveType='Rock';
break;
case'hail':
case'snowscape':
moveType='Ice';
break;
case'turbulentwinds':
case'deltastream':
moveType='Flying';
case'eclipse':
moveType='Dark';
}
}
if(move.id==='terrainpulse'&&pokemon.isGrounded(serverPokemon)){
if(this.battle.isTerrain('Electric Terrain')){moveType='Electric';}else
if(this.battle.isTerrain('Grassy Terrain')){moveType='Grass';}else
if(this.battle.isTerrain('Misty Terrain')){moveType='Fairy';}else
if(this.battle.isTerrain('Psychic Terrain')){moveType='Psychic';}else
if(this.battle.isTerrain('Toxic Terrain')){moveType='Poison';}
}
if(move.id==='terablast'&&pokemon.terastallized){moveType=pokemon.terastallized;}
if(move.id==='terastarstorm'&&pokemon.getSpeciesForme()==='Terapagos-Stellar'){moveType='Stellar';}

if(move.id==='aurawheel'&&pokemon.getSpeciesForme()==='Morpeko-Hangry'){moveType='Dark';category='Physical';}

if(move.id==='ragingbull'){
switch(pokemon.getSpeciesForme()){
case'Tauros-Paldea-Combat':
moveType='Fighting';
break;
case'Tauros-Paldea-Blaze':
moveType='Fire';
break;
case'Tauros-Paldea-Aqua':
moveType='Water';
break;
}
}

if(move.id==='ivycudgel'){
switch(pokemon.getSpeciesForme()){
case'Ogerpon-Wellspring':case'Ogerpon-Wellspring-Tera':
moveType='Water';
break;
case'Ogerpon-Hearthflame':case'Ogerpon-Hearthflame-Tera':
moveType='Fire';
break;
case'Ogerpon-Cornerstone':case'Ogerpon-Cornerstone-Tera':
moveType='Rock';
break;
}
}

var noTypeOverride=['judgment','multiattack','naturalgift','revelationdance','struggle','technoblast','terrainpulse','weatherball'];
var allowTypeOverride=!noTypeOverride.includes(move.id)&&(move.id!=='terablast'||!pokemon.terastallized);
if(allowTypeOverride){
if(this.battle.rules['Revelationmons Mod']){
var _pokemon$getTypes=pokemon.getTypes(serverPokemon),types=_pokemon$getTypes[0];
for(var i=0;i<types.length;i++){if(serverPokemon.moves[i]&&move.id===toID(serverPokemon.moves[i])){moveType=types[i];}}
}
if(category!=='Status'){
if(moveType==='Normal'){
if(value.abilityModify(0,'Aerilate'))moveType='Flying';
if(value.abilityModify(0,'Galvanize'))moveType='Electric';
if(value.abilityModify(0,'Pixilate'))moveType='Fairy';
if(value.abilityModify(0,'Refrigerate'))moveType='Ice';
}
if(value.abilityModify(0,'Normalize'))moveType='Normal';
}
if(move.flags['sound']){
if(value.abilityModify(0,'Blazing Bell')){moveType='Fire';}
if(value.abilityModify(0,'Enchanting Voice')){moveType='Fairy';}
if(value.abilityModify(0,'Hoarfrost Rimes')){moveType='Ice';}
if(value.abilityModify(0,'Liquid Voice')){moveType='Water';}
if(value.abilityModify(0,'Soothing Voice')){moveType='Poison';}
}
}
if(move.id==='photongeyser'||move.id==='lightthatburnsthesky'||
move.id==='terablast'&&pokemon.terastallized||
move.id==='terastarstorm'&&pokemon.getSpeciesForme()==='Terapagos-Stellar'){
var stats=this.calculateModifiedStats(pokemon,serverPokemon,true);
if(stats.atk>stats.spa)category='Physical';
}
return[moveType,category];
};_proto2.

getMoveAccuracy=function getMoveAccuracy(move,value,target){
value.reset(move.accuracy===true?0:move.accuracy,true);
var pokemon=value.pokemon;

if(move.id==='toxic'&&this.battle.gen>=6&&this.pokemonHasType(pokemon,'Poison')){
value.set(0,"Poison type");
return value;
}
if(move.id==='blizzard'&&this.battle.gen>=4){
value.weatherModify(0,'Hail');
value.weatherModify(0,'Snowscape');
}
if(['hurricane','thunder','bleakwindstorm','wildboltstorm','sandsearstorm'].includes(move.id)){
value.weatherModify(0,'Rain Dance');
value.weatherModify(0,'Primordial Sea');
}
value.abilityModify(0,'No Guard');
if(!value.value)return value;

if(move.ohko){
if(this.battle.gen===1){
value.set(value.value,"fails if target's Speed is higher");
return value;
}
if(move.id==='sheercold'&&this.battle.gen>=7&&!this.pokemonHasType(pokemon,'Ice')){value.set(20,'not Ice-type');}
if(target){
if(pokemon.level<target.level){
value.reset(0);
value.set(0,"FAILS: target's level is higher");
}else if(pokemon.level>target.level){value.set(value.value+pokemon.level-target.level,"+1% per level above target");}
}else{
if(pokemon.level<100)value.set(value.value,"fails if target's level is higher");
if(pokemon.level>1)value.set(value.value,"+1% per level above target");
}
return value;
}

var accuracyModifiers=[];
if(this.battle.hasPseudoWeather('Gravity')){
accuracyModifiers.push(6840);
value.modify(5/3,"Gravity");
}for(var _i78=0,_pokemon$side$active2=
pokemon.side.active;_i78<_pokemon$side$active2.length;_i78++){var active=_pokemon$side$active2[_i78];
if(!active||active.fainted)continue;
var ability=this.getAllyAbility(active);
if(ability==='Victory Star'){
accuracyModifiers.push(4506);
value.modify(1.1,"Victory Star");
}
}for(var _i80=0,_ref15=[].concat(
pokemon.side.active,pokemon.side.foe.active);_i80<_ref15.length;_i80++){var _active=_ref15[_i80];
if(!_active||_active.fainted)continue;
if(_active.ability==='Illuminate'){
accuracyModifiers.push(4506);
value.modify(1.1,"Illuminate");
}
}
if(value.tryAbility('Hustle')&&move.category==='Physical'){
accuracyModifiers.push(2048);
value.abilityModify(0.5,"Hustle");
}else
if(value.tryAbility('Compound Eyes')){
accuracyModifiers.push(5325);
value.abilityModify(1.3,"Compound Eyes");
}else
if(value.tryAbility('Keen Eye')){
accuracyModifiers.push(4915);
value.abilityModify(1.2,"Keen Eye");
}
if(value.tryItem('Wide Lens')){
accuracyModifiers.push(4505);
value.itemModify(1.1,"Wide Lens");
}

var chain=4096;for(var _i82=0;_i82<
accuracyModifiers.length;_i82++){var mod=accuracyModifiers[_i82];if(mod!==4096){chain=chain*mod+2048>>12;}}

value.set(move.accuracy);
if(move.id==='hurricane'||move.id==='thunder'){
if(value.tryWeather('Sunny Day'))value.set(50,'Sunny Day');
if(value.tryWeather('Desolate Land'))value.set(50,'Desolate Land');
}

var accuracyAfterChain=value.value*chain/4096;
accuracyAfterChain=accuracyAfterChain%1>0.5?Math.ceil(accuracyAfterChain):Math.floor(accuracyAfterChain);
value.set(accuracyAfterChain);

if(pokemon!=null&&pokemon.boosts.accuracy){
if(pokemon.boosts.accuracy>0){value.set(Math.floor(value.value*(pokemon.boosts.accuracy+3)/3));}else
{value.set(Math.floor(value.value*3/(3-pokemon.boosts.accuracy)));}
}

if(this.battle.gen===1&&!toID(this.battle.tier).includes('stadium')){value.set(Math.floor(value.value*255/100)/256*100);}
return value;
};_proto2.




getMoveBasePower=function getMoveBasePower(move,moveType,value){var _move$flags;var target=arguments.length>3&&arguments[3]!==undefined?arguments[3]:null;
var pokemon=value.pokemon;
var serverPokemon=value.serverPokemon;

var modifiedStats=this.calculateModifiedStats(pokemon,serverPokemon);
value.reset(move.basePower);
if(move.id==='acrobatics'){if(!serverPokemon.item){value.modify(2,"Acrobatics + no item");}}
var variableBPCap=['crushgrip','wringout'].includes(move.id)?120:move.id==='hardpress'?100:undefined;
if(variableBPCap&&target){
value.set(
Math.floor(Math.floor((variableBPCap*(100*Math.floor(target.hp*4096/target.maxhp))+2048-1)/4096)/100)||1,
'approximate'
);
}
if(move.id==='terablast'&&pokemon.terastallized==='Stellar'){value.set(100,'Tera Stellar boost');}
if(move.id==='brine'&&target&&target.hp*2<=target.maxhp){value.modify(2,'Brine + target below half HP');}
if(move.id==='eruption'||move.id==='waterspout'||move.id==='dragonenergy'){value.set(Math.floor(150*pokemon.hp/pokemon.maxhp)||1);}
if(move.id==='facade'&&!['','slp','frz'].includes(pokemon.status)){value.modify(2,'Facade + status');}
if(move.id==='flail'||move.id==='reversal'){
var multiplier;
var ratios;
if(this.battle.gen>4){
multiplier=48;
ratios=[2,5,10,17,33];
}else{
multiplier=64;
ratios=[2,6,13,22,43];
}
var ratio=pokemon.hp*multiplier/pokemon.maxhp;
var basePower;
if(ratio<ratios[0])basePower=200;else
if(ratio<ratios[1])basePower=150;else
if(ratio<ratios[2])basePower=100;else
if(ratio<ratios[3])basePower=80;else
if(ratio<ratios[4])basePower=40;else
basePower=20;
value.set(basePower);
}
if(['hex','infernalparade'].includes(move.id)&&target!=null&&target.status){value.modify(2,move.name+' + status');}
if(move.id==='lastrespects'){value.set(Math.min(50+50*pokemon.side.faintCounter));}
if(move.id==='punishment'&&target){
var boostCount=0;for(var _i84=0,_Object$values2=
Object.values(target.boosts);_i84<_Object$values2.length;_i84++){var boost=_Object$values2[_i84];if(boost>0)boostCount+=boost;}
value.set(Math.min(60+20*boostCount,200));
}
if(move.id==='smellingsalts'&&target){if(target.status==='par'){value.modify(2,'Smelling Salts + Paralysis');}}
if(['storedpower','powertrip'].includes(move.id)&&target){
var _boostCount=0;for(var _i86=0,_Object$values4=
Object.values(pokemon.boosts);_i86<_Object$values4.length;_i86++){var _boost=_Object$values4[_i86];if(_boost>0)_boostCount+=_boost;}
value.set(20+20*_boostCount);
}
if(move.id==='trumpcard'){
var ppLeft=5-this.ppUsed(move,pokemon);
var _basePower=40;
if(ppLeft===1)_basePower=200;else
if(ppLeft===2)_basePower=80;else
if(ppLeft===3)_basePower=60;else
if(ppLeft===4)_basePower=50;
value.set(_basePower);
}
if(move.id==='magnitude'){value.setRange(10,150);}
if(['venoshock','barbbarrage'].includes(move.id)&&target){if(['psn','tox'].includes(target.status)){value.modify(2,move.name+' + Poison');}}
if(move.id==='wakeupslap'&&target){if(target.status==='slp'){value.modify(2,'Wake-Up Slap + Sleep');}}
if(move.id==='weatherball'){if(this.battle.weather!=='deltastream'){value.weatherModify(2);}}
if(move.id==='hydrosteam'){value.weatherModify(1.5,'Sunny Day');}
if(move.id==='psyblade'&&this.battle.isTerrain('Electric Terrain')){value.modify(1.5,'Electric Terrain');}
if(move.id==='terrainpulse'&&pokemon.isGrounded(serverPokemon)){
if(
this.battle.isTerrain('Electric Terrain')||
this.battle.isTerrain('Grassy Terrain')||
this.battle.isTerrain('Misty Terrain')||
this.battle.isTerrain('Psychic Terrain'))
{value.modify(2,'Terrain Pulse boost');}
}
if(move.id==='watershuriken'&&pokemon.getSpeciesForme()==='Greninja-Ash'&&pokemon.ability==='Battle Bond'){value.set(20,'Battle Bond');}

if(move.id==='electroball'&&target){
var _this$getSpeedRange2=this.getSpeedRange(target),minSpe=_this$getSpeedRange2[0],maxSpe=_this$getSpeedRange2[1];
var minRatio=modifiedStats.spe/maxSpe;
var maxRatio=modifiedStats.spe/minSpe;
var min;
var max;
if(minRatio>=4)min=150;else
if(minRatio>=3)min=120;else
if(minRatio>=2)min=80;else
if(minRatio>=1)min=60;else
min=40;
if(maxRatio>=4)max=150;else
if(maxRatio>=3)max=120;else
if(maxRatio>=2)max=80;else
if(maxRatio>=1)max=60;else
max=40;
value.setRange(min,max);
}
if(move.id==='gyroball'&&target){
var _this$getSpeedRange3=this.getSpeedRange(target),_minSpe=_this$getSpeedRange3[0],_maxSpe=_this$getSpeedRange3[1];
var _min=Math.floor(25*_minSpe/modifiedStats.spe)||1;
if(_min>150)_min=150;
var _max3=Math.floor(25*_maxSpe/modifiedStats.spe)||1;
if(_max3>150)_max3=150;
value.setRange(_min,_max3);
}

if(serverPokemon.item){
var item=this.battle.dex.items.get(serverPokemon.item);
if(move.id==='fling'&&item.fling){value.itemModify(item.fling.basePower);}
if(move.id==='naturalgift'){value.itemModify(item.naturalGift.basePower);}
}

if(['lowkick','grassknot','heavyslam','heatcrash'].includes(move.id)&&this.battle.gen>2){
var isGKLK=['lowkick','grassknot'].includes(move.id);
if(target){
var targetWeight=target.getWeightKg();
var pokemonWeight=pokemon.getWeightKg(serverPokemon);
var _basePower2;
if(isGKLK){
_basePower2=20;
if(targetWeight>=200)_basePower2=120;else
if(targetWeight>=100)_basePower2=100;else
if(targetWeight>=50)_basePower2=80;else
if(targetWeight>=25)_basePower2=60;else
if(targetWeight>=10)_basePower2=40;
}else{
_basePower2=40;
if(pokemonWeight>=targetWeight*5)_basePower2=120;else
if(pokemonWeight>=targetWeight*4)_basePower2=100;else
if(pokemonWeight>=targetWeight*3)_basePower2=80;else
if(pokemonWeight>=targetWeight*2)_basePower2=60;
}
if(target.volatiles['dynamax']){value.set(0,'blocked by target\'s Dynamax');}else
{value.set(_basePower2);}
}else{value.setRange(isGKLK?20:40,120);}
}

if(move.id==='ragefist'){
value.set(Math.min(350,50+50*pokemon.timesAttacked),
pokemon.timesAttacked>0?"Hit "+
pokemon.timesAttacked+" time"+(pokemon.timesAttacked>1?'s':''):
undefined);
}
if(!value.value)return value;

if((_move$flags=move.flags)!=null&&_move$flags.light){value.abilityModify(1.5,"Illuminate");}
if(pokemon.status==='brn'&&move.category==='Special'){value.abilityModify(1.5,"Flare Boost");}
if(move.flags['punch']){value.abilityModify(1.2,'Iron Fist');}
if(move.flags['pulse']){value.abilityModify(1.5,"Mega Launcher");}
if(move.flags['bite']){value.abilityModify(1.5,"Strong Jaw");}
if(value.value<=60){value.abilityModify(1.5,"Technician");}
if(['psn','tox'].includes(pokemon.status)&&move.category==='Physical'){value.abilityModify(1.5,"Toxic Boost");}
if(['Rock','Ground','Steel'].includes(moveType)&&this.battle.weather==='sandstorm'){if(value.tryAbility("Sand Force"))value.weatherModify(1.3,"Sandstorm","Sand Force");}
if(move.secondaries){value.abilityModify(1.3,"Sheer Force");}
if(move.flags['contact']){value.abilityModify(1.3,"Tough Claws");}
if(move.flags['sound']){value.abilityModify(1.3,"Punk Rock");}
if(move.flags['slicing']){value.abilityModify(1.5,"Sharpness");}
for(var i=1;i<=5&&i<=pokemon.side.faintCounter;i++){if(pokemon.volatiles["fallen"+i]){value.abilityModify(1+0.1*i,"Supreme Overlord");}}
if(target){
if(["MF","FM"].includes(pokemon.gender+target.gender)){value.abilityModify(0.75,"Rivalry");}else
if(["MM","FF"].includes(pokemon.gender+target.gender)){value.abilityModify(1.25,"Rivalry");}
}
var noTypeOverride=['judgment','multiattack','naturalgift','revelationdance','struggle','technoblast','terrainpulse','weatherball'];
var allowTypeOverride=!noTypeOverride.includes(move.id)&&(move.id!=='terablast'||!pokemon.terastallized);
if(move.category!=='Status'&&allowTypeOverride){
if(move.type==='Normal'){
value.abilityModify(1.2,"Aerilate");
value.abilityModify(1.2,"Galvanize");
value.abilityModify(1.2,"Pixilate");
value.abilityModify(1.2,"Refrigerate");
}
value.abilityModify(1.2,"Normalize");
}
if(move.recoil||move.hasCrashDamage){value.abilityModify(1.2,'Reckless');}
if(move.category!=='Status'){
var auraBoosted='';
var auraBroken=false;for(var _i88=0,_pokemon$side$active4=
pokemon.side.active;_i88<_pokemon$side$active4.length;_i88++){var ally=_pokemon$side$active4[_i88];
if(!ally||ally.fainted)continue;
var allyAbility=this.getAllyAbility(ally);
if(moveType==='Fairy'&&allyAbility==='Fairy Aura'){auraBoosted='Fairy Aura';}else
if(moveType==='Dark'&&allyAbility==='Dark Aura'){auraBoosted='Dark Aura';}else
if(allyAbility==='Aura Break'){auraBroken=true;}else
if(allyAbility==='Battery'&&ally!==pokemon&&move.category==='Special'){value.modify(1.3,'Battery');}else
if(allyAbility==='Power Spot'&&ally!==pokemon){value.modify(1.3,'Power Spot');}else
if(allyAbility==='Steely Spirit'&&moveType==='Steel'){value.modify(1.5,'Steely Spirit');}
}for(var _i90=0,_pokemon$side$foe$act2=
pokemon.side.foe.active;_i90<_pokemon$side$foe$act2.length;_i90++){var foe=_pokemon$side$foe$act2[_i90];
if(!foe||foe.fainted)continue;
if(foe.ability==='Fairy Aura'&&moveType==='Fairy'){auraBoosted='Fairy Aura';}else
if(foe.ability==='Dark Aura'&&moveType==='Dark'){auraBoosted='Dark Aura';}else
if(foe.ability==='Aura Break'){auraBroken=true;}
}
if(auraBoosted){
if(auraBroken){value.modify(0.75,auraBoosted+' + Aura Break');}else
{value.modify(1.33,auraBoosted);}
}
}

if(this.battle.isTerrain('Electric Terrain')&&moveType==='Electric'||
this.battle.isTerrain('Grassy Terrain')&&moveType==='Grass'||
this.battle.isTerrain('Psychic Terrain')&&moveType==='Psychic'){
if(pokemon.isGrounded(serverPokemon)){value.modify(this.battle.gen>7?1.3:1.5,'Terrain boost');}
}else if(this.battle.isTerrain('Misty Terrain')&&moveType==='Dragon'){


value.modify(0.5,'Misty Terrain');
}else if(this.battle.isTerrain('Grassy Terrain')&&['earthquake','bulldoze','magnitude'].includes(move.id)){if(target?target.isGrounded():true){value.modify(0.5,'Grassy Terrain + grounded target');}}
if(
move.id==='expandingforce'&&
this.battle.isTerrain('Psychic Terrain')&&
pokemon.isGrounded(serverPokemon))
{value.modify(1.5,'Expanding Force + Psychic Terrain boost');}
if(move.id==='mistyexplosion'&&this.battle.isTerrain('Misty Terrain')){value.modify(1.5,'Misty Explosion + Misty Terrain boost');}
if(move.id==='risingvoltage'&&this.battle.isTerrain('Electric Terrain')&&target!=null&&target.isGrounded()){value.modify(2,'Rising Voltage + Electric Terrain boost');}

value=this.getItemBoost(move,value,moveType);

if(
pokemon.terastallized&&(pokemon.terastallized===move.type||pokemon.terastallized==='Stellar')&&
value.value<60&&move.priority<=0&&!move.multihit&&!((move.basePower===0||move.basePower===150)&&move.basePowerCallback))
{value.set(60,'Tera type BP minimum');}

if(this.battle.gen>2&&serverPokemon.status==='brn'&&move.id!=='facade'&&move.category==='Physical'){if(!value.tryAbility("Guts"))value.modify(0.5,'Burn');}
if(
move.id==='steelroller'&&
!this.battle.isTerrain('Electric Terrain')&&
!this.battle.isTerrain('Grassy Terrain')&&
!this.battle.isTerrain('Misty Terrain')&&
!this.battle.isTerrain('Psychic Terrain'))
{value.set(0,'no Terrain');}
return value;
};_proto2.





















































getItemBoost=function getItemBoost(move,value,moveType){var _value$pokemon$volati,_BattleTooltips$orbUs,_BattleTooltips$orbTy;
var item=this.battle.dex.items.get(value.serverPokemon.item);
var itemName=item.name;
var moveName=move.name;
var species=this.battle.dex.species.get(value.serverPokemon.speciesForme);
var isTransform=value.pokemon.volatiles.transform;
var speciesName=isTransform&&(_value$pokemon$volati=value.pokemon.volatiles.formechange)!=null&&_value$pokemon$volati[1]&&this.battle.gen<=4?
this.battle.dex.species.get(value.pokemon.volatiles.formechange[1]).baseSpecies:species.baseSpecies;

if(item.onPlate===moveType){
value.itemModify(1.2);
return value;
}

if(BattleTooltips.incenseTypes[item.name]===moveType){
value.itemModify(1.2);
return value;
}

if(BattleTooltips.itemTypes[item.name]===moveType){
value.itemModify(this.battle.gen<4?1.1:1.2);
return value;
}

if(item.name==='Light Ball'&&this.battle.gen===4&&speciesName==='Pikachu'){
value.itemModify(2);
return value;
}

if(item.name==='Soul Dew'&&this.battle.gen<7)return value;
if((_BattleTooltips$orbUs=BattleTooltips.orbUsers[speciesName])!=null&&_BattleTooltips$orbUs.includes(item.name)&&(_BattleTooltips$orbTy=
BattleTooltips.orbTypes[item.name])!=null&&_BattleTooltips$orbTy.includes(moveType)){
value.itemModify(1.2);
return value;
}
if(speciesName==='Ogerpon'){
var speciesForme=value.pokemon.getSpeciesForme();
if(
speciesForme.startsWith('Ogerpon-Wellspring')&&itemName==='Wellspring Mask'||
speciesForme.startsWith('Ogerpon-Hearthflame')&&itemName==='Hearthflame Mask'||
speciesForme.startsWith('Ogerpon-Cornerstone')&&itemName==='Cornerstone Mask')
{
value.itemModify(1.2);
return value;
}
}

if(BattleTooltips.noGemMoves.includes(moveName))return value;
if(itemName===moveType+' Gem'){
value.itemModify(this.battle.gen<6?1.5:1.3);
return value;
}
if(itemName==='Muscle Band'&&move.category==='Physical'||
itemName==='Wise Glasses'&&move.category==='Special'||
itemName==='Punching Glove'&&move.flags['punch']){
value.itemModify(1.1);
}
return value;
};_proto2.
getPokemonTypes=function getPokemonTypes(pokemon){var preterastallized=arguments.length>1&&arguments[1]!==undefined?arguments[1]:false;
if(!pokemon.getTypes){return this.battle.dex.species.get(pokemon.speciesForme).types;}
return pokemon.getTypeList(undefined,preterastallized);
};_proto2.
pokemonHasType=function pokemonHasType(pokemon,type,types){
if(!types)types=this.getPokemonTypes(pokemon);for(var _i92=0,_types3=
types;_i92<_types3.length;_i92++){var curType=_types3[_i92];if(curType===type)return true;}
return false;
};_proto2.
getAllyAbility=function getAllyAbility(ally){
var serverPokemon;
if(this.battle.myAllyPokemon){serverPokemon=this.battle.myAllyPokemon[ally.slot];}else
if(this.battle.myPokemon){serverPokemon=this.battle.myPokemon[ally.slot];}
return ally.effectiveAbility(serverPokemon);
};_proto2.
getPokemonAbilityData=function getPokemonAbilityData(clientPokemon,serverPokemon,restricted){
var abilityData=



{
ability:'',baseAbility:'',
ability2:'',baseAbility2:'',
possibilities:[]
};
if(clientPokemon&&restricted){
var cp=clientPokemon;
if(cp.revealedAbility)abilityData.ability=cp.revealedAbility;
if(cp.revealedAbility2)abilityData.ability2=cp.revealedAbility2;
var speciesForme=clientPokemon.getSpeciesForme()||(serverPokemon==null?void 0:serverPokemon.speciesForme)||'';
var species=this.battle.dex.species.get(speciesForme);
if(species.exists&&species.abilities){abilityData.possibilities=Object.values(species.abilities);}
}else if(clientPokemon){
if(clientPokemon.ability){
abilityData.ability=clientPokemon.ability||clientPokemon.baseAbility;
if(clientPokemon.baseAbility){abilityData.baseAbility=clientPokemon.baseAbility;}

var _cp=clientPokemon;
if(_cp.ability2)abilityData.ability2=_cp.ability2;
if(_cp.baseAbility2)abilityData.baseAbility2=_cp.baseAbility2;
}








var _speciesForme=clientPokemon.getSpeciesForme()||(serverPokemon==null?void 0:serverPokemon.speciesForme)||'';
var _species=this.battle.dex.species.get(_speciesForme);
if(_species.exists&&_species.abilities){
abilityData.possibilities=Object.values(_species.abilities);
if(this.battle.rules['Frantic Fusions Mod']){
var fusionSpecies=this.battle.dex.species.get(clientPokemon.name);
if(fusionSpecies.exists&&fusionSpecies.name!==_species.name){for(var _i94=0,_Object$values6=
Object.values(fusionSpecies.abilities);_i94<_Object$values6.length;_i94++){var newAbility=_Object$values6[_i94];
if(abilityData.possibilities.includes(newAbility))continue;
abilityData.possibilities.push(newAbility);
}
}
}
}
}
if(serverPokemon&&!restricted){


var sp=serverPokemon;
if(serverPokemon.ability||serverPokemon.baseAbility){abilityData.ability=serverPokemon.ability||serverPokemon.baseAbility;}else
if(!abilityData.ability){abilityData.ability=serverPokemon.baseAbility;}
if(serverPokemon.baseAbility)abilityData.baseAbility=serverPokemon.baseAbility;

if(sp.ability2)abilityData.ability2=sp.ability2;
if(sp.baseAbility2)abilityData.baseAbility2=sp.baseAbility2;






if(!abilityData.possibilities.length){
var _species2=this.battle.dex.species.get(serverPokemon.speciesForme);
if(_species2.exists&&_species2.abilities){abilityData.possibilities=Object.values(_species2.abilities);}
}
}
return abilityData;
};_proto2.
getPokemonAbilityText=function getPokemonAbilityText(
clientPokemon,
serverPokemon,
isActive,
hidePossible,
restricted)
{var _this10=this;
var text='';
var abilityData=this.getPokemonAbilityData(clientPokemon,serverPokemon,restricted);
var tier=this.battle.tier;
var abilityData0=abilityData;
var hasSecondAbilitySlot=!!(abilityData0.ability2||abilityData0.baseAbility2);
if(clientPokemon||serverPokemon){
var status=(clientPokemon==null?void 0:clientPokemon.status)||(serverPokemon==null?void 0:serverPokemon.status)||'';
var _abilityData=abilityData0;
var nameOf=function(id){return id?_this10.battle.dex.abilities.get(id).name:'';};
var esc=function(s){return BattleLog.escapeHTML(s);};
var cur1=_abilityData.ability||_abilityData.baseAbility||'';
var base1=_abilityData.baseAbility||cur1||'';
var cur2=_abilityData.ability2||_abilityData.baseAbility2||'';
var base2=_abilityData.baseAbility2||cur2||'';
var cur1Name=nameOf(cur1);
var cur2Name=nameOf(cur2);
var base1Name=nameOf(base1);
var base2Name=nameOf(base2);
var isOwnPokemon=!restricted&&(
!!clientPokemon&&(clientPokemon.side===this.battle.mySide||clientPokemon.side===this.battle.mySide.ally)||
!clientPokemon&&!!serverPokemon);


var sets=[];
for(var i=0;i<_abilityData.possibilities.length;i+=2){
var a1=_abilityData.possibilities[i];
var a2=_abilityData.possibilities[i+1];
var set=[];
if(a1)set.push(a1);
if(a2)set.push(a2);
if(set.length)sets.push(set);
}


var revealed=[];
if(cur1)revealed.push(cur1);else
if(base1)revealed.push(base1);
if(cur2)revealed.push(cur2);else
if(base2)revealed.push(base2);
var revealedSet=new Set(revealed);
var boldIfRevealed=function(id){
var n=nameOf(id);
if(!n)return'';
var rendered=esc(n);
return revealedSet.has(id)?"<strong>"+rendered+"</strong>":rendered;
};

if(isOwnPokemon){
var out="<span class=\"abilityset-title set-known\">Ability Set:</span><br />";
if(cur1Name){out+="<span class=\"ability-line\">"+esc(cur1Name)+"</span><br />";}else
if(base1Name){out+="<span class=\"ability-line\">"+esc(base1Name)+"</span><br />";}
if(status==='aura'&&cur2Name){
if(base2Name&&base2Name!==cur2Name){out+="<span class=\"ability-line\"><strong>"+esc(cur2Name)+"</strong> <small>(replaces "+esc(base2Name)+")</small></span><br />";}else
{out+="<span class=\"ability-line\"><strong>"+esc(cur2Name)+"</strong></span><br />";}
}else
if(cur2Name){out+="<span class=\"ability-line\">"+esc(cur2Name)+"</span><br />";}else
if(base2Name){out+="<span class=\"ability-line\">"+esc(base2Name)+"</span><br />";}
return out;
}


var possible=sets;
if(revealed.length&&sets.length){
possible=sets.filter(function(set){return revealed.every(function(r){return set.includes(r);});});
if(!possible.length)possible=sets;
}

if(possible.length===1){
var s=possible[0];
var _out="<span class=\"abilityset-title set-known\">Ability Set:</span><br />";for(var _i96=0;_i96<
s.length;_i96++){var id=s[_i96];_out+="<span class=\"ability-line\">"+boldIfRevealed(id)+"</span><br />";}
if(status==='aura'&&cur2Name&&base2Name&&base2Name!==cur2Name){_out+="<span class=\"ability-line\"><small>"+esc(cur2Name)+" currently replaces "+esc(base2Name)+"</small></span><br />";}
return _out;
}
if(possible.length&&!hidePossible){
var _out2="<small>Possible ability sets:</small>";
_out2+="<span style=\"display:flex;align-items:flex-start;margin-top:2px;gap:8px;\">";
for(var _s=0;_s<possible.length;_s++){
var setNum=_s+1;
var setClass=setNum===1?'set-1':setNum===2?'set-2':'';
var divider=_s>0?'border-left:1px solid #888888;padding-left:8px;':'';





_out2+="<span style=\"display:block;flex:0 1 auto;"+divider+"\">";
_out2+="<span class=\"abilityset-title "+setClass+"\">Set "+setNum+"</span><br />";for(var _i98=0,_possible$_s2=
possible[_s];_i98<_possible$_s2.length;_i98++){var _id2=_possible$_s2[_i98];_out2+="<span class=\"ability-line\">"+boldIfRevealed(_id2)+"</span><br />";}
_out2+="</span>";
}
_out2+="</span>";
return _out2;
}
}
if(abilityData.ability){
var abilityName=this.battle.dex.abilities.get(abilityData.ability).name;
text='<small>Ability:</small> '+abilityName;
var baseAbilityName=this.battle.dex.abilities.get(abilityData.baseAbility).name;
if(baseAbilityName&&baseAbilityName!==abilityName)text+=' (base: '+baseAbilityName+')';
}else
if(abilityData.baseAbility){text='<small>Ability:</small> '+this.battle.dex.abilities.get(abilityData.baseAbility).name;}
if(!text&&abilityData.possibilities.length&&!hidePossible&&!(tier.includes('Almost Any Ability')||tier.includes('Hackmons')||tier.includes('Inheritance')||tier.includes('Metronome'))){text='<small>Possible abilities:</small> '+abilityData.possibilities.join(', ');}
return text;
};return BattleTooltips;}();BattleTooltips.STATUS_ICON_PATH=Dex.resourcePrefix+"sprites/status-is/";BattleTooltips.STATUS_ICON_FILE={brn:"Burn_IS.png",psn:"Poison_IS.png",tox:"Toxic_IS.png",slp:"Sleep_IS.png",par:"Paralysis_IS.png",frz:"Frozen_IS.png",aura:"Aura_IS.png",bubbleblight:"Bubbleblight_IS.png",dragonblight:"Dragonblight_IS.png",drowsy:"Drowsy_IS.png",fear:"Fear_IS.png",frostbite:"Frostbite_IS.png"};BattleTooltips.LONG_TAP_DELAY=500;BattleTooltips.LONG_CLICK_DELAY=700;BattleTooltips.longTapTimeout=0;BattleTooltips.elem=null;BattleTooltips.parentElem=null;BattleTooltips.isLocked=false;BattleTooltips.isPressed=false;BattleTooltips.zMoveEffects={'clearnegativeboost':"Restores negative stat stages to 0",'crit2':"Crit ratio +2",'heal':"Restores HP 100%",'curse':"Restores HP 100% if user is Ghost type, otherwise Attack +1",'redirect':"Redirects opposing attacks to user",'healreplacement':"Restores replacement's HP 100%"};BattleTooltips.KNOWN_FLAG_ICONS=new Set(['contact','binding','bind','bite','bomb','bullet','drain','explosive','fist','punch','powder','pulse','slicing','slice','sound','wind','airborne','aura','beam','breath','claw','crash','crush','dance','heal','kick','launch','light','lunar','magic','pierce','shadow','solar','spin','sweep','throw','weapon','wing','bypassprotect','nonreflectable','nonmirror','nonsnatchable','bypasssubstitute']);BattleTooltips.incenseTypes={'Odd Incense':'Psychic','Rock Incense':'Rock','Rose Incense':'Grass','Sea Incense':'Water','Wave Incense':'Water'};BattleTooltips.itemTypes={'Black Belt':'Fighting','Black Glasses':'Dark','Charcoal':'Fire','Dragon Fang':'Dragon','Fairy Feather':'Fairy','Hard Stone':'Rock','Magnet':'Electric','Metal Coat':'Steel','Miracle Seed':'Grass','Mystic Water':'Water','Never-Melt Ice':'Ice','Poison Barb':'Poison','Sharp Beak':'Flying','Silk Scarf':'Normal','Silver Powder':'Bug','Soft Sand':'Ground','Spell Tag':'Ghost','Twisted Spoon':'Psychic'};BattleTooltips.orbUsers={'Latias':['Soul Dew'],'Latios':['Soul Dew'],'Dialga':['Adamant Crystal','Adamant Orb'],'Palkia':['Lustrous Globe','Lustrous Orb'],'Giratina':['Griseous Core','Griseous Orb'],'Venomicon':['Vile Vial']};BattleTooltips.orbTypes={'Soul Dew':['Psychic','Dragon'],'Adamant Crystal':['Steel','Dragon'],'Adamant Orb':['Steel','Dragon'],'Lustrous Globe':['Water','Dragon'],'Lustrous Orb':['Water','Dragon'],'Griseous Core':['Ghost','Dragon'],'Griseous Orb':['Ghost','Dragon'],'Vile Vial':['Poison','Flying']};BattleTooltips.noGemMoves=['Fire Pledge','Fling','Grass Pledge','Struggle','Water Pledge'];var

BattleStatGuesser=function(){







function BattleStatGuesser(formatid){this.formatid=void 0;this.dex=void 0;this.moveCount=null;this.hasMove=null;this.ignoreEVLimits=void 0;this.supportsEVs=void 0;this.supportsAVs=void 0;
this.formatid=formatid;
this.dex=formatid?Dex.mod(formatid.slice(0,4)):Dex;
this.ignoreEVLimits=
this.dex.gen<3||
(this.formatid.endsWith('hackmons')||this.formatid.endsWith('bh'))&&this.dex.gen!==6||
this.formatid.includes('metronomebattle')||
this.formatid.endsWith('norestrictions');

this.supportsEVs=!this.formatid.includes('letsgo');
this.supportsAVs=!this.supportsEVs&&this.formatid.endsWith('norestrictions');
}var _proto3=BattleStatGuesser.prototype;_proto3.
guess=function guess(set){
var role=this.guessRole(set);
var comboEVs=this.guessEVs(set,role);
var evs={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};
for(var stat in evs){evs[stat]=comboEVs[stat]||0;}
var plusStat=comboEVs.plusStat||'';
var minusStat=comboEVs.minusStat||'';
return{role:role,evs:evs,plusStat:plusStat,minusStat:minusStat,moveCount:this.moveCount,hasMove:this.hasMove};
};_proto3.
guessRole=function guessRole(set){
if(!set)return'?';
if(!set.moves)return'?';
var moveCount={
'Physical':0,
'Special':0,
'PhysicalAttack':0,
'SpecialAttack':0,
'PhysicalSetup':0,
'SpecialSetup':0,
'Support':0,
'Setup':0,
'Restoration':0,
'Offense':0,
'Stall':0,
'SpecialStall':0,
'PhysicalStall':0,
'Fast':0,
'Ultrafast':0,
'bulk':0,
'specialBulk':0,
'physicalBulk':0
};
var hasMove={};
var itemid=toID(set.item);
var item=this.dex.items.get(itemid);
var abilityid=toID(set.ability);
var species=this.dex.species.get(set.species||set.name);
if(item.megaEvolves===species.name)species=this.dex.species.get(item.megaStone);
if(!species.exists)return'?';
var stats=species.baseStats;
if(set.moves.length<1)return'?';
var needsFourMoves=!['unown','ditto'].includes(species.id);
var hasFourValidMoves=set.moves.length>=4&&!set.moves.includes('');
var moveids=set.moves.map(toID);
if(moveids.includes('lastresort'))needsFourMoves=false;
if(!hasFourValidMoves&&needsFourMoves&&!this.formatid.includes('metronomebattle')){return'?';}
for(var i=0,len=set.moves.length;i<len;i++){
var move=this.dex.moves.get(set.moves[i]);
hasMove[move.id]=1;
if(move.category==='Status'){
if(['batonpass','healingwish','lunardance'].includes(move.id)){moveCount['Support']++;}else
if(['metronome','assist','copycat','mefirst','photongeyser','shellsidearm'].includes(move.id)){
moveCount['Physical']+=0.5;
moveCount['Special']+=0.5;
}else
if(move.id==='naturepower'){moveCount['Special']++;}else
if(['protect','detect','spikyshield','kingsshield'].includes(move.id)){moveCount['Stall']++;}else
if(move.id==='wish'){
moveCount['Restoration']++;
moveCount['Stall']++;
moveCount['Support']++;
}else
if(move.heal){
moveCount['Restoration']++;
moveCount['Stall']++;
}else
if(move.target==='self'){
if(['agility','rockpolish','shellsmash','growth','workup'].includes(move.id)){
moveCount['PhysicalSetup']++;
moveCount['SpecialSetup']++;
}else if(['dragondance','swordsdance','coil','bulkup','curse','bellydrum'].includes(move.id)){moveCount['PhysicalSetup']++;}else
if(['nastyplot','tailglow','quiverdance','calmmind','geomancy'].includes(move.id)){moveCount['SpecialSetup']++;}
if(move.id==='substitute')moveCount['Stall']++;
moveCount['Setup']++;
}else{
if(['toxic','leechseed','willowisp'].includes(move.id)){moveCount['Stall']++;}
moveCount['Support']++;
}
}else if(['counter','endeavor','metalburst','mirrorcoat','rapidspin'].includes(move.id)){moveCount['Support']++;}else
if(['nightshade','seismictoss','psywave','superfang','naturesmadness','foulplay','endeavor','finalgambit','bodypress'].includes(move.id)){moveCount['Offense']++;}else
if(move.id==='fellstinger'){
moveCount['PhysicalSetup']++;
moveCount['Setup']++;
}else{
moveCount[move.category]++;
moveCount['Offense']++;
if(move.id==='knockoff'){moveCount['Support']++;}
if(['scald','voltswitch','uturn','flipturn'].includes(move.id)){moveCount[move.category]-=0.2;}
}
}
if(hasMove['batonpass'])moveCount['Support']+=moveCount['Setup'];
moveCount['PhysicalAttack']=moveCount['Physical'];
moveCount['Physical']+=moveCount['PhysicalSetup'];
moveCount['SpecialAttack']=moveCount['Special'];
moveCount['Special']+=moveCount['SpecialSetup'];
if(hasMove['dragondance']||hasMove['quiverdance'])moveCount['Ultrafast']=1;
var isFast=stats.spe>=80;
var physicalBulk=(stats.hp+75)*(stats.def+87);
var specialBulk=(stats.hp+75)*(stats.spd+87);
if(hasMove['willowisp']||hasMove['acidarmor']||hasMove['irondefense']||hasMove['cottonguard']){
physicalBulk*=1.6;
moveCount['PhysicalStall']++;
}else if(hasMove['scald']||hasMove['bulkup']||hasMove['coil']||hasMove['cosmicpower']){
physicalBulk*=1.3;
if(hasMove['scald']){moveCount['SpecialStall']++;}else
{moveCount['PhysicalStall']++;}
}
if(abilityid==='flamebody')physicalBulk*=1.1;
if(hasMove['calmmind']||hasMove['quiverdance']||hasMove['geomancy']){
specialBulk*=1.3;
moveCount['SpecialStall']++;
}
if(abilityid==='sandstream'&&species.types.includes('Rock')){specialBulk*=1.5;}
if(hasMove['bellydrum']){
physicalBulk*=0.6;
specialBulk*=0.6;
}
if(moveCount['Restoration']){
physicalBulk*=1.5;
specialBulk*=1.5;
}else if(hasMove['painsplit']&&hasMove['substitute']){moveCount['Stall']--;}else
if(hasMove['painsplit']||hasMove['rest']){
physicalBulk*=1.4;
specialBulk*=1.4;
}
if((hasMove['bodyslam']||hasMove['thunder'])&&abilityid==='serenegrace'||hasMove['thunderwave']){
physicalBulk*=1.1;
specialBulk*=1.1;
}
if((hasMove['ironhead']||hasMove['airslash'])&&abilityid==='serenegrace'){
physicalBulk*=1.1;
specialBulk*=1.1;
}
if(hasMove['gigadrain']||hasMove['drainpunch']||hasMove['hornleech']){
physicalBulk*=1.15;
specialBulk*=1.15;
}
if(itemid==='leftovers'||itemid==='blacksludge'){
physicalBulk*=1+0.1*(1+moveCount['Stall']/1.5);
specialBulk*=1+0.1*(1+moveCount['Stall']/1.5);
}
if(hasMove['leechseed']){
physicalBulk*=1+0.1*(1+moveCount['Stall']/1.5);
specialBulk*=1+0.1*(1+moveCount['Stall']/1.5);
}
if((itemid==='flameorb'||itemid==='toxicorb')&&abilityid!=='magicguard'){
if(itemid==='toxicorb'&&abilityid==='poisonheal'){
physicalBulk*=1+0.1*(2+moveCount['Stall']);
specialBulk*=1+0.1*(2+moveCount['Stall']);
}else{
physicalBulk*=0.8;
specialBulk*=0.8;
}
}
if(itemid==='lifeorb'){
physicalBulk*=0.7;
specialBulk*=0.7;
}
if(abilityid==='multiscale'||abilityid==='magicguard'||abilityid==='regenerator'){
physicalBulk*=1.4;
specialBulk*=1.4;
}
if(itemid==='eviolite'){
physicalBulk*=1.5;
specialBulk*=1.5;
}
if(itemid==='assaultvest'){specialBulk*=1.5;}
var bulk=physicalBulk+specialBulk;
if(bulk<46000&&stats.spe>=70)isFast=true;
if(hasMove['trickroom'])isFast=false;
moveCount['bulk']=bulk;
moveCount['physicalBulk']=physicalBulk;
moveCount['specialBulk']=specialBulk;
if(
hasMove['agility']||hasMove['dragondance']||hasMove['quiverdance']||
hasMove['rockpolish']||hasMove['shellsmash']||hasMove['flamecharge'])
{isFast=true;}else
if(abilityid==='unburden'||abilityid==='speedboost'||abilityid==='motordrive'){
isFast=true;
moveCount['Ultrafast']=1;
}else if(abilityid==='chlorophyll'||abilityid==='swiftswim'||abilityid==='sandrush'){
isFast=true;
moveCount['Ultrafast']=2;
}else if(itemid==='salacberry'){isFast=true;}
var ultrafast=hasMove['agility']||hasMove['shellsmash']||hasMove['autotomize']||hasMove['shiftgear']||hasMove['rockpolish'];
if(ultrafast){moveCount['Ultrafast']=2;}
moveCount['Fast']=isFast?1:0;
this.moveCount=moveCount;
this.hasMove=hasMove;
if(species.id==='ditto')return abilityid==='imposter'?'Physically Defensive':'Fast Bulky Support';
if(species.id==='shedinja')return'Fast Physical Sweeper';
if(itemid==='choiceband'&&moveCount['PhysicalAttack']>=2){
if(!isFast)return'Bulky Band';
return'Fast Band';
}else if(itemid==='choicespecs'&&moveCount['SpecialAttack']>=2){
if(!isFast)return'Bulky Specs';
return'Fast Specs';
}else if(itemid==='choicescarf'){
if(moveCount['PhysicalAttack']===0)return'Special Scarf';
if(moveCount['SpecialAttack']===0)return'Physical Scarf';
if(moveCount['PhysicalAttack']>moveCount['SpecialAttack'])return'Physical Biased Mixed Scarf';
if(moveCount['PhysicalAttack']<moveCount['SpecialAttack'])return'Special Biased Mixed Scarf';
if(stats.atk<stats.spa)return'Special Biased Mixed Scarf';
return'Physical Biased Mixed Scarf';
}
if(species.id==='unown')return'Fast Special Sweeper';
if(moveCount['PhysicalStall']&&moveCount['Restoration']){
if(stats.spe>110&&abilityid!=='prankster')return'Fast Bulky Support';
return'Specially Defensive';
}
if(moveCount['SpecialStall']&&moveCount['Restoration']&&itemid!=='lifeorb'){
if(stats.spe>110&&abilityid!=='prankster')return'Fast Bulky Support';
return'Physically Defensive';
}
var offenseBias='Physical';
if(stats.spa>stats.atk&&moveCount['Special']>1)offenseBias='Special';else
if(stats.atk>stats.spa&&moveCount['Physical']>1)offenseBias='Physical';else
if(moveCount['Special']>moveCount['Physical'])offenseBias='Special';
if(moveCount['Stall']+moveCount['Support']/2<=2&&bulk<135000&&moveCount[offenseBias]>=1.5){
if(isFast){
if(bulk>80000&&!moveCount['Ultrafast'])return'Bulky '+offenseBias+' Sweeper';
return'Fast '+offenseBias+' Sweeper';
}else{if(moveCount[offenseBias]>=3||moveCount['Stall']<=0){return'Bulky '+offenseBias+' Sweeper';}}
}
if(isFast&&abilityid!=='prankster'){
if(stats.spe>100||bulk<55000||moveCount['Ultrafast']){return'Fast Bulky Support';}
}
if(moveCount['SpecialStall'])return'Physically Defensive';
if(moveCount['PhysicalStall'])return'Specially Defensive';
if(species.id==='blissey'||species.id==='chansey')return'Physically Defensive';
if(specialBulk>=physicalBulk)return'Specially Defensive';
return'Physically Defensive';
};_proto3.
ensureMinEVs=function ensureMinEVs(evs,stat,min,evTotal){
if(!evs[stat])evs[stat]=0;
var diff=min-evs[stat];
if(diff<=0)return evTotal;
if(evTotal<=504){
var change=Math.min(508-evTotal,diff);
evTotal+=change;
evs[stat]+=change;
diff-=change;
}
if(diff<=0)return evTotal;
var evPriority={def:1,spd:1,hp:1,atk:1,spa:1,spe:1};
var prioStat;
for(prioStat in evPriority){
if(prioStat===stat)continue;
if(evs[prioStat]&&evs[prioStat]>128){
evs[prioStat]-=diff;
evs[stat]+=diff;
return evTotal;
}
}
return evTotal;
};_proto3.
ensureMaxEVs=function ensureMaxEVs(evs,stat,min,evTotal){
if(!evs[stat])evs[stat]=0;
var diff=evs[stat]-min;
if(diff<=0)return evTotal;
evs[stat]-=diff;
evTotal-=diff;
return evTotal;
};_proto3.
guessEVs=function guessEVs(
set,role)
{
if(!set)return{};
if(role==='?')return{};
var species=this.dex.species.get(set.species||set.name);
var stats=species.baseStats;
var hasMove=this.hasMove;
var moveCount=this.moveCount;
var evs={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};
var plusStat;
var minusStat=undefined;
var statChart={
'Bulky Band':['atk','hp'],
'Fast Band':['spe','atk'],
'Bulky Specs':['spa','hp'],
'Fast Specs':['spe','spa'],
'Physical Scarf':['spe','atk'],
'Special Scarf':['spe','spa'],
'Physical Biased Mixed Scarf':['spe','atk'],
'Special Biased Mixed Scarf':['spe','spa'],
'Fast Physical Sweeper':['spe','atk'],
'Fast Special Sweeper':['spe','spa'],
'Bulky Physical Sweeper':['atk','hp'],
'Bulky Special Sweeper':['spa','hp'],
'Fast Bulky Support':['spe','hp'],
'Physically Defensive':['def','hp'],
'Specially Defensive':['spd','hp']
};
plusStat=statChart[role][0];
if(role==='Fast Bulky Support')moveCount['Ultrafast']=0;
if(plusStat==='spe'&&moveCount['Ultrafast']){
if(statChart[role][1]==='atk'||statChart[role][1]==='spa'){plusStat=statChart[role][1];}else
if(moveCount['Physical']>=3){plusStat='atk';}else
if(stats.spd>stats.def){plusStat='spd';}else
{plusStat='def';}
}
if(this.supportsAVs){

evs={hp:200,atk:200,def:200,spa:200,spd:200,spe:200};
if(!moveCount['PhysicalAttack'])evs.atk=0;
if(!moveCount['SpecialAttack'])evs.spa=0;
if(hasMove['gyroball']||hasMove['trickroom'])evs.spe=0;
}else if(!this.supportsEVs){

}else if(this.ignoreEVLimits){

evs={hp:252,atk:252,def:252,spa:252,spd:252,spe:252};
if(!moveCount['PhysicalAttack'])evs.atk=0;
if(!moveCount['SpecialAttack']&&this.dex.gen>1)evs.spa=0;
if(hasMove['gyroball']||hasMove['trickroom'])evs.spe=0;
if(this.dex.gen===1)evs.spd=0;
if(this.dex.gen<3)return evs;
}else{

if(!statChart[role])return{};
var evTotal=0;
var primaryStat=statChart[role][0];
var stat=this.getStat(primaryStat,set,252,plusStat===primaryStat?1.1:1.0);
var ev=252;
while(ev>0&&stat<=this.getStat(primaryStat,set,ev-4,plusStat===primaryStat?1.1:1.0))ev-=4;
evs[primaryStat]=ev;
evTotal+=ev;
var secondaryStat=statChart[role][1];
if(secondaryStat==='hp'&&set.level&&set.level<20)secondaryStat='spd';
stat=this.getStat(secondaryStat,set,252,plusStat===secondaryStat?1.1:1.0);
ev=252;
while(ev>0&&stat<=this.getStat(secondaryStat,set,ev-4,plusStat===secondaryStat?1.1:1.0))ev-=4;
evs[secondaryStat]=ev;
evTotal+=ev;
var SRweaknesses=['Fire','Flying','Bug','Ice'];
var SRresistances=['Ground','Steel','Fighting'];
var SRweak=0;
if(set.ability!=='Magic Guard'&&set.ability!=='Mountaineer'){
if(SRweaknesses.includes(species.types[0])){SRweak++;}else
if(SRresistances.includes(species.types[0])){SRweak--;}
if(SRweaknesses.includes(species.types[1])){SRweak++;}else
if(SRresistances.includes(species.types[1])){SRweak--;}
}
var hpDivisibility=0;
var hpShouldBeDivisible=false;
var hp=evs['hp']||0;
stat=this.getStat('hp',set,hp,1);
if((set.item==='Leftovers'||set.item==='Black Sludge')&&hasMove['substitute']&&stat!==404){hpDivisibility=4;}else
if(set.item==='Leftovers'||set.item==='Black Sludge'){hpDivisibility=0;}else
if(hasMove['bellydrum']&&(set.item||'').endsWith('Berry')){
hpDivisibility=2;
hpShouldBeDivisible=true;
}else
if(hasMove['substitute']&&(set.item||'').endsWith('Berry')){
hpDivisibility=4;
hpShouldBeDivisible=true;
}else
if(SRweak>=2||hasMove['bellydrum']){hpDivisibility=2;}else
if(SRweak>=1||hasMove['substitute']||hasMove['transform']){hpDivisibility=4;}else
if(set.ability!=='Magic Guard'){hpDivisibility=8;}
if(hpDivisibility){
while(hp<252&&evTotal<508&&!(stat%hpDivisibility)!==hpShouldBeDivisible){
hp+=4;
stat=this.getStat('hp',set,hp,1);
evTotal+=4;
}
while(hp>0&&!(stat%hpDivisibility)!==hpShouldBeDivisible){
hp-=4;
stat=this.getStat('hp',set,hp,1);
evTotal-=4;
}
while(hp>0&&stat===this.getStat('hp',set,hp-4,1)){
hp-=4;
evTotal-=4;
}
if(hp||evs['hp'])evs['hp']=hp;
}
if(species.id==='tentacruel'){evTotal=this.ensureMinEVs(evs,'spe',16,evTotal);}else
if(species.id==='skarmory'){evTotal=this.ensureMinEVs(evs,'spe',24,evTotal);}else
if(species.id==='jirachi'){evTotal=this.ensureMinEVs(evs,'spe',32,evTotal);}else
if(species.id==='celebi'){evTotal=this.ensureMinEVs(evs,'spe',36,evTotal);}else
if(species.id==='volcarona'){evTotal=this.ensureMinEVs(evs,'spe',52,evTotal);}else
if(species.id==='gliscor'){evTotal=this.ensureMinEVs(evs,'spe',72,evTotal);}else
if(species.id==='dragonite'&&evs['hp']){evTotal=this.ensureMaxEVs(evs,'spe',220,evTotal);}
if(evTotal<508){
var remaining=508-evTotal;
if(remaining>252)remaining=252;
secondaryStat=null;
if(!evs['atk']&&moveCount['PhysicalAttack']>=1){secondaryStat='atk';}else
if(!evs['spa']&&moveCount['SpecialAttack']>=1){secondaryStat='spa';}else
if(stats.hp===1&&!evs['def']){secondaryStat='def';}else
if(stats.def===stats.spd&&!evs['spd']){secondaryStat='spd';}else
if(!evs['spd']){secondaryStat='spd';}else
if(!evs['def']){secondaryStat='def';}
if(secondaryStat){
ev=remaining;
stat=this.getStat(secondaryStat,set,ev);
while(ev>0&&stat===this.getStat(secondaryStat,set,ev-4))ev-=4;
if(ev)evs[secondaryStat]=ev;
remaining-=ev;
}
if(remaining&&!evs['spe']){
ev=remaining;
stat=this.getStat('spe',set,ev);
while(ev>0&&stat===this.getStat('spe',set,ev-4))ev-=4;
if(ev)evs['spe']=ev;
}
}
}
if(hasMove['gyroball']||hasMove['trickroom']){minusStat='spe';}else
if(!moveCount['PhysicalAttack']){minusStat='atk';}else
if(moveCount['SpecialAttack']<1&&!evs['spa']){
if(moveCount['SpecialAttack']<moveCount['PhysicalAttack']){minusStat='spa';}else
if(!evs['atk']){minusStat='atk';}
}else if(moveCount['PhysicalAttack']<1&&!evs['atk']){minusStat='atk';}else
if(stats.def>stats.spe&&stats.spd>stats.spe&&!evs['spe']){minusStat='spe';}else
if(stats.def>stats.spd){minusStat='spd';}else
{minusStat='def';}
if(!minusStat||plusStat===minusStat){minusStat=plusStat==='spe'?'spd':'spe';}
evs.plusStat=plusStat;
evs.minusStat=minusStat;
return evs;
};_proto3.
getStat=function getStat(stat,set,evOverride,natureOverride){var _set$ivs,_set$evs,_BattleNatures,_BattleNatures2;
var species=this.dex.species.get(set.species);
if(!species.exists)return 0;
var level=set.level||100;
var baseStat=species.baseStats[stat];
var iv=(_set$ivs=set.ivs)==null?void 0:_set$ivs[stat];
if(typeof iv!=='number')iv=31;
if(this.dex.gen<=2)iv&=30;
var ev=(_set$evs=set.evs)==null?void 0:_set$evs[stat];
if(typeof ev!=='number')ev=this.dex.gen>2?0:252;
if(evOverride!==undefined)ev=evOverride;
if(stat==='hp'){
if(baseStat===1)return 1;
if(!this.supportsEVs)return~~(~~(2*baseStat+iv+100)*level/100+10)+(this.supportsAVs?ev:0);
return~~(~~(2*baseStat+iv+~~(ev/4)+100)*level/100+10);
}
var val=~~(~~(2*baseStat+iv+~~(ev/4))*level/100+5);
if(!this.supportsEVs){val=~~(~~(2*baseStat+iv)*level/100+5);}
if(natureOverride){val*=natureOverride;}else
if(((_BattleNatures=BattleNatures[set.nature])==null?void 0:_BattleNatures.plus)===stat){val*=1.1;}else
if(((_BattleNatures2=BattleNatures[set.nature])==null?void 0:_BattleNatures2.minus)===stat){val*=0.9;}
if(!this.supportsEVs){
var friendshipValue=~~((70/255/10+1)*100);
val=~~val*friendshipValue/100+(this.supportsAVs?ev:0);
}
return~~val;
};return BattleStatGuesser;}();

function BattleStatOptimizer(set,formatid){var _origSpread$evs2;
if(!set.evs)return null;
var dex=Dex.mod(formatid.slice(0,4));
var ignoreEVLimits=
dex.gen<3||
(formatid.endsWith('hackmons')||formatid.endsWith('bh'))&&dex.gen!==6||
formatid.includes('metronomebattle')||formatid.endsWith('norestrictions');

var supportsEVs=!formatid.includes('letsgo');
if(!supportsEVs||ignoreEVLimits)return null;
var species=dex.species.get(set.species);
var level=set.level||100;
var getStat=function(stat,ev,nature){var _set$ivs2;
var baseStat=species.baseStats[stat];
var iv=((_set$ivs2=set.ivs)==null?void 0:_set$ivs2[stat])||31;
var val=~~(~~(2*baseStat+iv+~~(ev/4))*level/100+5);
if(nature.plus===stat){val*=1.1;}else
if(nature.minus===stat){val*=0.9;}
return~~val;
};
var origNature=BattleNatures[set.nature||'Serious'];
var origStats={

atk:getStat('atk',set.evs.atk||0,origNature),
def:getStat('def',set.evs.def||0,origNature),
spa:getStat('spa',set.evs.spa||0,origNature),
spd:getStat('spd',set.evs.spd||0,origNature),
spe:getStat('spe',set.evs.spe||0,origNature)
};
var getMinEVs=function(stat,nature){
var ev=0;
while(getStat(stat,ev,nature)<origStats[stat]){ev+=4;}
return ev;
};
var origSpread=Object.assign({evs:set.evs},origNature);
var origLeftoverEVs=508;for(var _i100=0,_Dex$statNames2=
Dex.statNames;_i100<_Dex$statNames2.length;_i100++){var _origSpread$evs;var stat=_Dex$statNames2[_i100];origLeftoverEVs-=((_origSpread$evs=origSpread.evs)==null?void 0:_origSpread$evs[stat])||0;}

if(origLeftoverEVs>4)return null;

var plusTooHigh=origNature.plus&&getStat(origNature.plus,252,{})<origStats[origNature.plus];

var minusTooLow=origNature.minus&&!((_origSpread$evs2=origSpread.evs)!=null&&_origSpread$evs2[origNature.minus]);

if(plusTooHigh&&minusTooLow)return null;
var bestPlus=origNature.plus;
var bestPlusMinEVs=bestPlus&&origSpread.evs[bestPlus];
var bestMinus=origNature.minus||'atk';
var bestMinusMinEVs=origSpread.evs[bestMinus];
var savedEVs=0;

if(!minusTooLow){for(var _i102=0,_Dex$statNamesExceptH12=
Dex.statNamesExceptHP;_i102<_Dex$statNamesExceptH12.length;_i102++){var _stat=_Dex$statNamesExceptH12[_i102];
if(origStats[_stat]<origStats[bestMinus]){
var minEVs=getMinEVs(_stat,{minus:_stat});
if(minEVs>252)continue;

savedEVs=(origSpread.evs[_stat]||0)-minEVs;
if(origNature.minus){savedEVs+=(origSpread.evs[origNature.minus]||0)-getMinEVs(origNature.minus,{minus:_stat});}
bestMinus=_stat;
bestMinusMinEVs=minEVs;
}
}
}
if(!plusTooHigh){for(var _i104=0,_Dex$statNamesExceptH14=
Dex.statNamesExceptHP;_i104<_Dex$statNamesExceptH14.length;_i104++){var _stat2=_Dex$statNamesExceptH14[_i104];

if(_stat2!==origNature.plus&&origSpread.evs[_stat2]&&_stat2!==bestMinus){
var _minEVs=getMinEVs(_stat2,{plus:_stat2});
var plusEVsSaved=(origNature.minus===_stat2?getMinEVs(_stat2,{}):origSpread.evs[_stat2]||0)-_minEVs;
if(bestPlus&&bestPlus!==bestMinus){plusEVsSaved+=bestPlusMinEVs-getMinEVs(bestPlus,{plus:_stat2,minus:bestMinus});}
if(plusEVsSaved>0&&savedEVs+plusEVsSaved>0){
savedEVs+=plusEVsSaved;
bestPlus=_stat2;
bestPlusMinEVs=_minEVs;
}else if(plusEVsSaved===0&&(bestPlus||savedEVs>0)||plusEVsSaved>0&&savedEVs+plusEVsSaved===0){
if(!bestPlus||getStat(_stat2,getMinEVs(_stat2,{plus:_stat2}),{plus:_stat2})>origStats[_stat2]){
savedEVs+=plusEVsSaved;
bestPlus=_stat2;
bestPlusMinEVs=_minEVs;
}
}
}
}
}
if(bestPlus&&savedEVs>=0){
var newSpread=



{evs:Object.assign({},origSpread.evs),plus:bestPlus,minus:bestMinus};
if(bestPlus!==origNature.plus||bestMinus!==origNature.minus){
newSpread.evs[bestPlus]=bestPlusMinEVs;
newSpread.evs[bestMinus]=bestMinusMinEVs;
if(origNature.plus&&origNature.plus!==bestPlus&&origNature.plus!==bestMinus){newSpread.evs[origNature.plus]=getMinEVs(origNature.plus,newSpread);}
if(origNature.minus&&origNature.minus!==bestPlus&&origNature.minus!==bestMinus){newSpread.evs[origNature.minus]=getMinEVs(origNature.minus,newSpread);}for(var _i106=0,_Dex$statNames4=
Dex.statNames;_i106<_Dex$statNames4.length;_i106++){var _stat3=_Dex$statNames4[_i106];if(!newSpread.evs[_stat3])delete newSpread.evs[_stat3];}
return Object.assign({},newSpread,{savedEVs:savedEVs});
}else if(!plusTooHigh&&!minusTooLow){
if(Math.floor(getStat(bestPlus,bestMinusMinEVs,newSpread)/11)<=Math.ceil(origStats[bestMinus]/9)){


delete newSpread.plus;
delete newSpread.minus;
newSpread.evs[origNature.plus]=getMinEVs(origNature.plus,newSpread);
newSpread.evs[origNature.minus]=getMinEVs(origNature.minus,newSpread);
savedEVs+=(origSpread.evs[origNature.plus]||0)-newSpread.evs[origNature.plus];
savedEVs+=(origSpread.evs[origNature.minus]||0)-newSpread.evs[origNature.minus];
if(savedEVs<0)return null;for(var _i108=0,_Dex$statNames6=
Dex.statNames;_i108<_Dex$statNames6.length;_i108++){var _stat4=_Dex$statNames6[_i108];if(!newSpread.evs[_stat4])delete newSpread.evs[_stat4];}
return Object.assign({},newSpread,{savedEVs:savedEVs});
}
}
}
return null;
}


if(typeof require==='function'){

global.BattleStatGuesser=BattleStatGuesser;
global.BattleStatOptimizer=BattleStatOptimizer;
}
//# sourceMappingURL=battle-tooltips.js.map