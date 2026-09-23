"use strict";function _inheritsLoose(t,o){t.prototype=Object.create(o.prototype),t.prototype.constructor=t,_setPrototypeOf(t,o);}function _setPrototypeOf(t,e){return _setPrototypeOf=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(t,e){return t.__proto__=e,t;},_setPrototypeOf(t,e);}/**
 * Search code for searching for dex information, used by the Dex and Teambuilder.
 * Dependencies: battledata, search-index
 * Optional dependencies: pokedex, moves, items, abilities
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */var









DexSearch=function(){
























































function DexSearch(){var searchType=arguments.length>0&&arguments[0]!==undefined?arguments[0]:'';var formatid=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var species=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';this.query='';this.dex=Dex;this.typedSearch=null;this.results=null;this.prependResults=null;this.exactMatch=false;this.firstPokemonColumn='Number';this.sortCol=null;this.reverseSort=false;this.filters=null;this.setType(searchType,formatid,species);}var _proto=DexSearch.prototype;_proto.
getTypedSearch=function getTypedSearch(searchType){var format=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var speciesOrSet=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';
if(!searchType)return null;
switch(searchType){
case'pokemon':return new BattlePokemonSearch('pokemon',format,speciesOrSet);
case'item':return new BattleItemSearch('item',format,speciesOrSet);
case'move':return new BattleMoveSearch('move',format,speciesOrSet);
case'flag':return new BattleFlagSearch('flag',format,speciesOrSet);
case'tag':return new BattleTagSearch('tag',format,speciesOrSet);
case'guardaction':return new BattleGuardActionSearch('guardaction',format,speciesOrSet);
case'tier':return new BattleTierSearch('tier',format,speciesOrSet);
case'ability':return new BattleAbilitySearch('ability',format,speciesOrSet);
case'type':return new BattleTypeSearch('type',format,speciesOrSet);
case'category':return new BattleCategorySearch('category',format,speciesOrSet);
}
return null;
};_proto.
find=function find(query){
query=toID(query);
if(this.query===query&&this.results&&this.results.length>0){return false;}
this.query=query;
if(!query){var _this$typedSearch;
this.results=((_this$typedSearch=this.typedSearch)==null?void 0:_this$typedSearch.getResults(this.filters,this.sortCol,this.reverseSort))||[];
if(!this.filters&&!this.sortCol&&this.prependResults){this.results=[].concat(this.prependResults,this.results);}
}else{this.results=this.textSearch(query);}
return true;
};_proto.
setType=function setType(searchType){var _this$typedSearch2;var format=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var speciesOrSet=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';
this.results=null;
if(searchType!==((_this$typedSearch2=this.typedSearch)==null?void 0:_this$typedSearch2.searchType)){
this.filters=null;
this.sortCol=null;
}
this.typedSearch=this.getTypedSearch(searchType,format,speciesOrSet);
if(this.typedSearch)this.dex=this.typedSearch.dex;

};_proto.
capitalizeFirst=function capitalizeFirst(str){return str.charAt(0).toUpperCase()+str.slice(1);};_proto.

getRareLearners=function getRareLearners(moveid){var _this$typedSearch3;
if(this.query||this.sortCol)return null;
return((_this$typedSearch3=this.typedSearch)==null||(_this$typedSearch3=_this$typedSearch3.learnerLabels)==null?void 0:_this$typedSearch3[moveid])||null;
};DexSearch.




getMatchupSubjects=function getMatchupSubjects(){var _BattleEffectiveness;
if(DexSearch.matchupSubjects)return DexSearch.matchupSubjects;
var subjects=[];
var chart=window.BattleTypeChart||{};
var abilityEntries=typeof BattleEffectiveness!=='undefined'&&((_BattleEffectiveness=BattleEffectiveness)==null?void 0:_BattleEffectiveness.abilities)||{};
for(var id in chart){
if(id==='stellar')continue;
subjects.push({id:id,name:Dex.types.get(id).name,isType:true});
}
var flagHasEffect=function(flagId){
for(var typeId in chart){var _chart$typeId$damageT;if((_chart$typeId$damageT=chart[typeId].damageTaken)!=null&&_chart$typeId$damageT[flagId])return true;}
for(var abilityName in abilityEntries){if(abilityEntries[abilityName].some(function(e){return e.flag===flagId;}))return true;}
return false;
};
for(var flagId in BattleFlags){
if(flagId==='infusible'||chart[flagId]||!flagHasEffect(flagId))continue;
subjects.push({id:flagId,name:BattleFlags[flagId].name||flagId.charAt(0).toUpperCase()+flagId.slice(1),isType:false});
}
DexSearch.matchupSubjects=subjects;
return subjects;
};DexSearch.
getMatchupSubject=function getMatchupSubject(id){
var subjects=DexSearch.getMatchupSubjects();
for(var i=0;i<subjects.length;i++){if(subjects[i].id===id)return subjects[i];}
return null;
};_proto.

getMatchupRows=function getMatchupRows(query){
var words=[
['weakness','weak'],['weak','weak'],['resistance','resist'],['resists','resist'],['resist','resist'],
['immunity','immune'],['immune','immune']];

var found={};
var order=DexSearch.matchupKinds;
var subjects=DexSearch.getMatchupSubjects();for(var _i2=0;_i2<
subjects.length;_i2++){var subject=subjects[_i2];
if(query.length>subject.id.length&&query.startsWith(subject.id)){
var rest=query.slice(subject.id.length);for(var _i4=0;_i4<
words.length;_i4++){var _ref=words[_i4];var word=_ref[0];var kind=_ref[1];if(word.startsWith(rest))found[order.indexOf(kind)+"|"+subject.id]=[kind,subject.id,0,subject.name.length];}
}
}for(var _i6=0;_i6<
words.length;_i6++){var _ref2=words[_i6];var _word=_ref2[0];var _kind=_ref2[1];{
if(query.length<=_word.length||!query.startsWith(_word))continue;
var _rest=query.slice(_word.length);for(var _i8=0;_i8<
subjects.length;_i8++){var _subject=subjects[_i8];if(_subject.id.startsWith(_rest))found[order.indexOf(_kind)+"|"+_subject.id]=[_kind,_subject.id,0,_subject.name.length];}
}}
return Object.keys(found).sort().map(function(key){return found[key];});
};_proto.

getTypeCountRows=function getTypeCountRows(query){
var aliases=[
['monotype','1'],['mono','1'],['singletype','1'],['onetype','1'],
['dualtype','2'],['dual','2'],['twotype','2'],['multitype','2']];

var found={};for(var _i10=0;_i10<
aliases.length;_i10++){var _ref3=aliases[_i10];var word=_ref3[0];var value=_ref3[1];
if(word.length>=query.length&&word.startsWith(query))found[value]=['typecount',value,0,0];
}
return Object.keys(found).sort().map(function(key){return found[key];});
};_proto.

addFilter=function addFilter(entry){
if(!this.typedSearch)return false;
var type=entry[0];
if(this.typedSearch.searchType==='pokemon'){
if(type===this.sortCol)this.sortCol=null;
if(!['type','typecount','move','flag','tag','ability','tier','guardaction','weak','resist','immune'].includes(type))return false;
if(type==='type')entry[1]=this.capitalizeFirst(entry[1]);
if(DexSearch.matchupKinds.includes(type))entry[1]=toID(entry[1]);
if(type==='move')entry[1]=toID(entry[1]);
if(type==='guardaction')entry[1]=toID(entry[1]);
if(type==='flag'){entry[1]=toID(entry[1]);}
if(type==='tag'){var _BattleTags$toID;entry[1]=typeof BattleTags!=='undefined'&&((_BattleTags$toID=BattleTags[toID(entry[1])])==null?void 0:_BattleTags$toID.name)||this.capitalizeFirst(entry[1]);}
if(type==='ability')entry[1]=this.dex.abilities.get(entry[1]).name;
if(type==='tier'){
var raw=String(entry[1]).trim();
var tierAliases={
rega:'Reg α',regalpha:'Reg α',alpha:'Reg α',
regd:'Reg Δ',regdelta:'Reg Δ',delta:'Reg Δ',
regi:'Reg ι',regiota:'Reg ι',iota:'Reg ι',
regb:'Reg β',regbeta:'Reg β',beta:'Reg β',
regz:'Reg ζ',regzeta:'Reg ζ',zeta:'Reg ζ',
regg:'Reg γ',reggamma:'Reg γ',gamma:'Reg γ',
regth:'Reg Θ',regtheta:'Reg Θ',theta:'Reg Θ',
rege:'Reg ε',regepsilon:'Reg ε',epsilon:'Reg ε',
regl:'Reg λ',reglambda:'Reg λ',lambda:'Reg λ',
regp:'Reg ψ',regpsi:'Reg ψ',psi:'Reg ψ',
regn:'Reg ν',regnu:'Reg ν',nu:'Reg ν',
regf:'Reg φ',regphi:'Reg φ',phi:'Reg φ'
};
var normalized=toID(raw);
entry[1]=tierAliases[normalized]||raw;
}
if(!this.filters)this.filters=[];
this.results=null;for(var _i12=0,_this$filters2=
this.filters;_i12<_this$filters2.length;_i12++){var _filter=_this$filters2[_i12];if(_filter[0]===type&&_filter[1]===entry[1]){return true;}}
this.filters.push(entry.slice(0,2));
return true;
}else if(this.typedSearch.searchType==='move'){
if(type===this.sortCol)this.sortCol=null;
if(!['type','category','flag','pokemon'].includes(type))return false;
if(type==='type')entry[1]=this.capitalizeFirst(entry[1]);
if(type==='category')entry[1]=this.capitalizeFirst(entry[1]);
if(type==='flag')entry[1]=toID(entry[1]);
if(type==='pokemon')entry[1]=toID(entry[1]);
if(!this.filters)this.filters=[];
this.filters.push(entry.slice(0,2));
this.results=null;
return true;
}else if(this.typedSearch.searchType==='item'){
if(type===this.sortCol)this.sortCol=null;
if(!['itemclass'].includes(type))return false;
if(type==='itemclass'){

var classId=toID(entry[1]);
if(classId==='berries')classId='berry';
entry[1]=classId;
}
if(!this.filters)this.filters=[];
this.results=null;



for(var i=0;i<this.filters.length;i++){
var _filter2=this.filters[i];
if(_filter2[0]===type&&_filter2[1]===entry[1]){
this.filters.splice(i,1);
return true;
}
}
this.filters.push(entry.slice(0,2));
return true;
}
return false;
};_proto.
removeFilter=function removeFilter(entry){
if(!this.filters)return false;
if(entry){
var filterid=entry.join(':');
var deleted=null;

for(var i=0;i<this.filters.length;i++){
if(filterid===this.filters[i].join(':')){
deleted=this.filters[i];
this.filters.splice(i,1);
break;
}
}
if(!deleted)return false;
}else{this.filters.pop();}
if(!this.filters.length)this.filters=null;
this.results=null;
return true;
};_proto.
toggleSort=function toggleSort(sortCol){
if(this.sortCol===sortCol){
if(!this.reverseSort){this.reverseSort=true;}else
{
this.sortCol=null;
this.reverseSort=false;
}
}else{
this.sortCol=sortCol;
this.reverseSort=false;
}
this.results=null;
};_proto.
filterLabel=function filterLabel(filterType){
if(this.typedSearch&&this.typedSearch.searchType!==filterType){return'Filter';}
return null;
};_proto.
illegalLabel=function illegalLabel(id){var _this$typedSearch4,_this$typedSearch5;
if(((_this$typedSearch4=this.typedSearch)==null?void 0:_this$typedSearch4.searchType)==='move'){
var moveSearch=this.typedSearch;
var dex=moveSearch.dex;
var species=moveSearch.species?dex.species.get(moveSearch.species):null;
var infusibleSlots=species&&species.infusibleSlots||0;
if(infusibleSlots&&dex.moves.get(id).flags.infusible)return null;
}
return((_this$typedSearch5=this.typedSearch)==null||(_this$typedSearch5=_this$typedSearch5.illegalReasons)==null?void 0:_this$typedSearch5[id])||null;
};_proto.
getTier=function getTier(species){var _this$typedSearch6;return((_this$typedSearch6=this.typedSearch)==null?void 0:_this$typedSearch6.getTier(species))||'';};_proto.

textSearch=function textSearch(query){var _this$typedSearch7,_this$typedSearch8,_this$typedSearch9,_this$typedSearch10,_this$typedSearch11,_this$typedSearch12;
if(this.typedSearch&&!this.typedSearch.baseResults){this.typedSearch.getResults(null,null);}
if((_this$typedSearch7=this.typedSearch)!=null&&_this$typedSearch7.illegalReasons){console.log('[DEBUG] illegalReasons count:',Object.keys(this.typedSearch.illegalReasons).length);}
query=toID(query);
var originalQuery=query;
if(((_this$typedSearch8=this.typedSearch)==null?void 0:_this$typedSearch8.searchType)==='pokemon'){
var matchupRows=this.getMatchupRows(query);
if(matchupRows.length){
this.exactMatch=false;
this.results=[['header','Weakness, Resistance and Immunity Filters']].concat(matchupRows);
return this.results;
}
}
var offsetTable=typeof BattleSearchIndexOffset!=='undefined'&&BattleSearchIndexOffset?BattleSearchIndexOffset:[];
this.exactMatch=false;
var searchType=((_this$typedSearch9=this.typedSearch)==null?void 0:_this$typedSearch9.searchType)||'';


var searchTypeIndex=searchType?DexSearch.typeTable[searchType]:-1;

var qFilterType='';
if(query.endsWith('type')){
if(query.slice(0,-4)in window.BattleTypeChart){
query=query.slice(0,-4);
qFilterType='type';
}
}

var i=DexSearch.getClosest(query);
this.exactMatch=BattleSearchIndex[i][0]===query;





var passType='';
















var searchPasses=[['normal',i,query]];
if(query.length>1)searchPasses.push(['alias',i,query]);


var queryAlias;
if(query in BattleAliases){
if(['sub','tr'].includes(query)||!toID(BattleAliases[query]).startsWith(query)){
queryAlias=toID(BattleAliases[query]);
var aliasPassType=queryAlias==='hiddenpower'?'exact':'normal';
searchPasses.unshift([aliasPassType,DexSearch.getClosest(queryAlias),queryAlias]);
}
this.exactMatch=true;
}


if(!this.exactMatch&&BattleSearchIndex[i][0].substr(0,query.length)!==query){

var matchLength=query.length-1;
if(!i)i++;
while(matchLength&&
BattleSearchIndex[i][0].substr(0,matchLength)!==query.substr(0,matchLength)&&
BattleSearchIndex[i-1][0].substr(0,matchLength)!==query.substr(0,matchLength)){
matchLength--;
}
var matchQuery=query.substr(0,matchLength);
while(i>=1&&BattleSearchIndex[i-1][0].substr(0,matchLength)===matchQuery)i--;
searchPasses.push(['fuzzy',i,'']);
}


var bufs=[[],[],[],[],[],[],[],[],[],[],[],[],[],[]];
var illegalBuf=[];
var topbufIndex=-1;
var count=0;
var nearMatch=false;

var instafilter=null;
var instafilterSort=[0,1,2,5,4,3,6,7,8];
var illegal=(_this$typedSearch10=this.typedSearch)==null?void 0:_this$typedSearch10.illegalReasons;

for(i=0;i<BattleSearchIndex.length;i++){
if(!passType){
var searchPass=searchPasses.shift();
if(!searchPass)break;
passType=searchPass[0];
i=searchPass[1];
query=searchPass[2];
}
var entry=BattleSearchIndex[i];
if(!entry){passType='';continue;}
var id=entry[0];
var type=entry[1];
if(!id){passType='';continue;}
if(passType==='fuzzy'){
if(count>=2){
passType='';
continue;
}
nearMatch=true;
}else if(passType==='exact'){
if(count>=1){
passType='';
continue;
}
}else if(id.substr(0,query.length)!==query){

passType='';
continue;
}
if(entry.length>2){if(passType!=='alias')continue;}else
{if(passType==='alias')continue;}
var typeIndex=DexSearch.typeTable[type];

if(query.length===1&&typeIndex!==(searchType?searchTypeIndex:1))continue;

if(searchType==='pokemon'&&(typeIndex===5||typeIndex>7&&typeIndex!==10&&typeIndex!==12&&typeIndex!==13))continue;

if(searchType==='move'&&(typeIndex!==8&&typeIndex!==10&&typeIndex>4||typeIndex===3))continue;

if(searchType==='move'&&illegal&&typeIndex===1)continue;

if(searchType==='item'&&typeIndex!==searchTypeIndex&&typeIndex!==11)continue;

if(searchType==='ability'&&typeIndex!==searchTypeIndex)continue;

if(qFilterType==='type'&&typeIndex!==2)continue;

if(searchType==='flag'&&typeIndex!==10&&typeIndex!==4)continue;

if(searchType==='tag'&&typeIndex!==13&&typeIndex!==1)continue;

if((id==='megax'||id==='megay')&&'mega'.startsWith(query))continue;
var matchStart=0;
var matchEnd=0;
if(passType==='alias'){

matchStart=entry[3];
var originalIndex=entry[2];
if(matchStart){var _BattleSearchIndexOff;
matchEnd=matchStart+query.length;
var offsetRow=((_BattleSearchIndexOff=BattleSearchIndexOffset)==null?void 0:_BattleSearchIndexOff[originalIndex])||'';
matchStart+=(offsetRow[matchStart]||'0').charCodeAt(0)-48;
matchEnd+=(offsetRow[matchEnd-1]||'0').charCodeAt(0)-48;
}
var originalEntry=BattleSearchIndex[originalIndex];
if(!originalEntry){passType='';continue;}
id=originalEntry[0];
}else{
matchEnd=query.length;
var _offsetRow=BattleSearchIndexOffset[i]||'';
if(matchEnd)matchEnd+=(_offsetRow[matchEnd-1]||'0').charCodeAt(0)-48;
}

if(queryAlias===id&&query!==id)continue;

if(searchType&&searchTypeIndex!==typeIndex){if(!instafilter||instafilterSort[typeIndex]<instafilterSort[instafilter[2]]){instafilter=[type,id,typeIndex];}}

if(topbufIndex<0&&searchTypeIndex<2&&passType==='alias'&&!bufs[1].length&&bufs[2].length){topbufIndex=2;}
var isIllegal=false;
if(illegal&&typeIndex===searchTypeIndex){
if(!(id in illegal)){
if(!bufs[0].length){bufs[0]=[['header',DexSearch.typeName[type]]];}
typeIndex=0;
}else
{isIllegal=true;}
}else{if(!bufs[typeIndex].length){bufs[typeIndex]=[['header',DexSearch.typeName[type]]];}}
if(isIllegal){
if(illegalBuf.length&&illegalBuf[illegalBuf.length-1][1]===id&&passType==='alias')continue;
illegalBuf.push([type,id,matchStart,matchEnd]);
count++;
continue;
}

var curBufLength=passType==='alias'&&bufs[typeIndex].length;
if(curBufLength&&bufs[typeIndex][curBufLength-1][1]===id)continue;
bufs[typeIndex].push([type,id,matchStart,matchEnd]);
count++;
}
var topbuf=[];
if(nearMatch){topbuf=[['html',"<em>No exact match found. The closest matches alphabetically are:</em>"]];}
if(topbufIndex>=0){
topbuf=topbuf.concat(bufs[topbufIndex]);
bufs[topbufIndex]=[];
}for(var _i14=0,_ref5=



[10,13];_i14<_ref5.length;_i14++){var exactIdx=_ref5[_i14];
if(exactIdx===searchTypeIndex)continue;
var table=exactIdx===10?BattleFlags:BattleTags;
if(table!=null&&table[originalQuery]&&bufs[exactIdx].length){
topbuf=topbuf.concat(bufs[exactIdx]);
bufs[exactIdx]=[];
}
}
if(searchTypeIndex>=0){
topbuf=topbuf.concat(bufs[0]);
topbuf=topbuf.concat(bufs[searchTypeIndex]);
bufs[searchTypeIndex]=[];
bufs[0]=[];
}
if(((_this$typedSearch11=this.typedSearch)==null?void 0:_this$typedSearch11.searchType)==='pokemon'&&((_this$typedSearch12=this.typedSearch)==null?void 0:_this$typedSearch12.formatType)==='indigostarstorm'){
var normalizedQuery=toID(query);
var search=this.typedSearch;
var allowed=search.getAllowedISLTiers(this.typedSearch.format);
var matches=[];for(var _i16=0,_BattlePokemonSearch$2=
BattlePokemonSearch.ISL_TIER_ORDER;_i16<_BattlePokemonSearch$2.length;_i16++){var tierName=_BattlePokemonSearch$2[_i16];
if(!allowed.has(tierName))continue;
var normalizedTier=toID(tierName);
if(
normalizedQuery==='tier'||
normalizedQuery==='tiers'||
normalizedTier.startsWith(normalizedQuery))
{matches.push(['tier',tierName,0,Math.min(normalizedQuery.length,tierName.length)]);}
}
if(matches.length){topbuf=[['header','Tiers']].concat(matches,topbuf);}
}
if(searchType==='pokemon'){
var typeCountRows=this.getTypeCountRows(originalQuery);
if(typeCountRows.length){topbuf=[].concat(topbuf,typeCountRows);}
}
if(instafilter&&count<20){bufs.push(this.instafilter(searchType,instafilter[0],instafilter[1]));}
var orderedBufs=DexSearch.displayOrder.map(function(idx){return bufs[idx];}).concat(bufs.slice(14));
this.results=Array.prototype.concat.apply(topbuf,orderedBufs);
if(illegalBuf.length){this.results=[].concat(this.results,[['header','Illegal results']],illegalBuf);}
return this.results;
};_proto.
instafilter=function instafilter(searchType,fType,fId){var _this$typedSearch13,_this=this;
var buf=[];
var illegalBuf=[];
var illegal=(_this$typedSearch13=this.typedSearch)==null?void 0:_this$typedSearch13.illegalReasons;
if(searchType==='pokemon'){
switch(fType){
case'type':
var type=fId.charAt(0).toUpperCase()+fId.slice(1);
buf.push(['header',type+"-type Pok\xE9mon"]);
for(var id in BattlePokedex){
if(!BattlePokedex[id].types)continue;
if(this.dex.species.get(id).types.includes(type)){(illegal&&id in illegal?illegalBuf:buf).push(['pokemon',id]);}
}
break;
case'ability':
var ability=Dex.abilities.get(fId).name;
buf.push(['header',ability+" Pok\xE9mon"]);
for(var _id in BattlePokedex){
if(!BattlePokedex[_id].abilities)continue;
if(Dex.hasAbility(this.dex.species.get(_id),ability)){(illegal&&_id in illegal?illegalBuf:buf).push(['pokemon',_id]);}
}
break;
case'flag':{
if(fId==='infusible'){


var bySlotCount={};
for(var _id2 in BattlePokedex){
var slots=this.dex.species.get(_id2).infusibleSlots||0;
if(!slots)continue;
(bySlotCount[slots]||(bySlotCount[slots]=[])).push(_id2);
}for(var _i18=0,_Object$keys$map$sort2=
Object.keys(bySlotCount).map(Number).sort(function(a,b){return b-a;});_i18<_Object$keys$map$sort2.length;_i18++){var count=_Object$keys$map$sort2[_i18];
buf.push(['header',count+" Infusible Slot"+(count===1?'':'s')+" Pok\xE9mon"]);
var ids=bySlotCount[count].sort(function(a,b){return _this.dex.species.get(a).num-_this.dex.species.get(b).num;});for(var _i20=0;_i20<
ids.length;_i20++){var _id3=ids[_i20];(illegal&&_id3 in illegal?illegalBuf:buf).push(['pokemon',_id3]);}
}
break;
}
var flagName=BattleFlags&&BattleFlags[fId]&&BattleFlags[fId].name||fId.charAt(0).toUpperCase()+fId.slice(1);
buf.push(['header',flagName+" Pok\xE9mon"]);
var movePokemon=typeof BattleFlagPokemonIndex!=='undefined'&&BattleFlagPokemonIndex[fId]||null;
if(movePokemon){
var _ids=Object.keys(movePokemon).sort(function(a,b){return(
movePokemon[b]-movePokemon[a]||_this.dex.species.get(a).num-_this.dex.species.get(b).num);});for(var _i22=0;_i22<
_ids.length;_i22++){var _id4=_ids[_i22];(illegal&&_id4 in illegal?illegalBuf:buf).push(['pokemon',_id4]);}
}
break;
}
case'tag':{
var tagName=BattleTags&&BattleTags[fId]&&BattleTags[fId].name||fId.charAt(0).toUpperCase()+fId.slice(1);
buf.push(['header',tagName+" Pok\xE9mon"]);
for(var _id5 in BattlePokedex){
var species=this.dex.species.get(_id5);
var hasTag=fId==='mega'?isMegaSpecies(species):(species.tags||[]).some(function(tag){return toID(tag)===fId;});
if(hasTag){(illegal&&_id5 in illegal?illegalBuf:buf).push(['pokemon',_id5]);}
}
break;
}
}
}else if(searchType==='move'){
switch(fType){
case'type':
var _type=fId.charAt(0).toUpperCase()+fId.slice(1);
buf.push(['header',_type+"-type moves"]);
for(var _id6 in BattleMovedex){
var m=BattleMovedex[_id6];
if(m.type===_type||m.type2===_type){(illegal&&_id6 in illegal?illegalBuf:buf).push(['move',_id6]);}
}
break;
case'category':
var category=fId.charAt(0).toUpperCase()+fId.slice(1);
buf.push(['header',category+" moves"]);
for(var _id7 in BattleMovedex){if(BattleMovedex[_id7].category===category){(illegal&&_id7 in illegal?illegalBuf:buf).push(['move',_id7]);}}
break;
case'flag':
var _flagName=BattleFlags&&BattleFlags[fId]?BattleFlags[fId].name:fId.charAt(0).toUpperCase()+fId.slice(1);
buf.push(['header',_flagName+" moves"]);
for(var _id8 in BattleMovedex){
var move=BattleMovedex[_id8];
if(move.flags&&move.flags[fId]){(illegal&&_id8 in illegal?illegalBuf:buf).push(['move',_id8]);}
}
break;
}
}else if(searchType==='item'){
switch(fType){
case'itemclass':
var classId=BattleItemSearch.normalizeItemClass(fId==='berries'?'berry':fId);
var className=BattleItemSearch.itemClassNames[classId]||classId;
buf.push(['header',className+" items"]);
for(var _id9 in BattleItems){
var item=this.dex.items.get(_id9);
var itemClasses=BattleItemSearch.prototype.getItemClass(item);
if(itemClasses.includes(classId)){buf.push(['item',_id9]);}
}
break;
}
}
return[].concat(buf,illegalBuf);
};DexSearch.
getClosest=function getClosest(query){

var left=0;
var right=BattleSearchIndex.length-1;
while(right>left){
var mid=Math.floor((right-left)/2+left);
if(BattleSearchIndex[mid][0]===query&&(mid===0||BattleSearchIndex[mid-1][0]!==query)){return mid;}else
if(BattleSearchIndex[mid][0]<query){left=mid+1;}else
{right=mid-1;}
}
if(left>=BattleSearchIndex.length-1)left=BattleSearchIndex.length-1;else
if(BattleSearchIndex[left+1][0]&&BattleSearchIndex[left][0]<query)left++;
if(left&&BattleSearchIndex[left-1][0]===query)left--;
return left;
};return DexSearch;}();DexSearch.typeTable={pokemon:1,type:2,tier:3,move:4,item:5,ability:6,egggroup:7,category:8,article:9,flag:10,itemclass:11,guardaction:12,tag:13,weak:14,resist:15,immune:16,typecount:17};DexSearch.displayOrder=[1,2,3,12,10,13,6,4,5,7,8,9,11];DexSearch.typeName={pokemon:"Pok\xE9mon",type:'Type',tier:'Tiers',move:'Moves',flag:'Flags',tag:'Tags',item:'Items',ability:'Abilities',egggroup:'Egg group',category:'Category',article:'Article',itemclass:'Item Class',guardaction:'Guard Action',weak:'Weaknesses',resist:'Resistances',immune:'Immunities',typecount:'Type Count'};DexSearch.matchupKinds=['weak','resist','immune'];DexSearch.matchupSubjects=null;var


BattleTypedSearch=function(){






















function BattleTypedSearch(searchType){var format=arguments.length>1&&arguments[1]!==undefined?arguments[1]:'';var speciesOrSet=arguments.length>2&&arguments[2]!==undefined?arguments[2]:'';this.searchType=void 0;this.dex=Dex;this.format='';this.species='';this.set=null;this.formatType=null;this.isDoubles=false;this.baseResults=null;this.baseIllegalResults=null;this.illegalReasons=null;this.results=null;this.sortRow=null;
this.searchType=searchType;
this.baseResults=null;
this.baseIllegalResults=null;
if(format.startsWith('gen')){
var gen=Number(format.charAt(3))||6;
format=format.slice(4)||'customgame';
this.dex=Dex.forGen(gen);
}else if(!format){this.dex=Dex;}
if(format.startsWith('predlc')){
if(format.includes('doubles')&&!format.includes('nationaldex')){
this.formatType='predlcdoubles';
this.isDoubles=true;
}else if(format.includes('nationaldex')){this.formatType='predlcnatdex';}else
{this.formatType='predlc';}
format=format.slice(6);
}
var normalizedFormat=toID(format);
if(normalizedFormat.includes('indigostarstorm')||normalizedFormat.includes('isl')){
console.log('[DEBUG] ISL format detected, original format:',format,'normalized:',normalizedFormat);
this.formatType='indigostarstorm';
this.dex=Dex.mod('gen9indigostarstorm');
if(normalizedFormat.startsWith('indigostarstorm')){format=normalizedFormat.slice('indigostarstorm'.length);}else
if(normalizedFormat.startsWith('isl')){format=normalizedFormat.slice('isl'.length);}else
{format=normalizedFormat;}
if(!format)format='ou';
}
if(format.includes('nationaldex')||format.startsWith('nd')||format.includes('natdex')){
format=format.startsWith('nd')?format.slice(2):format.includes('natdex')?format.slice(6):format.slice(11);
this.formatType='natdex';
if(!format)format='ou';
this.isDoubles=format.includes('doubles');
}
if(format.includes('doubles')&&!this.formatType){
this.formatType='doubles';
this.isDoubles=true;
}
this.format=format;
this.species='';
this.set=null;
if(typeof speciesOrSet==='string'){if(speciesOrSet)this.species=speciesOrSet;}else
{
this.set=speciesOrSet;
this.species=toID(this.set.species);
}
}var _proto2=BattleTypedSearch.prototype;_proto2.
getResults=function getResults(filters,sortCol,reverseSort){var _this2=this,_illegalResults;
if(sortCol==='type'){return[this.sortRow].concat(BattleTypeSearch.prototype.getDefaultResults.call(this,reverseSort));}else
if(sortCol==='category'){return[this.sortRow].concat(BattleCategorySearch.prototype.getDefaultResults.call(this,reverseSort));}else
if(sortCol==='ability'){return[this.sortRow].concat(BattleAbilitySearch.prototype.getDefaultResults.call(this,reverseSort));}else
if(sortCol==='flag'){return[this.sortRow].concat(BattleFlagSearch.prototype.getDefaultResults.call(this,reverseSort));}else
if(sortCol==='guardaction'){return[this.sortRow].concat(BattleGuardActionSearch.prototype.getDefaultResults.call(this,reverseSort));}else
if(sortCol==='tier'){return[this.sortRow].concat(BattleTierSearch.prototype.getDefaultResults.call(this,reverseSort));}else
if(sortCol==='itemclass'){return[this.sortRow].concat(BattleItemClassSearch.prototype.getDefaultResults.call(this,reverseSort));}
if(!this.baseResults){this.baseResults=this.getBaseResults();}
if(!this.baseIllegalResults){
var legalityFilter={};for(var _i24=0,_this$baseResults2=
this.baseResults;_i24<_this$baseResults2.length;_i24++){var _ref6=_this$baseResults2[_i24];var resultType=_ref6[0];var value=_ref6[1];if(resultType===this.searchType)legalityFilter[value]=1;}
this.baseIllegalResults=[];
this.illegalReasons={};
for(var id in this.getTable()){
if(!(id in legalityFilter)){
this.baseIllegalResults.push([this.searchType,id]);
this.illegalReasons[id]='Illegal';
}
}
}
var results;
var illegalResults;
if(filters){
results=[];
illegalResults=[];for(var _i26=0,_this$baseResults4=
this.baseResults;_i26<_this$baseResults4.length;_i26++){var result=_this$baseResults4[_i26];
if(this.filter(result,filters)){
if(results.length&&result[0]==='header'&&results[results.length-1][0]==='header'){results[results.length-1]=result;}else
{results.push(result);}
}
}
if(results.length&&results[results.length-1][0]==='header'){results.pop();}for(var _i28=0,_this$baseIllegalResu2=
this.baseIllegalResults;_i28<_this$baseIllegalResu2.length;_i28++){var _result=_this$baseIllegalResu2[_i28];if(this.filter(_result,filters)){illegalResults.push(_result);}}
}else{
results=[].concat(this.baseResults);
illegalResults=null;
}
if(this.defaultFilter){results=this.defaultFilter(results);}
if(sortCol){
results=results.filter(function(_ref7){var rowType=_ref7[0];return rowType===_this2.searchType;});
results=this.sort(results,sortCol,reverseSort);
if(illegalResults){
illegalResults=illegalResults.filter(function(_ref8){var rowType=_ref8[0];return rowType===_this2.searchType;});
illegalResults=this.sort(illegalResults,sortCol,reverseSort);
}
}
if(this.sortRow){results=[this.sortRow].concat(results);}
if((_illegalResults=illegalResults)!=null&&_illegalResults.length){results=[].concat(results,[['header',"Illegal results"]],illegalResults);}
return results;
};_proto2.
firstLearnsetid=function firstLearnsetid(speciesid){
var table=BattleTeambuilderTable;
if(this.formatType==='indigostarstorm')table=table['gen9indigostarstorm'];
if(table&&table.learnsets&&speciesid in table.learnsets)return speciesid;
var species=this.dex.species.get(speciesid);
if(!species.exists)return'';
var baseLearnsetid=toID(species.baseSpecies);
if(typeof species.battleOnly==='string'&&species.battleOnly!==species.baseSpecies){baseLearnsetid=toID(species.battleOnly);}
if(table&&table.learnsets&&baseLearnsetid in table.learnsets)return baseLearnsetid;
return'';
};_proto2.
nextLearnsetid=function nextLearnsetid(learnsetid,speciesid){var checkingMoves=arguments.length>2&&arguments[2]!==undefined?arguments[2]:false;
if(learnsetid==='lycanrocdusk'||speciesid==='rockruff'&&learnsetid==='rockruff'){return'rockruffdusk';}
var lsetSpecies=this.dex.species.get(learnsetid);
if(!lsetSpecies.exists)return'';
if(lsetSpecies.id==='gastrodoneast')return'gastrodon';
if(lsetSpecies.id==='pumpkaboosuper')return'pumpkaboo';
if(lsetSpecies.id==='sinisteaantique')return'sinistea';
if(lsetSpecies.id==='tatsugiristretchy')return'tatsugiri';
var next=lsetSpecies.battleOnly||lsetSpecies.changesFrom||lsetSpecies.prevo;
if(next)return toID(next);
if(checkingMoves&&!lsetSpecies.prevo&&lsetSpecies.baseSpecies&&this.dex.species.get(lsetSpecies.baseSpecies).prevo){
var baseEvo=this.dex.species.get(lsetSpecies.baseSpecies);
while(baseEvo.prevo){baseEvo=this.dex.species.get(baseEvo.prevo);}
return toID(baseEvo);
}
return'';
};_proto2.
canLearn=function canLearn(speciesid,moveid){
var move=this.dex.moves.get(moveid);
if(this.formatType==='natdex'&&move.isNonstandard&&move.isNonstandard!=='Past'){return false;}
var gen=this.dex.gen;
var genChar=""+gen;
console.log('[DEBUG canLearn]',{speciesid:speciesid,moveid:moveid,gen:gen,genChar:genChar,formatType:this.formatType});
var learnsetid=this.firstLearnsetid(speciesid);
console.log('[DEBUG canLearn] firstLearnsetid:',learnsetid);
while(learnsetid){
var table=BattleTeambuilderTable;
if(this.formatType==='indigostarstorm')table=table['gen9indigostarstorm'];
if(!table||!table.learnsets){
console.log('[DEBUG canLearn] No table or learnsets');
break;
}
var learnset=table.learnsets[learnsetid];
console.log('[DEBUG canLearn] learnset for',learnsetid,':',learnset?Object.keys(learnset).slice(0,5):'undefined');
if(learnset&&moveid in learnset){console.log('[DEBUG canLearn] Move found!',moveid,'data:',learnset[moveid],'checking for genChar:',genChar);}
var eggMovesOnly=this.eggMovesOnly(learnsetid,speciesid);


var isExclusiveElsewhere=learnset&&moveid in learnset&&
learnset[moveid].includes('x')&&learnsetid!==speciesid;
if(learnset&&moveid in learnset&&!isExclusiveElsewhere&&(!this.format.startsWith('tradebacks')?learnset[moveid].includes(genChar):
learnset[moveid].includes(genChar)||learnset[moveid].includes(""+(gen+1))&&move.gen===gen)&&(!eggMovesOnly||learnset[moveid].includes('e')&&this.dex.gen===9))
{return true;}
learnsetid=this.nextLearnsetid(learnsetid,speciesid,true);
}
return false;
};_proto2.
getTier=function getTier(pokemon){var _table;
if(this.formatType==='metronome'){return pokemon.num>=0?String(pokemon.num):pokemon.tier;}
var table=window.BattleTeambuilderTable;
var gen=this.dex.gen;
var tableKey=this.formatType==='doubles'?"gen"+gen+"doubles":
this.formatType==='indigostarstorm'?'gen9indigostarstorm':
this.formatType==='svdlc1natdex'?'gen9dlc1natdex':
this.formatType==='natdex'?"gen"+gen+"natdex":"gen"+
gen;
if((_table=table)!=null&&_table[tableKey]){table=table[tableKey];}
if(!table||!table.overrideTier)return pokemon.tier;
var id=pokemon.id;
if(id in table.overrideTier){return table.overrideTier[id];}
id=toID(pokemon.baseSpecies);
if(id in table.overrideTier){return table.overrideTier[id];}
return pokemon.tier;
};_proto2.
eggMovesOnly=function eggMovesOnly(child,father){
if(this.dex.species.get(child).baseSpecies===this.dex.species.get(father).baseSpecies)return false;
var baseSpecies=father;
while(father){
if(child===father)return false;
father=this.nextLearnsetid(father,baseSpecies);
}
return true;
};return BattleTypedSearch;}();









function isMegaSpecies(species){return!!(species.isMega||(species.tags||[]).includes('Mega')||/mega/i.test(species.forme||''));}var
BattlePokemonSearch=function(_BattleTypedSearch2){function BattlePokemonSearch(){var _this3;for(var _len=arguments.length,args=new Array(_len),_key=0;_key<_len;_key++){args[_key]=arguments[_key];}_this3=_BattleTypedSearch2.call.apply(_BattleTypedSearch2,[this].concat(args))||this;_this3.
sortRow=['sortpokemon',''];return _this3;}_inheritsLoose(BattlePokemonSearch,_BattleTypedSearch2);var _proto3=BattlePokemonSearch.prototype;_proto3.






















































getAllowedISLTiers=function getAllowedISLTiers(format){
var normalized=toID(format);
var currentTier=BattlePokemonSearch.ISL_FORMAT_ALIASES[normalized];
return new Set(BattlePokemonSearch.ISL_ALLOWED_TIERS[currentTier]||Object.keys(BattlePokemonSearch.ISL_ALLOWED_TIERS));
};_proto3.
getTable=function getTable(){return BattlePokedex;};_proto3.
getDefaultResults=function getDefaultResults(){
var results=[];
for(var id in BattlePokedex){
switch(id){
case'bulbasaur':results.push(['header',"Generation 1"]);
break;
case'chikorita':results.push(['header',"Generation 2"]);
break;
case'treecko':results.push(['header',"Generation 3"]);
break;
case'turtwig':results.push(['header',"Generation 4"]);
break;
case'victini':results.push(['header',"Generation 5"]);
break;
case'chespin':results.push(['header',"Generation 6"]);
break;
case'rowlet':results.push(['header',"Generation 7"]);
break;
case'grookey':results.push(['header',"Generation 8"]);
break;
case'sprigatito':results.push(['header',"Generation 9"]);
continue;
}
results.push(['pokemon',id]);
}
return results;
};_proto3.
getBaseResults=function getBaseResults(){var _this$formatType,_this$formatType2,_this$formatType3,_this$formatType4,_this4=this;
var format=this.format;
if(!format)return this.getDefaultResults();
var isVGCOrBS=format.startsWith('battlespot')||format.startsWith('bss')||format.startsWith('battlestadium')||format.startsWith('vgc');
var isDoublesOrBS=isVGCOrBS||((_this$formatType=this.formatType)==null?void 0:_this$formatType.includes('doubles'));
var dex=this.dex;
var table=BattleTeambuilderTable;
if(isVGCOrBS){table=table["gen"+dex.gen+"vgc"];}else
if(
table["gen"+dex.gen+"doubles"]&&
this.formatType!=='ssdlc1doubles'&&this.formatType!=='predlcdoubles'&&
this.formatType!=='svdlc1doubles'&&this.formatType!=='indigostarstorm'&&
!((_this$formatType2=this.formatType)!=null&&_this$formatType2.includes('natdex'))&&(
format.includes('doubles')||format.includes('triples')||
format==='freeforall'||format.startsWith('ffa')||
format==='partnersincrime'))

{
table=table["gen"+dex.gen+"doubles"];
isDoublesOrBS=true;
}else
if(dex.gen<9&&!this.formatType){table=table["gen"+dex.gen];}else
if(this.formatType==='natdex'){table=table["gen"+dex.gen+"natdex"];}else
if((_this$formatType3=this.formatType)!=null&&_this$formatType3.startsWith('predlc')){
if(this.formatType.includes('doubles')){table=table['gen9predlcdoubles'];}else
if(this.formatType.includes('natdex')){table=table['gen9predlcnatdex'];}else
{table=table['gen9predlc'];}
}else if((_this$formatType4=this.formatType)!=null&&_this$formatType4.startsWith('svdlc1')){
if(this.formatType.includes('doubles')){table=table['gen9dlc1doubles'];}else
if(this.formatType.includes('natdex')){table=table['gen9dlc1natdex'];}else
{table=table['gen9dlc1'];}
}else if(this.formatType==='indigostarstorm'){var _table2,_table3,_table4;
table=table['gen9indigostarstorm'];
console.log('[DEBUG] Loading gen9indigostarstorm table, table exists:',!!table,'has tiers:',!!((_table2=table)!=null&&_table2.tiers),'has formatSlices:',!!((_table3=table)!=null&&_table3.formatSlices),'slice keys:',Object.keys(((_table4=table)==null?void 0:_table4.formatSlices)||{}));
if(!table){
console.error('[DEBUG] gen9indigostarstorm table not found. ISL teambuilder will be empty.');
table={tierSet:[],formatSlices:{}};
}
}
if(!table||!table.tierSet){
if(table&&table.tiers){
table.tierSet=table.tiers.map(function(r){
if(typeof r==='string')return['pokemon',r];
return[r[0],r[1]];
});
if(this.formatType!=='indigostarstorm')table.tiers=null;
}else{
console.log('[DEBUG] Table has no tiers, creating empty tierSet');
if(!table)table={};
table.tierSet=[];
}
}
table.tierSet=(table.tierSet||[]).filter(function(_ref9){var type=_ref9[0],id=_ref9[1];
if(type==='header'||type==='html'||type==='sortpokemon'||type==='sortmove'||type==='sortitem')return true;
var sp=_this4.dex.species.get(id);
if(!sp||!sp.exists)return false;
if(sp.num>=10000||sp.num<0)return true;
var bs=_this4.dex.species.get(sp.baseSpecies||sp.name);
var ns=sp.isNonstandard||bs.isNonstandard;
var tier=_this4.getTier(sp);
if(tier.startsWith('CAP'))return false;
if(id.startsWith('pokestar'))return false;
if(sp.num===0||bs.num===0)return false;
return ns!=='Past';
});
var tierSet=table.tierSet;
var slices=table.formatSlices||{};
if(this.formatType==='indigostarstorm'){var _slices$BattlePokemon;
var allowedTiers=this.getAllowedISLTiers(format);
console.log('[DEBUG] ISL format detected. Format string:',format,'Allowed tiers:',Array.from(allowedTiers),'Available slices:',Object.keys(slices||{}));
if(!slices||slices['Reg α']===undefined){
console.log('[DEBUG] ISL: formatSlices missing Reg α; skipping ISL slicing');
return tierSet;
}
var orderedTiers=BattlePokemonSearch.ISL_TIER_ORDER.filter(function(tier){return allowedTiers.has(tier);});
if(!orderedTiers.length)return tierSet;
var start=slices[orderedTiers[0]];
if(start===undefined)return tierSet;
var nextTierIndex=BattlePokemonSearch.ISL_TIER_ORDER.indexOf(orderedTiers[orderedTiers.length-1])+1;
var end=nextTierIndex<BattlePokemonSearch.ISL_TIER_ORDER.length?(_slices$BattlePokemon=slices[BattlePokemonSearch.ISL_TIER_ORDER[nextTierIndex]])!=null?_slices$BattlePokemon:tierSet.length:tierSet.length;
tierSet=tierSet.slice(start,end);

tierSet=tierSet.filter(function(_ref10){var type=_ref10[0],id=_ref10[1];
if(type==='header')return true;
var sp=_this4.dex.species.get(id);
if(!sp||!sp.exists)return false;
if(sp.num===0)return false;
if(sp.num>=10000||sp.num<0)return true;
if(sp.isNonstandard==='Past')return false;
return true;
});

var allowedTiersFinal=this.getAllowedISLTiers(format);
var reversedTiers=BattlePokemonSearch.ISL_TIER_ORDER.filter(function(t){return allowedTiersFinal.has(t);}).reverse();
var specialSectionsFinal=[
'Restricted Mythical Pokémon',
'Restricted Legendary Pokémon',
'Restricted Paradox Pokémon',
'Mythical Pokémon',
'Legendary Pokémon',
'Paradox Pokémon'];

var finalSectionOrder=[].concat(specialSectionsFinal,reversedTiers);
var bySection=Object.create(null);for(var _i30=0;_i30<
finalSectionOrder.length;_i30++){var s=finalSectionOrder[_i30];bySection[s]=[];}
var seen=new Set();for(var _i32=0,_tierSet2=
tierSet;_i32<_tierSet2.length;_i32++){var row=_tierSet2[_i32];
if(row[0]!=='pokemon')continue;
var id=row[1];
var sp=this.dex.species.get(id);
if(!sp||!sp.exists)continue;
if(sp.gen&&sp.gen>this.dex.gen)continue;
if(seen.has(sp.id))continue;
seen.add(sp.id);
var base=this.dex.species.get(sp.baseSpecies||sp.name);
var tags=(base==null?void 0:base.tags)||[];
var sectionKey=void 0;
if(tags.includes('Restricted Mythical'))sectionKey='Restricted Mythical Pokémon';else
if(tags.includes('Restricted Legendary'))sectionKey='Restricted Legendary Pokémon';else
if(tags.includes('Restricted Paradox'))sectionKey='Restricted Paradox Pokémon';else
if(tags.includes('Mythical'))sectionKey='Mythical Pokémon';else
if(tags.includes('Legendary')||tags.includes('Sub-Legendary'))sectionKey='Legendary Pokémon';else
if(tags.includes('Paradox'))sectionKey='Paradox Pokémon';else
sectionKey=this.getTier(sp);
if(!bySection[sectionKey])bySection[sectionKey]=[];
bySection[sectionKey].push(['pokemon',sp.id]);
}
var _results=[];for(var _i34=0;_i34<
finalSectionOrder.length;_i34++){var section=finalSectionOrder[_i34];
var bucket=bySection[section];
if(!bucket||!bucket.length)continue;
_results.push(['header',section]);for(var _i36=0;_i36<
bucket.length;_i36++){var r=bucket[_i36];_results.push(r);}
}
return _results;
}
if(!(/^(battlestadium|vgc|doublesubers)/g.test(format)||format==='doubles'&&this.formatType==='natdex')){
tierSet=tierSet.filter(function(_ref11){var type=_ref11[0],id=_ref11[1];
if(type==='header'&&id==='DUber by technicality')return false;
if(type==='header'&&id==='Uber by technicality')return false;
return true;
});
}

var results=[];for(var _i38=0,_tierSet4=
tierSet;_i38<_tierSet4.length;_i38++){var _row=_tierSet4[_i38];
var rowType=_row[0];
if(rowType!=='pokemon'){results.push(_row);continue;}
var _id10=_row[1];
var _sp=this.dex.species.get(_id10);
if(!_sp||!_sp.exists)continue;

if(_sp.num===0)continue;

if(_sp.num>=10000||_sp.num<0){results.push(['pokemon',_id10]);continue;}
var bs=this.dex.species.get(_sp.baseSpecies||_sp.name);
var ns=_sp.isNonstandard||bs.isNonstandard;

if(ns==='Past')continue;

if(_sp.gen&&_sp.gen>this.dex.gen)continue;

var tier=this.getTier(_sp);
if(tier==='Illegal'||tier==='Unreleased')continue;
results.push(['pokemon',_id10]);
}
return results;
};_proto3.



getMatchupInfo=function getMatchupInfo(species,subject){
var mult=1;for(var _i40=0,_species$types2=
species.types;_i40<_species$types2.length;_i40++){var defType=_species$types2[_i40];
var damageTaken=this.dex.types.get(defType).damageTaken;
if(!damageTaken)continue;
var val=subject.isType?damageTaken[subject.name]:damageTaken[subject.id];
if(val===3){mult=0;break;}
if(val===1)mult*=subject.isType?2:1.5;else
if(val===2)mult*=subject.isType?0.5:2/3;
}
var immuneAbility=null;
if(mult>0){var _BattleEffectiveness2;
var table=typeof BattleEffectiveness!=='undefined'&&((_BattleEffectiveness2=BattleEffectiveness)==null?void 0:_BattleEffectiveness2.abilities)||{};
for(var slot in species.abilities){
var name=species.abilities[slot];
if(!name)continue;
var entries=table[name]||(name==='Levitate'?[{type:'Ground',mult:0}]:undefined);
if(entries!=null&&entries.some(function(e){return e.mult===0&&!e.when&&(subject.isType?e.type===subject.name:e.flag===subject.id);})){immuneAbility=name;break;}
}
}
return{mult:Number(mult.toFixed(4)),immuneAbility:immuneAbility};
};BattlePokemonSearch.
formatMatchupMult=function formatMatchupMult(mult){
var named={4:"4\xD7",2:"2\xD7",0.5:"\xBD\xD7",0.25:"\xBC\xD7",1.5:"1.5\xD7",2.25:"2.25\xD7",0.6667:"\u2154\xD7",0.4444:"4/9\xD7"};
return named[mult]||Number(mult.toFixed(2))+"\xD7";
};_proto3.

getMatchupResults=function getMatchupResults(filters,primary){
var subject=DexSearch.getMatchupSubject(toID(primary[1]));
if(!subject)return[];
if(!this.baseResults)this.baseResults=this.getBaseResults();
var kind=primary[0];
var groups={};
var seen=new Set();for(var _i42=0,_this$baseResults6=
this.baseResults;_i42<_this$baseResults6.length;_i42++){var row=_this$baseResults6[_i42];
if(row[0]!=='pokemon')continue;
var id=row[1];
if(seen.has(id))continue;
if(!this.filter(row,filters))continue;
seen.add(id);
var species=this.dex.species.get(id);
var info=this.getMatchupInfo(species,subject);
var key=void 0,header=void 0,order=void 0;
if(kind==='immune'){
if(info.mult===0){key='type';header=subject.name+" immune: Type";order=1;}else
{key="ability:"+info.immuneAbility;header=subject.name+" immune: "+info.immuneAbility;order=0;}
}else{
key=""+info.mult;
header=subject.name+" "+kind+": "+BattlePokemonSearch.formatMatchupMult(info.mult);
order=kind==='weak'?-info.mult:info.mult;
}
if(!groups[key])groups[key]={header:header,order:order,rows:[]};
groups[key].rows.push({row:row,num:species.num,name:species.name});
}
var out=[];
var sorted=Object.keys(groups).map(function(key){return groups[key];}).sort(function(a,b){return a.order-b.order||(a.header<b.header?-1:a.header>b.header?1:0);});for(var _i44=0;_i44<
sorted.length;_i44++){var group=sorted[_i44];
out.push(['header',group.header]);
group.rows.sort(function(a,b){return a.num-b.num||(a.name<b.name?-1:1);});for(var _i46=0,_group$rows2=
group.rows;_i46<_group$rows2.length;_i46++){var entry=_group$rows2[_i46];out.push(entry.row);}
}
return out;
};_proto3.
getResults=function getResults(filters,sortCol,reverseSort){
var primaryMatchup=filters==null?void 0:filters.find(function(_ref12){var type=_ref12[0];return DexSearch.matchupKinds.includes(type);});
if(primaryMatchup&&!sortCol)return this.getMatchupResults(filters,primaryMatchup);
var infusibleFilter=filters==null?void 0:filters.find(function(_ref13){var type=_ref13[0],value=_ref13[1];return type==='flag'&&toID(value)==='infusible';});
if(infusibleFilter&&!sortCol){
if(!this.baseResults)this.baseResults=this.getBaseResults();
var otherFilters=filters.filter(function(f){return f!==infusibleFilter;});
var bySlotCount={};
var seen=new Set();for(var _i48=0,_this$baseResults8=
this.baseResults;_i48<_this$baseResults8.length;_i48++){var row=_this$baseResults8[_i48];
if(row[0]!=='pokemon')continue;
var id=row[1];
if(seen.has(id))continue;
var species=this.dex.species.get(id);
var slots=species.infusibleSlots||0;
if(!slots)continue;
if(!this.filter(row,otherFilters))continue;
seen.add(id);
(bySlotCount[slots]||(bySlotCount[slots]=[])).push(row);
}
var results=[];for(var _i50=0,_Object$keys$map$sort4=
Object.keys(bySlotCount).map(Number).sort(function(a,b){return b-a;});_i50<_Object$keys$map$sort4.length;_i50++){var count=_Object$keys$map$sort4[_i50];
results.push(['header',count+" Infusible Slot"+(count===1?'':'s')]);
results.push.apply(results,bySlotCount[count]);
}
return results;
}
return _BattleTypedSearch2.prototype.getResults.call(this,filters,sortCol,reverseSort);
};_proto3.
filter=function filter(row,filters){var _BattleFlagPokemonInd;
if(!filters)return true;
if(row[0]!=='pokemon')return true;
var species=this.dex.species.get(row[1]);for(var _i52=0;_i52<
filters.length;_i52++){var _ref14=filters[_i52];var filterType=_ref14[0];var value=_ref14[1];
switch(filterType){
case'type':if(species.types[0]!==value&&species.types[1]!==value)return false;
break;
case'typecount':if(species.types.length!==Number(value))return false;
break;
case'egggroup':if(species.eggGroups[0]!==value&&species.eggGroups[1]!==value)return false;
break;
case'tier':
var speciesTier=this.getTier(species);
if(this.formatType==='indigostarstorm'){
var inclusiveTiers=BattlePokemonSearch.ISL_ALLOWED_TIERS;
var allowed=inclusiveTiers[value];
if(!allowed||!allowed.includes(speciesTier))return false;
}else{if(speciesTier!==value)return false;}
break;
case'ability':if(!Dex.hasAbility(species,value))return false;
break;
case'move':if(!this.canLearn(species.id,value))return false;
break;
case'flag':
if(toID(value)==='infusible'){if(!(species.infusibleSlots>0))return false;}else
if(!((_BattleFlagPokemonInd=BattleFlagPokemonIndex[toID(value)])!=null&&_BattleFlagPokemonInd[species.id]))return false;
break;
case'weak':case'resist':case'immune':{
var subject=DexSearch.getMatchupSubject(toID(value));
if(!subject)break;
var info=this.getMatchupInfo(species,subject);
if(filterType==='weak'?info.mult<=1:filterType==='resist'?!(info.mult>0&&info.mult<1):!(info.mult===0||info.immuneAbility))return false;
break;
}
case'tag':if(value==='Mega'){if(!isMegaSpecies(species))return false;}else
{if(!species.tags||!species.tags.includes(value))return false;}
break;
case'guardaction':if(!species.guardAction||!species.guardAction.includes(value))return false;
break;
}
}
return true;
};_proto3.
sort=function sort(results,sortCol,reverseSort){var _this5=this;
var sortOrder=reverseSort?-1:1;
if(sortCol==='tier'){
var tierOrder=['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε','Reg λ','Reg ψ','Reg ν','Reg φ'];
var categoryOrder=[
'Restricted Legendary',
'Restricted Mythical',
'Restricted Paradox',
'Legendary',
'Mythical',
'Paradox'];

var getCategoryPriority=function(species){
var base=_this5.dex.species.get(species.baseSpecies||species.name);
var tags=base.tags||[];
for(var i=0;i<categoryOrder.length;i++){
if(tags.includes(categoryOrder[i]))return i;
}
return categoryOrder.length;
};
return results.sort(function(_ref15,_ref16){var rowType1=_ref15[0],id1=_ref15[1];var rowType2=_ref16[0],id2=_ref16[1];
var species1=_this5.dex.species.get(id1);
var species2=_this5.dex.species.get(id2);
var cat1=getCategoryPriority(species1);
var cat2=getCategoryPriority(species2);
if(cat1!==cat2){return(cat1-cat2)*sortOrder;}
var tier1=_this5.getTier(species1);
var tier2=_this5.getTier(species2);
var index1=tierOrder.indexOf(tier1);
var index2=tierOrder.indexOf(tier2);
if(index1!==-1&&index2!==-1&&index1!==index2){return(index1-index2)*sortOrder;}
if(tier1!==tier2){return(tier1<tier2?-1:1)*sortOrder;}
if(species1.num!==species2.num){return(species1.num-species2.num)*sortOrder;}
return(species1.name<species2.name?-1:species1.name>species2.name?1:0)*sortOrder;
});
}else if(['hp','atk','def','spa','spd','spe'].includes(sortCol)){
return results.sort(function(_ref17,_ref18){var rowType1=_ref17[0],id1=_ref17[1];var rowType2=_ref18[0],id2=_ref18[1];
var stat1=_this5.dex.species.get(id1).baseStats[sortCol];
var stat2=_this5.dex.species.get(id2).baseStats[sortCol];
return(stat2-stat1)*sortOrder;
});
}else if(sortCol==='bst'){
return results.sort(function(_ref19,_ref20){var rowType1=_ref19[0],id1=_ref19[1];var rowType2=_ref20[0],id2=_ref20[1];
var base1=_this5.dex.species.get(id1).baseStats;
var base2=_this5.dex.species.get(id2).baseStats;
var bst1=base1.hp+base1.atk+base1.def+base1.spa+base1.spd+base1.spe;
var bst2=base2.hp+base2.atk+base2.def+base2.spa+base2.spd+base2.spe;
return(bst2-bst1)*sortOrder;
});
}else if(sortCol==='name'){
return results.sort(function(_ref21,_ref22){var rowType1=_ref21[0],id1=_ref21[1];var rowType2=_ref22[0],id2=_ref22[1];
var name1=id1;
var name2=id2;
return(name1<name2?-1:name1>name2?1:0)*sortOrder;
});
}
throw new Error("invalid sortcol");
};return BattlePokemonSearch;}(BattleTypedSearch);BattlePokemonSearch.ISL_TIER_ORDER=['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε','Reg λ','Reg ψ','Reg ν','Reg φ'];BattlePokemonSearch.ISL_FORMAT_ALIASES={rega:'Reg α',regalpha:'Reg α',alpha:'Reg α',regd:'Reg Δ',regdelta:'Reg Δ',delta:'Reg Δ',regi:'Reg ι',regiota:'Reg ι',iota:'Reg ι',regb:'Reg β',regbeta:'Reg β',beta:'Reg β',regz:'Reg ζ',regzeta:'Reg ζ',zeta:'Reg ζ',regg:'Reg γ',reggamma:'Reg γ',gamma:'Reg γ',regth:'Reg Θ',regtheta:'Reg Θ',theta:'Reg Θ',rege:'Reg ε',regepsilon:'Reg ε',epsilon:'Reg ε',regl:'Reg λ',reglambda:'Reg λ',lambda:'Reg λ',regp:'Reg ψ',regpsi:'Reg ψ',psi:'Reg ψ',regn:'Reg ν',regnu:'Reg ν',nu:'Reg ν',regf:'Reg φ',regphi:'Reg φ',phi:'Reg φ',babyleague:'Reg α',nfeleague:'Reg Δ',singlestageonly:'Reg ι','2ndstageleague':'Reg β',betaparadox:'Reg ζ','3rdstageleague':'Reg γ',norestricted:'Reg Θ',norestrictedspecial:'Reg Θ',restrictedparadox:'Reg ε',onerestricted:'Reg ψ','onerestrictedmythical':'Reg ν',tworestricted:'Reg ν','tworestrictedmythical':'Reg φ',regulationsetalpha:'Reg α',regulationsetdelta:'Reg Δ',regulationsetiota:'Reg ι',regulationsetbeta:'Reg β',regulationsetzeta:'Reg ζ',regulationsetgamma:'Reg γ',regulationsettheta:'Reg Θ',regulationsetepsilon:'Reg ε',regulationsetlambda:'Reg λ',regulationsetpsi:'Reg ψ',regulationsetnu:'Reg ν',regulationsetphi:'Reg φ'};BattlePokemonSearch.ISL_ALLOWED_TIERS={'Reg α':['Reg α'],'Reg Δ':['Reg α','Reg Δ'],'Reg ι':['Reg ι'],'Reg β':['Reg α','Reg Δ','Reg ι','Reg β'],'Reg ζ':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ'],'Reg γ':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ'],'Reg Θ':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ'],'Reg ε':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε'],'Reg λ':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε','Reg λ'],'Reg ψ':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε','Reg λ','Reg ψ'],'Reg ν':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε','Reg λ','Reg ψ','Reg ν'],'Reg φ':['Reg α','Reg Δ','Reg ι','Reg β','Reg ζ','Reg γ','Reg Θ','Reg ε','Reg λ','Reg ψ','Reg ν','Reg φ']};var


