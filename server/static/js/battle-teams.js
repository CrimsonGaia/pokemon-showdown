"use strict";




























































var Teams=new(function(){function _class(){}var _proto=_class.prototype;_proto.
pack=function pack(team){
if(!team)return'';
function getJv(jvs,s){
return!jvs||!jvs[s]?'':jvs[s].toString();
}
var buf='';for(var _i2=0;_i2<
team.length;_i2++){var set=team[_i2];
if(buf)buf+=']';

buf+=set.name||set.species;

var speciesid=this.packName(set.species||set.name);
buf+="|"+(this.packName(set.name||set.species)===speciesid?'':speciesid);

buf+="|"+String(set.size||'').toUpperCase();

buf+="|"+this.packName(set.item);

var abilitySet=set.abilitySet===2?2:1;
buf+="|"+abilitySet+"/"+this.packName(set.ability)+"/"+this.packName(set.ability2);

buf+='|'+set.moves.map(this.packName).join(',');

buf+="|"+(set.nature||'');

buf+="|"+(set.gender||'');

var jvs='|';
if(set.jvs){jvs="|"+getJv(set.jvs,'hp')+","+getJv(set.jvs,'atk')+","+getJv(set.jvs,'def')+","+(getJv(set.jvs,'spa')+","+getJv(set.jvs,'spd')+","+getJv(set.jvs,'spe'));}
buf+=jvs==='|,,,,,'?'|':jvs;

buf+="|"+(set.shiny?'S':'');

buf+="|"+(set.level&&set.level!==100?set.level:'');

if(set.pokeball||set.teraType||set.abilitySet||set.guardAction){
buf+=","+this.packName(set.pokeball||'');
buf+=","+(set.teraType||'');
buf+=","+(set.abilitySet||'');
buf+=","+this.packName(set.guardAction||'');
}
}
return buf;
};_proto.

packName=function packName(name){
if(!name)return'';
return name.replace(/[^A-Za-z0-9]+/g,'');
};_proto.
unpack=function unpack(buf){
if(!buf)return[];

var endIndex=buf.indexOf(']');
if(endIndex>0){
var firstPart=buf.slice(0,endIndex);
var pipeCount=firstPart.split('|').length-1;
if(pipeCount===12||pipeCount===1){buf=buf.slice(buf.indexOf('|')+1);}
}
var team=[];
var i=0;
var j=0;
var lastI=0;
var clampJv=function(n){return n<0?0:n>64?64:n;};
while(true){
var set={};
team.push(set);

j=buf.indexOf('|',i);
var name=buf.substring(i,j);
i=j+1;

j=buf.indexOf('|',i);
var species=Dex.species.get(buf.substring(i,j)||name);
set.species=species.name;
if(species.baseSpecies!==name)set.name=name;
i=j+1;

j=buf.indexOf('|',i);
set.size=buf.substring(i,j)||undefined;
i=j+1;

j=buf.indexOf('|',i);
set.item=Dex.items.get(buf.substring(i,j)).name;
i=j+1;

j=buf.indexOf('|',i);
{
var abilityField=buf.substring(i,j).split('/');
var as=Number(abilityField[0])===2?2:1;
set.abilitySet=as;
var a1=Dex.abilities.get(abilityField[1]||'').name;
var a2=Dex.abilities.get(abilityField[2]||'').name;
set.ability=species.abilities&&['','0','1','H','S'].includes(a1)?species.abilities[a1||'0']:a1;
if(a2){set.ability2=species.abilities&&['','0','1','H','S'].includes(a2)?species.abilities[a2||'0']:a2;}
}
i=j+1;

j=buf.indexOf('|',i);
set.moves=buf.substring(i,j).split(',').map(function(moveid){return Dex.moves.get(moveid).name;});
i=j+1;

j=buf.indexOf('|',i);
set.nature=buf.substring(i,j);
if(set.nature==='undefined')delete set.nature;
i=j+1;

j=buf.indexOf('|',i);
if(i!==j)set.gender=buf.substring(i,j);
i=j+1;

j=buf.indexOf('|',i);
if(j!==i){
var jvs=buf.substring(i,j).split(',',6);
set.jvs={
hp:jvs[0]===''?0:clampJv(Number(jvs[0])||0),
atk:jvs[1]===''?0:clampJv(Number(jvs[1])||0),
def:jvs[2]===''?0:clampJv(Number(jvs[2])||0),
spa:jvs[3]===''?0:clampJv(Number(jvs[3])||0),
spd:jvs[4]===''?0:clampJv(Number(jvs[4])||0),
spe:jvs[5]===''?0:clampJv(Number(jvs[5])||0)
};
}
i=j+1;

j=buf.indexOf('|',i);
if(i!==j)set.shiny=true;
i=j+1;

j=buf.indexOf('|',i);
if(i!==j)set.level=parseInt(buf.substring(i,j),10);
i=j+1;

j=buf.indexOf(']',i);
var misc=void 0;
if(j<0){if(i<buf.length)misc=buf.substring(i).split(',',4);}else
{if(i!==j)misc=buf.substring(i,j).split(',',4);}
if(misc){
set.pokeball=Dex.items.get(misc[0]||'').name||undefined;
set.teraType=misc[1]||undefined;
if(misc[2])set.abilitySet=Number(misc[2])===2?2:1;
set.guardAction=misc[3]?Dex.moves.get(misc[3]).name:undefined;
}
i=j+1;
if(j<0||i<=lastI)break;
lastI=i;
}
return team;
};_proto.
unpackSpeciesOnly=function unpackSpeciesOnly(buf){
if(!buf)return[];
var team=[];
var i=0;
var lastI=0;
while(true){
var name=buf.slice(i,buf.indexOf('|',i));
i=buf.indexOf('|',i)+1;
team.push(buf.slice(i,buf.indexOf('|',i))||name);
for(var k=0;k<9;k++){i=buf.indexOf('|',i)+1;}
i=buf.indexOf(']',i)+1;
if(i<1||i<=lastI)break;
lastI=i;
}
return team;
};_proto.

exportSet=function exportSet(set){var dex=arguments.length>1&&arguments[1]!==undefined?arguments[1]:Dex;var newFormat=arguments.length>2?arguments[2]:undefined;
var text='';

if(set.name&&set.name!==set.species){text+=set.name+" ("+set.species+")";}else
{text+=""+set.species;}
if(set.gender==='M')text+=" (M)";
if(set.gender==='F')text+=" (F)";
if(!newFormat&&set.item){text+=" @ "+set.item;}
text+="\n";
if((set.item||set.ability||dex.gen>=2)&&newFormat){
if(set.ability||dex.gen>=3)text+="["+(set.ability||'(select ability)')+"]";
if(set.item||dex.gen>=2)text+=" @ "+(set.item||"(no item)");
text+="\n";
}else if(set.ability&&set.ability!=='No Ability'){
text+="Ability: "+set.ability+"\n";
if(set.ability2)text+="Ability 2: "+set.ability2+"\n";
}
if(newFormat){
if(set.moves){for(var _i4=0,_set$moves2=
set.moves;_i4<_set$moves2.length;_i4++){var move=_set$moves2[_i4];
if(move.startsWith('Hidden Power ')){
var hpType=move.slice(13);
move=move.slice(0,13);
move=move+"["+hpType+"]";
}
text+="- "+(move||'')+"\n";
}
}
for(var i=((_set$moves3=set.moves)==null?void 0:_set$moves3.length)||0;i<4;i++){var _set$moves3;text+="- \n";}
}

var first=true;
if(set.evs||set.nature){
var nature=newFormat?BattleNatures[set.nature]:null;for(var _i6=0,_Dex$statNames2=
Dex.statNames;_i6<_Dex$statNames2.length;_i6++){var _set$evs;var stat=_Dex$statNames2[_i6];
var plusMinus=!newFormat?'':(nature==null?void 0:nature.plus)===stat?'+':(nature==null?void 0:nature.minus)===stat?'-':'';
var ev=((_set$evs=set.evs)==null?void 0:_set$evs[stat])||'';
if(ev===''&&!plusMinus)continue;
text+=first?"EVs: ":" / ";
first=false;
text+=""+ev+plusMinus+" "+BattleStatNames[stat];
}
}
if(!first){
if(set.nature&&newFormat)text+=" ("+set.nature+")";
text+="\n";
}
if(set.nature&&!newFormat){text+=set.nature+" Nature\n";}else
if(['Hardy','Docile','Serious','Bashful','Quirky'].includes(set.nature)){text+=set.nature+" Nature\n";}
first=true;
if(set.jvs){for(var _i8=0,_Dex$statNames4=
Dex.statNames;_i8<_Dex$statNames4.length;_i8++){var _stat=_Dex$statNames4[_i8];
if(!set.jvs[_stat])continue;
if(first){
text+="JVs: ";
first=false;
}else{text+=" / ";}
text+=set.jvs[_stat]+" "+BattleStatNames[_stat];
}
}
if(!first){text+="\n";}

if(set.level&&set.level!==100){text+="Level: "+set.level+"\n";}
var appearance=set.appearance||(set.shiny?'shiny':'regular');
text+="Colors: "+(appearance==='dull'?'Dull':appearance==='shiny'?'Shiny':'Regular')+"\n";
if(typeof set.happiness==='number'&&set.happiness!==255&&!isNaN(set.happiness)){text+="Happiness: "+set.happiness+"\n";}
if(set.teraType){text+="Tera Type: "+set.teraType+"\n";}
if(set.size){text+="Size: "+set.size+"\n";}
if(!newFormat){for(var _i10=0,_ref2=
set.moves||[];_i10<_ref2.length;_i10++){var _move=_ref2[_i10];
if(_move.startsWith('Hidden Power ')){
var _hpType=_move.slice(13);
_move=_move.slice(0,13);
_move=!newFormat?_move+"["+_hpType+"]":""+_move+_hpType;
}
text+="- "+_move+"\n";
}
for(var _i11=((_set$moves4=set.moves)==null?void 0:_set$moves4.length)||0;_i11<4;_i11++){var _set$moves4;text+="- \n";}
}
text+="\n";
return text;
};_proto["export"]=




function _export(sets,dex,newFormat){
var text='';for(var _i13=0;_i13<
sets.length;_i13++){var set=sets[_i13];text+=Teams.exportSet(set,dex,newFormat);}
return text;
};_proto.
parseExportedTeamLine=function parseExportedTeamLine(line,isFirstLine,set){
if(isFirstLine||line.startsWith('[')){var _item;
var item;var _line$split=
line.split('@');line=_line$split[0];item=_line$split[1];
line=line.trim();
item=(_item=item)==null?void 0:_item.trim();
if(item){
set.item=item;
if(toID(set.item)==='noitem')set.item='';
}
if(line.endsWith(' (M)')){
set.gender='M';
line=line.slice(0,-4);
}
if(line.endsWith(' (F)')){
set.gender='F';
line=line.slice(0,-4);
}
if(line.startsWith('[')&&line.endsWith(']')){


set.ability=line.slice(1,-1);
if(toID(set.ability)==='selectability'){
set.ability='';
}
}else if(line){
var parenIndex=line.lastIndexOf(' (');
if(line.endsWith(')')&&parenIndex!==-1){
set.species=Dex.species.get(line.slice(parenIndex+2,-1)).name;
set.name=line.slice(0,parenIndex);
}else{
set.species=Dex.species.get(line).name;
set.name='';
}
}
}else if(line.startsWith('Trait: ')){set.ability=line.slice(7);}else
if(line.startsWith('Ability: ')){set.ability=line.slice(9);}else
if(line.startsWith('Ability 2: ')){set.ability2=line.slice(11);}else
if(line.startsWith('Item: ')){set.item=line.slice(6);}else
if(line.startsWith('Nickname: ')){set.name=line.slice(10);}else
if(line.startsWith('Species: ')){set.species=line.slice(9);}else
if(line==='Colors: Dull'||line==='Appearance: Dull'){set.appearance='dull';delete set.shiny;}else
if(line==='Colors: Regular'||line==='Appearance: Regular'){set.appearance='regular';delete set.shiny;}else
if(line==='Colors: Shiny'||line==='Appearance: Shiny'||line==='Shiny: Yes'||line==='Shiny'){set.appearance='shiny';set.shiny=true;}else
if(line==='Shiny: No'){set.appearance='regular';delete set.shiny;}else
if(line.startsWith('Level: ')){set.level=+line.slice(7);}else
if(line.startsWith('Happiness: ')){set.happiness=+line.slice(11);}else
if(line.startsWith('Pokeball: ')){set.pokeball=line.slice(10);}else
if(line.startsWith('Tera Type: ')){set.teraType=line.slice(11);}else
if(line.startsWith('Size: ')){set.size=line.slice(6);}else
if(line.startsWith('EVs: ')){
var evLines=line.slice(5).split('(')[0].split('/');
set.evs={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};
var plus='',minus='';for(var _i15=0;_i15<
evLines.length;_i15++){var evLine=evLines[_i15];
evLine=evLine.trim();
var spaceIndex=evLine.indexOf(' ');
if(spaceIndex===-1)continue;
var statid=BattleStatIDs[evLine.slice(spaceIndex+1)];
if(!statid)continue;
if(evLine.charAt(spaceIndex-1)==='+')plus=statid;
if(evLine.charAt(spaceIndex-1)==='-')minus=statid;
set.evs[statid]=parseInt(evLine.slice(0,spaceIndex),10)||0;
}
var nature=this.getNatureFromPlusMinus(plus,minus);
if(nature)set.nature=nature;
}else if(line.startsWith('JVs: ')||line.startsWith('IVs: ')){


var isLegacyIV=line.startsWith('IVs: ');
var jvLines=line.slice(5).split(' / ');
set.jvs={hp:0,atk:0,def:0,spa:0,spd:0,spe:0};for(var _i17=0;_i17<
jvLines.length;_i17++){var jvLine=jvLines[_i17];
jvLine=jvLine.trim();
var _spaceIndex=jvLine.indexOf(' ');
if(_spaceIndex===-1)continue;
var _statid=BattleStatIDs[jvLine.slice(_spaceIndex+1)];
if(!_statid)continue;
var statval=parseInt(jvLine.slice(0,_spaceIndex),10);
if(isNaN(statval))statval=0;



set.jvs[_statid]=isLegacyIV?0:statval<0?0:statval>64?64:statval;
}
}else if(/^[A-Za-z]+ (N|n)ature/.exec(line)){
var natureIndex=line.indexOf(' Nature');
if(natureIndex===-1)natureIndex=line.indexOf(' nature');
if(natureIndex===-1)return;
line=line.slice(0,natureIndex);
if(line!=='undefined')set.nature=line;
}else if(line.startsWith('-')||line.startsWith('~')||line.startsWith('Move:')){
if(line.startsWith('Move:'))line=line.slice(4);
line=line.slice(line.charAt(1)===' '?2:1);
if(line==='Frustration'&&set.happiness===undefined){set.happiness=0;}
set.moves.push(line);
}
};_proto.
getNatureFromPlusMinus=function getNatureFromPlusMinus(
plus,minus)
{
if(!plus||!minus)return null;
for(var i in BattleNatures){if(BattleNatures[i].plus===plus&&BattleNatures[i].minus===minus){return i;}}
return null;
};_proto["import"]=
function _import(buffer){
var lines=buffer.split("\n");
var sets=[];
var curSet=null;
while(lines.length&&!lines[0])lines.shift();
while(lines.length&&!lines[lines.length-1])lines.pop();
if(lines.length===1&&lines[0].includes('|')){return Teams.unpack(lines[0]);}for(var _i19=0;_i19<
lines.length;_i19++){var line=lines[_i19];
line=line.trim();
if(line===''||line==='---'){curSet=null;}else
if(line.startsWith('===')){}else
if(line.includes('|')){return Teams.unpack(line);}else
if(!curSet){
curSet={name:'',species:'',gender:'',moves:[]};
sets.push(curSet);
this.parseExportedTeamLine(line,true,curSet);
}else{this.parseExportedTeamLine(line,false,curSet);}
}
return sets;
};return _class;}())(
);
//# sourceMappingURL=battle-teams.js.map