"use strict";var _process$versions;/**
 * Pokemon Showdown Dex
 * Roughly equivalent to sim/dex.js in a Pokemon Showdown server, but
 * designed for use in browsers rather than in Node.
 * This is a generic utility library for Pokemon Showdown code: any
 * code shared between the replay viewer and the client usually ends up here.
 * Licensing note: PS's client has complicated licensing:
 * - The client as a whole is AGPLv3
 * - The battle replay/animation engine (battle-*.ts) by itself is MIT
 * Compiled into battledata.js which includes all dependencies
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */





































var ISL_ALLOWED_CACHE=new WeakMap();




if(typeof window==='undefined'){global.window=global;}else
{window.exports=window;}
window.nodewebkit=!!(typeof process!=='undefined'&&(_process$versions=process.versions)!=null&&_process$versions['node-webkit']);
function toID(text){var _text,_text2;
if((_text=text)!=null&&_text.id){text=text.id;}else
if((_text2=text)!=null&&_text2.userid){text=text.userid;}
if(typeof text!=='string'&&typeof text!=='number')return'';
return(""+text).toLowerCase().replace(/[^a-z0-9]+/g,'');
}
function toUserid(text){return toID(text);}

var PSUtils=new(function(){function _class(){}var _proto=_class.prototype;_proto.







splitFirst=function splitFirst(str,delimiter){var limit=arguments.length>2&&arguments[2]!==undefined?arguments[2]:1;
var splitStr=[];
while(splitStr.length<limit){
var delimiterIndex=str.indexOf(delimiter);
if(delimiterIndex>=0){
splitStr.push(str.slice(0,delimiterIndex));
str=str.slice(delimiterIndex+delimiter.length);
}else{
splitStr.push(str);
str='';
}
}
splitStr.push(str);
return splitStr;
};_proto.









compare=function compare(a,b){
if(typeof a==='number'){return a-b;}
if(typeof a==='string'){return a.localeCompare(b);}
if(typeof a==='boolean'){return(a?1:2)-(b?1:2);}
if(Array.isArray(a)){
for(var i=0;i<a.length;i++){
var comparison=PSUtils.compare(a[i],b[i]);
if(comparison)return comparison;
}
return 0;
}
if(a.reverse){return PSUtils.compare(b.reverse,a.reverse);}
throw new Error("Passed value "+a+" is not comparable");
};_proto.








sortBy=function sortBy(array,callback){
if(!callback)return array.sort(PSUtils.compare);
return array.sort(function(a,b){return PSUtils.compare(callback(a),callback(b));});
};return _class;}())(
);

function toRoomid(roomid){return roomid.replace(/[^a-zA-Z0-9-]+/g,'').toLowerCase();}
function toName(name){
if(typeof name!=='string'&&typeof name!=='number')return'';
name=(""+name).replace(/[|\s[\],\u202e]+/g,' ').trim();
if(name.length>18)name=name.substr(0,18).trim();

name=name.replace(
/[\u0300-\u036f\u0483-\u0489\u0610-\u0615\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06ED\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]{3,}/g,
''
);
name=name.replace(/[\u239b-\u23b9]/g,'');
return name;
}