BattleAbilitySearch=function(_BattleTypedSearch3){function BattleAbilitySearch(){return _BattleTypedSearch3.apply(this,arguments)||this;}_inheritsLoose(BattleAbilitySearch,_BattleTypedSearch3);var _proto4=BattleAbilitySearch.prototype;_proto4.
getTable=function getTable(){return BattleAbilities;};_proto4.
getDefaultResults=function getDefaultResults(reverseSort){var _this6=this;
var results=[];
for(var id in BattleAbilities){results.push(['ability',id]);}
results.sort(function(_ref23,_ref24){var type1=_ref23[0],id1=_ref23[1];var type2=_ref24[0],id2=_ref24[1];return _this6.dex.abilities.get(id1).name.localeCompare(_this6.dex.abilities.get(id2).name);});
if(reverseSort)results.reverse();
return results;
};_proto4.
getBaseResults=function getBaseResults(){
if(!this.species)return this.getDefaultResults();
var format=this.format;
var dex=this.dex;
console.log('[DEBUG] BattleAbilitySearch.getBaseResults() - species:',this.species,'dex.modid:',dex.modid);
var species=dex.species.get(this.species);
console.log('[DEBUG] Got species:',species.name,'abilities:',species.abilities);
var abilitySet=[['header',"Abilities"]];
if(species.isMega){
abilitySet.unshift(['html',"Will be <strong>"+species.abilities['0']+"</strong> after Mega Evolving."]);
species=dex.species.get(species.baseSpecies);
}
var a0=species.abilities['0'];
var a1=species.abilities['1'];
var aH=species.abilities['H'];
var aS=species.abilities['S'];
if(this.formatType==='indigostarstorm'){
abilitySet=[['header',"Ability Set 1"]];
if(a0)abilitySet.push(['ability',toID(a0)]);
if(a1)abilitySet.push(['ability',toID(a1)]);

if(aH||aS){
abilitySet.push(['header',"Ability Set 2"]);
if(aH)abilitySet.push(['ability',toID(aH)]);
if(aS)abilitySet.push(['ability',toID(aS)]);
}
}else{

abilitySet.push(['ability',toID(a0)]);
if(a1)abilitySet.push(['ability',toID(a1)]);
if(aH){
abilitySet.push(['header',"Hidden Ability"]);
abilitySet.push(['ability',toID(aH)]);
}
if(aS){
abilitySet.push(['header',"Special Event Ability"]);
abilitySet.push(['ability',toID(aS)]);
}
}
return abilitySet;
};_proto4.
filter=function filter(row,filters){
if(!filters)return true;
if(row[0]!=='ability')return true;
var ability=this.dex.abilities.get(row[1]);for(var _i54=0;_i54<
filters.length;_i54++){var _ref25=filters[_i54];var filterType=_ref25[0];var value=_ref25[1];switch(filterType){
case'pokemon':if(!Dex.hasAbility(this.dex.species.get(value),ability.name))return false;
break;
}
}
return true;
};_proto4.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleAbilitySearch;}(BattleTypedSearch);var


BattleItemSearch=function(_BattleTypedSearch4){function BattleItemSearch(){var _this7;for(var _len2=arguments.length,args=new Array(_len2),_key2=0;_key2<_len2;_key2++){args[_key2]=arguments[_key2];}_this7=_BattleTypedSearch4.call.apply(_BattleTypedSearch4,[this].concat(args))||this;_this7.

sortRow=['sortitem',''];return _this7;}_inheritsLoose(BattleItemSearch,_BattleTypedSearch4);var _proto5=BattleItemSearch.prototype;_proto5.getTable=function getTable(){return BattleItems;};_proto5.
getDefaultResults=function getDefaultResults(){var _this$formatType5,_this$dex,_this$dex2,_this8=this;
var table=BattleTeambuilderTable;
if(this.formatType==='indigostarstorm'){table=table['gen9indigostarstorm'];}else
if(this.formatType==='natdex'){table=table["gen"+this.dex.gen+"natdex"];}else
if((_this$formatType5=this.formatType)!=null&&_this$formatType5.endsWith('doubles')){table=table["gen"+this.dex.gen+"doubles"];}else
if(this.dex.gen<9){table=table["gen"+this.dex.gen];}else
{table=table['gen9']||table;}
if(!table||!table.items&&!table.itemSet)return[];
if(!table.itemSet){
table.itemSet=table.items.map(function(r){
if(typeof r==='string')return['item',r];
return[r[0],r[1]];
});
table.items=null;
}

var isSpeciesSpecificLegacyItem=function(item){
var forcedForme=item.forcedForme||'';
return!!(item.onMemory||/^Silvally-/.test(forcedForme)||item.onDrive||/^Genesect-/.test(forcedForme));
};
var isNonstandardItem=function(item){return!!item.isNonstandard;};
var isExcludedItem=function(item){
if(!(item!=null&&item.exists))return true;
var id=item.id||'';
var name=item.name||'';
if(isNonstandardItem(item))return true;
if(isSpeciesSpecificLegacyItem(item))return true;
if(item.isGem||id.endsWith('gem')||/\bGem\b/i.test(name))return true;
if(id.endsWith('fossil')||id.startsWith('fossilized')||/\bFossil\b/i.test(name)||/\bFossilized\b/i.test(name))return true;
if(id.endsWith('incense')||/\bIncense\b/i.test(name))return true;
return false;
};
var isISL=this.formatType==='indigostarstorm'||((_this$dex=this.dex)==null?void 0:_this$dex.modid)==='gen9indigostarstorm'||
(this.format||'').includes('isl')||(this.format||'').includes('indigostarstorm');
console.log('[ITEM SEARCH BRANCH]',{
format:this.format,
formatType:this.formatType,
dexModid:(_this$dex2=this.dex)==null?void 0:_this$dex2.modid,
isISL:isISL
});
if(!isISL){
var baseResults=table.itemSet;
var _results2=[];
var inUselessSection=false;for(var _i56=0;_i56<
baseResults.length;_i56++){var row=baseResults[_i56];
if(row[0]==='header'){
inUselessSection=row[1]==='Useless items';
if(inUselessSection)continue;
_results2.push(row);
continue;
}
if(inUselessSection)continue;
if(row[0]!=='item'){
_results2.push(row);
continue;
}
var item=this.dex.items.get(row[1]);
if(isExcludedItem(item))continue;
_results2.push(row);
}
var typeboostRows=[];
var speciesSpecificRows=[];
var megaStoneRows=[];
var sweetRows=[];
var pokeballRows=[];
var flingRows=[];
var nouseRows=[];
for(var id in BattleItems){
var _item=this.dex.items.get(id);
if(isExcludedItem(_item))continue;
var _row2=['item',_item.id];
var itemClasses=this.getItemClass(_item);
if(itemClasses.includes('typeboost'))typeboostRows.push(_row2);else
if(itemClasses.includes('megastone'))megaStoneRows.push(_row2);else
if(itemClasses.includes('species'))speciesSpecificRows.push(_row2);else
if(itemClasses.includes('sweets'))sweetRows.push(_row2);else
if(itemClasses.includes('pokeball'))pokeballRows.push(_row2);
}
typeboostRows.sort(function(a,b){return _this8.dex.items.get(a[1]).name.localeCompare(_this8.dex.items.get(b[1]).name);});
speciesSpecificRows.sort(function(a,b){return _this8.dex.items.get(a[1]).name.localeCompare(_this8.dex.items.get(b[1]).name);});
megaStoneRows.sort(function(a,b){return _this8.dex.items.get(a[1]).name.localeCompare(_this8.dex.items.get(b[1]).name);});
sweetRows.sort(function(a,b){return _this8.dex.items.get(a[1]).name.localeCompare(_this8.dex.items.get(b[1]).name);});
pokeballRows.sort(function(a,b){return _this8.dex.items.get(a[1]).name.localeCompare(_this8.dex.items.get(b[1]).name);});
if(typeboostRows.length){
_results2.push(['header','Type Boost']);for(var _i58=0;_i58<
typeboostRows.length;_i58++){var _row3=typeboostRows[_i58];_results2.push(_row3);}
}
if(speciesSpecificRows.length){
_results2.push(['header','Pokémon-specific Items']);for(var _i60=0;_i60<
speciesSpecificRows.length;_i60++){var _row4=speciesSpecificRows[_i60];_results2.push(_row4);}
}
if(megaStoneRows.length){
_results2.push(['header','Mega Stones']);for(var _i62=0;_i62<
megaStoneRows.length;_i62++){var _row5=megaStoneRows[_i62];_results2.push(_row5);}
}
if(sweetRows.length){
_results2.push(['header','Alcremie Sweets']);for(var _i64=0;_i64<
sweetRows.length;_i64++){var _row6=sweetRows[_i64];_results2.push(_row6);}
}
if(pokeballRows.length){
_results2.push(['header','Poké Balls']);for(var _i66=0;_i66<
pokeballRows.length;_i66++){var _row7=pokeballRows[_i66];_results2.push(_row7);}
}
if(nouseRows.length){
_results2.push(['header','No Battle Effect']);for(var _i68=0;_i68<
nouseRows.length;_i68++){var _row8=nouseRows[_i68];_results2.push(_row8);}
}
if(flingRows.length){
_results2.push(['header','Fling Only']);for(var _i70=0;_i70<
flingRows.length;_i70++){var _row9=flingRows[_i70];_results2.push(_row9);}
}
return _results2;
}


var legalItems=[];
var seen=new Set();for(var _i72=0,_table$itemSet2=
table.itemSet;_i72<_table$itemSet2.length;_i72++){var _row10=_table$itemSet2[_i72];
if(_row10[0]!=='item')continue;
var _item2=this.dex.items.get(_row10[1]);
if(!(_item2!=null&&_item2.exists))continue;
if(seen.has(_item2.id))continue;
if(isExcludedItem(_item2))continue;
seen.add(_item2.id);
legalItems.push(_item2);
}
legalItems.sort(function(a,b){return a.name.localeCompare(b.name);});


var buckets=[
{label:'Stat Boost',tags:['statboost','!species','!evostones','!typeboost','!weather','!terrain','!fling','!pokeball','!nouse']},
{label:'Resist',tags:['resist','!species','!evostones','!typeboost','!weather','!terrain','!fling','!pokeball','!nouse']},
{label:'Healing',tags:['healing','!species','!evostones','!typeboost','!weather','!terrain','!fling','!pokeball','!nouse']},
{label:'Status Cure',tags:['statuscure','!species','!evostones','!typeboost','!weather','!terrain','!fling','!pokeball','!nouse']},
{label:'Utility',tags:['utility','!species','!evostones','!typeboost','!weather','!terrain','!fling','!pokeball','!nouse']},
{label:'Weather/Terrain',tags:['weather','terrain','!species','!evostones','!typeboost','!fling','!pokeball','!nouse']},
{label:'Evolution Stones',tags:['evostones','!typeboost','!species','!fling','!pokeball','!nouse']},
{label:'Type Boost',tags:['typeboost','!species','!fling','!pokeball','!nouse']},
{label:'Uncategorized items',tags:['!species','!fling','!pokeball','!nouse']},
{label:'Signature Items',tags:['species','!megastone','!fling','!pokeball','!nouse']},
{label:'Mega Stones',tags:['megastone','!fling','!pokeball','!nouse']},
{label:'Z-Crystals',tags:['zcrystals','!fling','!pokeball','!nouse']},
{label:'TM/TR/HM',tags:['!fling','!nouse']},
{label:'Fling Only',tags:['fling','!nouse']},
{label:'Evolution Items without an effect',tags:['evolution','tradeevo','!nouse']},
{label:'Poké Balls',tags:['pokeball','!nouse']},
{label:'Literally No Battle Effect',tags:['nouse']}];

var isTechnicalMachineItem=function(item){
var id=item.id||'';
var name=item.name||'';
return /^(tm|tr|hm)\d+$/.test(id)||/^(TM|TR|HM)\d+/i.test(name);
};
var used=new Set();
var results=[];
var unsortedRows=[];
for(var i=0;i<legalItems.length;i++){
var _item3=legalItems[i];
var itemTags=this.getItemClass(_item3);
var matched=false;
if(isTechnicalMachineItem(_item3)){
var tmBucket=buckets.find(function(bucket){return bucket.label==='TM/TR/HM';});
if(tmBucket){
if(!tmBucket.rows)tmBucket.rows=[];
tmBucket.rows.push(['item',_item3.id]);
used.add(_item3.id);
matched=true;
}
}
if(!matched){
for(var j=0;j<buckets.length;j++){
var bucket=buckets[j];
if(!bucket.tags.length)continue;
var denied=false;
var allowed=bucket.tags.length===0;for(var _i74=0,_bucket$tags2=

bucket.tags;_i74<_bucket$tags2.length;_i74++){var tag=_bucket$tags2[_i74];
if(tag.startsWith('!')){
if(itemTags.includes(tag.slice(1))){
denied=true;
break;
}
}else{
if(itemTags.includes(tag)){
allowed=true;
}
}
}

if(denied||!allowed)continue;

if(!bucket.rows)bucket.rows=[];
bucket.rows.push(['item',_item3.id]);
used.add(_item3.id);
matched=true;
break;
}
}
if(!matched)unsortedRows.push(['item',_item3.id]);
}
for(var _i75=0;_i75<buckets.length;_i75++){
var _bucket=buckets[_i75];
var rows=[];
if(_bucket.label==='Uncategorized items'){rows=unsortedRows;}else
{rows=_bucket.rows||[];}
rows.sort(function(a,b){return _this8.dex.items.get(a[1]).name.localeCompare(_this8.dex.items.get(b[1]).name);});
if(rows.length){
results.push(['header',_bucket.label]);
results.push.apply(results,rows);
}
}
return results;
};_proto5.
getBaseResults=function getBaseResults(){var _this$set;
if(!this.species)return this.getDefaultResults();
var speciesName=this.dex.species.get(this.species).name;
var results=this.getDefaultResults();
var speciesSpecific=[];
var abilitySpecific=[];
var abilityItem={
protosynthesis:'boosterenergy',
quarkdrive:'boosterenergy'



}[toID((_this$set=this.set)==null?void 0:_this$set.ability)];for(var _i77=0;_i77<
results.length;_i77++){var _item$itemUser;var row=results[_i77];
if(row[0]!=='item')continue;
var item=this.dex.items.get(row[1]);
if((_item$itemUser=item.itemUser)!=null&&_item$itemUser.includes(speciesName))speciesSpecific.push(row);
if(abilityItem===item.id)abilitySpecific.push(row);
}
if(speciesSpecific.length){
return[
['header',speciesName+'-only']].concat(
speciesSpecific,
results);

}
if(abilitySpecific.length){
return[
['header',"Specific to "+this.set.ability]].concat(
abilitySpecific,
results);

}
return results;
};BattleItemSearch.

























normalizeItemClass=function normalizeItemClass(tag){
var id=toID(tag||'');
var aliases={
tradeevolution:'tradeevo',
tradeevo:'tradeevo',
pokeball:'pokeball',
pokeballs:'pokeball',
speciesspecific:'species',
typeplate:'typeboost',
typeboost:'typeboost',
type:'typeboost',
plate:'typeboost',
zcrystal:'zcrystals',
zcrystals:'zcrystals',
evostone:'evostones',
evostones:'evostones',
megastone:'megastone',
statboost:'statboost',
statuscure:'statuscure',
sweets:'sweets',
sweet:'sweets',
alcremiesweet:'sweets',
alcremiesweets:'sweets',
fling:'fling',
flingonly:'fling',
nouse:'nouse',
noeffect:'nouse',
useless:'nouse',
nada:'nouse'
};
return aliases[id]||id;
};_proto5.
getItemClass=function getItemClass(item){
var raw=item==null?void 0:item.itemClass;
var classIds=[];
if(Array.isArray(raw)){
classIds=raw.
map(function(x){return BattleItemSearch.normalizeItemClass(x);}).
filter(function(classId,i,arr){return(
!!BattleItemSearch.itemClassNames[classId]&&arr.indexOf(classId)===i);}
).
slice(0,6);
}else if(typeof raw==='string'&&raw){
var classId=BattleItemSearch.normalizeItemClass(raw);
if(BattleItemSearch.itemClassNames[classId])classIds=[classId];
}
return classIds;
};_proto5.
defaultFilter=function defaultFilter(results){
if(this.species&&!this.dex.species.get(this.species).nfe){
results.splice(results.findIndex(function(row){return row[1]==='eviolite';}),1);
return results;
}
return results;
};_proto5.
filter=function filter(row,filters){
if(row[0]!=='item')return true;
var item=this.dex.items.get(row[1]);for(var _i79=0;_i79<
filters.length;_i79++){var _ref26=filters[_i79];var filterType=_ref26[0];var value=_ref26[1];
if(filterType==='itemclass'){
var v=BattleItemSearch.normalizeItemClass(value==='berries'?'berry':value);
var itemClasses=this.getItemClass(item);
if(!itemClasses.includes(v))return false;
}
}
return true;
};_proto5.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleItemSearch;}(BattleTypedSearch);BattleItemSearch.itemClassNames={fragile:'Fragile',"volatile":'Volatile',berry:'Berry',consumable:'Consumable',evolution:'Evolution',tradeevo:'Trade Evo',pokeball:'Poké Ball',healing:'Healing',statboost:'Stat Boost',statuscure:'Status Cure',resist:'Resist',reactive:'Reactive',utility:'Utility',species:'Species-specific',megastone:'Mega Stone',typeboost:'Type Boost',sweets:'Sweets',zcrystals:'Z-Crystals',evostones:'Evo Stones',weather:'Weather',terrain:'Terrain',fling:'Fling Only',nouse:'No Use'};var