var Dex=new(function(){function _class2(){var _this=this;this.
Ability=Ability;this.
Item=Item;this.
Move=Move;this.
Flags=Flag;this.
Species=Species;this.
gen=9;this.
modid='gen9';this.
cache=null;this.
formats=null;this.
REGULAR=0;this.
WEAK=1;this.
RESIST=2;this.
IMMUNE=3;this.
statNames=['hp','atk','def','spa','spd','spe'];this.
statNamesExceptHP=['atk','def','spa','spd','spe'];this.
pokeballs=null;this.

typeColors={
Normal:['#A8A878','#6D6D4E'],Fire:['#F08030','#B4581A'],Water:['#6890F0','#3A5FB8'],Electric:['#F8D030','#8C7600'],
Grass:['#78C850','#3E7A2A'],Ice:['#98D8D8','#2F7F7F'],Fighting:['#C03028','#9A2019'],Poison:['#A040A0','#7A2E7A'],
Ground:['#E0C068','#8A6A12'],Flying:['#A890F0','#5E4DB0'],Psychic:['#F85888','#C0305C'],Bug:['#A8B820','#6A7612'],
Rock:['#B8A038','#7A6620'],Ghost:['#705898','#554076'],Dragon:['#7038F8','#4C1FC0'],Dark:['#705848','#4E3D32'],
Steel:['#B8B8D0','#5E5E78'],Fairy:['#EE99AC','#B04A6E'],Stellar:['#6CC6C6','#2E7474'],Banal:['#A0A0A0','#5A5A5A']
};this.

islRegulations=function(){
var sets=[
['alpha','α','Alpha','#f7cb4d'],['delta','Δ','Delta','#63d297'],['iota','ι','Iota','#26a69a'],
['beta','β','Beta','#4dd0e1'],['zeta','ζ','Zeta','#5b95f9'],['gamma','γ','Gamma','#8989eb'],
['theta','Θ','Theta','#b189eb'],['epsilon','ε','Epsilon','#eb89cf'],['lambda','λ','Lambda','#f4246a'],
['psi','ψ','Psi','#f42424'],['nu','ν','Nu','#f46524'],['phi','φ','Phi','#cca677']];

var tiers=sets.map(function(s){return'Reg '+s[1];});

var allows=function(i){return i===0?[tiers[0]]:i===1?tiers.slice(0,2):i===2?[tiers[2]]:tiers.slice(0,i+1);};
return sets.map(function(_ref,i){var id=_ref[0],letter=_ref[1],name=_ref[2],color=_ref[3];return{
id:id,letter:letter,name:name,color:color,tier:tiers[i],formatid:'gen9islregulationset'+id,allows:allows(i)
};});
}();this.
resourcePrefix=function(_window$document){
var prefix='';
if(((_window$document=window.document)==null||(_window$document=_window$document.location)==null?void 0:_window$document.protocol)!=='http:')prefix='https:';
return prefix+"//"+(window.Config?Config.routes.client:'play.pokemonshowdown.com')+"/";
}();this.
indigostarstormPrefix=function(_window$document2){
var iprefix='';
if(((_window$document2=window.document)==null||(_window$document2=_window$document2.location)==null?void 0:_window$document2.protocol)!=='http:')iprefix='https:';
return iprefix+"//"+(window.Config?Config.routes.client:'https://github.com/CrimsonGaia/pokemon-showdown-client/tree/master/play.pokemonshowdown.com/sprites/');
}();this.
fxPrefix=function(_window$document3){
var protocol=((_window$document3=window.document)==null||(_window$document3=_window$document3.location)==null?void 0:_window$document3.protocol)!=='http:'?'https:':'';
return protocol+"//"+(window.Config?Config.routes.client:'play.pokemonshowdown.com')+"/fx/";
}();this.
loadedSpriteData={xy:1,bw:0};this.
moddedDexes={};this.






afdMode=void 0;this.

































































moves={
allCache:null,
get:function(nameOrMove){
if(nameOrMove&&typeof nameOrMove!=='string'){return nameOrMove;}
var name=nameOrMove||'';
var id=toID(nameOrMove);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(!window.BattleMovedex)window.BattleMovedex={};
var data=window.BattleMovedex[id];
if(data&&typeof data.exists==='boolean')return data;
if(!data&&id.substr(0,11)==='hiddenpower'&&id.length>11){
var _ref2=/([a-z]*)([0-9]*)/.exec(id),hpWithType=_ref2[1],hpPower=_ref2[2];
data=Object.assign({},
window.BattleMovedex[hpWithType]||{},{
basePower:Number(hpPower)||60});

}
if(!data&&id.substr(0,6)==='return'&&id.length>6){
data=Object.assign({},
window.BattleMovedex['return']||{},{
basePower:Number(id.slice(6))});

}
if(!data&&id.substr(0,11)==='frustration'&&id.length>11){
data=Object.assign({},
window.BattleMovedex['frustration']||{},{
basePower:Number(id.slice(11))});

}
if(!data)data={exists:false};
var move=new Move(id,name,data);
window.BattleMovedex[id]=move;
return move;
},
all:function(){
var moves=[];
var searchIndex=window.BattleSearchIndex||[];for(var _i2=0;_i2<
searchIndex.length;_i2++){var entry=searchIndex[_i2];
if(entry[1]==='move')moves.push(_this.moves.get(entry[0]));
}
return moves;
}
};this.


flags={
get:function(nameOrFlag){
if(nameOrFlag&&typeof nameOrFlag!=='string'){return nameOrFlag;}
var name=nameOrFlag||'';
var id=toID(nameOrFlag);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(!window.BattleFlags)window.BattleFlags={};
var data=window.BattleFlags[id];
if(data&&typeof data.exists==='boolean')return data;
if(!data)data={exists:false};
var flag=new Flag(id,name,data);
window.BattleFlags[id]=flag;
return flag;
}
};this.

items={
get:function(nameOrItem){
if(nameOrItem&&typeof nameOrItem!=='string'){return nameOrItem;}
var name=nameOrItem||'';
var id=toID(nameOrItem);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(!window.BattleItems)window.BattleItems={};
var data=window.BattleItems[id];
if(data&&typeof data.exists==='boolean')return data;
if(!data)data={exists:false};
var item=new Item(id,name,data);
window.BattleItems[id]=item;
return item;
}
};this.

abilities={
get:function(nameOrAbility){
if(nameOrAbility&&typeof nameOrAbility!=='string'){return nameOrAbility;}
var name=nameOrAbility||'';
var id=toID(nameOrAbility);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(!window.BattleAbilities)window.BattleAbilities={};
var data=window.BattleAbilities[id];
if(data&&typeof data.exists==='boolean')return data;
if(!data)data={exists:false};
var ability=new Ability(id,name,data);
window.BattleAbilities[id]=ability;
return ability;
}
};this.

species={
get:function(nameOrSpecies){
if(nameOrSpecies&&typeof nameOrSpecies!=='string'){return nameOrSpecies;}
var name=nameOrSpecies||'';
var id=toID(nameOrSpecies);
var formid=id;
if(!window.BattlePokedexAltForms)window.BattlePokedexAltForms={};
if(formid in window.BattlePokedexAltForms)return window.BattlePokedexAltForms[formid];
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}else if(window.BattlePokedex&&!(id in BattlePokedex)&&window.BattleBaseSpeciesChart){for(var _i4=0,_BattleBaseSpeciesCha2=
BattleBaseSpeciesChart;_i4<_BattleBaseSpeciesCha2.length;_i4++){var baseSpeciesId=_BattleBaseSpeciesCha2[_i4];
if(formid.startsWith(baseSpeciesId)){
id=baseSpeciesId;
break;
}
}
}
if(!window.BattlePokedex)window.BattlePokedex={};
var data=window.BattlePokedex[id];
var species;
if(data&&typeof data.exists==='boolean'){species=data;}else
{var _evos;
if(!data)data={exists:false};
if(!data.tier&&data.baseSpecies&&toID(data.baseSpecies)!==id){data.tier=_this.species.get(data.baseSpecies).tier;}
data.nfe=data.id==='dipplin'||!!((_evos=data.evos)!=null&&_evos.some(function(evo){
var evoSpecies=_this.species.get(evo);
return!evoSpecies.isNonstandard||evoSpecies.isNonstandard===data.isNonstandard||

evoSpecies.isNonstandard==="Unobtainable";
}));
species=new Species(id,name,data);
window.BattlePokedex[id]=species;
}
if(species.cosmeticFormes){for(var _i6=0,_species$cosmeticForm2=
species.cosmeticFormes;_i6<_species$cosmeticForm2.length;_i6++){var forme=_species$cosmeticForm2[_i6];
if(toID(forme)===formid){
species=new Species(formid,name,Object.assign({},
species,{
name:forme,
forme:forme.slice(species.name.length+1),
baseForme:"",
baseSpecies:species.name,
otherFormes:null})
);
window.BattlePokedexAltForms[formid]=species;
break;
}
}
}
return species;
}
};this.

types={
allCache:null,
namesCache:null,
get:function(type){
if(!type||typeof type==='string'){var _window$BattleTypeCha;
var id=toID(type);
var name=id.substr(0,1).toUpperCase()+id.substr(1);
type=((_window$BattleTypeCha=window.BattleTypeChart)==null?void 0:_window$BattleTypeCha[id])||{};
if(type.damageTaken)type.exists=true;
if(!type.id)type.id=id;
if(!type.name)type.name=name;
if(!type.effectType){type.effectType='Type';}
}
return type;
},
all:function(){
if(_this.types.allCache)return _this.types.allCache;
var types=[];
for(var id in window.BattleTypeChart||{}){types.push(Dex.types.get(id));}
if(types.length)_this.types.allCache=types;
return types;
},
names:function(){
if(_this.types.namesCache)return _this.types.namesCache;
var names=_this.types.all().map(function(type){return type.name;});
names.splice(names.indexOf('Stellar'),1);
if(names.length)_this.types.namesCache=names;
return names;
},
isName:function(name){var _window$BattleTypeCha2;
var id=toID(name);
if(name!==id.substr(0,1).toUpperCase()+id.substr(1))return false;
return(_window$BattleTypeCha2=window.BattleTypeChart)==null?void 0:_window$BattleTypeCha2.hasOwnProperty(id);
}
};this.






naturalTypeTeraBans={
bug:'Dragon',dark:'Fighting',dragon:'Fairy',electric:'Ice',fairy:'Dark',
fighting:'Poison',fire:'Water',flying:'Ground',ghost:'Normal',grass:'Ghost',
ground:'Flying',ice:'Rock',normal:'Psychic',poison:'Steel',psychic:'Bug',
rock:'Electric',steel:'Grass',water:'Fire'
};this.



















































































































































































































































































































































































































statusNames=['par','psn','tox','brn','frz','slp','aura','bubbleblight','dragonblight','fear','frostbite','drowsy','confusion','flinch'];this.






























fieldEffectNames=['sun','sunnyday','harshsunshine','desolateland','rain','raindance','heavyrain','primordialsea','sand','sandstorm','hail','snow','snowscape','fog','strongwinds','deltastream','electricterrain','grassyterrain','mistyterrain','psychicterrain'];this.






















































moveRangeLabels=[
['normal','One Target'],['adjacentFoe','One Foe'],['adjacentAlly','One Ally'],['adjacentAllyOrSelf','User or Ally'],
['allAdjacentFoes','All Foes'],['allAdjacent','All Adjacent'],['self','User'],['allies','User & Ally'],['allyTeam','Whole Team'],
['allySide','Own Side'],['foeSide',"Foe's Side"],['all','Whole Field'],['randomNormal','Random Foe'],['scripted','Last Attacker']];}var _proto2=_class2.prototype;_proto2.mod=function mod(modid){if(modid==='gen9')return this;if(!window.BattleTeambuilderTable)return this;if(modid in this.moddedDexes){return this.moddedDexes[modid];}this.moddedDexes[modid]=new ModdedDex(modid);return this.moddedDexes[modid];};_proto2.forGen=function forGen(gen){if(!gen)return this;return this.mod("gen"+gen);};_proto2.formatGen=function formatGen(format){var formatid=toID(format);if(!formatid)return Dex.gen;if(!formatid.startsWith('gen'))return 6;return parseInt(formatid.charAt(3))||Dex.gen;};_proto2.forFormat=function forFormat(format){var dex=Dex.forGen(Dex.formatGen(format));var formatid=toID(format).slice(4);if(dex.gen===7&&formatid.includes('letsgo')){dex=Dex.mod('gen7letsgo');}if(dex.gen===8&&formatid.includes('bdsp')){dex=Dex.mod('gen8bdsp');}if(dex.gen===9&&(formatid.includes('indigostarstorm')||formatid.includes('isl'))){dex=Dex.mod('gen9indigostarstorm');}return dex;};_proto2.resolveAvatar=function resolveAvatar(avatar){var _window$Config;if(window.BattleAvatarNumbers&&avatar in BattleAvatarNumbers){avatar=BattleAvatarNumbers[avatar];}if(avatar.startsWith('#')){return Dex.resourcePrefix+'sprites/trainers-custom/'+toID(avatar.substr(1))+'.png';}if(avatar.includes('.')&&(_window$Config=window.Config)!=null&&(_window$Config=_window$Config.server)!=null&&_window$Config.registered){var protocol=Config.server.port===443?'https':'http';var server=protocol+"://"+Config.server.host+":"+Config.server.port;return server+"/avatars/"+encodeURIComponent(avatar).replace(/%3F/g,'?');}return Dex.resourcePrefix+'sprites/trainers/'+Dex.sanitizeName(avatar||'unknown')+'.png';};_proto2.sanitizeName=function sanitizeName(name){if(!name)return'';return(''+name).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').slice(0,50);};_proto2.prefs=function prefs(prop){var _window$Storage,_window$PS;return(_window$Storage=window.Storage)!=null&&_window$Storage.prefs?window.Storage.prefs(prop):(_window$PS=window.PS)==null||(_window$PS=_window$PS.prefs)==null?void 0:_window$PS[prop];};_proto2.getShortName=function getShortName(name){var shortName=name.replace(/[^A-Za-z0-9]+$/,'');if(shortName.includes('(')){shortName+=name.slice(shortName.length).replace(/[^()]+/g,'').replace(/\(\)/g,'');}return shortName;};_proto2.getEffect=function getEffect(name){name=(name||'').trim();if(name.substr(0,5)==='item:'){return Dex.items.get(name.substr(5).trim());}else if(name.substr(0,8)==='ability:'){return Dex.abilities.get(name.substr(8).trim());}else if(name.substr(0,5)==='move:'){return Dex.moves.get(name.substr(5).trim());}var id=toID(name);return new PureEffect(id,name);};_proto2.getGen3Category=function getGen3Category(type){return['Fire','Water','Grass','Electric','Ice','Psychic','Dark','Dragon'].includes(type)?'Special':'Physical';};_proto2.hasAbility=function hasAbility(species,ability){for(var i in species.abilities){if(ability===species.abilities[i])return true;}return false;};_proto2.getDefaultTeraType=function getDefaultTeraType(species){var types=species.types;var bannedTypes=new Set();for(var _i8=0;_i8<types.length;_i8++){var t=types[_i8];var banned=this.naturalTypeTeraBans[toID(t)];if(banned)bannedTypes.add(banned);}for(var _i10=0;_i10<types.length;_i10++){var _t=types[_i10];var candidate=toID(_t)==='banal'?'Normal':_t;if(!bannedTypes.has(candidate))return candidate;}var legalPool=this.types.all().map(function(type){return type.name;}).filter(function(t){return t!=='Banal'&&!bannedTypes.has(t);});return legalPool[Math.floor(Math.random()*legalPool.length)];};_proto2.loadSpriteData=function loadSpriteData(gen){if(this.loadedSpriteData[gen])return;this.loadedSpriteData[gen]=1;var path=$('script[src*="pokedex-mini.js"]').attr('src')||'';var qs='?'+(path.split('?')[1]||'');path=(/.+?(?=data\/pokedex-mini\.js)/.exec(path)||[])[0]||'';var el=document.createElement('script');el.src=path+'data/pokedex-mini-bw.js'+qs;document.getElementsByTagName('body')[0].appendChild(el);};_proto2.getSpriteData=function getSpriteData(pokemon,isFront){var _window$BattlePokemon,_window$BattlePokemon2,_window$BattlePokemon3,_window$BattlePokemon4;var options=arguments.length>2&&arguments[2]!==undefined?arguments[2]:{gen:6};var mechanicsGen=options.gen||6;var pokemonObject=pokemon instanceof Pokemon?pokemon:null;if(pokemon instanceof Pokemon){if(pokemon.volatiles.transform){options.shiny=pokemon.volatiles.transform[2];options.gender=pokemon.volatiles.transform[3];options.appearance=pokemon.volatiles.transform[5]||(options.shiny?'shiny':'regular');}else{options.shiny=pokemon.shiny;options.gender=pokemon.gender;options.appearance=pokemon.appearance||(pokemon.shiny?'shiny':'regular');}pokemon=pokemon.getSpeciesForme();}if(options.appearance==='dull')options.shiny=false;var species=Dex.species.get(pokemon);if(species.forme==='Charged'&&species.baseSpecies&&!((_window$BattlePokemon=window.BattlePokemonSprites)!=null&&(_window$BattlePokemon=_window$BattlePokemon[species.id])!=null&&_window$BattlePokemon.front)&&!((_window$BattlePokemon2=window.BattlePokemonSpritesBW)!=null&&(_window$BattlePokemon2=_window$BattlePokemon2[species.id])!=null&&_window$BattlePokemon2.front)){species=Dex.species.get(species.baseSpecies);}var hasIndigoOverdriveSprite=options.mod==='gen9indigostarstorm'&&/-Overdrive$/.test(species.name);if(/-Overdrive$/.test(species.name)&&!hasIndigoOverdriveSprite&&!((_window$BattlePokemon3=window.BattlePokemonSprites)!=null&&(_window$BattlePokemon3=_window$BattlePokemon3[species.id])!=null&&_window$BattlePokemon3.front)&&!((_window$BattlePokemon4=window.BattlePokemonSpritesBW)!=null&&(_window$BattlePokemon4=_window$BattlePokemon4[species.id])!=null&&_window$BattlePokemon4.front)){species=Dex.species.get(species.name.replace(/-Overdrive$/,''));}var spriteData={gen:mechanicsGen,w:96,h:96,y:0,url:Dex.resourcePrefix+'sprites/',pixelated:true,isFrontSprite:false,cryurl:'',shiny:options.shiny,appearance:options.appearance};var name=species.spriteid;var dir;var facing;if(isFront){spriteData.isFrontSprite=true;dir='';facing='front';}else{dir='-back';facing='back';}var graphicsGen=mechanicsGen;if(Dex.prefs('nopastgens'))graphicsGen=6;if(Dex.prefs('bwgfx')&&graphicsGen>=6)graphicsGen=5;spriteData.gen=Math.max(graphicsGen,Math.min(species.gen,5));var baseDir=['','gen1','gen2','gen3','gen4','gen5','','','',''][spriteData.gen];var miscData=null;var speciesid=species.id;if(window.BattlePokemonSprites)miscData=BattlePokemonSprites[speciesid];if(!miscData&&window.BattlePokemonSpritesBW)miscData=BattlePokemonSpritesBW[speciesid];if(!miscData)miscData={};if(miscData.num!==0&&miscData.num>-5000){var baseSpeciesid=toID(species.baseSpecies);spriteData.cryurl='audio/cries/'+baseSpeciesid;var formeid=species.formeid;if(['-mega','-megax','-megay'].includes(formeid)||formeid&&(formeid==='-crowned'||formeid==='-eternal'||formeid==='-four'||formeid==='-hangry'||formeid==='-hero'||formeid==='-lowkey'||formeid==='-noice'||formeid==='-primal'||formeid==='-rapidstrike'||formeid==='-roaming'||formeid==='-school'||formeid==='-sky'||formeid==='-starter'||formeid==='-super'||formeid==='-therian'||formeid==='-unbound'||baseSpeciesid==='calyrex'||baseSpeciesid==='kyurem'||baseSpeciesid==='cramorant'||baseSpeciesid==='indeedee'||baseSpeciesid==='lycanroc'||baseSpeciesid==='necrozma'||baseSpeciesid==='oinkologne'||baseSpeciesid==='oricorio'||baseSpeciesid==='slowpoke'||baseSpeciesid==='tatsugiri'||baseSpeciesid==='zygarde')){spriteData.cryurl+=formeid;}spriteData.cryurl+='.mp3';}if(options.shiny&&mechanicsGen>1)dir+='-shiny';if(Dex.afdMode||options.afd){dir='afd'+dir;spriteData.url+=dir+'/'+name+'.png';return spriteData;}if(options.mod){spriteData.cryurl="sprites/"+options.mod+"/audio/"+toID(species.baseSpecies);spriteData.cryurl+='.mp3';}var animatedSprite=false;if(!Dex.prefs('noanim')&&!Dex.prefs('nogif')&&spriteData.gen>=5){var animationArray=[];if(baseDir===''&&window.BattlePokemonSprites){animationArray.push([BattlePokemonSprites[speciesid],'']);}if(window.BattlePokemonSpritesBW){animationArray.push([BattlePokemonSpritesBW[speciesid],'gen5']);}for(var _i12=0;_i12<animationArray.length;_i12++){var _ref3=animationArray[_i12];var animationData=_ref3[0];var animDir=_ref3[1];if(!animationData)continue;if(animationData[facing+'f']&&options.gender==='F')facing+='f';if(!animationData[facing])continue;if(facing.endsWith('f'))name+='-f';if(spriteData.gen>=6)spriteData.pixelated=false;dir=animDir+'ani'+dir;spriteData.w=animationData[facing].w;spriteData.h=animationData[facing].h;spriteData.url+=dir+'/'+name+'.gif';animatedSprite=true;break;}}if(!animatedSprite){dir=(baseDir||'gen5')+dir;if(spriteData.gen>=4&&miscData['frontf']&&options.gender==='F'){name+='-f';}spriteData.url+=dir+'/'+name+'.png';}if(options.mod==='gen9indigostarstorm'&&pokemonObject){var _options$airborne;var existingUrl=spriteData.url;var fallbackUrl=hasIndigoOverdriveSprite?Dex.getSpriteData(species.baseSpecies||species.name,isFront,{gen:mechanicsGen,shiny:options.shiny,gender:options.gender,appearance:options.appearance}).url:existingUrl;var baseSpeciesId=toID(species.baseSpecies||species.name);var formeId=species.forme?toID(species.forme):'';var assetName=formeId?baseSpeciesId+"-"+formeId:baseSpeciesId;if(options.gender==='F'&&(miscData.frontf||miscData.backf))assetName+='-f';var appearanceName=options.appearance||pokemonObject.appearance||(options.shiny?'shiny':'regular');var appearance=appearanceName==='shiny'?'2-shiny':appearanceName==='dull'?'1-dull':'0-regular';var isAirborne=(_options$airborne=options.airborne)!=null?_options$airborne:!pokemonObject.isGrounded();var facingDir=isFront?'front':'back';var idleDir=isAirborne?'Battle Idle (Airborne)':'Battle Idle';spriteData.url=Dex.resourcePrefix+"sprites/indigostarstorm-anim/"+facingDir+"/"+idleDir+"/"+assetName+"_"+appearance+".gif";spriteData.w=96;spriteData.h=96;spriteData.pixelated=false;spriteData.fallbackUrls=[fallbackUrl];}if(!options.noScale){if(graphicsGen>4){}else if(spriteData.isFrontSprite){spriteData.w*=2;spriteData.h*=2;spriteData.y=(spriteData.y||0)-16;}else{spriteData.w*=2/1.5;spriteData.h*=2/1.5;spriteData.y=(spriteData.y||0)-11;}if(spriteData.gen<=2)spriteData.y=(spriteData.y||0)+2;}return spriteData;};_proto2.getPokemonIconNum=function getPokemonIconNum(id,isFemale,facingLeft){var _window$BattlePokemon5,_window$BattlePokedex,_window$BattlePokemon6;var num=0;if((_window$BattlePokemon5=window.BattlePokemonSprites)!=null&&(_window$BattlePokemon5=_window$BattlePokemon5[id])!=null&&_window$BattlePokemon5.num){num=BattlePokemonSprites[id].num;}else if((_window$BattlePokedex=window.BattlePokedex)!=null&&(_window$BattlePokedex=_window$BattlePokedex[id])!=null&&_window$BattlePokedex.num){num=BattlePokedex[id].num;}if(num<0)num=0;if(num>1025)num=0;if((_window$BattlePokemon6=window.BattlePokemonIconIndexes)!=null&&_window$BattlePokemon6[id]){num=BattlePokemonIconIndexes[id];}if(isFemale){if(['unfezant','frillish','jellicent','meowstic','pyroar'].includes(id)){num=BattlePokemonIconIndexes[id+'f'];}}if(facingLeft){if(BattlePokemonIconIndexesLeft[id]){num=BattlePokemonIconIndexesLeft[id];}}return num;};_proto2.getPokemonIcon=function getPokemonIcon(pokemon,facingLeft){var _pokemon,_pokemon2,_pokemon3,_pokemon4,_pokemon5;if(pokemon==='pokeball'){return"background:transparent url("+Dex.resourcePrefix+"sprites/pokemonicons-pokeball-sheet.png) no-repeat scroll -0px 4px";}else if(pokemon==='pokeball-statused'){return"background:transparent url("+Dex.resourcePrefix+"sprites/pokemonicons-pokeball-sheet.png) no-repeat scroll -40px 4px";}else if(pokemon==='pokeball-fainted'){return"background:transparent url("+Dex.resourcePrefix+"sprites/pokemonicons-pokeball-sheet.png) no-repeat scroll -80px 4px;opacity:.4;filter:contrast(0)";}else if(pokemon==='pokeball-none'){return"background:transparent url("+Dex.resourcePrefix+"sprites/pokemonicons-pokeball-sheet.png) no-repeat scroll -80px 4px";}var id=toID(pokemon);if(!pokemon||typeof pokemon==='string')pokemon=null;if((_pokemon=pokemon)!=null&&_pokemon.speciesForme)id=toID(pokemon.speciesForme);if((_pokemon2=pokemon)!=null&&_pokemon2.species)id=toID(pokemon.species);if((_pokemon3=pokemon)!=null&&(_pokemon3=_pokemon3.volatiles)!=null&&_pokemon3.formechange&&!pokemon.volatiles.transform){id=toID(pokemon.volatiles.formechange[1]);}var num=this.getPokemonIconNum(id,((_pokemon4=pokemon)==null?void 0:_pokemon4.gender)==='F',facingLeft);var top=Math.floor(num/12)*30;var left=num%12*40;var fainted=(_pokemon5=pokemon)!=null&&_pokemon5.fainted?";opacity:.6;filter:grayscale(60%) brightness(.5)":"";return"background:transparent url("+Dex.resourcePrefix+"sprites/pokemonicons-sheet.png?v19) no-repeat scroll -"+left+"px -"+top+"px"+fainted;};_proto2.getTeambuilderSpriteData=function getTeambuilderSpriteData(pokemon){var dex=arguments.length>1&&arguments[1]!==undefined?arguments[1]:Dex;var gen=dex.gen;var id=toID(pokemon.species||pokemon);var species=Dex.species.get(id);var spriteid;if(typeof pokemon==='string'){spriteid=species.spriteid||id;}else{spriteid=pokemon.spriteid;if(pokemon.species&&!spriteid){spriteid=species.spriteid||id;}}if(species.exists===false)return{spriteDir:'sprites/gen5',spriteid:'0',x:10,y:5};if(Dex.afdMode){return{spriteid:spriteid,spriteDir:'sprites/afd',shiny:!!pokemon.shiny,x:10,y:5};}var spriteData={spriteid:spriteid,spriteDir:'sprites/dex',x:-2,y:-3};var appearance=pokemon.appearance||(pokemon.shiny?'shiny':'regular');if(appearance==='dull'&&dex.modid==='gen9indigostarstorm'){var baseSpeciesId=toID(species.baseSpecies||species.name);var formeId=species.forme?toID(species.forme):'';var assetName=formeId?baseSpeciesId+"-"+formeId:baseSpeciesId;spriteData.directUrl=Dex.resourcePrefix+"sprites/indigostarstorm-anim/front/Battle Idle/"+assetName+"_1-dull.gif";}if(pokemon.shiny)spriteData.shiny=true;if(dex.modid==='gen7letsgo')gen=8;if(Dex.prefs('nopastgens'))gen=9;if(Dex.prefs('bwgfx')&&gen>5)gen=5;var homeExists=(!species.isNonstandard||!['CAP','Custom'].includes(species.isNonstandard)||species.id==="xerneasneutral")&&!["floetteeternal","pichuspikyeared","pikachubelle","pikachucosplay","pikachulibre","pikachuphd","pikachupopstar","pikachurockstar"].includes(species.id);if(gen>=8&&homeExists){spriteData.spriteDir='sprites/home-centered';spriteData.x=8;spriteData.y=10;spriteData.h=96;return spriteData;}var xydexExists=!species.isNonstandard||species.isNonstandard==='Past'||species.isNonstandard==='CAP'||["pikachustarter","eeveestarter","meltan","melmetal","pokestarufo","pokestarufo2","pokestarbrycenman","pokestarmt","pokestarmt2","pokestargiant","pokestarhumanoid","pokestarmonster","pokestarf00","pokestarf002","pokestarspirit"].includes(species.id);if(species.gen>=8&&species.isNonstandard!=='CAP')xydexExists=false;if(gen>=6&&xydexExists){if(species.gen>=7){spriteData.x=-6;spriteData.y=-7;}else if(id.substr(0,6)==='arceus'){spriteData.x=-2;spriteData.y=7;}else if(id==='garchomp'){spriteData.x=-2;spriteData.y=2;}else if(id==='garchompmega'){spriteData.x=-2;spriteData.y=0;}return spriteData;}spriteData.spriteDir='sprites/gen5';if(gen<=1&&species.gen<=1)spriteData.spriteDir='sprites/gen1';else if(gen<=2&&species.gen<=2)spriteData.spriteDir='sprites/gen2';else if(gen<=3&&species.gen<=3)spriteData.spriteDir='sprites/gen3';else if(gen<=4&&species.gen<=4)spriteData.spriteDir='sprites/gen4';spriteData.x=10;spriteData.y=5;return spriteData;};_proto2.getTeambuilderSprite=function getTeambuilderSprite(pokemon,dex){var xOffset=arguments.length>2&&arguments[2]!==undefined?arguments[2]:0;var yOffset=arguments.length>3&&arguments[3]!==undefined?arguments[3]:0;if(!pokemon)return'';var data=this.getTeambuilderSpriteData(pokemon,dex);if(data.directUrl){var fallbackPokemon=typeof pokemon==='string'?pokemon:Object.assign({},pokemon,{appearance:'regular',shiny:false});var fallbackData=this.getTeambuilderSpriteData(fallbackPokemon,dex);var fallbackShiny=fallbackData.shiny?'-shiny':'';var fallbackUrl=""+Dex.resourcePrefix+fallbackData.spriteDir+fallbackShiny+"/"+fallbackData.spriteid+".png";return"background-image:url("+data.directUrl+"),url("+fallbackUrl+");background-position:center,"+(fallbackData.x+xOffset)+"px "+(fallbackData.y+yOffset)+"px;background-repeat:no-repeat,no-repeat;background-size:contain,auto;";}var shiny=data.shiny?'-shiny':'';var resize=data.h?"background-size:"+data.h+"px":'';return"background-image:url("+Dex.resourcePrefix+data.spriteDir+shiny+"/"+data.spriteid+".png);background-position:"+(data.x+xOffset)+"px "+(data.y+yOffset)+"px;background-repeat:no-repeat;"+resize;};_proto2.getItemIcon=function getItemIcon(item){var _itemData;var scale=arguments.length>1&&arguments[1]!==undefined?arguments[1]:1/2;var itemData=item;if(typeof item==='string'){itemData=Dex.items.get(item);}var filename=encodeURIComponent(((_itemData=itemData)==null?void 0:_itemData.name)||item);var size=96*scale;return"background:transparent url("+Dex.resourcePrefix+"sprites/itemicons/"+filename+".png) no-repeat center center;background-size:"+size+"px "+size+"px;";};_proto2.getItemIconpixel=function getItemIconpixel(item){var _itemData2;var scale=arguments.length>1&&arguments[1]!==undefined?arguments[1]:1/2;var itemData=item;if(typeof item==='string'){itemData=Dex.items.get(item);}var filename=encodeURIComponent(((_itemData2=itemData)==null?void 0:_itemData2.name)||item);var size=96*scale;return"background:transparent url("+Dex.resourcePrefix+"sprites/itemiconspixel/"+filename+".png) no-repeat center center;background-size:"+size+"px "+size+"px;";};_proto2.getTypeIcon=function getTypeIcon(type,b,type2){var t1=type?this.types.get(type).name:'???';var t2=type2&&this.types.get(type2)?this.types.get(type2).name:null;var icon=function(t){var sanitized=t.replace(/\?/g,'%3f');return"<img src=\""+Dex.resourcePrefix+"sprites/types/"+sanitized+".png\" alt=\""+t+"\" height=\"14\" width=\"32\" class=\"pixelated"+(b?' b':'')+"\" />";};return icon(t1)+(t2?icon(t2):'');};_proto2.getFlagIcon=function getFlagIcon(flag){if(!flag)return"\u2014";var flagID=toID(flag);var sanitizedFlag='';switch(flagID){case'contact':sanitizedFlag='Contact';break;case'binding':case'bind':sanitizedFlag='Bind';break;case'bite':sanitizedFlag='Bite';break;case'bomb':sanitizedFlag='Bomb';break;case'bullet':sanitizedFlag='Bullet';break;case'drain':sanitizedFlag='Drain';break;case'explosive':sanitizedFlag='Explosive';break;case'fist':case'punch':sanitizedFlag='Punch';break;case'powder':sanitizedFlag='Powder';break;case'pulse':sanitizedFlag='Pulse';break;case'slicing':case'slice':sanitizedFlag='Slice';break;case'sound':sanitizedFlag='Sound';break;case'wind':sanitizedFlag='Wind';break;case'airborne':sanitizedFlag='Airborne';break;case'aura':sanitizedFlag='Aura';break;case'beam':sanitizedFlag='Beam';break;case'breath':sanitizedFlag='Breath';break;case'claw':sanitizedFlag='Claw';break;case'crash':sanitizedFlag='Crash';break;case'crush':sanitizedFlag='Crush';break;case'dance':sanitizedFlag='Dance';break;case'heal':sanitizedFlag='Heal';break;case'kick':sanitizedFlag='Kick';break;case'launch':sanitizedFlag='Launch';break;case'light':sanitizedFlag='Light';break;case'lunar':sanitizedFlag='Lunar';break;case'magic':sanitizedFlag='Magic';break;case'pierce':sanitizedFlag='Pierce';break;case'shadow':sanitizedFlag='Shadow';break;case'solar':sanitizedFlag='Solar';break;case'spin':sanitizedFlag='Spin';break;case'sweep':sanitizedFlag='Sweep';break;case'throw':sanitizedFlag='Throw';break;case'weapon':sanitizedFlag='Weapon';break;case'wing':sanitizedFlag='Wing';break;case'nonreflectable':sanitizedFlag='Non-Reflectable';break;case'nonmirror':sanitizedFlag='Non-Mirror';break;case'nonsnatchable':sanitizedFlag='Non-Snatchable';break;case'bypasssubstitute':sanitizedFlag='Bypass Substitute';break;default:sanitizedFlag='undefined';break;}var flagText=sanitizedFlag.charAt(0).toUpperCase()+sanitizedFlag.slice(1);return"<img src=\""+Dex.resourcePrefix+"sprites/flagicons/"+sanitizedFlag+".png\" alt=\""+flagText+"\" height=\"32\" width=\"132\" class=\"pixelated\" onerror=\"this.style.display='none'; this.nextSibling.style.display='inline';\" /><span style=\"display: none;\">"+flagText+"</span>";};_proto2.isStatusName=function isStatusName(name){if(!name)return false;return this.statusNames.indexOf(toID(name))!==-1;};_proto2.getStatusIcon=function getStatusIcon(status){if(!status)return"\u2014";var statusID=toID(status);var sanitizedStatus='';switch(statusID){case'par':sanitizedStatus='Paralysis';break;case'psn':sanitizedStatus='Poison';break;case'tox':sanitizedStatus='Toxic';break;case'brn':sanitizedStatus='Burn';break;case'frz':sanitizedStatus='Frozen';break;case'slp':sanitizedStatus='Sleep';break;case'aura':sanitizedStatus='Aura';break;case'bubbleblight':sanitizedStatus='Bubbleblight';break;case'dragonblight':sanitizedStatus='Dragonblight';break;case'fear':sanitizedStatus='Fear';break;case'frostbite':sanitizedStatus='Frostbite';break;case'drowsy':sanitizedStatus='Drowsy';break;case'confusion':sanitizedStatus='Confused';break;case'flinch':sanitizedStatus='Flinch';break;default:sanitizedStatus='undefined';break;}var statusText=sanitizedStatus.charAt(0).toUpperCase()+sanitizedStatus.slice(1);return"<img src=\""+Dex.resourcePrefix+"sprites/status-is/"+sanitizedStatus+"_IS.png\" alt=\""+statusText+"\" height=\"32\" width=\"132\" class=\"pixelated\" onerror=\"this.style.display='none'; this.nextSibling.style.display='inline';\" /><span style=\"display: none;\">"+statusText+"</span>";};_proto2.isFieldEffectName=function isFieldEffectName(name){if(!name)return false;return this.fieldEffectNames.indexOf(toID(name))!==-1;};_proto2.getFieldEffectIcon=function getFieldEffectIcon(effect){if(!effect)return"\u2014";var effectID=toID(effect);var sanitizedEffect='';switch(effectID){case'sunnyday':sanitizedEffect='Sun';break;case'raindance':sanitizedEffect='Rain';break;case'sandstorm':sanitizedEffect='Sandstorm';break;case'hail':sanitizedEffect='Hail';break;case'snowscape':sanitizedEffect='Snow';break;case'turbulentwinds':sanitizedEffect='Turbulent Winds';break;case'electricterrain':sanitizedEffect='Electric Terrain';break;case'grassyterrain':sanitizedEffect='Grassy Terrain';break;case'mistyterrain':sanitizedEffect='Misty Terrain';break;case'psychicterrain':sanitizedEffect='Psychic Terrain';break;case'toxicterrain':sanitizedEffect='Toxic Terrain';break;default:sanitizedEffect='undefined';break;}var filename=encodeURIComponent(sanitizedEffect);return"<img src=\""+Dex.resourcePrefix+"sprites/fieldeffects/"+filename+".png\" alt=\""+sanitizedEffect+"\" height=\"14\" width=\"58\" class=\"pixelated\" onerror=\"this.style.display='none'; this.nextSibling.style.display='inline';\" /><span style=\"display: none;\">"+sanitizedEffect+"</span>";};_proto2.getCategoryIcon=function getCategoryIcon(category){var categoryID=toID(category);if(categoryID==='physicalspecial'){var half=function(cat,clipPath){return"<img src=\""+Dex.resourcePrefix+"sprites/categories/"+cat+".png\" alt=\""+cat+"\" height=\"14\" width=\"32\" "+("class=\"pixelated\" style=\"position:absolute;top:0;left:0;clip-path:"+clipPath+";\" onerror=\"this.style.display='none';\" />");};return"<span style=\"position:relative;display:inline-block;width:32px;height:14px;vertical-align:middle;\">"+half('Physical','polygon(0 0, 100% 0, 0 100%)')+half('Special','polygon(100% 0, 100% 100%, 0 100%)')+"</span>";}var sanitizedCategory='';switch(categoryID){case'physical':case'special':case'status':sanitizedCategory=categoryID.charAt(0).toUpperCase()+categoryID.slice(1);break;default:sanitizedCategory='undefined';break;}return"<img src=\""+Dex.resourcePrefix+"sprites/categories/"+sanitizedCategory+".png\" alt=\""+sanitizedCategory+"\" height=\"14\" width=\"32\" class=\"pixelated\" onerror=\"this.style.display='none'; this.nextSibling.style.display='inline';\" /><span style=\"display: none; font-size: 10px; font-weight: bold; text-align: center;\">"+sanitizedCategory+"</span>";};_proto2.


getMoveRangeHtml=function getMoveRangeHtml(move,target,title){var _move$flags,_this$moveRangeLabels;var showLabel=arguments.length>3&&arguments[3]!==undefined?arguments[3]:true;
var u='unaffected';
var layouts={
normal:['choice','choice',u,'choice'],adjacentFoe:['choice','choice',u,u],
adjacentAlly:[u,u,u,'choice'],adjacentAllyOrSelf:[u,u,'choice','choice'],allAdjacentFoes:['hit','hit',u,u],
allAdjacent:['hit','hit',u,'hit'],self:[u,u,'hit',u],allies:[u,u,'hit','hit'],allyTeam:[u,u,'hit','hit'],
allySide:[u,u,'hit','hit'],foeSide:['hit','hit',u,u],all:['hit','hit','hit','hit'],
randomNormal:['random','random',u,u],scripted:['random','random',u,u]
};
var cells=(layouts[target]||[u,u,u,u]).slice();

var healsOnly=move.category==='Status'&&!!((_move$flags=move.flags)!=null&&_move$flags.heal);
if((move.healsAllyInstead||move.id==='pollenpuff')&&cells[3]==='choice')cells[3]='choiceheal';else
if(move.id==='synchronoise')cells[3]='heal';else
if(move.id==='strengthsap')cells[2]='heal';else
if(healsOnly){
for(var i=0;i<4;i++){cells[i]=cells[i]==='choice'?'choiceheal':cells[i]==='hit'?'heal':cells[i];}
}
var label=((_this$moveRangeLabels=this.moveRangeLabels.find(function(_ref4){var id=_ref4[0];return id===target;}))==null?void 0:_this$moveRangeLabels[1])||'';
var buf="<span class=\"moverange-wrap\" title=\""+(title||label).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')+"\"><span class=\"moverange\">";for(var _i14=0;_i14<
cells.length;_i14++){var cell=cells[_i14];buf+="<span class=\"moverange-cell moverange-"+cell+"\"></span>";}
return buf+("</span>"+(showLabel?'<span class="moverange-label">Range</span>':'')+"</span>");
};_proto2.


getDex2dUrls=function getDex2dUrls(species){var options=arguments.length>1&&arguments[1]!==undefined?arguments[1]:{};
var base=toID(species.baseSpecies||species.name);
var ids=species.spriteid===base?[species.spriteid]:[species.spriteid,base];
var dir=options.small?'dex2dsmall':'dex2d';

var ext=options.small?'png?v4':'webp?v5';
var urls=[];
if(options.appearance==='dull'){
var baseSpeciesId=toID(species.baseSpecies||species.name);
var formeId=species.forme?toID(species.forme):'';
var assetName=formeId?baseSpeciesId+"-"+formeId:baseSpeciesId;
urls.push(Dex.resourcePrefix+"sprites/indigostarstorm-anim/front/Battle Idle/"+assetName+"_1-dull.gif");
}
if(options.shiny){for(var _i16=0;_i16<ids.length;_i16++){var id=ids[_i16];urls.push(Dex.resourcePrefix+"sprites/"+dir+"-shiny/"+id+"."+ext);}}for(var _i18=0;_i18<
ids.length;_i18++){var _id=ids[_i18];urls.push(Dex.resourcePrefix+"sprites/"+dir+"/"+_id+"."+ext);}
return urls;
};_proto2.
getDex2dImg=function getDex2dImg(species){var options=arguments.length>1&&arguments[1]!==undefined?arguments[1]:{};
var _this$getDex2dUrls=this.getDex2dUrls(species,options),first=_this$getDex2dUrls[0],rest=_this$getDex2dUrls.slice(1);
var escape=function(text){return text.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');};
return"<img"+(options.className?" class=\""+options.className+"\"":'')+" src=\""+first+"\" alt=\""+escape(options.alt||'')+"\""+(options.style?" style=\""+escape(options.style)+"\"":'')+" data-fallbacks=\""+rest.join('|')+"\" onerror=\"Dex.dex2dNext(this)\" />";
};_proto2.

dex2dNext=function dex2dNext(img){
var next=(img.dataset.fallbacks||'').split('|').filter(Boolean);
if(!next.length){img.onerror=null;return;}
img.dataset.fallbacks=next.slice(1).join('|');
img.src=next[0];
};_proto2.
spriteNext=function spriteNext(img){
var next=(img.dataset.fallbacks||'').split('|').filter(Boolean);
if(!next.length){img.onerror=null;return;}
img.dataset.fallbacks=next.slice(1).join('|');
img.src=next[0];
};_proto2.
getPokeballs=function getPokeballs(){var _window;
if(this.pokeballs)return this.pokeballs;
this.pokeballs=[];
(_window=window).BattleItems||(_window.BattleItems={});for(var _i20=0,_Object$values2=
Object.values(BattleItems);_i20<_Object$values2.length;_i20++){var data=_Object$values2[_i20];
if(!data.isPokeball)continue;
this.pokeballs.push(data.name);
}
return this.pokeballs;
};return _class2;}())(
);var

ModdedDex=function(){













function ModdedDex(modid){var _this2=this;this.gen=void 0;this.modid=void 0;this.cache={Moves:{},Flags:{},Items:{},Abilities:{},Species:{},Types:{}};this.pokeballs=null;this.formats=void 0;this.






moves={
get:function(name){var _window$BattleTeambui2;
var id=toID(name);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(_this2.cache.Moves.hasOwnProperty(id))return _this2.cache.Moves[id];
var base=Dex.moves.get(name);
var data=Object.assign({},base);
for(var i=Dex.gen-1;i>=_this2.gen;i--){var _window$BattleTeambui;
var table=(_window$BattleTeambui=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui["gen"+i];
if(table!=null&&table.overrideMoveData&&id in table.overrideMoveData)Object.assign(data,table.overrideMoveData[id]);
}
var modTable=(_window$BattleTeambui2=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui2[_this2.modid];
var modHas=!!(modTable!=null&&modTable.overrideMoveData&&id in modTable.overrideMoveData);
if(modHas)Object.assign(data,modTable.overrideMoveData[id]);
if(modHas&&base&&base.exists===false){
data.exists=true;
data.id||(data.id=id);
data.name||(data.name=name);
}
if(_this2.gen<=3&&data.category!=='Status')data.category=Dex.getGen3Category(data.type);
var move=new Move(id,data.name||name,data);
_this2.cache.Moves[id]=move;
return move;
},
all:function(){
var moves=[];
var searchIndex=window.BattleSearchIndex||[];for(var _i22=0;_i22<
searchIndex.length;_i22++){var entry=searchIndex[_i22];
if(entry[1]==='move')moves.push(_this2.moves.get(entry[0]));
}
return moves;
}
};this.

flags={
get:function(name){var _window$BattleTeambui4;
var id=toID(name);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(_this2.cache.Flags.hasOwnProperty(id))return _this2.cache.Flags[id];
var base=Dex.flags.get(name);
var data=Object.assign({},base);
for(var i=Dex.gen-1;i>=_this2.gen;i--){var _window$BattleTeambui3;
var table=(_window$BattleTeambui3=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui3["gen"+i];
if(table!=null&&table.overrideFlagData&&id in table.overrideFlagData)Object.assign(data,table.overrideFlagData[id]);
}
var modTable=(_window$BattleTeambui4=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui4[_this2.modid];
var modHas=!!(modTable!=null&&modTable.overrideFlagData&&id in modTable.overrideFlagData);
if(modHas)Object.assign(data,modTable.overrideFlagData[id]);
if(modHas&&base&&base.exists===false){
data.exists=true;
data.id||(data.id=id);
data.name||(data.name=name);
}
var flag=new Flag(id,data.name||name,data);
_this2.cache.Flags[id]=flag;
return flag;
}
};this.

items={
get:function(name){var _window$BattleTeambui6;
var id=toID(name);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(_this2.cache.Items.hasOwnProperty(id))return _this2.cache.Items[id];
var base=Dex.items.get(name);
var data=Object.assign({},base);
for(var i=Dex.gen-1;i>=_this2.gen;i--){var _window$BattleTeambui5;
var table=(_window$BattleTeambui5=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui5["gen"+i];
if(table!=null&&table.overrideItemData&&id in table.overrideItemData)Object.assign(data,table.overrideItemData[id]);
}
var modTable=(_window$BattleTeambui6=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui6[_this2.modid];
var modHas=!!(modTable!=null&&modTable.overrideItemData&&id in modTable.overrideItemData);
if(modHas)Object.assign(data,modTable.overrideItemData[id]);
if(modHas&&base&&base.exists===false){
data.exists=true;
data.id||(data.id=id);
data.name||(data.name=name);
}
var item=new Item(id,data.name||name,data);
_this2.cache.Items[id]=item;
return item;
}
};this.

abilities={
get:function(name){var _window$BattleTeambui8;
var id=toID(name);
if(window.BattleAliases&&id in BattleAliases){
name=BattleAliases[id];
id=toID(name);
}
if(_this2.cache.Abilities.hasOwnProperty(id))return _this2.cache.Abilities[id];
var base=Dex.abilities.get(name);
var data=Object.assign({},base);
for(var i=Dex.gen-1;i>=_this2.gen;i--){var _window$BattleTeambui7;
var table=(_window$BattleTeambui7=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui7["gen"+i];
if(table!=null&&table.overrideAbilityData&&id in table.overrideAbilityData)Object.assign(data,table.overrideAbilityData[id]);
}
var modTable=(_window$BattleTeambui8=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui8[_this2.modid];
var modHas=!!(modTable!=null&&modTable.overrideAbilityData&&id in modTable.overrideAbilityData);
if(modHas)Object.assign(data,modTable.overrideAbilityData[id]);
if(modHas&&base&&base.exists===false){
data.exists=true;
data.id||(data.id=id);
data.name||(data.name=name);
}
var ability=new Ability(id,data.name||name,data);
_this2.cache.Abilities[id]=ability;
return ability;
}
};this.

species={
get:function(name){var _window$BattleTeambui10,_data$evos;
var id=toID(name);
if(window.BattleAliases&&id in BattleAliases){var _aliasedSpecies$cosme;

var aliasedSpecies=Dex.species.get(BattleAliases[id]);
if(!((_aliasedSpecies$cosme=aliasedSpecies.cosmeticFormes)!=null&&_aliasedSpecies$cosme.some(function(forme){return toID(forme)===id;}))){
name=BattleAliases[id];
id=toID(name);
}
}
if(_this2.cache.Species.hasOwnProperty(id))return _this2.cache.Species[id];
var base=Dex.species.get(name);
var data=Object.assign({},base);

for(var i=Dex.gen-1;i>=_this2.gen;i--){var _window$BattleTeambui9;
var table=(_window$BattleTeambui9=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui9["gen"+i];
if(table!=null&&table.overrideSpeciesData&&id in table.overrideSpeciesData)Object.assign(data,table.overrideSpeciesData[id]);
}

var modTable=(_window$BattleTeambui10=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui10[_this2.modid];
var modHas=!!(modTable!=null&&modTable.overrideSpeciesData&&id in modTable.overrideSpeciesData);
if(modHas)Object.assign(data,modTable.overrideSpeciesData[id]);

if(modHas&&base&&base.exists===false){
data.exists=true;
data.id||(data.id=id);
data.name||(data.name=name);
}



if(_this2.modid==='gen9indigostarstorm'){var _data$num;
var allowedSet=ISL_ALLOWED_CACHE.get(_this2);
if(!allowedSet){
var allowedIds=[];

var rows=(modTable==null?void 0:modTable.tiers)||(modTable==null?void 0:modTable.tierSet);
if(rows){for(var _i24=0;_i24<
rows.length;_i24++){var row=rows[_i24];

if(typeof row==='string'){allowedIds.push(toID(row));}else
if(Array.isArray(row)&&row[0]==='pokemon'&&row[1]){allowedIds.push(toID(row[1]));}
}
}
allowedSet=new Set(allowedIds);
ISL_ALLOWED_CACHE.set(_this2,allowedSet);
}

var num=(_data$num=data.num)!=null?_data$num:base==null?void 0:base.num;
var isCustom=typeof num==='number'&&(num>=10000||num<0);

var baseId=toID(data.baseSpecies||data.name||name);
var ok=isCustom||allowedSet.has(id)||allowedSet.has(baseId);
if(!ok)data.isNonstandard='Past';
}
if(_this2.gen<3||_this2.modid==='gen7letsgo')data.abilities={0:"No Ability"};
if(modTable!=null&&modTable.overrideTier&&id in modTable.overrideTier)data.tier=modTable.overrideTier[id];
if(!data.tier&&data.baseSpecies&&toID(data.baseSpecies)!==id)data.tier=_this2.species.get(data.baseSpecies).tier;
if(data.gen&&data.gen>_this2.gen)data.tier='Illegal';
data.nfe=data.id==='dipplin'||!!((_data$evos=data.evos)!=null&&_data$evos.some(function(evo){
var evoSpecies=_this2.species.get(evo);
return!evoSpecies.isNonstandard||evoSpecies.isNonstandard===data.isNonstandard||evoSpecies.isNonstandard==="Unobtainable";
}));
var species=new Species(id,data.name||name,data);
_this2.cache.Species[id]=species;
return species;
}
};this.
types={
namesCache:null,
names:function(){var _window$BattleTeambui11;
if(_this2.types.namesCache)return _this2.types.namesCache;
var names=Dex.types.names();
if(!names.length)return[];
var curNames=[].concat(names);
var modTable=(_window$BattleTeambui11=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui11[_this2.modid];
if(modTable!=null&&modTable.overrideTypeChart){for(var _i26=0,_Object$keys2=
Object.keys(modTable.overrideTypeChart);_i26<_Object$keys2.length;_i26++){var typeId=_Object$keys2[_i26];
var typeName=typeId.charAt(0).toUpperCase()+typeId.slice(1);
if(!curNames.includes(typeName))curNames.push(typeName);
}
}
_this2.types.namesCache=curNames;
return curNames;
},
get:function(name){var _window$BattleTeambui12,_window$BattleTeambui13;
var id=toID(name);
name=id.substr(0,1).toUpperCase()+id.substr(1);
var modTablePre=(_window$BattleTeambui12=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui12[_this2.modid];
var modHasTypePatch=!!(modTablePre!=null&&modTablePre.overrideTypeChart&&id in modTablePre.overrideTypeChart);
if(_this2.cache.Types.hasOwnProperty(id)&&!modHasTypePatch)return _this2.cache.Types[id];
var data=Object.assign({},Dex.types.get(name));
var modTable=(_window$BattleTeambui13=window.BattleTeambuilderTable)==null?void 0:_window$BattleTeambui13[_this2.modid];
if(modTable){
if(modTable.removeType&&id in modTable.removeType){data.exists=false;}
if(modTable.overrideTypeChart&&id in modTable.overrideTypeChart){
data=Object.assign({},data,modTable.overrideTypeChart[id]);
if(data.damageTaken)data.exists=true;
}
}
for(var i=7;i>=_this2.gen;i--){
var table=window.BattleTeambuilderTable["gen"+i];
if(id in table.removeType){
data.exists=false;
break;
}
if(id in table.overrideTypeChart)data=Object.assign({},data,table.overrideTypeChart[id]);
}
_this2.cache.Types[id]=data;
return data;
}
};this.modid=modid;var gen=parseInt(modid.charAt(3),10);if(!modid.startsWith('gen')||!gen)throw new Error("Unsupported modid");this.gen=gen;}var _proto3=ModdedDex.prototype;_proto3.
getPokeballs=function getPokeballs(){var _window2;
if(this.pokeballs)return this.pokeballs;
this.pokeballs=[];
(_window2=window).BattleItems||(_window2.BattleItems={});for(var _i28=0,_Object$values4=
Object.values(BattleItems);_i28<_Object$values4.length;_i28++){var data=_Object$values4[_i28];
if(data.gen&&data.gen>this.gen)continue;
if(!data.isPokeball)continue;
this.pokeballs.push(data.name);
}
return this.pokeballs;
};return ModdedDex;}();

if(typeof require==='function'){
global.Dex=Dex;
global.toID=toID;
}
//# sourceMappingURL=battle-dex.js.map