BattleItemClassSearch=function(_BattleTypedSearch5){function BattleItemClassSearch(){return _BattleTypedSearch5.apply(this,arguments)||this;}_inheritsLoose(BattleItemClassSearch,_BattleTypedSearch5);var _proto6=BattleItemClassSearch.prototype;_proto6.
getTable=function getTable(){return BattleItemSearch.itemClassNames;};_proto6.
getDefaultResults=function getDefaultResults(reverseSort){
var classIds=Object.keys(BattleItemSearch.itemClassNames).
sort(function(a,b){return BattleItemSearch.itemClassNames[a].localeCompare(BattleItemSearch.itemClassNames[b]);});
var results=[];for(var _i81=0;_i81<
classIds.length;_i81++){var classId=classIds[_i81];results.push(['itemclass',classId]);}
if(reverseSort)results.reverse();
return results;
};_proto6.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto6.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto6.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleItemClassSearch;}(BattleTypedSearch);var


BattleMoveSearch=function(_BattleTypedSearch6){function BattleMoveSearch(){var _this9;for(var _len3=arguments.length,args=new Array(_len3),_key3=0;_key3<_len3;_key3++){args[_key3]=arguments[_key3];}_this9=_BattleTypedSearch6.call.apply(_BattleTypedSearch6,[this].concat(args))||this;_this9.
sortRow=['sortmove',''];_this9.
learnerLabels={};return _this9;}_inheritsLoose(BattleMoveSearch,_BattleTypedSearch6);var _proto7=BattleMoveSearch.prototype;_proto7.
getTable=function getTable(){return BattleMovedex;};_proto7.
getDefaultResults=function getDefaultResults(){
var results=[];
results.push(['header',"Moves"]);
for(var id in BattleMovedex){
switch(id){
case'paleowave':
results.push(['header',"CAP moves"]);
break;
case'magikarpsrevenge':
continue;
}
results.push(['move',id]);
}
return results;
};_proto7.
getFlagWeightsForTypes=function getFlagWeightsForTypes(types){
var table=window.TypeAffinityAversion;
var weights={};
if(!table)return weights;for(var _i83=0;_i83<
types.length;_i83++){var typeName=types[_i83];
var entry=table[toID(typeName)];
if(!entry)continue;

if(entry.affinity){
for(var flag in entry.affinity){
var w=Number(entry.affinity[flag])||0;
weights[flag]=(weights[flag]||0)+w;
}
}

if(entry.aversion){
for(var _flag in entry.aversion){
var _w=Number(entry.aversion[_flag])||0;
weights[_flag]=(weights[_flag]||0)-_w;
}
}
}
return weights;
};_proto7.
getMoveAffinityScore=function getMoveAffinityScore(move,flagWeights){
var score=0;
for(var flag in move.flags||{}){score+=flagWeights[flag]||0;}
return score;
};_proto7.




getBaseResults=function getBaseResults(){var _this$formatType6,_this$formatType7,_lsetTable,_this10=this;
if(!this.species)return this.getDefaultResults();
var dex=this.dex;
var species=dex.species.get(this.species);
var format=this.format;
var regionBornLegality=dex.gen>=6&&(/^battle(spot|stadium|festival)/.test(format)||format.startsWith('bss')||format.startsWith('vgc')||dex.gen===9&&this.formatType!=='natdex');
var learnsetid=this.firstLearnsetid(species.id);
var moves=[];
var sketchMoves=[];
var sketch=false;
var gen=""+dex.gen;
var lsetTable=BattleTeambuilderTable;
if((_this$formatType6=this.formatType)!=null&&_this$formatType6.startsWith('predlc'))lsetTable=lsetTable['gen9predlc'];
if((_this$formatType7=this.formatType)!=null&&_this$formatType7.startsWith('svdlc1'))lsetTable=lsetTable['gen9dlc1'];
if(this.formatType==='indigostarstorm')lsetTable=lsetTable['gen9indigostarstorm']||lsetTable;
console.log('[DEBUG getMovesList] formatType:',this.formatType,'has learnsets?',!!((_lsetTable=lsetTable)!=null&&_lsetTable.learnsets));
while(learnsetid){
var learnset=lsetTable.learnsets[learnsetid];
console.log('[DEBUG getMovesList] learnsetid:',learnsetid,'has learnset?',!!learnset,'move count:',learnset?Object.keys(learnset).length:0);
if(learnset){
for(var moveid in learnset){var _this$formatType8,_BattleTeambuilderTab,_this$formatType9,_BattleTeambuilderTab2,_this$formatType10,_BattleTeambuilderTab3;
var learnsetEntry=learnset[moveid];



if(learnsetEntry.includes('x')&&learnsetid!==species.id)continue;
var move=dex.moves.get(moveid);
var minGenCode={6:'p',7:'q',8:'g',9:'a'};
if(regionBornLegality&&!learnsetEntry.includes(minGenCode[dex.gen])){continue;}
if(this.eggMovesOnly(learnsetid,species.id)&&(!learnsetEntry.includes('e')||dex.gen!==9)){continue;}
if(this.formatType!=='natdex'&&move.isNonstandard==="Past"){continue;}
if((_this$formatType8=this.formatType)!=null&&_this$formatType8.startsWith('dlc1')&&(_BattleTeambuilderTab=BattleTeambuilderTable['gen8dlc1'])!=null&&_BattleTeambuilderTab.nonstandardMoves.includes(moveid)){continue;}
if((_this$formatType9=this.formatType)!=null&&_this$formatType9.includes('predlc')&&this.formatType!=='predlcnatdex'&&(_BattleTeambuilderTab2=BattleTeambuilderTable['gen9predlc'])!=null&&_BattleTeambuilderTab2.nonstandardMoves.includes(moveid)){continue;}
if((_this$formatType10=this.formatType)!=null&&_this$formatType10.includes('svdlc1')&&this.formatType!=='svdlc1natdex'&&(_BattleTeambuilderTab3=BattleTeambuilderTable['gen9dlc1'])!=null&&_BattleTeambuilderTab3.nonstandardMoves.includes(moveid)){continue;}
if(moves.includes(moveid))continue;
moves.push(moveid);
if(moveid==='sketch')sketch=true;
if(moveid==='hiddenpower'){moves.push('hiddenpowerbug','hiddenpowerdark','hiddenpowerdragon','hiddenpowerelectric','hiddenpowerfighting','hiddenpowerfire','hiddenpowerflying','hiddenpowerghost','hiddenpowergrass','hiddenpowerground','hiddenpowerice','hiddenpowerpoison','hiddenpowerpsychic','hiddenpowerrock','hiddenpowersteel','hiddenpowerwater');}
}
}
learnsetid=this.nextLearnsetid(learnsetid,species.id,true);
}
if(this.formatType==='metronome')moves=['metronome'];
moves.sort();
sketchMoves.sort();
var flagWeights=this.getFlagWeightsForTypes(species.types);

var affinity=[];
var neutral=[];
var aversion=[];
var allMoveIds=[].concat(
moves.map(function(x){return x;}),
sketchMoves.map(function(x){return x;}));








var familyCounts=
lsetTable.moveFamilyCounts||BattleTeambuilderTable.moveFamilyCounts||{};
var signatureIds=[];
var extremelyrareIds=[];
var rareIds=[];
var uncommonIds=[];
var remainingIds=[];for(var _i85=0;_i85<
allMoveIds.length;_i85++){var _familyCounts$id;var id=allMoveIds[_i85];
var count=(_familyCounts$id=familyCounts[id])!=null?_familyCounts$id:1;
if(count<=1)signatureIds.push(id);else
if(count<=6)extremelyrareIds.push(id);else
if(count<=12)rareIds.push(id);else
if(count<=20)uncommonIds.push(id);else
remainingIds.push(id);
}for(var _i87=0;_i87<
remainingIds.length;_i87++){var _id11=remainingIds[_i87];
var _move=dex.moves.get(_id11);
var score=this.getMoveAffinityScore(_move,flagWeights);
var entry={id:_id11,score:score};
if(score>0)affinity.push(entry);else
if(score<0)aversion.push(entry);else
neutral.push(entry);
}

affinity.sort(function(a,b){return b.score-a.score||(a.id<b.id?-1:a.id>b.id?1:0);});
neutral.sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0;});
aversion.sort(function(a,b){return a.score-b.score||(a.id<b.id?-1:a.id>b.id?1:0);});
var out=[];
if(signatureIds.length){
var labelOrder=[];
var labelGroups={};for(var _i89=0,_signatureIds$sort2=
signatureIds.sort();_i89<_signatureIds$sort2.length;_i89++){var _id12=_signatureIds$sort2[_i89];
var label=void 0;
try{label=this.getSignatureLabel(species,_id12);}
catch(e){label=species.name+" Only";}
if(!labelGroups[label]){labelGroups[label]=[];labelOrder.push(label);}
labelGroups[label].push(_id12);
}
for(var i=0;i<labelOrder.length;i++){
var _label=labelOrder[i];
var ids=labelGroups[_label];
out.push(['header',"Signature Move ("+_label+")"]);
for(var j=0;j<ids.length;j++){out.push(['move',ids[j]]);}
}
}
this.learnerLabels={};
var labelLearners=function(ids,tier){for(var _i91=0;_i91<
ids.length;_i91++){var _id13=ids[_i91];_this10.learnerLabels[_id13]={label:_this10.getLearnerLabel(_id13,lsetTable),tier:tier};}
};
if(extremelyrareIds.length){
out.push(['header','Extremely Rare Moves']);
labelLearners(extremelyrareIds.sort(),1);
out.push.apply(out,extremelyrareIds.map(function(x){return['move',x];}));
}
if(rareIds.length){
out.push(['header','Rare Moves']);
labelLearners(rareIds.sort(),2);
out.push.apply(out,rareIds.map(function(x){return['move',x];}));
}
if(uncommonIds.length){
out.push(['header','Uncommon Moves']);
labelLearners(uncommonIds.sort(),3);
out.push.apply(out,uncommonIds.map(function(x){return['move',x];}));
}
if(affinity.length){
out.push(['header','Affinity']);
out.push.apply(out,affinity.map(function(x){return['move',x.id];}));
}
if(neutral.length){
out.push(['header','Neutral']);
out.push.apply(out,neutral.map(function(x){return['move',x.id];}));
}
if(aversion.length){
out.push(['header','Aversion']);
out.push.apply(out,aversion.map(function(x){return['move',x.id];}));
}
return out;
};_proto7.

getFamilyRoot=function getFamilyRoot(species){
var dex=this.dex;
var root=species.baseSpecies&&species.baseSpecies!==species.name?dex.species.get(species.baseSpecies):species;
var visited=new Set();
while(root.prevo&&!visited.has(root.id)){
visited.add(root.id);
var prevoSpecies=dex.species.get(root.prevo);
if(!prevoSpecies.exists)break;
root=prevoSpecies;
}
return root;
};_proto7.

getDescendants=function getDescendants(node){
var dex=this.dex;
var members=[];
var visited=new Set();
var queue=[node];
while(queue.length){
var cur=queue.shift();
if(visited.has(cur.id))continue;
visited.add(cur.id);
members.push(cur);for(var _i93=0,_ref28=
cur.evos||[];_i93<_ref28.length;_i93++){var evoName=_ref28[_i93];
var evoSpecies=dex.species.get(evoName);
if(evoSpecies.exists&&!visited.has(evoSpecies.id))queue.push(evoSpecies);
}
}
return members;
};_proto7.






getSignatureLabel=function getSignatureLabel(species,moveid){var _this11=this;

var familyMembers=this.getDescendants(this.getFamilyRoot(species));
var learners=familyMembers.filter(function(m){return _this11.canLearn(m.id,moveid);});
if(learners.length<=1){return(learners[0]||species).name+" Only";}
var earliest=learners[0];
var earliestDescendantIds=new Set(this.getDescendants(earliest).map(function(m){return m.id;}));
var isUnbrokenLine=learners.every(function(m){return earliestDescendantIds.has(m.id);});
if(isUnbrokenLine){return earliest.name+" Evolutionary Line Only";}
return learners.map(function(m){return m.name;}).join(', ')+" Only";
};_proto7.

getMoveLearnerIndex=function getMoveLearnerIndex(lsetTable){
if(lsetTable.__moveLearners)return lsetTable.__moveLearners;
var index={};
var processed={};
var dex=this.dex;
for(var speciesid in lsetTable.learnsets){
var species=dex.species.get(speciesid);
if(!species.exists||processed[species.id])continue;
processed[species.id]=true;
var added={};
var learnsetid=this.firstLearnsetid(species.id);
while(learnsetid){
var learnset=lsetTable.learnsets[learnsetid];
if(learnset){
for(var moveid in learnset){
var entry=learnset[moveid];
if(added[moveid]||!entry||entry.includes('x')&&learnsetid!==species.id)continue;
added[moveid]=true;
if(!index[moveid])index[moveid]=[];
index[moveid].push(species);
}
}
learnsetid=this.nextLearnsetid(learnsetid,species.id,true);
}
}
lsetTable.__moveLearners=index;
return index;
};_proto7.

getLearnerLabel=function getLearnerLabel(moveid,lsetTable){
var learners=this.getMoveLearnerIndex(lsetTable)[moveid]||[];
var familyCounts={};
var familyRoots={};
var familyOrder=[];for(var _i95=0;_i95<
learners.length;_i95++){var learner=learners[_i95];
var root=this.getFamilyRoot(learner);
if(!familyCounts[root.id]){
familyCounts[root.id]=0;
familyRoots[root.id]=root;
familyOrder.push(root.id);
}
familyCounts[root.id]++;
}
var labels=[];
for(var i=0;i<familyOrder.length;i++){
var rootId=familyOrder[i];
var _root=familyRoots[rootId];
var count=0;
var learnerName='';
for(var j=0;j<learners.length;j++){
if(this.getFamilyRoot(learners[j]).id!==_root.id)continue;
count++;
learnerName=learners[j].name;
}
if(count>1)labels.push(_root.name+" line");else
if(count===1)labels.push(learnerName);else
labels.push(_root.name);
}
return labels.join(', ');
};_proto7.
filter=function filter(row,filters){
if(!filters)return true;
if(row[0]!=='move')return true;
var move=this.dex.moves.get(row[1]);for(var _i97=0;_i97<
filters.length;_i97++){var _ref29=filters[_i97];var filterType=_ref29[0];var value=_ref29[1];
switch(filterType){
case'type':{
var type2=move.type2;
if(move.type!==value&&type2!==value)return false;
break;
}
case'category':if(move.category!==value)return false;
break;
case'flag':if(!(value in move.flags))return false;
break;
case'pokemon':if(!this.canLearn(value,move.id))return false;
break;
}
}
return true;
};_proto7.
sort=function sort(results,sortCol,reverseSort){var _this12=this;
var sortOrder=reverseSort?-1:1;
switch(sortCol){
case'power':
var powerTable={
"return":102,frustration:102,spitup:300,trumpcard:200,naturalgift:80,grassknot:120,
lowkick:120,gyroball:150,electroball:150,flail:200,reversal:200,present:120,
wringout:120,crushgrip:120,heatcrash:120,heavyslam:120,fling:130,magnitude:150,
beatup:24,punishment:1020,psywave:1250,nightshade:1200,seismictoss:1200,
dragonrage:1140,sonicboom:1120,superfang:1350,endeavor:1399,sheercold:1501,
fissure:1500,horndrill:1500,guillotine:1500
};
return results.sort(function(_ref30,_ref31){var rowType1=_ref30[0],id1=_ref30[1];var rowType2=_ref31[0],id2=_ref31[1];
var move1=_this12.dex.moves.get(id1);
var move2=_this12.dex.moves.get(id2);
var pow1=move1.basePower||powerTable[id1]||(move1.category==='Status'?-1:1400);
var pow2=move2.basePower||powerTable[id2]||(move2.category==='Status'?-1:1400);
return(pow2-pow1)*sortOrder;
});
case'accuracy':
return results.sort(function(_ref32,_ref33){var rowType1=_ref32[0],id1=_ref32[1];var rowType2=_ref33[0],id2=_ref33[1];
var accuracy1=_this12.dex.moves.get(id1).accuracy||0;
var accuracy2=_this12.dex.moves.get(id2).accuracy||0;
if(accuracy1===true)accuracy1=101;
if(accuracy2===true)accuracy2=101;
return(accuracy2-accuracy1)*sortOrder;
});
case'crit':
return results.sort(function(_ref34,_ref35){var _m1$critRatio,_m2$critRatio;var rowType1=_ref34[0],id1=_ref34[1];var rowType2=_ref35[0],id2=_ref35[1];
var m1=_this12.dex.moves.get(id1);
var m2=_this12.dex.moves.get(id2);

var c1=(_m1$critRatio=m1.critRatio)!=null?_m1$critRatio:4;
var c2=(_m2$critRatio=m2.critRatio)!=null?_m2$critRatio:4;
if(c2!==c1)return(c2-c1)*sortOrder;
return(id1<id2?-1:id1>id2?1:0)*sortOrder;
});
case'pp':
return results.sort(function(_ref36,_ref37){var rowType1=_ref36[0],id1=_ref36[1];var rowType2=_ref37[0],id2=_ref37[1];
var pp1=_this12.dex.moves.get(id1).pp||0;
var pp2=_this12.dex.moves.get(id2).pp||0;
return(pp2-pp1)*sortOrder;
});
case'flags:':
return results.sort(function(_ref38,_ref39){var rowType1=_ref38[0],id1=_ref38[1];var rowType2=_ref39[0],id2=_ref39[1];
var f1=Object.keys(_this12.dex.moves.get(id1).flags||{}).sort().join(',');
var f2=Object.keys(_this12.dex.moves.get(id2).flags||{}).sort().join(',');
if(f1!==f2)return(f1<f2?-1:1)*sortOrder;
return(id1<id2?-1:id1>id2?1:0)*sortOrder;
});
case'name':
return results.sort(function(_ref40,_ref41){var rowType1=_ref40[0],id1=_ref40[1];var rowType2=_ref41[0],id2=_ref41[1];
var name1=id1;
var name2=id2;
return(name1<name2?-1:name1>name2?1:0)*sortOrder;
});
}
throw new Error("invalid sortcol");
};return BattleMoveSearch;}(BattleTypedSearch);BattleMoveSearch.GOOD_STATUS_MOVES=['acidarmor','agility','aromatherapy','auroraveil','autotomize','banefulbunker','batonpass','bellydrum','bulkup','burningbulwark','calmmind','chillyreception','clangoroussoul','coil','cottonguard','courtchange','curse','defog','destinybond','detect','disable','dragondance','encore','extremeevoboost','filletaway','geomancy','glare','haze','healbell','healingwish','healorder','heartswap','honeclaws','kingsshield','leechseed','lightscreen','lovelykiss','lunardance','magiccoat','maxguard','memento','milkdrink','moonlight','morningsun','nastyplot','naturesmadness','noretreat','obstruct','painsplit','partingshot','perishsong','protect','quiverdance','recover','reflect','reflecttype','rest','revivalblessing','roar','rockpolish','roost','shedtail','shellsmash','shiftgear','shoreup','silktrap','slackoff','sleeppowder','sleeptalk','softboiled','spikes','spikyshield','spore','stealthrock','stickyweb','strengthsap','substitute','switcheroo','swordsdance','synthesis','tailglow','tailwind','taunt','thunderwave','tidyup','toxic','transform','trick','victorydance','whirlwind','willowisp','wish','yawn'];BattleMoveSearch.GOOD_WEAK_MOVES=['accelerock','acrobatics','aquacutter','avalanche','barbbarrage','bonemerang','bouncybubble','bulletpunch','buzzybuzz','ceaselessedge','circlethrow','clearsmog','doubleironbash','dragondarts','dragontail','drainingkiss','endeavor','facade','firefang','flipturn','flowertrick','freezedry','frustration','geargrind','gigadrain','grassknot','gyroball','icefang','iceshard','iciclespear','infernalparade','knockoff','lastrespects','lowkick','machpunch','mortalspin','mysticalpower','naturesmadness','nightshade','nuzzle','pikapapow','populationbomb','psychocut','psyshieldbash','pursuit','quickattack','ragefist','rapidspin','return','rockblast','ruination','saltcure','scorchingsands','seismictoss','shadowclaw','shadowsneak','sizzlyslide','stoneaxe','storedpower','stormthrow','suckerpunch','superfang','surgingstrikes','tachyoncutter','tailslap','thunderclap','tripleaxel','tripledive','twinbeam','uturn','vacuumwave','veeveevolley','voltswitch','watershuriken','weatherball'];BattleMoveSearch.BAD_STRONG_MOVES=['belch','burnup','crushclaw','dragonrush','dreameater','eggbomb','firepledge','flyingpress','futuresight','grasspledge','hyperbeam','hyperfang','hyperspacehole','jawlock','landswrath','megakick','megapunch','mistyexplosion','muddywater','nightdaze','pollenpuff','rockclimb','selfdestruct','shelltrap','skyuppercut','slam','strength','submission','synchronoise','takedown','thrash','uproar','waterpledge'];BattleMoveSearch.GOOD_DOUBLES_MOVES=['allyswitch','bulldoze','coaching','electroweb','faketears','fling','followme','healpulse','helpinghand','junglehealing','lifedew','lunarblessing','muddywater','pollenpuff','psychup','ragepowder','safeguard','skillswap','snipeshot','wideguard','decorate','snarl'];var


BattleCategorySearch=function(_BattleTypedSearch7){function BattleCategorySearch(){return _BattleTypedSearch7.apply(this,arguments)||this;}_inheritsLoose(BattleCategorySearch,_BattleTypedSearch7);var _proto8=BattleCategorySearch.prototype;_proto8.
getTable=function getTable(){return{physical:1,special:1,status:1};};_proto8.
getDefaultResults=function getDefaultResults(reverseSort){
var results=[
['category','physical'],
['category','special'],
['category','status']];

if(reverseSort)results.reverse();
return results;
};_proto8.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto8.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto8.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleCategorySearch;}(BattleTypedSearch);var


BattleGuardActionSearch=function(_BattleTypedSearch8){function BattleGuardActionSearch(){return _BattleTypedSearch8.apply(this,arguments)||this;}_inheritsLoose(BattleGuardActionSearch,_BattleTypedSearch8);var _proto9=BattleGuardActionSearch.prototype;_proto9.
getTable=function getTable(){return BattleMovedex;};_proto9.
getDefaultResults=function getDefaultResults(reverseSort){
var results=[];
var seen=new Set();for(var _i99=0,_this$dex$moves$all2=
this.dex.moves.all();_i99<_this$dex$moves$all2.length;_i99++){var move=_this$dex$moves$all2[_i99];
if(move.guardActionCD===undefined||seen.has(move.id))continue;
seen.add(move.id);
results.push(['guardaction',move.id]);
}
results.sort(function(a,b){return a[1].localeCompare(b[1]);});
if(reverseSort)results.reverse();
return results;
};_proto9.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto9.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto9.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleGuardActionSearch;}(BattleTypedSearch);var


BattleTierSearch=function(_BattleTypedSearch9){function BattleTierSearch(){return _BattleTypedSearch9.apply(this,arguments)||this;}_inheritsLoose(BattleTierSearch,_BattleTypedSearch9);var _proto10=BattleTierSearch.prototype;_proto10.
getTable=function getTable(){return window.BattleTeambuilderTable;};_proto10.
getDefaultResults=function getDefaultResults(reverseSort){
var seen={};
var results=[];
for(var id in window.BattlePokedex){
var species=this.dex.species.get(id);
var tier=this.getTier(species);
if(!tier||seen[tier])continue;
seen[tier]=1;
results.push(['tier',tier]);
}
results.sort(function(a,b){return a[1].localeCompare(b[1]);});
if(reverseSort)results.reverse();
return results;
};_proto10.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto10.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto10.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleTierSearch;}(BattleTypedSearch);var


BattleFlagSearch=function(_BattleTypedSearch10){function BattleFlagSearch(){return _BattleTypedSearch10.apply(this,arguments)||this;}_inheritsLoose(BattleFlagSearch,_BattleTypedSearch10);var _proto11=BattleFlagSearch.prototype;_proto11.






getTable=function getTable(){return BattleFlags;};_proto11.
getDefaultResults=function getDefaultResults(reverseSort){
var seen={};
var results=[];for(var _i101=0,_this$dex$moves$all4=
this.dex.moves.all();_i101<_this$dex$moves$all4.length;_i101++){var move=_this$dex$moves$all4[_i101];
if(!move.flags)continue;
for(var flagId in move.flags){
if(!move.flags[flagId])continue;
if(BattleFlagSearch.HIDDEN_FLAGS.has(flagId))continue;
if(seen[flagId])continue;
seen[flagId]=1;
results.push(['flag',flagId]);
}
}
results.sort(function(a,b){return a[1].localeCompare(b[1]);});
if(reverseSort)results.reverse();
return results;
};_proto11.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto11.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto11.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleFlagSearch;}(BattleTypedSearch);BattleFlagSearch.HIDDEN_FLAGS=new Set(['allyanim','bypasssub','cantusetwice','charge','defrost','distance','failcopycat','failencore','failinstruct','failmefirst','failmimic','futuremove','gravity','infusible','metronome','mirror','mustpressure','noassist','noparentalbond','nonsky','nosketch','nosleeptalk','pledgecombo','protect','recharge','reflectable','snatch']);var


BattleTagSearch=function(_BattleTypedSearch11){function BattleTagSearch(){return _BattleTypedSearch11.apply(this,arguments)||this;}_inheritsLoose(BattleTagSearch,_BattleTypedSearch11);var _proto12=BattleTagSearch.prototype;_proto12.
getTable=function getTable(){return BattleTags;};_proto12.
getDefaultResults=function getDefaultResults(reverseSort){
var seen={};
var results=[];
for(var id in BattlePokedex){
var tags=BattlePokedex[id].tags;
if(!tags)continue;for(var _i103=0;_i103<
tags.length;_i103++){var tag=tags[_i103];
var tagId=toID(tag);
if(seen[tagId])continue;
seen[tagId]=1;
results.push(['tag',tagId]);
}
}
results.sort(function(a,b){return a[1].localeCompare(b[1]);});
if(reverseSort)results.reverse();
return results;
};_proto12.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto12.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto12.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleTagSearch;}(BattleTypedSearch);var


BattleTypeSearch=function(_BattleTypedSearch12){function BattleTypeSearch(){return _BattleTypedSearch12.apply(this,arguments)||this;}_inheritsLoose(BattleTypeSearch,_BattleTypedSearch12);var _proto13=BattleTypeSearch.prototype;_proto13.
getTable=function getTable(){return window.BattleTypeChart;};_proto13.
getDefaultResults=function getDefaultResults(reverseSort){
var results=[];
for(var id in window.BattleTypeChart){results.push(['type',id]);}
if(reverseSort)results.reverse();
return results;
};_proto13.
getBaseResults=function getBaseResults(){return this.getDefaultResults();};_proto13.
filter=function filter(row,filters){throw new Error("invalid filter");};_proto13.
sort=function sort(results,sortCol,reverseSort){throw new Error("invalid sortcol");};return BattleTypeSearch;}(BattleTypedSearch);
//# sourceMappingURL=battle-dex-search.js.map