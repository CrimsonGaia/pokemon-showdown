"use strict";function _inheritsLoose(t,o){t.prototype=Object.create(o.prototype),t.prototype.constructor=t,_setPrototypeOf(t,o);}function _setPrototypeOf(t,e){return _setPrototypeOf=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(t,e){return t.__proto__=e,t;},_setPrototypeOf(t,e);}/**
 * Pokemon Showdown Battle Animations
 * There are the specific resource files and scripts for misc animations
 * Licensing note: PS's client has complicated licensing:
 * - The client as a whole is AGPLv3
 * - The battle replay/animation engine (battle-*.ts) by itself is MIT
 * @author Guangcong Luo <guangcongluo@gmail.com>
 * @license MIT
 */











var FAR_SIDE_POKEMON_SCALE=0.75;
















function dustRand(min,max){return min+Math.random()*(max-min);}
function dustDriftOffset(distance){
var phi=(Math.random()+Math.random()-1)*150;
var rad=phi*Math.PI/180;
return{dx:Math.sin(rad)*distance,dy:-Math.cos(rad)*distance};
}





function arcRotation(){
var base=Math.random()<0.5?0:180;
var sign=Math.random()<0.5?-1:1;
var tilt=18+(Math.random()+Math.random())*31;
return base+sign*tilt;
}


function dustBandPos(i,count,power){
var t0=Math.pow(i/count,power)*95;
var t1=Math.pow((i+1)/count,power)*95;
return t0+dustRand(0,Math.max(1,t1-t0));
}
function buildDustWisps(count,cls,sizeMin,sizeMax,distMin,distMax,durMin,durMax){var leftPower=arguments.length>8&&arguments[8]!==undefined?arguments[8]:1;
var html='';
for(var i=0;i<count;i++){
var size=dustRand(sizeMin,sizeMax);
var _dustDriftOffset=dustDriftOffset(dustRand(distMin,distMax)),dx=_dustDriftOffset.dx,dy=_dustDriftOffset.dy;
var left=dustBandPos(i,count,leftPower);
html+="<span class=\"dustwisp "+cls+"\" style=\"left:"+left.toFixed(1)+"%;top:"+dustRand(8,72).toFixed(1)+"%;"+("width:"+
size.toFixed(1)+"px;height:"+size.toFixed(1)+"px;background-image:url("+Dex.fxPrefix+"wisp.png);")+("--dx:"+
dx.toFixed(1)+"px;--dy:"+dy.toFixed(1)+"px;")+("animation-duration:"+
dustRand(durMin,durMax).toFixed(2)+"s;animation-delay:"+dustRand(0,3).toFixed(2)+"s;\"></span>");
}
return html;
}

function buildEdgeWisps(count,cls,sizeMin,sizeMax,distMin,distMax,durMin,durMax){
var html='';
for(var i=0;i<count;i++){
var perim=(i+Math.random()*0.6)/count*4;
var left=void 0,top=void 0,nx=void 0,ny=void 0;
if(perim<1){left=perim*96+2;top=2;nx=0;ny=-1;}else
if(perim<2){left=98;top=(perim-1)*96+2;nx=1;ny=0;}else
if(perim<3){left=98-(perim-2)*96;top=98;nx=0;ny=1;}else
{left=2;top=98-(perim-3)*96;nx=-1;ny=0;}
var size=dustRand(sizeMin,sizeMax);
var dist=dustRand(distMin,distMax);
var jitter=dustRand(-0.4,0.4)*dist;
var dx=nx*dist+(nx===0?jitter:0);
var dy=ny*dist+(ny===0?jitter:0);
html+="<span class=\"dustwisp "+cls+"\" style=\"left:"+left.toFixed(1)+"%;top:"+top.toFixed(1)+"%;"+("width:"+
size.toFixed(1)+"px;height:"+size.toFixed(1)+"px;background-image:url("+Dex.fxPrefix+"wisp.png);")+("--dx:"+
dx.toFixed(1)+"px;--dy:"+dy.toFixed(1)+"px;")+("animation-duration:"+
dustRand(durMin,durMax).toFixed(2)+"s;animation-delay:"+dustRand(0,3).toFixed(2)+"s;\"></span>");
}
return html;
}



var OVERDRIVE_HORIZON_Y=140;






var OVERDRIVE_TAIL_POS=

{
reshiram:{gen5:{front:[0.70,0.66],back:[0.28,0.75]},ani:{front:[0.64,0.66],back:[0.37,0.67]}},
zekrom:{gen5:{front:[0.75,0.57],back:[0.42,0.75]},ani:{front:[0.66,0.70],back:[0.44,0.63]}},
kyuremwhite:{gen5:{front:[0.70,0.66],back:[0.35,0.72]},ani:{front:[0.58,0.76],back:[0.53,0.62]}},
kyuremblack:{gen5:{front:[0.80,0.62],back:[0.25,0.75]},ani:{front:[0.73,0.68],back:[0.40,0.66]}}
};

function overdriveSpriteSet(url){
if(/\/gen5(ani)?(-back)?(-shiny)?\//.test(url))return'gen5';
if(/\/ani(-back)?(-shiny)?\//.test(url))return'ani';
return null;
}

function overdriveTailPos(url,isFrontSprite){
var set=overdriveSpriteSet(url);
var species=OVERDRIVE_TAIL_POS[toID(url.split('/').pop().replace(/\.\w+$/,''))];
if(!set||!species)return null;
var _species$set=species[set][isFrontSprite?'front':'back'],x=_species$set[0],y=_species$set[1];
return{x:x,y:y};
}
function buildOverdriveHeatWaves(source){
var ringCount=3;
var duration=10;
var html="<span class=\"overdrive-heatcore\" style=\"left:"+source.x.toFixed(1)+"px;top:"+source.y.toFixed(1)+"px;\"></span>";
for(var i=0;i<ringCount;i++){
html+="<span class=\"overdrive-heatwave\" style=\"left:"+source.ringX.toFixed(1)+"px;top:"+source.ringY.toFixed(1)+"px;"+("animation-duration:"+
duration+"s;animation-delay:"+(-duration*i/ringCount).toFixed(2)+"s;\"></span>");
}
return html;
}
function buildDustGlints(count){var topMin=arguments.length>1&&arguments[1]!==undefined?arguments[1]:5;var topMax=arguments.length>2&&arguments[2]!==undefined?arguments[2]:85;
var html='';
for(var i=0;i<count;i++){
var size=dustRand(3,4);
var left=dustBandPos(i,count,1);
html+="<span class=\"dustglint\" style=\"left:"+left.toFixed(1)+"%;top:"+dustRand(topMin,topMax).toFixed(1)+"%;"+("width:"+
size.toFixed(1)+"px;height:"+size.toFixed(1)+"px;")+("animation-duration:"+
dustRand(1.6,2.4).toFixed(2)+"s;animation-delay:"+dustRand(0,3).toFixed(2)+"s;\"></span>");
}
return html;
}



function midpointDisplace(x1,y1,x2,y2,iterations,jitter){
var points=[{x:x1,y:y1},{x:x2,y:y2}];
for(var iter=0;iter<iterations;iter++){
var amount=jitter*Math.pow(0.55,iter);
var next=[points[0]];
for(var i=0;i<points.length-1;i++){
var a=points[i];
var b=points[i+1];
var dx=b.x-a.x;
var dy=b.y-a.y;
var len=Math.hypot(dx,dy)||1;
var offset=(Math.random()*2-1)*amount;
next.push({x:(a.x+b.x)/2-dy/len*offset,y:(a.y+b.y)/2+dx/len*offset});
next.push(b);
}
points=next;
}
return points;
}
function boltPathData(points){
var d="M"+points[0].x.toFixed(2)+","+points[0].y.toFixed(2);
var length=0;
for(var i=1;i<points.length;i++){
d+=" L"+points[i].x.toFixed(2)+","+points[i].y.toFixed(2);
length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
}
return{d:d,length:length};
}






function buildOverdriveArcs(
count,cluster)




{var pullRange=arguments.length>2&&arguments[2]!==undefined?arguments[2]:[0.35,0.75];var topRange=arguments.length>3&&arguments[3]!==undefined?arguments[3]:[10,80];
var html='';
for(var i=0;i<count;i++){var _cluster$x,_cluster$y;
var size=dustRand(14,24);
var deg=arcRotation();

var pull=cluster?dustRand(pullRange[0],pullRange[1]):0;
var fieldX=dustBandPos(i,count,1)*6.4;
var fieldY=dustRand(topRange[0],topRange[1])*3.6;
var left=(fieldX+(((_cluster$x=cluster==null?void 0:cluster.x)!=null?_cluster$x:fieldX)-fieldX)*pull)/6.4;
var top=(fieldY+(((_cluster$y=cluster==null?void 0:cluster.y)!=null?_cluster$y:fieldY)-fieldY)*pull)/3.6;
var duration=dustRand(1.75,3.25);
var delay=dustRand(0,4);


var spanFrac=dustRand(0.75,3);
var y1=dustRand(0,16*(1-spanFrac));
var y2=y1+16*spanFrac;
var points=midpointDisplace(5+dustRand(-1,1),y1,5+dustRand(-1.5,1.5),y2,2,dustRand(2.6,3.8)*spanFrac);
var bolt=boltPathData(points);
var fork='';
if(Math.random()<0.35){
var from=points[1+Math.floor(Math.random()*(points.length-2))];
var angle=Math.random()*Math.PI*2;
var forkLen=dustRand(3,6);
var forkPoints=midpointDisplace(
from.x,from.y,from.x+Math.cos(angle)*forkLen,from.y+Math.sin(angle)*forkLen*0.6,2,1.3
);
var forkPath=boltPathData(forkPoints);
fork="<path class=\"overdrive-arc-fork\" d=\""+forkPath.d+"\" style=\"--len:"+forkPath.length.toFixed(1)+";"+("animation-duration:"+
duration.toFixed(2)+"s;animation-delay:"+(delay+duration*0.03).toFixed(2)+"s;\" />");
}
html+="<svg class=\"overdrive-arc\" viewBox=\"0 0 10 16\" style=\"left:"+left.toFixed(1)+"%;top:"+top.toFixed(1)+"%;"+("width:"+
size.toFixed(1)+"px;height:"+(size*1.6).toFixed(1)+"px;--rot:"+deg.toFixed(1)+"deg;\">")+("<path class=\"overdrive-arc-bolt\" d=\""+
bolt.d+"\" style=\"--len:"+bolt.length.toFixed(1)+";")+("animation-duration:"+
duration.toFixed(2)+"s;animation-delay:"+delay.toFixed(2)+"s;\" />"+fork+"</svg>");
}
return html;
}
function buildMagnetRiseParticles(count,riseMin,riseMax){
var centerLeft=50,centerTop=84,radiusX=40,radiusY=15;
var streaks='';
var sparks='';
for(var i=0;i<count;i++){
var angle=i/count*2*Math.PI+dustRand(-0.25,0.25);
var jitter=dustRand(0.85,1.05);
var left=centerLeft+Math.cos(angle)*radiusX*jitter;
var top=centerTop+Math.sin(angle)*radiusY*jitter;
var rise=dustRand(riseMin,riseMax);
var height=dustRand(10,16);
var duration=dustRand(0.7,1.1);
var delay=dustRand(0,1.5);
streaks+="<span class=\"magnetrise-streak\" style=\"left:"+left.toFixed(1)+"%;top:"+top.toFixed(1)+"%;height:"+height.toFixed(1)+"px;"+("--rise:"+
rise.toFixed(1)+"px;animation-duration:"+duration.toFixed(2)+"s;animation-delay:"+delay.toFixed(2)+"s;\"></span>");
sparks+="<span class=\"magnetrise-spark\" style=\"left:"+left.toFixed(1)+"%;top:"+top.toFixed(1)+"%;"+("animation-duration:"+
duration.toFixed(2)+"s;animation-delay:"+delay.toFixed(2)+"s;\"></span>");
}
return streaks+sparks;
}



var BattleBGMTracks=[
{id:'dpp-trainer',name:'DPP Trainer',url:'audio/dpp-trainer.mp3',loopstart:13440,loopend:96959},
{id:'dpp-barry',name:'DPP Barry',url:'audio/dpp-barry.mp3',loopstart:13888,loopend:66352},
{id:'hgss-johto-trainer',name:'HGSS Johto Trainer',url:'audio/hgss-johto-trainer.mp3',loopstart:23731,loopend:125086},
{id:'hgss-kanto-trainer',name:'HGSS Kanto Trainer',url:'audio/hgss-kanto-trainer.mp3',loopstart:13003,loopend:94656},
{id:'bw-trainer',name:'BW Trainer',url:'audio/bw-trainer.mp3',loopstart:14629,loopend:110109},
{id:'bw-rival',name:'BW Rival',url:'audio/bw-rival.mp3',loopstart:19180,loopend:57373},
{id:'bw-subway-trainer',name:'BW Subway Trainer',url:'audio/bw-subway-trainer.mp3',loopstart:15503,loopend:110984},
{id:'bw2-kanto-gym-leader',name:'BW2 Kanto Gym Leader',url:'audio/bw2-kanto-gym-leader.mp3',loopstart:14626,loopend:58986},
{id:'bw2-rival',name:'BW2 Rival',url:'audio/bw2-rival.mp3',loopstart:7152,loopend:68708},
{id:'xy-trainer',name:'XY Trainer',url:'audio/xy-trainer.mp3',loopstart:7802,loopend:82469},
{id:'xy-rival',name:'XY Rival',url:'audio/xy-rival.mp3',loopstart:7802,loopend:58634},
{id:'oras-trainer',name:'ORAS Trainer',url:'audio/oras-trainer.mp3',loopstart:13579,loopend:91548},
{id:'oras-rival',name:'ORAS Rival',url:'audio/oras-rival.mp3',loopstart:14303,loopend:69149},
{id:'sm-trainer',name:'SM Trainer',url:'audio/sm-trainer.mp3',loopstart:8323,loopend:89230},
{id:'sm-hau',name:'SM Hau',url:'audio/sm-hau.mp3',loopstart:11389,loopend:62158}];


var NECROZMA_ULTRA_BGM_NUM=20;

var WAITING_BGM_NUM=21;

var BGM_FADE_OUT_MS=3000;
var BGM_FADE_IN_DELAY_MS=1500;
var BGM_FADE_IN_MS=3000;var

BattleScene=function(){














































































function BattleScene(battle,$frame,$logFrame){var _this=this;this.battle=void 0;this.animating=true;this.acceleration=1;this.gen=7;this.mod='';this.activeCount=1;this.numericId=0;this.$frame=void 0;this.$battle=null;this.$options=null;this.log=void 0;this.$terrain=null;this.$weather=null;this.$psychicWisps=null;this.$mistyWisps=null;this.$overdriveFilter=null;this.$shadowShieldFilter=null;this.$overdriveFx=null;this.$overdriveFxBack=null;this.$overdriveHaze=null;this.$overdriveGround=null;this.$bgEffect=null;this.$bg=null;this.$sprite=null;this.$sprites=[null,null];this.$spritesFront=[null,null];this.$stat=null;this.$fx=null;this.$leftbar=null;this.$rightbar=null;this.$battleteambar=null;this.$turn=null;this.$messagebar=null;this.$messagebarP1=null;this.$messagebarP2=null;this.$messagebars=null;this.$delay=null;this.$hiddenMessage=null;this.$tooltips=null;this.tooltips=void 0;this.sideConditions=[{},{}];this.preloadDone=0;this.preloadNeeded=0;this.bgm=null;this.backdropImage='';this.bgmNum=0;this.preNecrozmaBgmNum=null;this.musicElapsedMs=0;this.musicPlayingSince=null;this.bgmStartedAt={};this.preWaitBgmNum=null;this.waitingBgmTrack=null;this.lastRolledBgmNum=null;this.preloadCache={};this.messagebarOpen=false;this.teamItemsMessageIndex=0;this.customControls=false;this.interruptionCount=1;this.curWeather='';this.curTerrain='';this.curTerrainBoosted=false;this.teamBarRefreshScheduled=false;this.teamBarPoolOrder={p1:null,p2:null};this.timeOffset=0;this.pokemonTimeOffset=0;this.minDelay=0;this.activeAnimations=$();this.


























































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































overdriveShown=false;this.battle=battle;this.mod=battle.dex.modid||'';$frame.addClass('battle');this.$frame=$frame;this.log=new BattleLog($logFrame[0],this);{var _logAny$add,_logAny$addDiv;var logAny=this.log;var origAdd=(_logAny$add=logAny.add)==null?void 0:_logAny$add.bind(this.log);if(origAdd){logAny.add=function(){var ret=origAdd.apply(void 0,arguments);Promise.resolve().then(function(){return _this.updateTeamBar();});return ret;};}var origAddDiv=(_logAny$addDiv=logAny.addDiv)==null?void 0:_logAny$addDiv.bind(this.log);if(origAddDiv){logAny.addDiv=function(){var ret=origAddDiv.apply(void 0,arguments);_this.scheduleTeamBarRefresh();return ret;};}}this.log.battleParser.pokemonName=function(pokemonId){if(!pokemonId)return'';if(battle.ignoreNicks||battle.ignoreOpponent){var pokemon=battle.getPokemon(pokemonId);if(pokemon)return pokemon.speciesForme;}if(!pokemonId.startsWith('p'))return'???pokemon:'+pokemonId+'???';if(pokemonId.charAt(3)===':')return BattleTextParser.escapeReplace(pokemonId.slice(4).trim());else if(pokemonId.charAt(2)===':')return BattleTextParser.escapeReplace(pokemonId.slice(3).trim());return'???pokemon:'+pokemonId+'???';};var numericId=0;if(battle.id){numericId=parseInt(battle.id.slice(battle.id.lastIndexOf('-')+1),10);if(this.battle.id.includes('digimon'))this.mod='digimon';}if(!numericId){numericId=Math.floor(Math.random()*1000000);}this.numericId=numericId;this.tooltips=new BattleTooltips(battle);this.tooltips.listen($frame[0]);this.preloadEffects();}var _proto=BattleScene.prototype;_proto.reset=function reset(){this.updateGen();if(this.$options){this.log.reset();}else{this.$options=$('<div class="battle-options"></div>');$(this.log.elem).prepend(this.$options);}this.$frame.empty();this.$battleteambar=$('<div class="battleteambar" role="complementary" aria-label="Team Preview"></div>');this.$battle=$('<div class="innerbattle"></div>');this.$frame.append(this.$battleteambar);this.$frame.append(this.$battle);this.$bg=$('<div class="backdrop" style="background-image:url('+Dex.resourcePrefix+this.backdropImage+');display:block;opacity:0.8"></div>');this.$terrain=$('<div class="weather terrainbox"></div>');this.$weather=$('<div class="weather weatherbox"></div>');this.$psychicWisps=$('<div class="psychicwisps">'+'<i class="wisp"></i>'.repeat(14)+'</div>');this.$mistyWisps=$('<div class="mistywisps">'+'<i class="cloud"></i>'.repeat(32)+'</div>');this.$overdriveFilter=$('<svg style="position:absolute;width:0;height:0" aria-hidden="true">'+'<filter id="overdrive-air-distortion" x="-20%" y="-20%" width="140%" height="140%">'+'<feTurbulence type="fractalNoise" baseFrequency="0.007 0.026" numOctaves="2" seed="11" result="overdrive-air-noise">'+'<animate attributeName="baseFrequency" dur="6s" values="0.006 0.022;0.010 0.030;0.006 0.022" repeatCount="indefinite" />'+'</feTurbulence>'+'<feDisplacementMap in="SourceGraphic" in2="overdrive-air-noise" scale="4.76" xChannelSelector="R" yChannelSelector="G" />'+'</filter>'+'</svg>');this.$shadowShieldFilter=$('<svg style="position:absolute;width:0;height:0" aria-hidden="true">'+'<filter id="shadowshield-distortion" x="-15%" y="-15%" width="130%" height="130%">'+'<feTurbulence type="fractalNoise" baseFrequency="0.06 0.09" numOctaves="2" seed="7" result="shadowshield-noise">'+'<animate attributeName="baseFrequency" dur="2.4s" values="0.05 0.08;0.08 0.11;0.05 0.08" repeatCount="indefinite" />'+'</feTurbulence>'+'<feDisplacementMap in="SourceGraphic" in2="shadowshield-noise" scale="4.8" xChannelSelector="R" yChannelSelector="G" />'+'</filter>'+'</svg>');this.$overdriveFx=$('<div class="overdrivefx"></div>');this.$overdriveFxBack=$('<div class="overdrivefx"></div>');this.$overdriveHaze=$('<div class="overdrivehaze"></div>');this.$overdriveGround=$('<div class="overdriveground"></div>');this.overdriveShown=false;this.$bgEffect=$('<div></div>');this.$sprite=$('<div></div>');this.$sprites=[$('<div></div>'),$('<div></div>')];this.$spritesFront=[$('<div></div>'),$('<div></div>')];this.sideConditions=[{},{}];this.$sprite.append(this.$sprites[1]);this.$sprite.append(this.$spritesFront[1]);this.$sprite.append(this.$spritesFront[0]);this.$sprite.append(this.$sprites[0]);this.$stat=$('<div role="complementary" aria-label="Active Pokemon"></div>');this.$fx=$('<div></div>');var hideSidebars=!this.battle.tier||this.isISLFormat();var sidebarDisplay=hideSidebars?'none':'';this.$leftbar=$('<div class="leftbar" role="complementary" aria-label="Your Team"></div>').css('display',sidebarDisplay);this.$rightbar=$('<div class="rightbar" role="complementary" aria-label="Opponent\'s Team"></div>').css('display',sidebarDisplay);this.$turn=$('<div></div>');this.$messagebar=$('<div class="messagebar message"></div>');this.$messagebarP1=$('<div class="messagebar message messagebar-p1"></div>');this.$messagebarP2=$('<div class="messagebar message messagebar-p2"></div>');this.$messagebars=this.$messagebar.add(this.$messagebarP1).add(this.$messagebarP2);this.$delay=$('<div></div>');this.$hiddenMessage=$('<div class="message" style="position:absolute;display:block;visibility:hidden"></div>');this.$tooltips=$('<div class="tooltips"></div>');this.$battle.append(this.$bg);this.$battle.append(this.$terrain);this.$battle.append(this.$psychicWisps);this.$battle.append(this.$mistyWisps);this.$battle.append(this.$overdriveFilter);this.$battle.append(this.$shadowShieldFilter);this.$battle.append(this.$bgEffect);this.$battle.append(this.$overdriveGround);this.$battle.append(this.$overdriveFxBack);this.$battle.append(this.$sprite);this.$battle.append(this.$overdriveHaze);this.$battle.append(this.$weather);this.$battle.append(this.$stat);this.$battle.append(this.$fx);this.$battle.append(this.$overdriveFx);this.$battle.append(this.$leftbar);this.$battle.append(this.$rightbar);this.$battle.append(this.$turn);this.$battle.append(this.$messagebars);this.$battle.append(this.$delay);this.$battle.append(this.$hiddenMessage);this.$battle.append(this.$tooltips);if(!this.animating){this.$battle.append('<div class="seeking"><strong>seeking...</strong></div>');}this.messagebarOpen=false;this.teamItemsMessageIndex=0;this.timeOffset=0;this.pokemonTimeOffset=0;this.curTerrain='';this.curTerrainBoosted=false;this.curWeather='';this.log.battleParser.perspective=this.battle.mySide.sideid;this.resetSides(true);};_proto.animationOff=function animationOff(){this.$battle.append('<div class="seeking"><strong>seeking...</strong></div>');this.$frame.find('div.playbutton').remove();this.stopAnimation();this.animating=false;this.$messagebars.empty().css({display:'none',opacity:0,height:0});};_proto.stopAnimation=function stopAnimation(){this.interruptionCount++;this.$battle.find(':animated').finish();this.$fx.empty();};_proto.animationOn=function animationOn(){if(this.animating)return;$.fx.off=false;this.animating=true;this.$battle.find('.seeking').remove();this.updateSidebars();for(var _i3=0,_this$battle$sides2=this.battle.sides;_i3<_this$battle$sides2.length;_i3++){var side=_this$battle$sides2[_i3];for(var _i5=0,_side$pokemon2=side.pokemon;_i5<_side$pokemon2.length;_i5++){var pokemon=_side$pokemon2[_i5];pokemon.sprite.reset(pokemon);}}this.updateWeather(true);this.resetTurn();this.resetSideConditions();};_proto.pause=function pause(){var _this2=this;this.stopAnimation();this.updateBgm();if(!this.battle.started){this.$frame.append('<div class="playbutton"><button name="play" class="button"><i class="fa fa-play" aria-hidden="true"></i> Play</button><br /><br /><button name="play-muted" class="startsoundchooser button" style="font-size:10pt">Play (sound off)</button></div>');this.$frame.find('div.playbutton button[name=play-muted]').click(function(){_this2.setMute(true);_this2.battle.play();});}this.$frame.find('div.playbutton button[name=play]').click(function(){return _this2.battle.play();});};_proto.resume=function resume(){this.$frame.find('div.playbutton').remove();this.updateBgm();};_proto.setMute=function setMute(muted){BattleSound.setMute(muted);};_proto.wait=function wait(time){if(!this.animating)return;this.timeOffset+=time;};_proto.addSprite=function addSprite(sprite){if(sprite.$el)this.$sprites[+sprite.isFrontSprite].append(sprite.$el);};_proto.showEffect=function showEffect(effect,start,end,transition,after,additionalCss){if(typeof effect==='string')effect=BattleEffects[effect];var $effect=$("<img src=\""+effect.url+"\" style=\"display:block;position:absolute\" />");this.$fx.append($effect);if(additionalCss)$effect.css(additionalCss);$effect=this.$fx.children().last();return this.animateEffect($effect,effect,start,end,transition,after);};_proto.animateEffect=function animateEffect($effect,effect,start,end,transition,after,additionalCss){if(typeof effect==='string')effect=BattleEffects[effect];if(!start.time)start.time=0;if(!end.time)end.time=start.time+500;start.time+=this.timeOffset;end.time+=this.timeOffset;if(!end.scale&&end.scale!==0&&start.scale)end.scale=start.scale;if(!end.xscale&&end.xscale!==0&&start.xscale)end.xscale=start.xscale;if(!end.yscale&&end.yscale!==0&&start.yscale)end.yscale=start.yscale;end=Object.assign({},start,end);var startpos=this.pos(start,effect);var endpos=this.posT(end,effect,transition,start);if(start.time){$effect.css(Object.assign({},startpos,{opacity:0}));$effect.delay(start.time).animate({opacity:startpos.opacity},1);}else if($effect.queue().length){$effect.animate(startpos,0);}else{$effect.css(startpos);}$effect.animate(endpos,end.time-start.time);if(after==='fade'){$effect.animate({opacity:0},100);}if(after==='explode'){if(end.scale)end.scale*=3;if(end.xscale)end.xscale*=3;if(end.yscale)end.yscale*=3;end.opacity=0;var endendpos=this.pos(end,effect);$effect.animate(endendpos,200);}this.waitFor($effect);return $effect;};_proto.backgroundEffect=function backgroundEffect(bg,duration){var opacity=arguments.length>2&&arguments[2]!==undefined?arguments[2]:1;var delay=arguments.length>3&&arguments[3]!==undefined?arguments[3]:0;var $effect=$('<div class="background"></div>');$effect.css({background:bg,display:'block',opacity:0});this.$bgEffect.append($effect);$effect.delay(delay).animate({opacity:opacity},250).delay(duration-250);$effect.animate({opacity:0},250);};_proto.pos=function pos(loc,obj){loc=Object.assign({x:0,y:0,z:0,scale:1,opacity:1},loc);if(!loc.xscale&&loc.xscale!==0)loc.xscale=loc.scale;if(!loc.yscale&&loc.yscale!==0)loc.yscale=loc.scale;var left=210;var top=245;var scale=obj.gen===5?2.0-loc.z/200:1.5-0.5*(loc.z/200);if(scale<0.1)scale=0.1;left+=(410-190)*(loc.z/200);top+=(135-245)*(loc.z/200);left+=Math.floor(loc.x*scale);top-=Math.floor(loc.y*scale);var width=Math.floor(obj.w*scale*loc.xscale);var height=Math.floor(obj.h*scale*loc.yscale);var hoffset=Math.floor((obj.h-(obj.y||0)*2)*scale*loc.yscale);left-=Math.floor(width/2);top-=Math.floor(hoffset/2);var pos={left:left,top:top,width:width,height:height,opacity:loc.opacity};if(loc.display)pos.display=loc.display;return pos;};_proto.posT=function posT(loc,obj,transition,oldLoc){var pos=this.pos(loc,obj);var oldPos=oldLoc?this.pos(oldLoc,obj):null;var transitionMap={left:'linear',top:'linear',width:'linear',height:'linear',opacity:'linear'};if(transition==='ballistic'){transitionMap.top=pos.top<oldPos.top?'ballisticUp':'ballisticDown';}if(transition==='ballisticUnder'){transitionMap.top=pos.top<oldPos.top?'ballisticDown':'ballisticUp';}if(transition==='ballistic2'){transitionMap.top=pos.top<oldPos.top?'quadUp':'quadDown';}if(transition==='ballistic2Back'){transitionMap.top=loc.z>0?'quadUp':'quadDown';}if(transition==='ballistic2Under'){transitionMap.top=pos.top<oldPos.top?'quadDown':'quadUp';}if(transition==='swing'){transitionMap.left='swing';transitionMap.top='swing';transitionMap.width='swing';transitionMap.height='swing';}if(transition==='accel'){transitionMap.left='quadDown';transitionMap.top='quadDown';transitionMap.width='quadDown';transitionMap.height='quadDown';}if(transition==='decel'){transitionMap.left='quadUp';transitionMap.top='quadUp';transitionMap.width='quadUp';transitionMap.height='quadUp';}return{left:[pos.left,transitionMap.left],top:[pos.top,transitionMap.top],width:[pos.width,transitionMap.width],height:[pos.height,transitionMap.height],opacity:[pos.opacity,transitionMap.opacity]};};_proto.waitFor=function waitFor(elem){this.activeAnimations=this.activeAnimations.add(elem);};_proto.startAnimations=function startAnimations(){this.$fx.empty();this.activeAnimations=$();this.timeOffset=0;this.minDelay=0;};_proto.finishAnimations=function finishAnimations(){if(this.minDelay||this.timeOffset){this.$delay.delay(Math.max(this.minDelay,this.timeOffset));this.activeAnimations=this.activeAnimations.add(this.$delay);}if(!this.activeAnimations.length)return undefined;return this.activeAnimations.promise();};_proto.preemptCatchup=function preemptCatchup(){this.log.preemptCatchup();};_proto.getMessagebar=function getMessagebar(message){var _this$battle$sides$,_this$battle$sides$2;if(!/\bteam items:/i.test(message))return this.$messagebar;var p2Name=(_this$battle$sides$=this.battle.sides[1])==null?void 0:_this$battle$sides$.name;var p1Name=(_this$battle$sides$2=this.battle.sides[0])==null?void 0:_this$battle$sides$2.name;var p1Matches=!!p1Name&&(message.includes(p1Name)||message.includes(BattleLog.escapeHTML(p1Name)));var p2Matches=!!p2Name&&(message.includes(p2Name)||message.includes(BattleLog.escapeHTML(p2Name)));if(p1Matches&&p2Matches){if(p1Name&&p2Name&&p1Name.length!==p2Name.length){return p1Name.length>p2Name.length?this.$messagebarP1:this.$messagebarP2;}return this.teamItemsMessageIndex++%2===0?this.$messagebarP1:this.$messagebarP2;}if(p1Matches)return this.$messagebarP1;if(p2Matches)return this.$messagebarP2;return this.$messagebar;};_proto.message=function message(_message){var _this3=this;var $messagebar=this.getMessagebar(_message);if(!this.messagebarOpen){this.log.addSpacer();if(this.animating){this.$messagebars.empty().css({display:'none',opacity:0,height:0});$messagebar.css({display:'block',opacity:0,height:'auto'});$messagebar.animate({opacity:1},this.battle.messageFadeTime/this.acceleration);}}else if(this.animating&&$messagebar.css('display')==='none'){$messagebar.css({display:'block',opacity:0,height:'auto'});$messagebar.animate({opacity:1},this.battle.messageFadeTime/this.acceleration);}if(this.battle.hardcoreMode&&_message.startsWith('<small>(')){_message='';}if(_message&&this.animating){this.$hiddenMessage.append('<p></p>');var $message=this.$hiddenMessage.children().last();$message.html(_message);$message.css({display:'block',opacity:0});$message.animate({height:'hide'},1,function(){$message.appendTo($messagebar);$message.animate({height:'show','padding-bottom':4,opacity:1},_this3.battle.messageFadeTime/_this3.acceleration);});this.waitFor($message);}this.messagebarOpen=true;};_proto.maybeCloseMessagebar=function maybeCloseMessagebar(args,kwArgs){if(this.log.battleParser.sectionBreak(args,kwArgs)){if(!this.messagebarOpen)return false;this.closeMessagebar();return true;}return false;};_proto.closeMessagebar=function closeMessagebar(){if(this.messagebarOpen){this.messagebarOpen=false;if(this.animating){this.$messagebars.delay(this.battle.messageShownTime/this.acceleration).animate({opacity:0},this.battle.messageFadeTime/this.acceleration);this.waitFor(this.$messagebars);}return true;}return false;};_proto.runMoveAnim=function runMoveAnim(moveid,participants){if(!this.animating)return;var animEntry=BattleMoveAnims[moveid];if(this.acceleration>=3){var targetsSelf=!participants[1]||participants[0]===participants[1];var isSpecial=!targetsSelf&&this.battle.dex.moves.get(moveid).category==='Special';animEntry=BattleOtherAnims[targetsSelf?'fastanimself':isSpecial?'fastanimspecial':'fastanimattack'];}else if(!animEntry){animEntry=BattleMoveAnims['tackle'];}animEntry.anim(this,participants.map(function(p){return p.sprite;}));};_proto.runOtherAnim=function runOtherAnim(moveid,participants){if(!this.animating)return;BattleOtherAnims[moveid].anim(this,participants.map(function(p){return p.sprite;}));};_proto.runStatusAnim=function runStatusAnim(moveid,participants){if(!this.animating)return;BattleStatusAnims[moveid].anim(this,participants.map(function(p){return p.sprite;}));};_proto.runResidualAnim=function runResidualAnim(moveid,pokemon){if(!this.animating)return;BattleMoveAnims[moveid].residualAnim(this,[pokemon.sprite]);};_proto.runPrepareAnim=function runPrepareAnim(moveid,attacker,defender){if(!this.animating||this.acceleration>=3)return;var moveAnim=BattleMoveAnims[moveid];if(!moveAnim||!moveAnim.prepareAnim)return;moveAnim.prepareAnim(this,[attacker.sprite,defender.sprite]);};_proto.updateGen=function updateGen(){var _this$battle$nearSide;var gen=this.battle.gen;if(Dex.prefs('nopastgens'))gen=6;if(Dex.prefs('bwgfx')&&gen>5)gen=5;this.gen=gen;this.activeCount=((_this$battle$nearSide=this.battle.nearSide)==null?void 0:_this$battle$nearSide.active.length)||1;var rated=this.battle.rated;var bg;if(typeof rated==='string'&&rated.startsWith("Smogon Premier League")){if(gen<=1)bg='fx/bg-gen1-spl.png';else if(gen<=2)bg='fx/bg-gen2-spl.png';else if(gen<=3)bg='fx/bg-gen3-spl.png';else if(gen<=4)bg='fx/bg-gen4-spl.png';else bg='fx/bg-spl.png';this.setBgm(-101);}else if(typeof rated==='string'&&rated.startsWith('National Pokemon Association')){bg='fx/bg-npa.png';this.setBgm(-101);}else if(typeof rated==='string'&&rated.startsWith('Smogon Champions League')){bg='fx/bg-scl.png';this.setBgm(-101);}else{if(gen<=1)bg='fx/bg-gen1.png?';else if(gen<=2)bg='fx/bg-gen2.png?';else if(gen<=3)bg="fx/"+BattleBackdropsThree[this.numericId%BattleBackdropsThree.length]+"?";else if(gen<=4)bg="fx/"+BattleBackdropsFour[this.numericId%BattleBackdropsFour.length];else if(gen<=5)bg="fx/"+BattleBackdropsFive[this.numericId%BattleBackdropsFive.length];else bg="sprites/gen6bgs/"+BattleBackdrops[this.numericId%BattleBackdrops.length];}this.backdropImage=bg;if(this.$bg){this.$bg.css('background-image',"url("+Dex.resourcePrefix+this.backdropImage+")");}};_proto.getDetailsText=function getDetailsText(pokemon){var _pokemon$side;var name=(_pokemon$side=pokemon.side)!=null&&_pokemon$side.isFar&&(this.battle.ignoreOpponent||this.battle.ignoreNicks)?pokemon.speciesForme:pokemon.name;if(name!==pokemon.speciesForme){name+=' ('+pokemon.speciesForme+')';}if(pokemon===pokemon.side.active[0]){name+=' (active)';}else if(pokemon.fainted){name+=' (fainted)';}else{var statustext='';if(pokemon.hp!==pokemon.maxhp){statustext+=pokemon.getHPText();}if(pokemon.status){if(statustext)statustext+='|';statustext+=pokemon.status;}if(statustext){name+=' ('+statustext+')';}}return BattleLog.escapeHTML(name);};_proto.isISLFormat=function isISLFormat(){var _this$battle$tier;var tier=((_this$battle$tier=this.battle.tier)==null?void 0:_this$battle$tier.toLowerCase())||'';return this.mod==='gen9indigostarstorm'||tier.includes('indigostarstorm')||tier.includes('isl');};_proto.getTeamBarHTML=function getTeamBarHTML(side,isP1){var _s$fullTeam,_s$sidebarPokemon;var html='';var s=side;var fullTeam=((_s$fullTeam=s.fullTeam)!=null&&_s$fullTeam.length?s.fullTeam:null)||((_s$sidebarPokemon=s.sidebarPokemon)!=null&&_s$sidebarPokemon.length?s.sidebarPokemon:null)||side.pokemon||[];var revealedSlots=new Set();for(var i=0;i<side.pokemon.length;i++){var _side$pokemon$i,_side$pokemon$i2;if((_side$pokemon$i=side.pokemon[i])!=null&&_side$pokemon$i.searchid||(_side$pokemon$i2=side.pokemon[i])!=null&&_side$pokemon$i2.fainted)revealedSlots.add(i);}for(var _i6=0;_i6<fullTeam.length;_i6++){var _side$pokemon$_i,_side$pokemon$_i2,_side$pokemon$_i3;var pokemon=fullTeam[_i6];if(!pokemon)continue;var revealed=revealedSlots.has(_i6);var status=pokemon.fainted?' fainted':pokemon.status?' status':'';var iconStyle=Dex.getPokemonIcon(pokemon);var opacityStyle=revealed?'':'opacity:0.35;';var currentItem=(_side$pokemon$_i=side.pokemon[_i6])==null?void 0:_side$pokemon$_i.item;var heldItemKnown=!!currentItem&&currentItem!=='(exists)';var knownItem=heldItemKnown?currentItem:(_side$pokemon$_i2=side.pokemon[_i6])==null?void 0:_side$pokemon$_i2.prevItem;var itemIconHTML='';if(knownItem){var itemFadeStyle=heldItemKnown?'':'opacity:0.5;';itemIconHTML="<span class=\"itemicon\" data-teambar-item=\""+(isP1?'p1':'p2')+"-"+_i6+"\" style=\""+Dex.getItemIcon(knownItem,24/96)+itemFadeStyle+"\"></span>";}else{itemIconHTML="<span class=\"itemicon itemicon-unknown\" data-teambar-item=\""+(isP1?'p1':'p2')+"-"+_i6+"\">?</span>";}var knownTeraType=(_side$pokemon$_i3=side.pokemon[_i6])==null?void 0:_side$pokemon$_i3.teraType;var teraIconHTML='';if(knownTeraType){var _side$pokemon$_i4;var isCurrentlyTera=!!((_side$pokemon$_i4=side.pokemon[_i6])!=null&&_side$pokemon$_i4.terastallized);var teraFile=encodeURIComponent("Tera"+knownTeraType);var teraOpacityStyle=isCurrentlyTera?'':'opacity:0.5;';teraIconHTML="<span class=\"itemicon teraicon\" data-teambar-tera=\""+(isP1?'p1':'p2')+"-"+_i6+"\" style=\"background:transparent url("+Dex.resourcePrefix+"sprites/types/"+teraFile+".png) no-repeat center center;background-size:20px 20px;"+teraOpacityStyle+"\"></span>";}html+="<span class=\"picon has-tooltip battleteambar-sprite"+status+"\" data-tooltip=\"teambar|"+side.n+"|"+_i6+"\" style=\""+iconStyle+";"+opacityStyle+"\">"+itemIconHTML+teraIconHTML+"</span>";}return html;};_proto.getTeamBarPoolHTML=function getTeamBarPoolHTML(side,isP1){var pooled=side.teamsheetItems;var key=isP1?'p1':'p2';var itemSize=20;var hGap=14;var rowSizes=[2,3];var rowOverlap=6;var rowOffset=itemSize/2-8;var html="<div class=\"battleteambar-pool battleteambar-pool-"+key+"\" style=\"display:flex;flex-direction:column;\">";if(pooled!=null&&pooled.length){var order=this.getStablePoolOrder(key,pooled);var icons=order.map(function(j){return pooled[j]?{j:j,item:pooled[j]}:null;}).filter(function(x){return x!==null;});var i=0,rowIndex=0;while(i<icons.length){var rowSize=rowSizes[rowIndex%rowSizes.length];var row=icons.slice(i,i+rowSize);var offset=rowIndex%2===1?rowOffset:0;html+="<div class=\"battleteambar-poolrow\" style=\"display:flex;gap:"+hGap+"px;margin-left:"+offset+"px;"+(rowIndex>0?"margin-top:-"+rowOverlap+"px;":'')+"\">";for(var _i8=0;_i8<row.length;_i8++){var _ref=row[_i8];var j=_ref.j;var item=_ref.item;html+="<span class=\"itemicon battleteambar-poolicon has-tooltip\" data-tooltip=\"itemcard|"+item+"\" data-teambar-pool=\""+key+"-"+j+"\" style=\""+Dex.getItemIcon(item,itemSize/96)+";width:"+itemSize+"px;height:"+itemSize+"px;\"></span>";}html+='</div>';i+=rowSize;rowIndex++;}}html+='</div>';return html;};_proto.updateTeamBar=function updateTeamBar(){var _this4=this;var isISLFormat=this.isISLFormat();var hideSidebars=!this.battle.tier||isISLFormat;this.$battle.toggleClass('isl-layout',isISLFormat);this.$battleteambar.toggleClass('isl-layout',isISLFormat);this.$leftbar.toggleClass('isl-layout',isISLFormat);this.$rightbar.toggleClass('isl-layout',isISLFormat);this.$leftbar.css('display',hideSidebars?'none':'');this.$rightbar.css('display',hideSidebars?'none':'');var p1Side=this.battle.nearSide;var p2Side=this.battle.farSide;var sidesWithKeys=[[p1Side,'p1'],[p2Side,'p2']];var newlyAttributedKeys=[];var flyItems=new Map();for(var _i10=0;_i10<sidesWithKeys.length;_i10++){var _ref2=sidesWithKeys[_i10];var side=_ref2[0];var key=_ref2[1];var pooled=side.teamsheetItems;if(!(pooled!=null&&pooled.length))continue;for(var i=0;i<side.pokemon.length;i++){var _side$pokemon$i3,_side$pokemon$i4,_side$pokemon$i5,_side$pokemon$i6;var revealed=((_side$pokemon$i3=side.pokemon[i])==null?void 0:_side$pokemon$i3.searchid)||((_side$pokemon$i4=side.pokemon[i])==null?void 0:_side$pokemon$i4.fainted);var currentlyKnown=((_side$pokemon$i5=side.pokemon[i])==null?void 0:_side$pokemon$i5.item)||((_side$pokemon$i6=side.pokemon[i])==null?void 0:_side$pokemon$i6.prevItem);if(currentlyKnown&&pooled[i]){pooled[i]=null;if(revealed){var _side$pokemon$i7;newlyAttributedKeys.push(key+"-"+i);if((_side$pokemon$i7=side.pokemon[i])!=null&&_side$pokemon$i7.flyItem){flyItems.set(key+"-"+i,side.pokemon[i].flyItem);side.pokemon[i].flyItem='';}}}}}var preRects=new Map();for(var _i12=0;_i12<newlyAttributedKeys.length;_i12++){var slotKey=newlyAttributedKeys[_i12];var el=this.$battleteambar.find("[data-teambar-pool=\""+slotKey+"\"]")[0];if(el)preRects.set(slotKey,el.getBoundingClientRect());}var p1HTML=this.getTeamBarHTML(p1Side,true);var p2HTML=this.getTeamBarHTML(p2Side,false);var p1PoolHTML=this.getTeamBarPoolHTML(p1Side,true);var p2PoolHTML=this.getTeamBarPoolHTML(p2Side,false);if(isISLFormat){var p1Name=BattleLog.escapeHTML(p1Side.name||'');var p2Name=BattleLog.escapeHTML(p2Side.name||'');var p1Rating=p1Side.rating?" title=\"Rating: "+BattleLog.escapeHTML(p1Side.rating)+"\"":'';var p2Rating=p2Side.rating?" title=\"Rating: "+BattleLog.escapeHTML(p2Side.rating)+"\"":'';var p1Trainer=["<div class=\"battleteambar-trainer battleteambar-trainer-p1\""+p1Rating,"style=\"background-image:url("+Dex.resolveAvatar(p1Side.avatar)+")\" aria-hidden=\"true\"></div>"].join(' ');var p2Trainer=["<div class=\"battleteambar-trainer battleteambar-trainer-p2\""+p2Rating,"style=\"background-image:url("+Dex.resolveAvatar(p2Side.avatar)+")\" aria-hidden=\"true\"></div>"].join(' ');var teamBarHTML=["<div class=\"battleteambar-side battleteambar-side-p1\">",p1Trainer,"<div class=\"battleteambar-player\">","<div class=\"battleteambar-p1\">"+p1HTML+"</div>","<div class=\"battleteambar-playername\" title=\""+p1Name+"\">"+p1Name+"</div>","</div>",p1PoolHTML,"</div>","<div class=\"battleteambar-center\">"+this.getGameCenterHTML(false),"</div>","<div class=\"battleteambar-side battleteambar-side-p2\">",p2PoolHTML,"<div class=\"battleteambar-player\">","<div class=\"battleteambar-p2\">"+p2HTML+"</div>","<div class=\"battleteambar-playername\" title=\""+p2Name+"\">"+p2Name+"</div>","</div>",p2Trainer,"</div>"].join('');this.$battleteambar.html(teamBarHTML);}else{this.$battleteambar.html("<div class=\"battleteambar-p1\">"+p1HTML+"</div>"+("<div class=\"battleteambar-pools\" style=\"display: flex;flex-direction: row;gap: 70px;\">"+p1PoolHTML+p2PoolHTML+"</div>")+("<div class=\"battleteambar-p2\">"+p2HTML+"</div>")+this.getGameCenterHTML());}preRects.forEach(function(fromRect,slotKey){var $target=_this4.$battleteambar.find("[data-teambar-item=\""+slotKey+"\"]");if(!$target.length)return;var toRect=$target[0].getBoundingClientRect();var $clone=$target.clone().css({position:'fixed',margin:0,zIndex:999,pointerEvents:'none',transition:'none',left:fromRect.left,top:fromRect.top,width:fromRect.width,height:fromRect.height,backgroundSize:'100% 100%'}).appendTo('body');var flyItem=flyItems.get(slotKey);if(flyItem)$clone.css('background-image',"url("+Dex.resourcePrefix+"sprites/itemicons/"+encodeURIComponent(Dex.items.get(flyItem).name)+".png)");requestAnimationFrame(function(){$clone.css({transition:'left 0.4s ease, top 0.4s ease, width 0.4s ease, height 0.4s ease',left:toRect.left,top:toRect.top,width:toRect.width,height:toRect.height});});setTimeout(function(){return $clone.remove();},450);});};_proto.getStablePoolOrder=function getStablePoolOrder(key,pooled){var liveIndices=new Set(pooled.map(function(v,j){return v?j:-1;}).filter(function(j){return j>=0;}));var order=this.teamBarPoolOrder[key];if(!order){order=Array.from(liveIndices);for(var _k=order.length-1;_k>0;_k--){var swapIdx=Math.floor(Math.random()*(_k+1));var _ref3=[order[swapIdx],order[_k]];order[_k]=_ref3[0];order[swapIdx]=_ref3[1];}}else{order=order.filter(function(j){return liveIndices.has(j);});}this.teamBarPoolOrder[key]=order;return order;};_proto.getSidebarHTML=function getSidebarHTML(side,posStr){var noShow=this.battle.hardcoreMode&&this.battle.gen<7;var isISLFormat=this.isISLFormat();if(isISLFormat){var _sidebarCount=6;var _sidebarIcons=[];var _pokemonToShow=[];if(this.battle.started){if(!side.isFar){_pokemonToShow=side.sidebarPokemon||[];}else{_pokemonToShow=(side.pokemon||[]).filter(function(p){return!!(p!=null&&p.searchid);});}}for(var i=0;i<_sidebarCount;i++){_sidebarIcons.push(_pokemonToShow[i]||null);}var _pokemonhtml='<div class="teamicons">';for(var _i13=0;_i13<_sidebarIcons.length;_i13++){var poke=_sidebarIcons[_i13];if(!poke){_pokemonhtml+="<span class=\"picon\" style=\""+Dex.getPokemonIcon('pokeball')+"\" title=\"Not revealed\" aria-label=\"Not revealed\"></span>";}else{var fainted=poke.fainted?' fainted':'';var status=!poke.fainted&&poke.status?' status':'';var details=this.getDetailsText(poke);_pokemonhtml+="<span class=\"picon has-tooltip"+fainted+status+"\" data-tooltip=\"pokemon|"+side.n+"|"+_i13+"\" style=\""+Dex.getPokemonIcon(poke,!side.isFar)+"\" aria-label=\""+details+"\"></span>";}if(_i13%3===2&&_i13!==_sidebarIcons.length-1){_pokemonhtml+="</div><div class=\"teamicons\">";}}_pokemonhtml+="</div>";var _ratinghtml=side.rating?" title=\"Rating: "+BattleLog.escapeHTML(side.rating)+"\"":"";var _faded=side.name?"":" style=\"opacity: 0.4\"";var _badgehtml='';if(side.badges.length){_badgehtml='<span class="badges">';for(var _i15=0,_side$badges$slice2=side.badges.slice(0,3);_i15<_side$badges$slice2.length;_i15++){var badgeData=_side$badges$slice2[_i15];var _badgeData$split=badgeData.split('|'),type=_badgeData$split[0],format=_badgeData$split[1],_details=_badgeData$split[2];var _details$split=_details.split('-'),threshold=_details$split[0];var hover="User is Top "+threshold+" on the "+format+" Ladder";var formatType=format.split(/gen\d+/)[1]||'none';if(!['ou','randombattle'].includes(formatType))formatType='rotating';_badgehtml+="<img src=\""+Dex.resourcePrefix+"/sprites/misc/"+formatType+"_"+type+".png\" style=\"padding: 0px 1px 0px 1px\" width=\"16px\" height=\"16px\" title=\""+hover+"\" />";}_badgehtml+='</span>';}return"<div class=\"trainer trainer-"+posStr+"\""+_faded+">"+("<div class=\"trainersprite\""+_ratinghtml+" style=\"background-image:url("+Dex.resolveAvatar(side.avatar)+")\">")+("</div>"+_badgehtml+_pokemonhtml+"</div>");}var sidebarCount=side.totalPokemon;var pokemonToShow=side.pokemon;var speciesOverage=this.battle.speciesClause?Infinity:Math.max(pokemonToShow.length-sidebarCount,0);var sidebarIcons=[];var speciesTable=[];var zoroarkRevealed=false;var hasIllusion=false;if(speciesOverage){for(var _i16=0;_i16<pokemonToShow.length;_i16++){var species=pokemonToShow[_i16].getBaseSpecies().baseSpecies;if(speciesOverage&&speciesTable.includes(species)){for(var _i18=0;_i18<sidebarIcons.length;_i18++){var _side$pokemon$sidebar;var sidebarIcon=sidebarIcons[_i18];if(sidebarIcon[1]!==null&&((_side$pokemon$sidebar=side.pokemon[sidebarIcon[1]])==null?void 0:_side$pokemon$sidebar.getBaseSpecies().baseSpecies)===species){sidebarIcon[0]='pokemon-illusion';}}hasIllusion=true;speciesOverage--;}else{var actualIndex=side.pokemon.indexOf(pokemonToShow[_i16]);sidebarIcons.push(['pokemon',actualIndex]);speciesTable.push(species);if(['Zoroark','Zorua'].includes(species))zoroarkRevealed=true;}}}else{for(var _i19=0;_i19<pokemonToShow.length;_i19++){var _actualIndex=side.pokemon.indexOf(pokemonToShow[_i19]);sidebarIcons.push(['pokemon',_actualIndex]);}}if(!zoroarkRevealed&&hasIllusion&&sidebarIcons.length<sidebarCount){sidebarIcons.push(['pseudo-zoroark',null]);}while(sidebarIcons.length<sidebarCount){sidebarIcons.push(['unrevealed',null]);}while(sidebarIcons.length<6){sidebarIcons.push(['empty',null]);}var pokemonhtml='';for(var _i20=0;_i20<sidebarIcons.length;_i20++){var _sidebarIcons$_i=sidebarIcons[_i20],iconType=_sidebarIcons$_i[0],pokeIndex=_sidebarIcons$_i[1];var _poke=pokeIndex!==null?side.pokemon[pokeIndex]:null;var tooltipCode=" class=\"picon has-tooltip\" data-tooltip=\"pokemon|"+side.n+"|"+pokeIndex+(iconType==='pokemon-illusion'?'|illusion':'')+"\"";if(iconType==='empty'){pokemonhtml+="<span class=\"picon\" style=\""+Dex.getPokemonIcon('pokeball-none')+"\"></span>";}else if(iconType==='unrevealed'){pokemonhtml+="<span class=\"picon\" style=\""+Dex.getPokemonIcon('pokeball')+"\" title=\"Not revealed\" aria-label=\"Not revealed\"></span>";}else if(noShow){if(_poke!=null&&_poke.fainted){pokemonhtml+="<span"+tooltipCode+" style=\""+Dex.getPokemonIcon('pokeball-fainted')+"\" aria-label=\"Fainted\"></span>";}else if(_poke!=null&&_poke.status){pokemonhtml+="<span"+tooltipCode+" style=\""+Dex.getPokemonIcon('pokeball-statused')+"\" aria-label=\"Statused\"></span>";}else{pokemonhtml+="<span"+tooltipCode+" style=\""+Dex.getPokemonIcon('pokeball')+"\" aria-label=\"Non-statused\"></span>";}}else if(iconType==='pseudo-zoroark'){pokemonhtml+="<span class=\"picon\" style=\""+Dex.getPokemonIcon('zoroark')+"\" title=\"Unrevealed Illusion user\" aria-label=\"Unrevealed Illusion user\"></span>";}else if(!_poke){pokemonhtml+="<span class=\"picon\" style=\""+Dex.getPokemonIcon('pokeball')+"\" title=\"Not revealed\" aria-label=\"Not revealed\"></span>";}else{var _details2=this.getDetailsText(_poke);pokemonhtml+="<span"+tooltipCode+" style=\""+Dex.getPokemonIcon(_poke,!side.isFar)+"\" aria-label=\""+_details2+"\"></span>";}if(_i20%3===2&&_i20!==sidebarIcons.length-1){pokemonhtml+="</div><div class=\"teamicons\">";}}pokemonhtml='<div class="teamicons">'+pokemonhtml+'</div>';var ratinghtml=side.rating?" title=\"Rating: "+BattleLog.escapeHTML(side.rating)+"\"":"";var faded=side.name?"":" style=\"opacity: 0.4\"";var badgehtml='';if(side.badges.length){badgehtml='<span class="badges">';for(var _i22=0,_side$badges$slice4=side.badges.slice(0,3);_i22<_side$badges$slice4.length;_i22++){var _badgeData=_side$badges$slice4[_i22];var _badgeData$split2=_badgeData.split('|'),_type=_badgeData$split2[0],_format=_badgeData$split2[1],_details3=_badgeData$split2[2];var _details3$split=_details3.split('-'),_threshold=_details3$split[0];var _hover="User is Top "+_threshold+" on the "+_format+" Ladder";var _formatType=_format.split(/gen\d+/)[1]||'none';if(!['ou','randombattle'].includes(_formatType))_formatType='rotating';badgehtml+="<img src=\""+Dex.resourcePrefix+"/sprites/misc/"+_formatType+"_"+_type+".png\" style=\"padding: 0px 1px 0px 1px\" width=\"16px\" height=\"16px\" title=\""+_hover+"\" />";}badgehtml+='</span>';}return"<div class=\"trainer trainer-"+posStr+"\""+faded+"><strong>"+BattleLog.escapeHTML(side.name)+"</strong>"+("<div class=\"trainersprite\""+ratinghtml+" style=\"background-image:url("+Dex.resolveAvatar(side.avatar)+")\">")+("</div>"+badgehtml+pokemonhtml+"</div>");};_proto.updateLeftSidebar=function updateLeftSidebar(){var side=this.battle.nearSide;if(side.ally){var side2=side.ally;this.$leftbar.html(this.getSidebarHTML(side,'near2')+this.getSidebarHTML(side2,'near'));}else if(this.battle.sides.length>2){var _side=this.battle.sides[side.n===0?3:2];this.$leftbar.html(this.getSidebarHTML(_side,'near2')+this.getSidebarHTML(side,'near'));}else{this.$leftbar.html(this.getSidebarHTML(side,'near'));}};_proto.updateRightSidebar=function updateRightSidebar(){var side=this.battle.farSide;if(side.ally){var side2=side.ally;this.$rightbar.html(this.getSidebarHTML(side,'far2')+this.getSidebarHTML(side2,'far'));}else if(this.battle.sides.length>2){var _side2=this.battle.sides[side.n===0?3:2];this.$rightbar.html(this.getSidebarHTML(_side2,'far2')+this.getSidebarHTML(side,'far'));}else{this.$rightbar.html(this.getSidebarHTML(side,'far'));}};_proto.updateSidebars=function updateSidebars(){this.updateLeftSidebar();this.updateRightSidebar();this.updateTeamBar();};_proto.scheduleTeamBarRefresh=function scheduleTeamBarRefresh(){var _this5=this;if(this.teamBarRefreshScheduled)return;this.teamBarRefreshScheduled=true;Promise.resolve().then(function(){_this5.teamBarRefreshScheduled=false;_this5.updateTeamBar();});};_proto.getGameCenterHTML=function getGameCenterHTML(){var includePlayerNames=arguments.length>0&&arguments[0]!==undefined?arguments[0]:true;var gameNumber=this.battle.gameNumber||1;var bestOf=this.battle.bestOf||1;var html="<div class=\"battleteambar-gamecenter\">";html+="<div class=\"battleteambar-gamecenter-game\">Game "+gameNumber+"</div>";html+="<div class=\"battleteambar-gamecenter-bestof\">Best of "+bestOf+"</div>";var p1Name=BattleLog.escapeHTML(this.battle.p1.name||'');var p2Name=BattleLog.escapeHTML(this.battle.p2.name||'');if(includePlayerNames&&(p1Name||p2Name))html+="<div class=\"battleteambar-playernames\">"+p1Name+(p1Name&&p2Name?' / ':'')+p2Name+"</div>";if(!this.battle.inTeamPreview){var formatWins=function(n){return n===0?'—':""+n;};var nearIsP1=this.battle.nearSide.sideid==='p1';var nearWins=nearIsP1?this.battle.p1wins:this.battle.p2wins;var farWins=nearIsP1?this.battle.p2wins:this.battle.p1wins;html+="<div class=\"battleteambar-gamecenter-alive\">"+formatWins(nearWins)+" | "+formatWins(farWins)+"</div>";}html+="</div>";return html;};_proto.updateStatbars=function updateStatbars(){for(var _i24=0,_this$battle$sides4=this.battle.sides;_i24<_this$battle$sides4.length;_i24++){var side=_this$battle$sides4[_i24];for(var _i26=0,_side$active2=side.active;_i26<_side$active2.length;_i26++){var active=_side$active2[_i26];if(active)active.sprite.updateStatbar(active);}}this.updateTeamBar();};_proto.resetSides=function resetSides(skipEmpty){this.teamBarPoolOrder={p1:null,p2:null};if(!skipEmpty){for(var _i28=0,_this$$sprites2=this.$sprites;_i28<_this$$sprites2.length;_i28++){var $spritesContainer=_this$$sprites2[_i28];$spritesContainer.empty();}}for(var _i30=0,_this$battle$sides6=this.battle.sides;_i30<_this$battle$sides6.length;_i30++){var _side$missedPokemon;var side=_this$battle$sides6[_i30];side.z=side.isFar?200:0;(_side$missedPokemon=side.missedPokemon)==null||(_side$missedPokemon=_side$missedPokemon.sprite)==null||_side$missedPokemon.destroy();side.missedPokemon={sprite:new PokemonSprite(null,{x:side.leftof(this.battle.gameType==='freeforall'?-50:-100),y:side.y,z:side.z,opacity:0},this,side.isFar)};side.missedPokemon.sprite.isMissedPokemon=true;}if(this.battle.sides.length>2&&this.sideConditions.length===2){this.sideConditions.push({},{});}this.rebuildTooltips();};_proto.rebuildTooltips=function rebuildTooltips(){var tooltipBuf='';var tooltips=this.battle.gameType==='freeforall'?{p2b:{top:70,left:250,width:80,height:100,tooltip:'activepokemon|1|1'},p2a:{top:90,left:390,width:100,height:100,tooltip:'activepokemon|1|0'},p1a:{top:200,left:130,width:120,height:160,tooltip:'activepokemon|0|0'},p1b:{top:200,left:350,width:150,height:160,tooltip:'activepokemon|0|1'}}:{p2c:{top:70,left:250,width:80,height:100,tooltip:'activepokemon|1|2'},p2b:{top:85,left:320,width:90,height:100,tooltip:'activepokemon|1|1'},p2a:{top:90,left:390,width:100,height:100,tooltip:'activepokemon|1|0'},p1a:{top:200,left:130,width:120,height:160,tooltip:'activepokemon|0|0'},p1b:{top:200,left:250,width:150,height:160,tooltip:'activepokemon|0|1'},p1c:{top:200,left:350,width:150,height:160,tooltip:'activepokemon|0|2'}};for(var id in tooltips){var layout=tooltips[id];tooltipBuf+="<div class=\"has-tooltip\" style=\"position:absolute;";tooltipBuf+="top:"+layout.top+"px;left:"+layout.left+"px;width:"+layout.width+"px;height:"+layout.height+"px;";tooltipBuf+="\" data-id=\""+id+"\" data-tooltip=\""+layout.tooltip+"\" data-ownheight=\"1\"></div>";}this.$tooltips.html(tooltipBuf);};_proto.teamPreview=function teamPreview(){this.teamItemsMessageIndex=0;var newBGNum=0;var fieldHeight=this.$battle.height()||540;var teamCenterY=fieldHeight/2;var teamHalfGapY=fieldHeight/6;var teamPreviewSpacing=63;var teamPreviewLeftShift=40;var teamPreviewOpponentRightShift=this.mod==='gen9indigostarstorm'?60:0;for(var siden=0;siden<2||this.battle.gameType==='multi'&&siden<4;siden++){var side=this.battle.sides[siden];side.fullTeam=side.pokemon.slice();var spriteIndex=+this.battle.viewpointSwitched^siden%2;var p1TeamShift=siden===0?this.battle.viewpointSwitched?60:-60:0;var textBuf='';var buf='';var buf2='';this.$sprites[spriteIndex].empty();var ludicoloCount=0;var lombreCount=0;for(var i=0;i<side.pokemon.length;i++){var pokemon=side.pokemon[i];if(pokemon.speciesForme==='Xerneas-*'){pokemon.speciesForme='Xerneas-Neutral';}if(pokemon.speciesForme==='Ludicolo')ludicoloCount++;if(pokemon.speciesForme==='Lombre')lombreCount++;var spriteData=Dex.getSpriteData(pokemon,!!spriteIndex,{gen:this.gen,mod:this.mod});var y=0;var x=0;if(spriteIndex){y=teamCenterY-teamHalfGapY+3*(i+6-side.pokemon.length);x=48+180-teamPreviewLeftShift+teamPreviewSpacing*(i+6-side.pokemon.length)+p1TeamShift+teamPreviewOpponentRightShift;}else{y=teamCenterY+teamHalfGapY+3*i;x=48+100-teamPreviewLeftShift+teamPreviewSpacing*i+p1TeamShift;}if(textBuf)textBuf+=' / ';textBuf+=pokemon.speciesForme;var url=spriteData.url;var farSideScale=this.mod==='gen9indigostarstorm'&&spriteIndex?FAR_SIDE_POKEMON_SCALE:1;var previewWidth=Math.round(spriteData.w*farSideScale);var previewHeight=Math.round(spriteData.h*farSideScale);if(this.mod==='gen9indigostarstorm'){var _BattleIndigoSizePlan;var baseHeightm=pokemon.getSpecies().heightm||0;var sizeInfo=(_BattleIndigoSizePlan=window.BattleIndigoSizePlan)==null?void 0:_BattleIndigoSizePlan[String(pokemon.getSpecies().num)];var planScale=sizeInfo==null?void 0:sizeInfo.scale;var tiny=baseHeightm>0&&baseHeightm<0.5;var modifier=tiny&&typeof planScale==='number'?1/Math.max(0.75,Math.min(1.25,planScale)):1;previewWidth=Math.round(96*baseHeightm/1.6674*modifier*farSideScale);previewHeight=Math.round(96*baseHeightm/1.6674*modifier*farSideScale);}var indigoUrlAttr=this.mod==='gen9indigostarstorm'&&url!=null&&url.includes('/indigostarstorm-anim/')?" data-indigowidth=\""+previewWidth+"\" data-indigoheight=\""+previewHeight+"\" data-previewy=\""+y+"\" data-previewx=\""+x+"\"":'';buf+="<img src=\""+url+"\" width=\""+previewWidth+"\" height=\""+previewHeight+"\""+indigoUrlAttr+" style=\"position:absolute;top:"+Math.floor(y-previewHeight/2)+"px;left:"+Math.floor(x-previewWidth/2)+"px\" />";buf2+="<div style=\"position:absolute;top:"+(y+45)+"px;left:"+(x-40)+"px;width:80px;font-size:10px;text-align:center;color:#FFF;\">";var gender=pokemon.gender;if(gender==='M'||gender==='F'){buf2+="<img src=\""+Dex.fxPrefix+"gender-"+gender.toLowerCase()+".png\" alt=\""+gender+"\" width=\"7\" height=\"10\" class=\"pixelated\" style=\"margin-bottom:-1px\" /> ";}if(pokemon.level!==100){buf2+="<span style=\"text-shadow:#000 1px 1px 0,#000 1px -1px 0,#000 -1px 1px 0,#000 -1px -1px 0\"><small>L</small>"+pokemon.level+"</span>";}if(pokemon.item==='(mail)'){buf2+=" <img src=\""+Dex.resourcePrefix+"fx/mail.png\" width=\"8\" height=\"10\" alt=\"F\" style=\"margin-bottom:-1px\" />";}else if(pokemon.item){buf2+=" <img src=\""+Dex.resourcePrefix+"fx/item.png\" width=\"8\" height=\"10\" alt=\"F\" style=\"margin-bottom:-1px\" />";}buf2+='</div>';}side.totalPokemon=side.pokemon.length;if(textBuf){this.log.addDiv('chat battle-history',"<strong>"+BattleLog.escapeHTML(side.name)+"'s team:</strong> <em style=\"color:#445566;display:block;\">"+BattleLog.escapeHTML(textBuf)+"</em>");}this.$sprites[spriteIndex].html(buf+buf2);if(this.mod==='gen9indigostarstorm'){this.$sprites[spriteIndex].find('img[data-indigowidth]').each(function(_i,el){var $img=$(el);var applyNaturalSize=function(){var img=el;if(!img.naturalWidth||!img.naturalHeight)return;var targetHeight=Number($img.attr('data-indigoheight'))||img.naturalHeight;var targetWidth=Math.max(1,Math.round(targetHeight*img.naturalWidth/img.naturalHeight));var y=Number($img.attr('data-previewy'))||0;var x=Number($img.attr('data-previewx'))||0;$img.attr({width:targetWidth,height:targetHeight});$img.css({top:Math.floor(y-targetHeight/2)+"px",left:Math.floor(x-targetWidth/2)+"px"});};$img.on('load',applyNaturalSize);if(el.complete)applyNaturalSize();});}if(!newBGNum){if(ludicoloCount>=2){newBGNum=-3;}else if(ludicoloCount+lombreCount>=2){newBGNum=-2;}}}if(newBGNum!==0){this.setBgm(newBGNum);}this.wait(1000);this.updateSidebars();};_proto.showJoinButtons=function showJoinButtons(){if(!this.battle.joinButtons)return;if(this.battle.ended||this.battle.rated)return;if(!this.battle.p1.name){this.$battle.append('<div class="playbutton1"><button name="joinBattle">Join Battle</button></div>');}if(!this.battle.p2.name){this.$battle.append('<div class="playbutton2"><button name="joinBattle">Join Battle</button></div>');}};_proto.hideJoinButtons=function hideJoinButtons(){if(!this.battle.joinButtons)return;this.$battle.find('.playbutton1, .playbutton2').remove();};_proto.pseudoWeatherLeft=function pseudoWeatherLeft(pWeather){var buf="<br />"+Dex.moves.get(pWeather[0]).name;if(!pWeather[1]&&pWeather[2]){pWeather[1]=pWeather[2];pWeather[2]=0;}if(this.battle.gen<7&&this.battle.hardcoreMode)return buf;if(pWeather[2]){return buf+" <small>("+pWeather[1]+" or "+pWeather[2]+" turns)</small>";}if(pWeather[1]){return buf+" <small>("+pWeather[1]+" turn"+(pWeather[1]===1?'':'s')+")</small>";}return buf;};_proto.sideConditionLeft=function sideConditionLeft(cond,isFoe,all){if(!cond[2]&&!cond[3]&&!all)return'';var buf="<br />"+(isFoe&&!all?"Foe's ":"")+Dex.moves.get(cond[0]).name;if(this.battle.gen<7&&this.battle.hardcoreMode)return buf;if(!cond[2]&&!cond[3])return buf;if(!cond[2]&&cond[3]){cond[2]=cond[3];cond[3]=0;}if(!cond[3]){return buf+" <small>("+cond[2]+" turn"+(cond[2]===1?'':'s')+")</small>";}return buf+" <small>("+cond[2]+" or "+cond[3]+" turns)</small>";};_proto.weatherLeft=function weatherLeft(){var weatherhtml="";if(this.battle.weather){var weatherNameTable={sunnyday:'Sun',desolateland:'Intense Sun',raindance:'Rain',primordialsea:'Heavy Rain',sandstorm:'Sandstorm',hail:'Hail',snowscape:'Snow',turbulentwinds:'Turbulent Winds',deltastream:'Intense Winds',eclipse:'Eclipse'};weatherhtml=""+(weatherNameTable[this.battle.weather]||this.battle.weather);if(this.battle.weatherTimeLeft!==0){weatherhtml+=" <small>("+this.battle.weatherTimeLeft+" turn"+(this.battle.weatherTimeLeft===1?'':'s')+")</small>";}var nullifyWeather=this.battle.abilityActive(['Air Lock','Cloud Nine']);weatherhtml=""+(nullifyWeather?'<s>':'')+weatherhtml+(nullifyWeather?'</s>':'');}return weatherhtml;};_proto.sideConditionsLeft=function sideConditionsLeft(side,all){var buf="";for(var id in side.sideConditions){buf+=this.sideConditionLeft(side.sideConditions[id],side.isFar,all);}return buf;};_proto.upkeepWeather=function upkeepWeather(){var isIntense=['desolateland','primordialsea','deltastream','eclipse'].includes(this.curWeather);this.$weather.animate({opacity:1.0},300).animate({opacity:isIntense?0.9:0.5},300);this.updateWeather();};_proto.terrainLeft=function terrainLeft(){if(!this.battle.terrain)return"";var terrainNameTable={electricterrain:'Electric Terrain',grassyterrain:'Grassy Terrain',mistyterrain:'Misty Terrain',psychicterrain:'Psychic Terrain',toxicterrain:'Toxic Terrain'};var terrainName=terrainNameTable[this.battle.terrain]||this.battle.terrain;if(this.battle.terrainBoosted&&this.battle.terrain==='psychicterrain'){terrainName='Boosted '+terrainName;}var buf="<br />"+terrainName;if(this.battle.terrainTimeLeft){buf+=" <small>("+this.battle.terrainTimeLeft+" turn"+(this.battle.terrainTimeLeft===1?'':'s')+")</small>";}return buf;};_proto.randomizePsychicWisps=function randomizePsychicWisps(){var $wisps=this.$psychicWisps.children('.wisp');var count=$wisps.length;$wisps.each(function(i,el){var size=14+Math.random()*14;var bandWidth=96/count;var left=i*bandWidth+Math.random()*bandWidth;var bottom=-20+Math.random()*120;var duration=5+Math.random()*2.5;var delay=Math.random()*4;$(el).css({width:size,height:size,left:left+'%',bottom:bottom,'animation-duration':duration+'s','animation-delay':delay+'s'});});};_proto.randomizeMistyWisps=function randomizeMistyWisps($targets){var $clouds=this.$mistyWisps.children('.cloud');var count=$clouds.length;($targets||$clouds).each(function(_j,el){var i=$clouds.index(el);var size=80+Math.random()*80;var bandWidth=96/count;var left=i*bandWidth+Math.random()*bandWidth;var bottom=Math.random()*280;var duration=7+Math.random()*4;var delay=Math.random()*5;var dx=-40+Math.random()*80;$(el).css({width:size,height:size,left:left+'%',bottom:bottom,'animation-duration':duration+'s','animation-delay':delay+'s','--dx':dx+'px'});});};_proto.updateMistyParticleCount=function updateMistyParticleCount(){var timeLeft=this.battle.terrain==='mistyterrain'?this.battle.terrainTimeLeft:0;var desired=timeLeft>0?Math.max(1,Math.round(timeLeft*12/3)):0;var $clouds=this.$mistyWisps.children('.cloud');if(desired>$clouds.length){var $newClouds=$('<i class="cloud"></i>'.repeat(desired-$clouds.length));this.$mistyWisps.append($newClouds);this.randomizeMistyWisps($newClouds);$clouds=this.$mistyWisps.children('.cloud');}var poolSize=$clouds.length;var shown=new Set();for(var _k2=0;_k2<desired;_k2++)shown.add(Math.floor(_k2*poolSize/desired));$clouds.each(function(i,el){$(el).toggleClass('shown',shown.has(i));});};_proto.abilityHolderCenter=function abilityHolderCenter(abilityId){for(var _i32=0,_this$battle$sides8=this.battle.sides;_i32<_this$battle$sides8.length;_i32++){var side=_this$battle$sides8[_i32];for(var _i34=0,_side$active4=side.active;_i34<_side$active4.length;_i34++){var _sprite$sp;var pokemon=_side$active4[_i34];if(!pokemon||pokemon.fainted)continue;if(toID(pokemon.ability)!==abilityId&&toID(pokemon.ability2)!==abilityId)continue;var sprite=pokemon.sprite;var pos=this.pos({x:sprite.x,y:sprite.y,z:sprite.z},sprite.sp);var tail=overdriveTailPos(((_sprite$sp=sprite.sp)==null?void 0:_sprite$sp.url)||'',sprite.isFrontSprite);var _ref4=tail?[tail.x,tail.y]:[0.5,0.9],fx=_ref4[0],fy=_ref4[1];return{x:pos.left+pos.width/2,y:pos.top+pos.height/2,ringX:pos.left+pos.width*fx,ringY:pos.top+pos.height*fy};}}return null;};_proto.
applyOverdriveVisuals=function applyOverdriveVisuals(){
var on=this.overdriveShown;
if(on&&!this.$overdriveFx.hasClass('active'))this.randomizeOverdrive();
this.$overdriveFx.toggleClass('active',on);
this.$overdriveFxBack.toggleClass('active',on);
this.$overdriveHaze.toggleClass('active',on);
this.$overdriveGround.toggleClass('active',on);
};_proto.
randomizeOverdrive=function randomizeOverdrive(){
var heatSource=this.abilityHolderCenter('turboblaze')||{x:320,y:180,ringX:320,ringY:230};
this.$overdriveGround.html(buildOverdriveHeatWaves(heatSource));

this.$overdriveGround.css('perspective-origin',heatSource.ringX.toFixed(1)+"px "+OVERDRIVE_HORIZON_Y+"px");
var teravolt=this.abilityHolderCenter('teravolt');

var frontArcs=buildOverdriveArcs(10,teravolt);

frontArcs+=buildOverdriveArcs(6,teravolt,[0.10,0.28]);
this.$overdriveFx.html(frontArcs);



this.$overdriveFxBack.html(buildOverdriveArcs(4,teravolt,[0,0.08],[3,50]));
};_proto.
updateWeather=function updateWeather(instant){var _this6=this;
if(!this.animating)return;
var isIntense=false;
var weather=this.battle.weather;
var terrain=this.battle.terrain;
if(!weather){
var Rooms=['gravity','magicroom','trickroom','wonderroom','escaperoom','inverseroom','rageroom'];
var activeVisual=this.battle.pseudoWeather.find(function(pw){return Rooms.includes(toID(pw[0]));});
if(activeVisual)weather=toID(activeVisual[0]);
}
if(this.battle.abilityActive(['Air Lock','Cloud Nine'])){weather='';}
if(weather==='desolateland'||weather==='primordialsea'||weather==='deltastream'||weather==='eclipse'){isIntense=true;}
var weatherhtml=this.weatherLeft();
weatherhtml+=this.terrainLeft();for(var _i36=0,_this$battle$pseudoWe2=
this.battle.pseudoWeather;_i36<_this$battle$pseudoWe2.length;_i36++){var pseudoWeather=_this$battle$pseudoWe2[_i36];weatherhtml+=this.pseudoWeatherLeft(pseudoWeather);}for(var _i38=0,_this$battle$sides10=
this.battle.sides;_i38<_this$battle$sides10.length;_i38++){var side=_this$battle$sides10[_i38];weatherhtml+=this.sideConditionsLeft(side);}
if(weatherhtml)weatherhtml="<br />"+weatherhtml;
var showWisps=terrain==='psychicterrain'&&this.battle.terrainBoosted;
var showWeakWisps=terrain==='psychicterrain'&&!this.battle.terrainBoosted;
var wispsWereOff=!this.$psychicWisps.hasClass('active')&&!this.$psychicWisps.hasClass('weak');
if((showWisps||showWeakWisps)&&wispsWereOff){this.randomizePsychicWisps();}
this.$psychicWisps.toggleClass('active',showWisps);
this.$psychicWisps.toggleClass('weak',showWeakWisps);
var showMistyClouds=terrain==='mistyterrain';
var mistyWereOff=!this.$mistyWisps.hasClass('active');
if(showMistyClouds&&mistyWereOff){this.randomizeMistyWisps();}
this.$mistyWisps.toggleClass('active',showMistyClouds);
this.updateMistyParticleCount();
var showOverdrive=this.battle.pseudoWeather.some(function(pw){return toID(pw[0])==='overdrive';});
if(showOverdrive!==this.overdriveShown){
this.overdriveShown=showOverdrive;

if(instant||!this.timeOffset){this.applyOverdriveVisuals();}else
{this.$overdriveFx.delay(this.timeOffset).queue(function(next){_this6.applyOverdriveVisuals();next();});}
}
var terrainClass=function(){return terrain?'weather terrainbox '+terrain+'weather'+(_this6.battle.terrainBoosted?' terrainboosted':''):'weather terrainbox';};
var applyFreshTerrainClass=function(){var _this6$$terrain$;
_this6.$terrain.css('transition','none');
_this6.$terrain.attr('class',terrainClass());
void((_this6$$terrain$=_this6.$terrain[0])==null?void 0:_this6$$terrain$.offsetHeight);
_this6.$terrain.css('transition','');
};
if(instant){
this.$weather.html('<em>'+weatherhtml+'</em>');
if(this.curWeather===weather&&this.curTerrain===terrain&&this.curTerrainBoosted===this.battle.terrainBoosted)return;
applyFreshTerrainClass();
this.$terrain.css('opacity',terrain?0.5:0);
this.curTerrain=terrain;
this.curTerrainBoosted=this.battle.terrainBoosted;
this.$weather.attr('class',weather?'weather weatherbox '+weather+'weather':'weather weatherbox');
this.$weather.css('opacity',isIntense||!weather?0.9:0.5);
this.curWeather=weather;
return;
}
if(weather!==this.curWeather){
this.$weather.animate({opacity:0},
this.curWeather?300:100,function(){
_this6.$weather.html('<em>'+weatherhtml+'</em>');
_this6.$weather.attr('class',weather?'weather weatherbox '+weather+'weather':'weather weatherbox');
_this6.$weather.animate({opacity:isIntense||!weather?0.9:0.5},300);
});
this.curWeather=weather;
}else
{this.$weather.html('<em>'+weatherhtml+'</em>');}
if(terrain!==this.curTerrain){
this.$terrain.animate({opacity:0},this.curTerrain?300:100,function(){
applyFreshTerrainClass();
_this6.$terrain.animate({opacity:terrain?0.5:0},300);
});
this.curTerrain=terrain;
this.curTerrainBoosted=this.battle.terrainBoosted;
}else if(this.battle.terrainBoosted!==this.curTerrainBoosted){
this.$terrain.attr('class',terrainClass());
this.curTerrainBoosted=this.battle.terrainBoosted;
}
};_proto.
addSideCondition=function addSideCondition(siden,id,instant,returning){
if(!this.animating)return;
var side=this.battle.sides[siden];
var spriteIndex=+side.isFar;
var x=side.x;
var y=side.y;
if(this.battle.gameType==='freeforall'){
x+=side.isFar?20:-20;
if(side.n>1){
x+=side.isFar?-140:140;
y+=side.isFar?14:-20;
}
}
switch(id){
case'auroraveil':
var auroraveil=new Sprite(BattleEffects.auroraveil,{display:'block',x:x,y:y,z:side.behind(-14),xscale:1,yscale:0,opacity:0.1},this);
this.$spritesFront[spriteIndex].append(auroraveil.$el);
this.sideConditions[siden][id]=[auroraveil];
auroraveil.anim({opacity:0.7,time:instant?0:400}).anim({opacity:0.3,time:instant?0:300});
break;
case'reflect':
var reflect=new Sprite(BattleEffects.reflect,{display:'block',x:x,y:y,z:side.behind(-17),xscale:1,yscale:0,opacity:0.1},this);
this.$spritesFront[spriteIndex].append(reflect.$el);
this.sideConditions[siden][id]=[reflect];
reflect.anim({opacity:0.7,time:instant?0:400}).anim({opacity:0.3,time:instant?0:300});
break;
case'safeguard':
var safeguard=new Sprite(BattleEffects.safeguard,{display:'block',x:x,y:y,z:side.behind(-20),xscale:1,yscale:0,opacity:0.1},this);
this.$spritesFront[spriteIndex].append(safeguard.$el);
this.sideConditions[siden][id]=[safeguard];
safeguard.anim({opacity:0.7,time:instant?0:400}).anim({opacity:0.3,time:instant?0:300});
break;
case'lightscreen':
var lightscreen=new Sprite(BattleEffects.lightscreen,{display:'block',x:x,y:y,z:side.behind(-23),xscale:1,yscale:0,opacity:0.1},this);
this.$spritesFront[spriteIndex].append(lightscreen.$el);
this.sideConditions[siden][id]=[lightscreen];
lightscreen.anim({opacity:0.7,time:instant?0:400}).anim({opacity:0.3,time:instant?0:300});
break;
case'mist':
var mist=new Sprite(BattleEffects.mist,{display:'block',x:x,y:y,z:side.behind(-27),xscale:1,yscale:0,opacity:0.1},this);
this.$spritesFront[spriteIndex].append(mist.$el);
this.sideConditions[siden][id]=[mist];
mist.anim({opacity:0.7,time:instant?0:400}).anim({opacity:0.3,time:instant?0:300});
break;
case'magicdust':
case'silverdust':{
var bodyWisps=buildDustWisps(18,'dustwisp-body',97,128,16,26,4,6.5,1.6);
var concentrationWisps=buildDustWisps(id==='magicdust'?30:20,'',16,30,14,24,2.6,3.8);
var glints=buildDustGlints(id==='silverdust'?17:11);
var rawHTML="<div class=\"sidecondition-dust sidecondition-"+id+"\" style=\"display:none;position:absolute\">"+bodyWisps+concentrationWisps+glints+"</div>";
var dust=new Sprite({rawHTML:rawHTML,w:220,h:130},{display:'block',x:x,y:y,z:side.behind(-30),xscale:1,yscale:1,opacity:0.01},this);
this.$spritesFront[spriteIndex].append(dust.$el);
this.sideConditions[siden][id]=[dust];
dust.anim({opacity:1,time:instant?0:400});
break;
}
case'stealthrock':{
var settlePos=[
{x:x+side.leftof(-90),y:y-5,scale:0.22},
{x:x+side.leftof(-35),y:y-30,scale:0.23},
{x:x+side.leftof(35),y:y-15,scale:0.23},
{x:x+side.leftof(90),y:y-30,scale:0.22}];

var liftedPos=[
{x:x+side.leftof(-110),y:y+80,scale:0.28},
{x:x+side.leftof(-55),y:y+105,scale:0.28},
{x:x+side.leftof(55),y:y+80,scale:0.28},
{x:x+side.leftof(110),y:y+100,scale:0.28}];

var startPos=returning?liftedPos:settlePos;
var startOpacity=returning?0.075:0.8;
var rock1=new Sprite(BattleEffects.rock1,{display:'block',x:startPos[0].x,y:startPos[0].y,z:side.z,opacity:startOpacity,scale:startPos[0].scale},this);
var rock2=new Sprite(BattleEffects.rock2,{display:'block',x:startPos[1].x,y:startPos[1].y,z:side.z,opacity:startOpacity,scale:startPos[1].scale},this);
var rock3=new Sprite(BattleEffects.rock1,{display:'block',x:startPos[2].x,y:startPos[2].y,z:side.z,opacity:startOpacity,scale:startPos[2].scale},this);
var rock4=new Sprite(BattleEffects.rock2,{display:'block',x:startPos[3].x,y:startPos[3].y,z:side.z,opacity:startOpacity,scale:startPos[3].scale},this);
this.$spritesFront[spriteIndex].append(rock1.$el);
this.$spritesFront[spriteIndex].append(rock2.$el);
this.$spritesFront[spriteIndex].append(rock3.$el);
this.$spritesFront[spriteIndex].append(rock4.$el);
this.sideConditions[siden][id]=[rock1,rock2,rock3,rock4];
if(returning){[rock1,rock2,rock3,rock4].forEach(function(rock,i){rock.anim({x:settlePos[i].x,y:settlePos[i].y,scale:settlePos[i].scale,opacity:0.8,time:1200},'swing');});}
break;
}
case'fluxscraps':
var rocks1=new Sprite(BattleEffects.rocks,{display:'block',x:x+side.leftof(-90),y:y+30,z:side.z,opacity:1,scale:0.5},this);
var rocks2=new Sprite(BattleEffects.rocks,{display:'block',x:x+side.leftof(-55),y:y+40,z:side.z,opacity:1,scale:0.5},this);
var rocks3=new Sprite(BattleEffects.rocks,{display:'block',x:x+side.leftof(25),y:y+35,z:side.z,opacity:1,scale:0.5},this);
var rocks4=new Sprite(BattleEffects.rocks,{display:'block',x:x+side.leftof(-5),y:y+45,z:side.z,opacity:1,scale:0.5},this);
[rocks1,rocks2,rocks3,rocks4].forEach(function(rock){rock.$el.css('filter','brightness(1.8) grayscale(0.3)');});
this.$spritesFront[spriteIndex].append(rocks1.$el);
this.$spritesFront[spriteIndex].append(rocks2.$el);
this.$spritesFront[spriteIndex].append(rocks3.$el);
this.$spritesFront[spriteIndex].append(rocks4.$el);
this.sideConditions[siden][id]=[rocks1,rocks2,rocks3,rocks4];
break;
case'caltrops':
var surge1=new Sprite(BattleEffects.greenmetal1,{display:'block',x:x+side.leftof(-45),y:y-25,z:side.z,opacity:0.5,scale:0.8},this);
var surge2=new Sprite(BattleEffects.greenmetal2,{display:'block',x:x+side.leftof(45),y:y-5,z:side.z,opacity:0.5,scale:0.8},this);
var surge3=new Sprite(BattleEffects.greenmetal1,{display:'block',x:x+side.leftof(30),y:y-40,z:side.z,opacity:0.5,scale:0.8},this);
this.$spritesFront[spriteIndex].append(surge1.$el);
this.$spritesFront[spriteIndex].append(surge2.$el);
this.$spritesFront[spriteIndex].append(surge3.$el);
this.sideConditions[siden][id]=[surge1,surge2,surge3];
break;
case'spikes':
var spikeArray=this.sideConditions[siden]['spikes'];
if(!spikeArray){
spikeArray=[];
this.sideConditions[siden]['spikes']=spikeArray;
}
var levels=this.battle.sides[siden].sideConditions['spikes'][1];
if(spikeArray.length<1&&levels>=1){
var spike1=new Sprite(BattleEffects.caltrop,{display:'block',x:x-25,y:y-40,z:side.z,scale:0.3},this);
this.$spritesFront[spriteIndex].append(spike1.$el);
spikeArray.push(spike1);
}
if(spikeArray.length<2&&levels>=2){
var spike2=new Sprite(BattleEffects.caltrop,{display:'block',x:x+30,y:y-45,z:side.z,scale:0.3},this);
this.$spritesFront[spriteIndex].append(spike2.$el);
spikeArray.push(spike2);
}
if(spikeArray.length<3&&levels>=3){
var spike3=new Sprite(BattleEffects.caltrop,{display:'block',x:x+50,y:y-40,z:side.z,scale:0.3},this);
this.$spritesFront[spriteIndex].append(spike3.$el);
spikeArray.push(spike3);
}
break;
case'toxicspikes':
var tspikeArray=this.sideConditions[siden]['toxicspikes'];
if(!tspikeArray){
tspikeArray=[];
this.sideConditions[siden]['toxicspikes']=tspikeArray;
}
var tspikeLevels=this.battle.sides[siden].sideConditions['toxicspikes'][1];
if(tspikeArray.length<1&&tspikeLevels>=1){
var tspike1=new Sprite(BattleEffects.poisoncaltrop,{display:'block',x:x+5,y:y-40,z:side.z,scale:0.3},this);
this.$spritesFront[spriteIndex].append(tspike1.$el);
tspikeArray.push(tspike1);
}
if(tspikeArray.length<2&&tspikeLevels>=2){
var tspike2=new Sprite(BattleEffects.poisoncaltrop,{display:'block',x:x-15,y:y-35,z:side.z,scale:0.3},this);
this.$spritesFront[spriteIndex].append(tspike2.$el);
tspikeArray.push(tspike2);
}
break;
case'stickyweb':
var web=new Sprite(BattleEffects.web,{display:'block',x:x+30,y:y-40,z:side.z,opacity:0.6,scale:0.7},this);
this.$spritesFront[spriteIndex].append(web.$el);
this.sideConditions[siden][id]=[web];
break;
case'toxicthread':
var toxicWeb=new Sprite(BattleEffects.web,{display:'block',x:x,y:y-25,z:side.z,opacity:0.6,scale:0.7},this);
toxicWeb.$el.css('filter','brightness(0) saturate(100%) invert(31%) sepia(85%) saturate(2454%) hue-rotate(259deg) brightness(85%) contrast(95%)');
this.$spritesFront[spriteIndex].append(toxicWeb.$el);
this.sideConditions[siden][id]=[toxicWeb];
break;
}
};_proto.
removeSideCondition=function removeSideCondition(siden,id,instant){
if(!this.animating)return;
if(this.sideConditions[siden][id]){
var sprites=this.sideConditions[siden][id];
if(instant){for(var _i40=0;_i40<
sprites.length;_i40++){var sprite=sprites[_i40];sprite.destroy();}
delete this.sideConditions[siden][id];
return;
}
if(id==='stealthrock'){
var side=this.battle.sides[siden];
var liftedPos=[
{x:function(x){return x+side.leftof(-110);},y:side.y+80},
{x:function(x){return x+side.leftof(-55);},y:side.y+105},
{x:function(x){return x+side.leftof(55);},y:side.y+80},
{x:function(x){return x+side.leftof(110);},y:side.y+100}];

var sideX=side.x;
for(var i=0;i<sprites.length;i++){
var _sprite=sprites[i];
var pos=liftedPos[i];
_sprite.anim({x:pos.x(sideX),y:pos.y,scale:0.28,opacity:0.15,time:1200},'swing');
setTimeout(function(spriteToDestroy){return function(){spriteToDestroy.$el.css('opacity',0.075);};}(_sprite),700);
}
delete this.sideConditions[siden][id];
return;
}
if(id==='magicdust'||id==='silverdust'){for(var _i42=0;_i42<
sprites.length;_i42++){var _sprite2=sprites[_i42];_sprite2.anim({opacity:0,time:500});}
setTimeout(function(){for(var _i44=0;_i44<sprites.length;_i44++){var _sprite3=sprites[_i44];_sprite3.destroy();}},500);
delete this.sideConditions[siden][id];
return;
}for(var _i46=0;_i46<
sprites.length;_i46++){var _sprite4=sprites[_i46];_sprite4.destroy();}
delete this.sideConditions[siden][id];
}
};_proto.
clearFieldForNewGame=function clearFieldForNewGame(){for(var _i48=0,_this$sideConditions2=
this.sideConditions;_i48<_this$sideConditions2.length;_i48++){var conditions=_this$sideConditions2[_i48];for(var id in conditions){for(var _i50=0,_conditions$id2=conditions[id];_i50<_conditions$id2.length;_i50++){var sprite=_conditions$id2[_i50];sprite.destroy();}}}
this.sideConditions=this.sideConditions.map(function(){return{};});for(var _i52=0,_this$$spritesFront2=

this.$spritesFront;_i52<_this$$spritesFront2.length;_i52++){var $layer=_this$$spritesFront2[_i52];$layer.empty();}
this.updateWeather(true);
};_proto.
resetSideConditions=function resetSideConditions(){
for(var siden=0;siden<this.sideConditions.length;siden++){
for(var id in this.sideConditions[siden]){this.removeSideCondition(siden,id);}
for(var _id in this.battle.sides[siden].sideConditions){this.addSideCondition(siden,_id,true);}
}
};_proto.
resetTurn=function resetTurn(){
if(this.battle.turn<=0){
this.$turn.html('');
return;
}
this.$turn.html("<div class=\"turn has-tooltip\" data-tooltip=\"field\" data-ownheight=\"1\">Turn "+this.battle.turn+"</div>");
};_proto.
incrementTurn=function incrementTurn(){
if(!this.animating)return;
var turn=this.battle.turn;
if(turn<=0)return;
var $prevTurn=this.$turn.children();
var $newTurn=$("<div class=\"turn has-tooltip\" data-tooltip=\"field\" data-ownheight=\"1\">Turn "+turn+"</div>");
$newTurn.css({opacity:0});
this.$turn.append($newTurn);
$newTurn.animate({opacity:1},500).animate({opacity:0.4},1500);
$prevTurn.animate({opacity:0},500,function(){$prevTurn.remove();});
this.updateAcceleration();
this.wait(500/this.acceleration);
};_proto.
updateAcceleration=function updateAcceleration(){
if(this.battle.turnsSinceMoved>2){this.acceleration=(this.battle.messageFadeTime<150?2:1)*Math.min(this.battle.turnsSinceMoved-1,3);}else
{
this.acceleration=this.battle.messageFadeTime<150?2:1;
if(this.battle.messageFadeTime<50)this.acceleration=3;
}
};_proto.
addPokemonSprite=function addPokemonSprite(pokemon){
var sprite=new PokemonSprite(Dex.getSpriteData(pokemon,pokemon.side.isFar,{gen:this.gen,mod:this.mod}),{x:pokemon.side.x,y:pokemon.side.y,z:pokemon.side.z,opacity:0},this,pokemon.side.isFar);
if(sprite.$el)this.$sprites[+pokemon.side.isFar].append(sprite.$el);
return sprite;
};_proto.
typeAnim=function typeAnim(pokemon,types){
var result=BattleLog.escapeHTML(types).split('/').map(function(type){return"<img src=\""+Dex.resourcePrefix+"sprites/types/"+encodeURIComponent(type)+".png\" alt=\""+type+"\" class=\"pixelated\" />";}).join(' ');
this.resultAnim(pokemon,result,'neutral');
};_proto.
resultAnim=function resultAnim(pokemon,result,type){
if(!this.animating)return;
var $effect=$('<div class="result '+type+'result"><strong>'+result+'</strong></div>');
this.$fx.append($effect);
$effect.delay(this.timeOffset).css({display:'block',opacity:0,top:pokemon.sprite.top-5,left:pokemon.sprite.left-75}).animate({opacity:1},1);
$effect.animate({opacity:0,top:pokemon.sprite.top-65},1000,'swing');
this.wait(this.acceleration<2?350:250);
pokemon.sprite.updateStatbar(pokemon);
if(this.acceleration<3)this.waitFor($effect);
};_proto.
abilityActivateAnim=function abilityActivateAnim(pokemon,result,isCounter){
if(!this.animating)return;
BattleSound.playEffect(isCounter?'audio/sfx/counter_ability_activation.wav':'audio/sfx/ability_activation.wav');
this.$fx.append("<div class=\"result abilityresult\"><strong>"+result+"</strong></div>");
var $effect=this.$fx.children().last();
$effect.delay(this.timeOffset).css({display:'block',opacity:0,top:pokemon.sprite.top+15,left:pokemon.sprite.left-75}).animate({opacity:1},1);
$effect.delay(800).animate({opacity:0},400,'swing');
this.wait(100);
pokemon.sprite.updateStatbar(pokemon);
if(this.acceleration<3)this.waitFor($effect);
};_proto.
damageAnim=function damageAnim(pokemon,damage){
if(!this.animating)return;
if(!pokemon.sprite.$statbar)return;
pokemon.sprite.updateHPText(pokemon);
var $hp=pokemon.sprite.$statbar.find('div.hp');
var w=pokemon.hpWidth(150);
var hpcolor=BattleScene.getHPColor(pokemon);
var callback;
if(hpcolor==='y'){callback=function(){$hp.addClass('hp-yellow');};}
if(hpcolor==='r'){callback=function(){$hp.addClass('hp-yellow hp-red');};}
if(damage==='100%'&&pokemon.hp>0)damage='99%';
this.resultAnim(pokemon,this.battle.hardcoreMode?'Damage':"&minus;"+damage,'bad');
$hp.animate({width:w,'border-right-width':w?1:0},350,callback);
};_proto.
healAnim=function healAnim(pokemon,damage){
if(!this.animating)return;
if(!pokemon.sprite.$statbar)return;
pokemon.sprite.updateHPText(pokemon);
var $hp=pokemon.sprite.$statbar.find('div.hp');
var w=pokemon.hpWidth(150);
var hpcolor=BattleScene.getHPColor(pokemon);
var callback;
if(hpcolor==='g'){callback=function(){$hp.removeClass('hp-yellow hp-red');};}
if(hpcolor==='y'){callback=function(){$hp.removeClass('hp-red');};}
this.resultAnim(pokemon,this.battle.hardcoreMode?'Heal':"+"+damage,'good');
$hp.animate({width:w,'border-right-width':w?1:0},350,callback);
};_proto.

removeEffect=function removeEffect(pokemon,id,instant){
pokemon.sprite.removeEffect(id,instant);
pokemon.sprite.updateAirborneIdle(pokemon,instant);
};_proto.
addEffect=function addEffect(pokemon,id,instant){
pokemon.sprite.updateAirborneIdle(pokemon,instant);
pokemon.sprite.addEffect(id,instant);
};_proto.
animSummon=function animSummon(pokemon,slot,instant){return pokemon.sprite.animSummon(pokemon,slot,instant);};_proto.
animUnsummon=function animUnsummon(pokemon,instant){return pokemon.sprite.animUnsummon(pokemon,instant);};_proto.
animDragIn=function animDragIn(pokemon,slot){return pokemon.sprite.animDragIn(pokemon,slot);};_proto.
animDragOut=function animDragOut(pokemon){return pokemon.sprite.animDragOut(pokemon);};_proto.
resetStatbar=function resetStatbar(pokemon,startHidden){return pokemon.sprite.resetStatbar(pokemon,startHidden);};_proto.
updateStatbar=function updateStatbar(pokemon,updatePrevhp,updateHp){return pokemon.sprite.updateStatbar(pokemon,updatePrevhp,updateHp);};_proto.
updateStatbarIfExists=function updateStatbarIfExists(pokemon,updatePrevhp,updateHp){return pokemon.sprite.updateStatbarIfExists(pokemon,updatePrevhp,updateHp);};_proto.
updateHeightScale=function updateHeightScale(pokemon){return pokemon.sprite.updateHeightScale(pokemon);};_proto.
animTransform=function animTransform(pokemon,useSpeciesAnim,isPermanent){return pokemon.sprite.animTransform(pokemon,useSpeciesAnim,isPermanent);};_proto.

clearEffects=function clearEffects(pokemon){return pokemon.sprite.clearEffects();};_proto.
removeTransform=function removeTransform(pokemon){return pokemon.sprite.removeTransform();};_proto.
animFaint=function animFaint(pokemon){return pokemon.sprite.animFaint(pokemon);};_proto.
animReset=function animReset(pokemon){return pokemon.sprite.animReset();};_proto.
anim=function anim(pokemon,end,transition){return pokemon.sprite.anim(end,transition);};_proto.
beforeMove=function beforeMove(pokemon){return pokemon.sprite.beforeMove();};_proto.
afterMove=function afterMove(pokemon){return pokemon.sprite.afterMove();};_proto.
setFrameHTML=function setFrameHTML(html){
this.customControls=true;
this.$frame.html(html);
};_proto.
setControlsHTML=function setControlsHTML(html){
this.customControls=true;
var $controls=this.$frame.parent().children('.battle-controls');
$controls.html(html);
};_proto.
preloadImage=function preloadImage(url){var _this7=this;
var token=url.replace(/\.(gif|png)$/,'').replace(/\//g,'-');
if(this.preloadCache[token]){return;}
this.preloadNeeded++;
this.preloadCache[token]=new Image();
this.preloadCache[token].onload=function(){_this7.preloadDone++;};
this.preloadCache[token].src=url;
};_proto.
preloadEffects=function preloadEffects(){
for(var i in BattleEffects){
if(i==='alpha'||i==='omega')continue;
var url=BattleEffects[i].url;
if(url)this.preloadImage(url);
}
this.preloadImage(Dex.resourcePrefix+'sprites/ani/substitute.gif');
this.preloadImage(Dex.resourcePrefix+'sprites/ani-back/substitute.gif');
};_proto.


disabledBgmIds=function disabledBgmIds(){return Dex.prefs('disabledbgm')||{};};_proto.
rollBgm=function rollBgm(){var _this$battle;
var disabled=this.disabledBgmIds();
var pool=BattleBGMTracks.map(function(_,i){return i+1;}).filter(function(n){return!disabled[BattleBGMTracks[n-1].id];});
if(!pool.length){this.setBgm(0);return;}

var gameNum=((_this$battle=this.battle)==null?void 0:_this$battle.gameNumber)||1;
var idx=(this.numericId+gameNum*7919)%pool.length;
if(pool.length>1&&pool[idx]===this.lastRolledBgmNum)idx=(idx+1)%pool.length;
this.lastRolledBgmNum=pool[idx];
this.setBgm(pool[idx]);
};_proto.
setBgm=function setBgm(bgmNum){
if(this.bgmNum===bgmNum)return;
this.bgmNum=bgmNum;
var fadeOutMs=this.musicPlayingSince!==null?BGM_FADE_OUT_MS:0;
var track=this.getBgmTrack(bgmNum);
if(!track){
if(this.bgm&&fadeOutMs){this.bgm.fadeOut(fadeOutMs);}else
if(this.bgm){this.bgm.destroy();}
this.bgm=null;
}else{
this.bgm=BattleSound.loadBgm(track.url,track.loopstart,track.loopend,this.bgm,fadeOutMs);
var elapsed=this.musicElapsed();
if(bgmNum in this.bgmStartedAt){this.bgm.seekTo(elapsed-this.bgmStartedAt[bgmNum],BGM_FADE_IN_MS,BGM_FADE_IN_DELAY_MS);}else
{this.bgmStartedAt[bgmNum]=elapsed;}
}
this.updateBgm();
};_proto.
musicElapsed=function musicElapsed(){return this.musicElapsedMs+(this.musicPlayingSince!==null?Date.now()-this.musicPlayingSince:0);};_proto.

getBgmTrack=function getBgmTrack(bgmNum){
if(bgmNum>=1&&bgmNum<=BattleBGMTracks.length)return BattleBGMTracks[bgmNum-1];
switch(bgmNum){
case 0:return null;
case 16:return{url:'audio/sv-star-barrage.mp3',loopstart:34969,loopend:434964};
case 17:return{url:'audio/PLACEHOLDER.mp3',loopstart:8323,loopend:89230};
case 18:return{url:'audio/svtm-carmine.mp3',loopstart:7744,loopend:13100};
case 19:return{url:'audio/PLACEHOLDER.mp3',loopstart:8323,loopend:89230};

case NECROZMA_ULTRA_BGM_NUM:return{url:'audio/usum-ultra-necrozma.mp3',loopstart:8323,loopend:89230};
case WAITING_BGM_NUM:return this.waitingBgmTrack;
default:return{url:'audio/PLACEHOLDER.mp3',loopstart:11389,loopend:62158};
}
};_proto.
updateBgm=function updateBgm(){









var nowPlaying=this.battle.turn>=0&&!this.battle.ended&&!this.battle.paused;
if(nowPlaying){
if(this.musicPlayingSince===null)this.musicPlayingSince=Date.now();
if(!this.bgm)this.rollBgm();
if(this.bgm)this.bgm.resume();
}else{
if(this.musicPlayingSince!==null){
this.musicElapsedMs+=Date.now()-this.musicPlayingSince;
this.musicPlayingSince=null;
}
if(this.bgm)this.bgm.pause();
}
};_proto.
resetBgm=function resetBgm(){if(this.bgm)this.bgm.stop();};_proto.

updateNecrozmaBgm=function updateNecrozmaBgm(){
var ultraActive=this.battle.sides.some(function(side){return side==null?void 0:side.active.some(function(poke){return(
poke&&!poke.fainted&&toID(poke.getSpeciesForme())==='necrozmaultra');});});
if(ultraActive&&this.preNecrozmaBgmNum===null){
this.preNecrozmaBgmNum=this.bgmNum;
this.setBgm(NECROZMA_ULTRA_BGM_NUM);
}else if(!ultraActive&&this.preNecrozmaBgmNum!==null){
var restoreBgmNum=this.preNecrozmaBgmNum;
this.preNecrozmaBgmNum=null;
this.setBgm(restoreBgmNum);
}
};_proto.

resetBgmForNewGame=function resetBgmForNewGame(){
this.preNecrozmaBgmNum=null;
this.musicElapsedMs=0;
this.musicPlayingSince=null;
this.bgmStartedAt={};
this.preWaitBgmNum=null;
this.bgmNum=0;
if(this.bgm){this.bgm.destroy();this.bgm=null;}
};_proto.

setWaitingMusic=function setWaitingMusic(active){
if(active){
if(this.preWaitBgmNum!==null)return;
this.preWaitBgmNum=this.bgmNum;
this.setBgm(this.waitingBgmTrack?WAITING_BGM_NUM:0);
}else{
if(this.preWaitBgmNum===null)return;
this.setBgm(this.preWaitBgmNum);
this.preWaitBgmNum=null;
}
};_proto.
destroy=function destroy(){
this.log.destroy();
if(this.$frame){
this.$frame.empty();

this.$frame.off();
}
if(this.bgm){
this.bgm.destroy();
this.bgm=null;
}
this.battle=null;
};BattleScene.
getHPColor=function getHPColor(pokemon){
var ratio=pokemon.hp/pokemon.maxhp;
if(ratio>0.5)return'g';
if(ratio>0.2)return'y';
return'r';
};return BattleScene;}();var
























Sprite=function(){


function Sprite(spriteData,pos,scene){this.scene=void 0;this.$el=null;this.sp=void 0;this.x=void 0;this.y=void 0;this.z=void 0;
this.scene=scene;
var sp=null;
if(spriteData){var _sp$fallbackUrls;
sp=spriteData;
var fallbackAttr=(_sp$fallbackUrls=sp.fallbackUrls)!=null&&_sp$fallbackUrls.length?" data-fallbacks=\""+sp.fallbackUrls.join('|')+"\" onerror=\"Dex.spriteNext(this)\"":'';
var rawHTML=sp.rawHTML||"<img src=\""+sp.url+"\" style=\"display:none;position:absolute\""+(sp.pixelated?' class="pixelated"':'')+fallbackAttr+" />";
this.$el=$(rawHTML);
}else
{sp={w:0,h:0,url:''};}
this.sp=sp;
this.x=pos.x;
this.y=pos.y;
this.z=pos.z;
if(pos.opacity!==0&&spriteData)this.$el.css(scene.pos(pos,sp));
if(!spriteData){
this.delay=function(){return this;};
this.anim=function(){return this;};
}
}var _proto2=Sprite.prototype;_proto2.
destroy=function destroy(){
if(this.$el)this.$el.remove();
this.$el=null;
this.scene=null;
};_proto2.
delay=function delay(time){
this.$el.delay(time);
return this;
};_proto2.
anim=function anim(end,transition){
end=Object.assign({x:this.x,y:this.y,z:this.z,scale:1,opacity:1,time:500},end);
if(end.time===0){
this.$el.css(this.scene.pos(end,this.sp));
return this;
}
this.$el.animate(this.scene.posT(end,this.sp,transition,this),end.time);
return this;
};return Sprite;}();var


PokemonSprite=function(_Sprite2){

















































































































































































function PokemonSprite(spriteData,pos,scene,isFrontSprite){var _this8;
_this8=_Sprite2.call(this,spriteData,pos,scene)||this;_this8.forme='';_this8.cryurl=undefined;_this8.subsp=null;_this8.$sub=null;_this8.isSubActive=false;_this8.$shadowShield=null;_this8.shadowShieldWisp=null;_this8.heightScale=1;_this8.magnetRiseBaseY=null;_this8.airborneIdleActive=null;_this8.airborneIdleBaseY=null;_this8.airborneIdleCheck=0;_this8.$statbar=null;_this8.isFrontSprite=void 0;_this8.isMissedPokemon=false;_this8.oldsp=null;_this8.statbarLeft=0;_this8.statbarTop=0;_this8.left=0;_this8.top=0;_this8.effects={};
_this8.cryurl=_this8.sp.cryurl;
_this8.isFrontSprite=isFrontSprite;
_this8.applyFarSideScale(_this8.sp);return _this8;
}_inheritsLoose(PokemonSprite,_Sprite2);var _proto3=PokemonSprite.prototype;_proto3.

applyFarSideScale=function applyFarSideScale(sp){
if(this.scene.mod!=='gen9indigostarstorm'||!this.isFrontSprite)return;
sp.w=Math.round(sp.w*FAR_SIDE_POKEMON_SCALE);
sp.h=Math.round(sp.h*FAR_SIDE_POKEMON_SCALE);
if(sp.y!==undefined)sp.y=Math.round(sp.y*FAR_SIDE_POKEMON_SCALE);
};_proto3.
setSpriteData=function setSpriteData(sp){var _sp$url,_sp$fallbackUrls2;
this.applyFarSideScale(sp);
this.sp=sp;
var $el=this.isSubActive?this.$sub:this.$el;
if(!$el)return;
$el.attr('src',sp.url);
$el.css('object-fit',(_sp$url=sp.url)!=null&&_sp$url.includes('/indigostarstorm-anim/')?'contain':'');
var el=$el[0];
el.dataset.fallbacks=(sp.fallbackUrls||[]).join('|');
if((_sp$fallbackUrls2=sp.fallbackUrls)!=null&&_sp$fallbackUrls2.length)el.setAttribute('onerror','Dex.spriteNext(this)');else
el.removeAttribute('onerror');
};_proto3.
updateIndigoFrameSize=function updateIndigoFrameSize(pokemon,sp){var _sp$url2,_this9=this;
if(this.scene.mod!=='gen9indigostarstorm')return;
if(!((_sp$url2=sp.url)!=null&&_sp$url2.includes('/indigostarstorm-anim/')))return;
var $el=this.isSubActive?this.$sub:this.$el;
if(!$el)return;
$el.css('object-fit','contain');
var expectedSrc=sp.url;
var applyNaturalSize=function(){var _this9$$sub,_BattleIndigoSizePlan2;
var el=$el[0];
var currentEl=_this9.isSubActive?(_this9$$sub=_this9.$sub)==null?void 0:_this9$$sub[0]:_this9.$el[0];
if(_this9.sp!==sp||currentEl!==el)return;
if(el.getAttribute('src')!==expectedSrc||!el.src.includes('/indigostarstorm-anim/'))return;
if(!el.naturalWidth||!el.naturalHeight)return;
var baseHeightm=pokemon.getSpecies().heightm||0;
if(!baseHeightm)return;
var tinySpecies=baseHeightm<0.5;
var sizeInfo=(_BattleIndigoSizePlan2=window.BattleIndigoSizePlan)==null?void 0:_BattleIndigoSizePlan2[String(pokemon.getSpecies().num)];
var planScale=sizeInfo==null?void 0:sizeInfo.scale;
var sizeModifier=1;
if(tinySpecies&&typeof planScale==='number'){sizeModifier=1/Math.max(0.75,Math.min(1.25,planScale));}
var referenceHeight=96*baseHeightm/1.6674*sizeModifier;
var farSideScale=_this9.isFrontSprite?FAR_SIDE_POKEMON_SCALE:1;
sp.w=Math.max(1,Math.round(referenceHeight*el.naturalWidth/el.naturalHeight*farSideScale));
sp.h=Math.max(1,Math.round(referenceHeight*farSideScale));
sp.pixelated=false;
var opacity=parseFloat($el.css('opacity')||'1');
$el.css(_this9.scene.pos({x:_this9.x,y:_this9.y,z:_this9.z,scale:_this9.heightScale,opacity:Number.isFinite(opacity)?opacity:1},sp));
};
var el=$el[0];
$el.off('load.indigo-size');
var onLoad=function(){
if($el.queue('fx').length){
$el.promise('fx').done(applyNaturalSize);
return;
}
applyNaturalSize();
};
$el.on('load.indigo-size',onLoad);
if(el.complete)onLoad();
};_proto3.
animIdleTransition=function animIdleTransition(from,to,instant){

};_proto3.
indigoAssetAvailable=function indigoAssetAvailable(url){
var result=PokemonSprite.indigoAssetCache.get(url);
if(!result){
result=fetch(url,{cache:'force-cache'}).then(function(response){return response.ok;})["catch"](function(){return false;});
PokemonSprite.indigoAssetCache.set(url,result);
}
return result;
};_proto3.
updateAirborneIdle=function updateAirborneIdle(pokemon,instant){var _this10=this;
if(this.scene.mod!=='gen9indigostarstorm')return;
var isAirborne=!pokemon.isGrounded();
var sp=Dex.getSpriteData(pokemon,this.isFrontSprite,{
gen:this.scene.gen,
mod:this.scene.mod,
airborne:isAirborne
});
this.setSpriteData(sp);
this.updateIndigoFrameSize(pokemon,sp);

if(isAirborne&&pokemon.hasVolatile('magnetrise')&&this.airborneIdleBaseY!==null){
this.y=this.airborneIdleBaseY;
this.airborneIdleBaseY=null;
}
if(isAirborne&&this.airborneIdleActive===isAirborne&&
!pokemon.hasVolatile('magnetrise')&&this.airborneIdleBaseY===null&&
this.magnetRiseBaseY===null){
this.airborneIdleCheck++;
var _check=this.airborneIdleCheck;
void this.indigoAssetAvailable(sp.url).then(function(available){
if(!available||_check!==_this10.airborneIdleCheck||!_this10.airborneIdleActive)return;
if(_this10.airborneIdleBaseY!==null||pokemon.hasVolatile('magnetrise'))return;
_this10.airborneIdleBaseY=_this10.y;
_this10.y+=30;
_this10.anim({scale:_this10.heightScale,time:instant?0:500},'decel');
});
}
if(this.airborneIdleActive===isAirborne)return;
this.airborneIdleActive=isAirborne;
this.airborneIdleCheck++;
var check=this.airborneIdleCheck;
if(isAirborne){
this.animIdleTransition('ground','air',instant);
void this.indigoAssetAvailable(sp.url).then(function(available){
if(!available||check!==_this10.airborneIdleCheck||!_this10.airborneIdleActive)return;
if(pokemon.hasVolatile('magnetrise')||_this10.magnetRiseBaseY!==null)return;
if(_this10.airborneIdleBaseY!==null)return;
_this10.airborneIdleBaseY=_this10.y;
_this10.y+=30;
_this10.anim({scale:_this10.heightScale,time:instant?0:500},'decel');
});
}else{
this.animIdleTransition('air','ground',instant);
if(this.airborneIdleBaseY!==null){
this.y=this.airborneIdleBaseY;
this.airborneIdleBaseY=null;
this.anim({scale:this.heightScale,time:instant?0:500},'decel');
}
}
};_proto3.
destroy=function destroy(){
if(this.$el)this.$el.remove();
this.$el=null;
if(this.$statbar)this.$statbar.remove();
this.$statbar=null;
if(this.$sub)this.$sub.remove();
this.$sub=null;
this.scene=null;
};_proto3.
delay=function delay(time){
this.$el.delay(time);
if(this.$sub)this.$sub.delay(time);
return this;
};_proto3.
anim=function anim(end,transition){
end=Object.assign({x:this.x,y:this.y,z:this.z,scale:this.heightScale,opacity:1,time:500},end);
var _ref5=this.isSubActive?[this.$sub,this.subsp]:[this.$el,this.sp],$el=_ref5[0],sp=_ref5[1];
$el.animate(this.scene.posT(end,sp,transition,this),end.time);
return this;
};_proto3.
behindx=function behindx(offset){return this.x+(this.isFrontSprite?1:-1)*offset;};_proto3.
behindy=function behindy(offset){return this.y+(this.isFrontSprite?-1:1)*offset;};_proto3.
leftof=function leftof(offset){return this.x+(this.isFrontSprite?1:-1)*offset;};_proto3.
behind=function behind(offset){return this.z+(this.isFrontSprite?1:-1)*offset;};_proto3.
removeTransform=function removeTransform(){var _sp$fallbackUrls3;
if(!this.scene.animating)return;
if(!this.oldsp)return;
var sp=this.oldsp;
this.cryurl=sp.cryurl;
this.sp=sp;
this.oldsp=null;
var $el=this.isSubActive?this.$sub:this.$el;
$el.attr('src',sp.url);
var el=$el[0];
el.dataset.fallbacks=(sp.fallbackUrls||[]).join('|');
if((_sp$fallbackUrls3=sp.fallbackUrls)!=null&&_sp$fallbackUrls3.length)el.setAttribute('onerror','Dex.spriteNext(this)');else
el.removeAttribute('onerror');
$el.css(this.scene.pos({x:this.x,y:this.y,z:this.isSubActive?this.behind(30):this.z,opacity:this.$sub?0.3:1},sp));
};_proto3.


animSub=function animSub(instant,noAnim,cloneSpecies){
if(!this.scene.animating)return;
if(this.$sub)return;
var subsp=Dex.getSpriteData(cloneSpecies||'substitute',this.isFrontSprite,{gen:this.scene.gen,mod:this.scene.mod});
this.subsp=subsp;
this.$sub=$('<img src="'+subsp.url+'" style="display:block;opacity:0;position:absolute"'+(subsp.pixelated?' class="pixelated"':'')+' />');
this.scene.$spritesFront[+this.isFrontSprite].append(this.$sub);
this.isSubActive=true;
if(instant){
if(!noAnim)this.animReset();
return;
}
this.$el.animate(this.scene.pos({x:this.x,y:this.y,z:this.behind(30),opacity:0.3},this.sp),500);
this.$sub.css(this.scene.pos({x:this.x,y:this.y+50,z:this.z,opacity:0},subsp));
this.$sub.animate(this.scene.pos({x:this.x,y:this.y,z:this.z},subsp),500);
this.scene.waitFor(this.$sub);
};_proto3.
animSubFade=function animSubFade(instant){
if(!this.$sub||!this.scene.animating)return;
this.isSubActive=false;
if(instant){
this.$sub.remove();
this.$sub=null;
this.animReset();
return;
}
if(this.scene.timeOffset){
this.$el.delay(this.scene.timeOffset);
this.$sub.delay(this.scene.timeOffset);
}
this.$sub.animate(this.scene.pos({x:this.x,y:this.y-50,z:this.z,opacity:0},this.subsp),500);
this.$sub=null;
this.anim({time:500});
if(this.scene.animating)this.scene.waitFor(this.$el);
};_proto3.

animShadowShield=function animShadowShield(instant){
if(!this.scene.animating)return;
if(this.$shadowShield)return;
var silhouetteFilter='brightness(0) saturate(100%) invert(20%) sepia(45%) saturate(1500%) hue-rotate(230deg) brightness(70%) contrast(105%) url(#shadowshield-distortion) blur(0.6px)';
this.$shadowShield=$('<img src="'+this.sp.url+'" style="display:block;opacity:0;position:absolute;filter:'+silhouetteFilter+';"'+(this.sp.pixelated?' class="pixelated"':'')+' />');
this.scene.$spritesFront[+this.isFrontSprite].append(this.$shadowShield);
var wisps=buildDustWisps(12,'dustwisp-shadowshield',10,20,14,32,2.4,3.8)+
buildEdgeWisps(28,'dustwisp-shadowshield-edge',6,12,6,14,1.6,2.6);
var rawHTML="<div class=\"pokemoneffect-shadowshield\" style=\"display:none;position:absolute\">"+wisps+"</div>";
var wispSprite=new Sprite({rawHTML:rawHTML,w:96,h:96},{display:'block',x:this.x,y:this.y,z:this.behind(-5),xscale:1,yscale:1,opacity:0.01},this.scene);
this.scene.$spritesFront[+this.isFrontSprite].append(wispSprite.$el);
this.shadowShieldWisp=wispSprite;
if(instant){
this.$shadowShield.css(this.scene.pos({x:this.x,y:this.y,z:this.z,opacity:1},this.sp));
this.$el.css('opacity',0);
wispSprite.$el.css({display:'block',opacity:1});
return;
}
this.$shadowShield.css(this.scene.pos({x:this.x,y:this.y,z:this.z,opacity:0},this.sp));
this.$shadowShield.animate(this.scene.pos({x:this.x,y:this.y,z:this.z,opacity:1},this.sp),600);
this.$el.animate({opacity:0},600);
wispSprite.anim({opacity:1,time:600});
this.scene.waitFor(this.$shadowShield);
};_proto3.
animShadowShieldFade=function animShadowShieldFade(instant){
if(!this.$shadowShield)return;
var $shield=this.$shadowShield;
var wisp=this.shadowShieldWisp;
this.$shadowShield=null;
this.shadowShieldWisp=null;
if(instant||!this.scene.animating){
$shield.remove();
this.$el.css('opacity',1);
if(wisp)wisp.destroy();
return;
}

$shield.animate({opacity:0},300,function(){$shield.remove();});
this.$el.animate({opacity:1},300);
if(wisp){
wisp.anim({opacity:0,time:300});
setTimeout(function(){wisp.destroy();},300);
}
};_proto3.
beforeMove=function beforeMove(){
if(!this.scene.animating)return false;
if(!this.isSubActive)return false;
this.isSubActive=false;
this.anim({time:300});
this.$sub.animate(this.scene.pos({x:this.leftof(-50),y:this.y,z:this.z,opacity:0.5},this.subsp),300);for(var _i54=0,_this$scene$battle$si2=
this.scene.battle.sides;_i54<_this$scene$battle$si2.length;_i54++){var side=_this$scene$battle$si2[_i54];for(var _i56=0,_side$active6=side.active;_i56<_side$active6.length;_i56++){var active=_side$active6[_i56];if(active&&active.sprite!==this){active.sprite.delay(300);}}}
this.scene.wait(300);
this.scene.waitFor(this.$el);
return true;
};_proto3.
afterMove=function afterMove(){var _this11=this;
if(!this.scene.animating)return false;
if(!this.$sub||this.isSubActive)return false;
this.isSubActive=true;
this.$sub.delay(300);
this.$el.add(this.$sub).promise().done(function(){
if(!_this11.$sub||!_this11.$el)return;
_this11.$el.animate(_this11.scene.pos({x:_this11.x,y:_this11.y,z:_this11.behind(30),opacity:0.3},_this11.sp),300);
_this11.anim({time:300});
});
return false;
};_proto3.
removeSub=function removeSub(){
if(!this.$sub)return;
this.isSubActive=false;
if(!this.scene.animating){this.$sub.remove();}else
{
var $sub=this.$sub;
$sub.animate({opacity:0},function(){$sub.remove();});
}
this.$sub=null;
};_proto3.
reset=function reset(pokemon){var _pokemon$holdDownTarg;
this.clearEffects();
if(pokemon.volatiles.formechange||pokemon.volatiles.terastallize){
if(!this.oldsp)this.oldsp=this.sp;
this.sp=Dex.getSpriteData(pokemon,this.isFrontSprite,{gen:this.scene.gen,mod:this.scene.mod});
}else if(this.oldsp){
this.sp=this.oldsp;
this.oldsp=null;
}






if(this.$el){var _this$sp$fallbackUrls;
this.$el.stop(true,false);
this.$el.remove();
var fallbackAttr=(_this$sp$fallbackUrls=this.sp.fallbackUrls)!=null&&_this$sp$fallbackUrls.length?" data-fallbacks=\""+this.sp.fallbackUrls.join('|')+"\" onerror=\"Dex.spriteNext(this)\"":'';
var $newEl=$("<img src=\""+this.sp.url+"\" style=\"display:none;position:absolute\""+(this.sp.pixelated?' class="pixelated"':'')+fallbackAttr+" />");
this.$el=$newEl;
}
if(!pokemon.isActive()){
if(this.$statbar){
this.$statbar.remove();
this.$statbar=null;
}
return;
}
if(this.$el)this.scene.$sprites[+this.isFrontSprite].append(this.$el);
this.recalculatePos(pokemon.slot);


if((_pokemon$holdDownTarg=pokemon.holdDownTarget)!=null&&_pokemon$holdDownTarg.sprite&&pokemon.volatiles['holddown']){
this.x=pokemon.holdDownTarget.sprite.x;
this.y=pokemon.holdDownTarget.sprite.y;
this.z=pokemon.holdDownTarget.sprite.behind(-30);
}
this.resetStatbar(pokemon);
this.$el.css(this.scene.pos({display:'block',x:this.x,y:this.y,z:this.z},this.sp));
for(var id in pokemon.volatiles)this.addEffect(id,true);
for(var _id2 in pokemon.turnstatuses)this.addEffect(_id2,true);
for(var _id3 in pokemon.movestatuses)this.addEffect(_id3,true);
this.updateAirborneIdle(pokemon,true);
};_proto3.
animReset=function animReset(){
if(!this.scene.animating)return;
if(this.$sub){
this.isSubActive=true;
this.$el.stop(true,false);
this.$sub.stop(true,false);
this.$el.css(this.scene.pos({x:this.x,y:this.y,z:this.behind(30),opacity:0.3,scale:this.heightScale},this.sp));
this.$sub.css(this.scene.pos({x:this.x,y:this.y,z:this.z},this.subsp));
}else{
this.$el.stop(true,false);
this.$el.css(this.scene.pos({x:this.x,y:this.y,z:this.z,scale:this.heightScale},this.sp));
}
};_proto3.
updateHeightScale=function updateHeightScale(pokemon){
var baseHeightm=pokemon.getSpecies().heightm||0;
var currentHeightm=pokemon.currentHeightm;
var newScale=baseHeightm&&currentHeightm?currentHeightm/baseHeightm:1;
if(newScale===this.heightScale)return;
this.heightScale=newScale;
if(!this.scene.animating)return;


var end={x:this.x,y:this.y,z:this.z,scale:newScale,opacity:1,time:400};
var _ref6=this.isSubActive?[this.$sub,this.subsp]:[this.$el,this.sp],$el=_ref6[0],sp=_ref6[1];
$el.animate(this.scene.posT(end,sp,undefined,this),{duration:end.time,queue:false});
};_proto3.
recalculatePos=function recalculatePos(slot){
var moreActive=this.scene.activeCount-1;
var statbarOffset=0;
var isFFA=this.scene.battle.gameType==='freeforall';
if(isFFA){
moreActive++;
if(slot)slot++;
}
if(this.scene.gen<=4&&moreActive){
this.x=(slot-0.52)*(this.isFrontSprite?1:-1)*-55;
this.y=(this.isFrontSprite?1:-1)+1;
if(this.isFrontSprite)statbarOffset=30*slot;
if(!this.isFrontSprite)statbarOffset=-28*slot;
}else{
switch(moreActive){
case 0:
this.x=0;
break;
case 1:
if(this.sp.pixelated){this.x=(slot*-100+18)*(this.isFrontSprite?1:-1);}else
{this.x=(slot*-75+18)*(this.isFrontSprite?1:-1);}
break;
case 2:
this.x=(slot*-70+20)*(this.isFrontSprite?1:-1);
break;
}
this.y=this.isFrontSprite?slot*7:slot*-10;



if(moreActive===1){
var isRightSide=this.isFrontSprite&&slot===0||!this.isFrontSprite&&slot===1;
if(isRightSide){
this.y-=10;
this.x+=12;
}
}
if(moreActive===1&&this.scene.activeCount===2&&!isFFA&&this.scene.gen>4){

var frontTeamCenter=this.sp.pixelated?-26:-13.5;
var backTeamCenter=this.sp.pixelated?38:25.5;
var teamCenter=this.isFrontSprite?frontTeamCenter:backTeamCenter;
var groupCenter=(frontTeamCenter+backTeamCenter)/2;
this.x=teamCenter+(this.x-teamCenter)*1.2-groupCenter;

var positionScale=this.scene.gen===5?
2-this.z/200:
1.5-0.5*(this.z/200);

var sideSpacing=11/positionScale;
this.y+=this.isFrontSprite?sideSpacing:-sideSpacing;

this.x+=56/positionScale;
this.y-=57/positionScale;
if(slot===1){
var partnerSpacing=((this.sp.pixelated?100:75)+12)*1.2;
this.x+=(this.isFrontSprite?-1:1)*partnerSpacing*0.25;
this.y-=10/positionScale;
}
}
if(this.isFrontSprite)statbarOffset=17*slot;
if(this.isFrontSprite&&!moreActive&&this.sp.pixelated)statbarOffset=15;
if(!this.isFrontSprite)statbarOffset=-7*slot;
if(this.isFrontSprite&&moreActive===2)statbarOffset=14*slot-10;
}
if(this.scene.gen<=2){statbarOffset+=this.isFrontSprite?20:1;}else
if(this.scene.gen<=3){statbarOffset+=this.isFrontSprite?30:5;}else
if(this.scene.gen!==5){statbarOffset+=this.isFrontSprite?30:20;}
var pos=this.scene.pos({x:this.x,y:this.y,z:this.z},{w:0,h:96});
pos.top+=40;
this.left=pos.left;
this.top=pos.top;
this.statbarLeft=pos.left-80;
this.statbarTop=pos.top-73-statbarOffset;
if(this.statbarTop<-4)this.statbarTop=-4;
if(moreActive){
if(!!slot===this.isFrontSprite){this.$el.prependTo(this.$el.parent());}else
{this.$el.appendTo(this.$el.parent());}
}
};_proto3.
animSummon=function animSummon(pokemon,slot,instant){
if(!this.scene.animating)return;
this.scene.$sprites[+this.isFrontSprite].append(this.$el);
this.recalculatePos(slot);
if(this.scene.mod==='gen9indigostarstorm'&&!pokemon.isGrounded()&&
!pokemon.hasVolatile('magnetrise')&&this.airborneIdleBaseY===null){
this.airborneIdleBaseY=this.y;
this.y+=30;
}
if(!instant){this.$el.css(this.scene.pos({display:'block',x:this.x,y:this.y-10,z:this.z,scale:0,opacity:0},this.sp));}
this.updateAirborneIdle(pokemon,instant);

if(instant){
this.$el.css('display','block');
this.animReset();
this.resetStatbar(pokemon);
if(pokemon.hasVolatile('substitute'))this.animSub(true);
return;
}
if(this.cryurl){BattleSound.playEffect(this.cryurl);}
this.$el.css(this.scene.pos({display:'block',x:this.x,y:this.y-10,z:this.z,scale:0,opacity:0},this.sp));
this.scene.showEffect('pokeball',{opacity:0,x:this.x,y:this.y+30,z:this.behind(50),scale:0.7},{opacity:1,x:this.x,y:this.y-10,z:this.z,time:300/this.scene.acceleration},'ballistic2','fade');
if(this.scene.gen<=4){this.delay(this.scene.timeOffset+300/this.scene.acceleration).anim({x:this.x,y:this.y,z:this.z,time:400/this.scene.acceleration});}else
{this.delay(this.scene.timeOffset+300/this.scene.acceleration).anim({x:this.x,y:this.y+30,z:this.z,time:400/this.scene.acceleration}).anim({x:this.x,y:this.y,z:this.z,time:300/this.scene.acceleration},'accel');}
if(this.sp.shiny&&this.scene.acceleration<2)BattleOtherAnims.shiny.anim(this.scene,[this]);
this.scene.waitFor(this.$el);
if(pokemon.hasVolatile('substitute')){
this.animSub(true,true);
this.$sub.css(this.scene.pos({x:this.x,y:this.y,z:this.z},this.subsp));
this.$el.animate(this.scene.pos({x:this.x,y:this.y,z:this.behind(30),opacity:0.3},this.sp),300);
}
this.resetStatbar(pokemon,true);
this.scene.updateSidebars();
this.$statbar.css({display:'block',left:this.statbarLeft,top:this.statbarTop+20,opacity:0});
this.$statbar.delay(300/this.scene.acceleration).animate({top:this.statbarTop,opacity:1},400/this.scene.acceleration);
this.dogarsCheck(pokemon);
};_proto3.
animDragIn=function animDragIn(pokemon,slot){
if(!this.scene.animating)return;
this.scene.$sprites[+this.isFrontSprite].append(this.$el);
this.recalculatePos(slot);

this.$el.css(this.scene.pos({display:'block',x:this.leftof(-100),y:this.y,z:this.z,opacity:0},this.sp));
this.delay(300).anim({x:this.x,y:this.y,z:this.z,time:400},'decel');
if(!!this.scene.animating&&this.sp.shiny)BattleOtherAnims.shiny.anim(this.scene,[this]);
this.scene.waitFor(this.$el);
this.scene.timeOffset=700;
this.resetStatbar(pokemon,true);
this.scene.updateSidebars();
this.$statbar.css({display:'block',left:this.statbarLeft+(this.isFrontSprite?-100:100),top:this.statbarTop,opacity:0});
this.$statbar.delay(300).animate({left:this.statbarLeft,opacity:1},400);
this.dogarsCheck(pokemon);
};_proto3.
animDragOut=function animDragOut(pokemon){
if(!this.scene.animating)return this.animUnsummon(pokemon,true);
if(this.$sub){
this.isSubActive=false;
var $sub=this.$sub;
$sub.animate(this.scene.pos({x:this.leftof(100),y:this.y,z:this.z,opacity:0,time:400},this.subsp),function(){$sub.remove();});
this.$sub=null;
}
this.anim({x:this.leftof(100),y:this.y,z:this.z,opacity:0,time:400},'accel');
this.updateStatbar(pokemon,true);
var $statbar=this.$statbar;
if($statbar){
this.$statbar=null;
$statbar.animate({left:this.statbarLeft-(this.isFrontSprite?-100:100),opacity:0},300/this.scene.acceleration,function(){$statbar.remove();});
}
};_proto3.
animUnsummon=function animUnsummon(pokemon,instant){
this.removeSub();
if(!this.scene.animating||instant){
this.$el.hide();
if(this.$statbar){
this.$statbar.remove();
this.$statbar=null;
}
return;
}
if(this.scene.gen<=4){this.anim({x:this.x,y:this.y-25,z:this.z,scale:0,opacity:0,time:400/this.scene.acceleration});}else
{this.anim({x:this.x,y:this.y-40,z:this.z,scale:0,opacity:0,time:400/this.scene.acceleration});}
this.scene.showEffect('pokeball',{opacity:1,x:this.x,y:this.y-40,z:this.z,scale:0.7,time:300/this.scene.acceleration},{opacity:0,x:this.x,y:this.y,z:this.behind(50),time:700/this.scene.acceleration},'ballistic2');
if(this.scene.acceleration<3)this.scene.wait(600/this.scene.acceleration);
this.updateStatbar(pokemon,true);
var $statbar=this.$statbar;
if($statbar){
this.$statbar=null;
$statbar.animate({left:this.statbarLeft+(this.isFrontSprite?50:-50),opacity:0},
300/this.scene.acceleration,function(){$statbar.remove();});
}
};_proto3.
animFaint=function animFaint(pokemon){var _this12=this;
this.removeSub();
if(!this.scene.animating){
this.$el.remove();
if(this.$statbar){
this.$statbar.remove();
this.$statbar=null;
}
return;
}
this.updateStatbar(pokemon,false,true);
this.scene.updateSidebars();
if(this.cryurl){BattleSound.playEffect(this.cryurl);}
this.anim({y:this.y-80,opacity:0},'accel');
this.scene.waitFor(this.$el);
this.$el.promise().done(function(){_this12.$el.remove();});
var $statbar=this.$statbar;
if($statbar){
this.$statbar=null;
$statbar.animate({opacity:0},300,function(){$statbar.remove();});
}
};_proto3.




























animTransform=function animTransform(pokemon,useSpeciesAnim,isPermanent){var _sp$fallbackUrls4,_this13=this;
if(!this.scene.animating&&!isPermanent)return;
var sp=Dex.getSpriteData(pokemon,this.isFrontSprite,{gen:this.scene.gen,mod:this.scene.mod});
this.applyFarSideScale(sp);
var oldsp=this.sp;
if(isPermanent){this.oldsp=null;}else
if(!this.oldsp){this.oldsp=oldsp;}
this.sp=sp;
this.cryurl=sp.cryurl;
if(!this.scene.animating)return;
var speciesid=toID(pokemon.getSpeciesForme());
var doCry=false;
var skipAnim=!pokemon.isActive();

var scene=this.scene;
if(useSpeciesAnim&&!skipAnim){
if(speciesid==='kyogreprimal'){
BattleOtherAnims.primalalpha.anim(scene,[this]);
doCry=true;
}else if(speciesid==='groudonprimal'){
BattleOtherAnims.primalomega.anim(scene,[this]);
doCry=true;
}else if(speciesid==='necrozmaultra'){
BattleOtherAnims.ultraburst.anim(scene,[this]);
doCry=true;
}else if(speciesid==='zygardecomplete'){BattleOtherAnims.powerconstruct.anim(scene,[this]);}else
if(speciesid==='wishiwashischool'||speciesid==='greninjaash'){BattleOtherAnims.schoolingin.anim(scene,[this]);}else
if(speciesid==='wishiwashi'){BattleOtherAnims.schoolingout.anim(scene,[this]);}else
if(speciesid==='mimikyubusted'||speciesid==='feraligatrmegabusted'||speciesid==='aegislash'||speciesid==='aegislashblade'){}else
if(speciesid==='palafinhero'){skipAnim=true;}else
{
BattleOtherAnims.megaevo.anim(scene,[this]);
doCry=true;
}
}

var fallbackAttr=(_sp$fallbackUrls4=sp.fallbackUrls)!=null&&_sp$fallbackUrls4.length?" data-fallbacks=\""+sp.fallbackUrls.join('|')+"\" onerror=\"Dex.spriteNext(this)\"":'';
var $newEl=$('<img src="'+sp.url+'" style="display:block;opacity:0;position:absolute"'+(sp.pixelated?' class="pixelated"':'')+fallbackAttr+' />');
$newEl.css(this.scene.pos({x:this.x,y:this.y,z:this.z,yscale:0,xscale:0,opacity:0},sp));
if(skipAnim){
this.$el.replaceWith($newEl);
this.$el=$newEl;
this.animReset();
}else{
this.$el.animate(this.scene.pos({x:this.x,y:this.y,z:this.z,yscale:0,xscale:0,opacity:0.3},oldsp),300,function(){
if(_this13.cryurl&&doCry){BattleSound.playEffect(_this13.cryurl);}
_this13.$el.replaceWith($newEl);
_this13.$el=$newEl;
_this13.sp=sp;
_this13.updateIndigoFrameSize(pokemon,sp);
_this13.$el.css(scene.pos({x:_this13.x,y:_this13.y,z:_this13.z,yscale:0,xscale:0,opacity:0},sp));
_this13.$el.animate(scene.pos({x:_this13.x,y:_this13.y,z:_this13.z,opacity:1},sp),300);
});
this.scene.wait(500);
}
this.scene.updateSidebars();
if(isPermanent){this.resetStatbar(pokemon);}else
{this.updateStatbar(pokemon);}
this.updateAirborneIdle(pokemon,isPermanent);
};_proto3.
pokeEffect=function pokeEffect(id){if(id==='protect'||id==='magiccoat'||id==='guard'||id==='mirrorshield'){this.effects[id][0].anim({scale:1.2,opacity:1,time:100}).anim({opacity:0.4,time:300});}};_proto3.
addEffect=function addEffect(id,instant){
if(id in this.effects){
this.pokeEffect(id);
return;
}
var spriten=+this.isFrontSprite;
if(id==='substitute'||id==='shedtail'){this.animSub(instant);}else
if(id==='shadowshielded'){this.animShadowShield(instant);}else
if(id==='leechseed'){
var pos1={display:'block',x:this.x-30,y:this.y-40,z:this.z,scale:0.2,opacity:0.6};
var pos2={display:'block',x:this.x+40,y:this.y-35,z:this.z,scale:0.2,opacity:0.6};
var pos3={display:'block',x:this.x+20,y:this.y-25,z:this.z,scale:0.2,opacity:0.6};
var leechseed1=new Sprite(BattleEffects.energyball,pos1,this.scene);
var leechseed2=new Sprite(BattleEffects.energyball,pos2,this.scene);
var leechseed3=new Sprite(BattleEffects.energyball,pos3,this.scene);
this.scene.$spritesFront[spriten].append(leechseed1.$el);
this.scene.$spritesFront[spriten].append(leechseed2.$el);
this.scene.$spritesFront[spriten].append(leechseed3.$el);
this.effects['leechseed']=[leechseed1,leechseed2,leechseed3];
}else if(id==='protect'||id==='magiccoat'||id==='guard'||id==='guardlv2'||id==='mirrorshield'){
var protectEffect=id==='guard'||id==='guardlv2'?BattleEffects.guard:id==='mirrorshield'?BattleEffects.mirrorshield:BattleEffects.protect;
var protect=new Sprite(protectEffect,{display:'block',x:this.x,y:this.y,z:this.behind(-15),xscale:1,yscale:0,opacity:0.1},this.scene);
this.scene.$spritesFront[spriten].append(protect.$el);
this.effects[id]=[protect];
protect.anim({opacity:0.9,time:instant?0:400}).anim({opacity:0.4,time:instant?0:300});
}else if(id==='skyattack'){
var concentrationWisps=buildDustWisps(14,'',10,16,8,14,2.2,3.2);
var glints=buildDustGlints(7,10,80);
var rawHTML="<div class=\"pokemoneffect-skyattack\" style=\"display:none;position:absolute\">"+concentrationWisps+glints+"</div>";
var skyattack=new Sprite({rawHTML:rawHTML,w:96,h:96},{display:'block',x:this.x,y:this.y,z:this.z,xscale:1,yscale:1,opacity:0.01},this.scene);
this.scene.$spritesFront[spriten].append(skyattack.$el);
this.effects[id]=[skyattack];
skyattack.anim({opacity:1,time:instant?0:400});
}else if(id==='magnetrise'){
var RISE=30;
this.magnetRiseBaseY=this.y;
this.y+=RISE;
this.anim({scale:this.heightScale,time:instant?0:500},'decel');
var _rawHTML="<div class=\"pokemoneffect-magnetrise\" style=\"display:none;position:absolute\">"+buildMagnetRiseParticles(7,RISE+6,RISE+14)+"</div>";
var magnetrise=new Sprite({rawHTML:_rawHTML,w:96,h:96},{display:'block',x:this.leftof(-18),y:this.magnetRiseBaseY,z:this.z,xscale:1,yscale:1,opacity:0.01},this.scene);
this.scene.$spritesFront[spriten].append(magnetrise.$el);
this.effects[id]=[magnetrise];
magnetrise.anim({opacity:1,time:instant?0:400});
}
};_proto3.
removeEffect=function removeEffect(id,instant){
if(id==='formechange')this.removeTransform();
if(id==='substitute')this.animSubFade(instant);
if(id==='shadowshielded')this.animShadowShieldFade(instant);
if(id==='magnetrise'&&this.magnetRiseBaseY!==null){
this.y=this.magnetRiseBaseY;
this.magnetRiseBaseY=null;
this.anim({scale:this.heightScale,time:instant?0:500},'decel');
}
if(id==='skyattack'&&this.effects[id]&&!instant){
var sprites=this.effects[id];for(var _i58=0;_i58<
sprites.length;_i58++){var sprite=sprites[_i58];sprite.anim({opacity:0,time:400});}
setTimeout(function(){for(var _i60=0;_i60<sprites.length;_i60++){var _sprite5=sprites[_i60];_sprite5.destroy();}},400);
delete this.effects[id];
return;
}
if(id==='magnetrise'&&this.effects[id]&&!instant){
var _sprites=this.effects[id];for(var _i62=0;_i62<
_sprites.length;_i62++){var _sprite6=_sprites[_i62];_sprite6.anim({opacity:0,time:400});}
setTimeout(function(){for(var _i64=0;_i64<_sprites.length;_i64++){var _sprite7=_sprites[_i64];_sprite7.destroy();}},400);
delete this.effects[id];
return;
}
if(this.effects[id]){for(var _i66=0,_this$effects$id2=
this.effects[id];_i66<_this$effects$id2.length;_i66++){var _sprite8=_this$effects$id2[_i66];_sprite8.destroy();}
delete this.effects[id];
}
};_proto3.
clearEffects=function clearEffects(){
for(var id in this.effects)this.removeEffect(id,true);
this.animSubFade(true);
this.removeTransform();
};_proto3.
dogarsCheck=function dogarsCheck(pokemon){
if(pokemon.side.isFar)return;
if(pokemon.speciesForme==='Koffing'&&/dogars/i.exec(pokemon.name)){this.scene.setBgm(-1);}else
if(this.scene.bgmNum===-1){this.scene.rollBgm();}
};_proto3.

getClassForPosition=function getClassForPosition(slot){


var position=[' leftstatbar',this.scene.activeCount===3?' centerstatbar':' rightstatbar',' rightstatbar'];
return position[slot];
};_proto3.
getStatbarHTML=function getStatbarHTML(pokemon){
var buf='<div class="statbar'+(this.isFrontSprite?' lstatbar':' rstatbar')+this.getClassForPosition(pokemon.slot)+'" style="display: none">';
var ignoreNick=this.isFrontSprite&&(this.scene.battle.ignoreOpponent||this.scene.battle.ignoreNicks);
buf+="<strong>"+BattleLog.escapeHTML(ignoreNick?pokemon.speciesForme:pokemon.name);
var gender=pokemon.gender;
if(gender==='M'||gender==='F'){buf+=" <img src=\""+Dex.fxPrefix+"gender-"+gender.toLowerCase()+".png\" alt=\""+gender+"\" width=\"7\" height=\"10\" class=\"pixelated\" />";}
buf+=pokemon.level===100?"":" <small>L"+pokemon.level+"</small>";
var symbol='';
if(pokemon.speciesForme.includes('-Mega'))symbol='mega';else
if(pokemon.speciesForme==='Kyogre-Primal')symbol='alpha';else
if(pokemon.speciesForme==='Groudon-Primal')symbol='omega';
if(symbol){buf+=" <img src=\""+Dex.resourcePrefix+"sprites/misc/"+symbol+".png\" alt=\""+symbol+"\" style=\"vertical-align:text-bottom;\" />";}
if(pokemon.terastallized){buf+=" <img src=\""+Dex.resourcePrefix+"sprites/types/Tera"+pokemon.terastallized+".png\" alt=\"Tera-"+pokemon.terastallized+"\" style=\"vertical-align:text-bottom;\" height=\"16\" width=\"16\" />";}
buf+="</strong><div class=\"hpbar\"><div class=\"hptext\"></div><div class=\"hptextborder\"></div><div class=\"prevhp\"><div class=\"hp\"></div></div><div class=\"status\"></div>";
buf+="</div>";
return buf;
};_proto3.
resetStatbar=function resetStatbar(pokemon,startHidden){
if(this.$statbar){
this.$statbar.remove();
this.$statbar=null;
}
this.updateStatbar(pokemon,true);
if(!startHidden&&this.$statbar){this.$statbar.css({display:'block',left:this.statbarLeft,top:this.statbarTop,opacity:1});}
};_proto3.
updateStatbarIfExists=function updateStatbarIfExists(pokemon,updatePrevhp,updateHp){if(this.$statbar){this.updateStatbar(pokemon,updatePrevhp,updateHp);}};_proto3.
updateStatbar=function updateStatbar(pokemon,updatePrevhp,updateHp){
if(!this.scene.animating)return;
if(!pokemon.isActive()){
if(this.$statbar)this.$statbar.hide();
return;
}
if(!this.$statbar){
this.$statbar=$(this.getStatbarHTML(pokemon));
this.scene.$stat.append(this.$statbar);
updatePrevhp=true;
}
var hpcolor;
if(updatePrevhp||updateHp){
hpcolor=BattleScene.getHPColor(pokemon);
var w=pokemon.hpWidth(150);
var $hp=this.$statbar.find('.hp');
$hp.css({width:w,'border-right-width':w?1:0});
if(hpcolor==='g')$hp.removeClass('hp-yellow hp-red');else
if(hpcolor==='y')$hp.removeClass('hp-red').addClass('hp-yellow');else
$hp.addClass('hp-yellow hp-red');
this.updateHPText(pokemon);
}
if(updatePrevhp){
var $prevhp=this.$statbar.find('.prevhp');
$prevhp.css('width',pokemon.hpWidth(150)+1);
if(hpcolor==='g')$prevhp.removeClass('prevhp-yellow prevhp-red');else
if(hpcolor==='y')$prevhp.removeClass('prevhp-red').addClass('prevhp-yellow');else
$prevhp.addClass('prevhp-yellow prevhp-red');
}
var status='';
var STATUS_ICON_PATH=Dex.resourcePrefix+"sprites/status-is/";
var statusIcons={
brn:"Burn_IS.png",
psn:"Poison_IS.png",
tox:"Toxic_IS.png",
slp:"Sleep_IS.png",
par:"Paralysis_IS.png",
frz:"Frozen_IS.png",
aura:"Aura_IS.png",
bubbleblight:"Bubbleblight_IS.png",
dragonblight:"Dragonblight_IS.png",
drowsy:"Drowsy_IS.png",
fear:"Fear_IS.png",
frostbite:"Frostbite_IS.png"
};
if(pokemon.status&&statusIcons[pokemon.status]){
var file=statusIcons[pokemon.status];
status+="<img src=\""+STATUS_ICON_PATH+file+"\" class=\"status-icon\" alt=\""+pokemon.status+"\" /> ";
}
if(pokemon.terastallized){status+="<img src=\""+Dex.resourcePrefix+"sprites/types/"+encodeURIComponent(pokemon.terastallized)+".png\" alt=\""+pokemon.terastallized+"\" class=\"pixelated\" /> ";}else
if(pokemon.volatiles.typechange&&pokemon.volatiles.typechange[1]){
var types=pokemon.volatiles.typechange[1].split('/');for(var _i68=0;_i68<
types.length;_i68++){var type=types[_i68];status+='<img src="'+Dex.resourcePrefix+'sprites/types/'+encodeURIComponent(type)+'.png" alt="'+type+'" class="pixelated" /> ';}
}
if(pokemon.volatiles.typeadd){
var _type2=pokemon.volatiles.typeadd[1];
status+='+<img src="'+Dex.resourcePrefix+'sprites/types/'+_type2+'.png" alt="'+_type2+'" class="pixelated" /> ';
}
for(var stat in pokemon.boosts){if(pokemon.boosts[stat]){status+='<span class="'+pokemon.getBoostType(stat)+'">'+pokemon.getBoost(stat)+'</span> ';}}
for(var i in pokemon.volatiles){
if(i==='needles'&&pokemon.volatiles[i][2]){status+="<span class=\"bad\">Needles&nbsp;["+pokemon.volatiles[i][2]+"]</span> ";}else
{status+=PokemonSprite.getEffectTag(i);}
}
for(var _i69 in pokemon.turnstatuses){
if(_i69==='roost'&&!pokemon.getTypeList().includes('Flying'))continue;
status+=PokemonSprite.getEffectTag(_i69);
}
for(var _i70 in pokemon.movestatuses){status+=PokemonSprite.getEffectTag(_i70);}
var statusbar=this.$statbar.find('.status');
statusbar.html(status);
};PokemonSprite.
getEffectTag=function getEffectTag(id){
var effect=PokemonSprite.statusTable[id];
if(typeof effect==='string')return effect;
if(effect===null)return PokemonSprite.statusTable[id]='';
if(effect===undefined){
var label="[["+id+"]]";
if(Dex.species.get(id).exists){label=Dex.species.get(id).name;}else
if(Dex.items.get(id).exists){label=Dex.items.get(id).name;}else
if(Dex.moves.get(id).exists){label=Dex.moves.get(id).name;}else
if(Dex.abilities.get(id).exists){label=Dex.abilities.get(id).name;}else
if(BattleNatures[id.substr(0,1).toUpperCase()+id.substr(1).toLowerCase()]){label=id.substr(0,1).toUpperCase()+id.substr(1).toLowerCase();}
effect=[label,'neutral'];
}
return PokemonSprite.statusTable[id]="<span class=\""+effect[1]+"\">"+effect[0].replace(/ /g,'&nbsp;')+"</span> ";
};_proto3.
updateHPText=function updateHPText(pokemon){
if(!this.$statbar)return;
var $hptext=this.$statbar.find('.hptext');
var $hptextborder=this.$statbar.find('.hptextborder');
if(pokemon.maxhp===48||this.scene.battle.hardcoreMode&&pokemon.maxhp===100){
$hptext.hide();
$hptextborder.hide();
}else if(this.scene.battle.hardcoreMode||this.scene.battle.reportExactHP){
$hptext.html(pokemon.hp+"/");
$hptext.show();
$hptextborder.show();
}else{
$hptext.html(pokemon.hpWidth(100)+"%");
$hptext.show();
$hptextborder.show();
}
};return PokemonSprite;}(Sprite);PokemonSprite.statusTable={formechange:null,typechange:null,typeadd:null,trapped:null,throatchop:['Throat Chop','bad'],confusion:['Confused','bad'],healblock:['Heal Block','bad'],flashfire:['Flash Fire','good'],imprison:['Imprisoning foe','good'],autotomize:['Lightened','neutral'],miracleeye:['Miracle Eye','bad'],foresight:['Foresight','bad'],discombobulate:['Discombobulate','neutral'],transform:['Transformed','neutral'],powertrick:['Power Trick','neutral'],curse:['Curse','bad'],nightmare:['Nightmare','bad'],attract:['Infatuation','bad'],torment:['Torment','bad'],taunt:['Taunt','bad'],disable:['Disable','bad'],embargo:['Embargo','bad'],ingrain:['Ingrain','good'],aquaring:['Aqua Ring','good'],stockpile1:['Stockpile','good'],stockpile2:['Stockpile&times;2','good'],stockpile3:['Stockpile&times;3','good'],stockpile4:['Stockpile&times;4','good'],stockpile5:['Stockpile&times;5','good'],stockpile6:['Stockpile&times;6','good'],perish0:['Perish now','bad'],perish1:['Perish next turn','bad'],perish2:['Perish in 2','bad'],perish3:['Perish in 3','bad'],airballoon:['Balloon','good'],leechseed:['Leech Seed','bad'],encore:['Encore','bad'],mustrecharge:['Must recharge','bad'],bide:['Bide','good'],magnetrise:['Magnet Rise','good'],smackdown:['Smack Down','bad'],focusenergy:['Critical Hit Boost','good'],dragoncheer:['Dragon Cheer','good'],slowstart:['Slow Start','bad'],protosynthesisatk:['Protosynthesis: Atk','good'],protosynthesisdef:['Protosynthesis: Def','good'],protosynthesisspa:['Protosynthesis: SpA','good'],protosynthesisspd:['Protosynthesis: SpD','good'],protosynthesisspe:['Protosynthesis: Spe','good'],quarkdriveatk:['Quark Drive: Atk','good'],quarkdrivedef:['Quark Drive: Def','good'],quarkdrivespa:['Quark Drive: SpA','good'],quarkdrivespd:['Quark Drive: SpD','good'],quarkdrivespe:['Quark Drive: Spe','good'],fallen1:['Fallen: 1','good'],fallen2:['Fallen: 2','good'],fallen3:['Fallen: 3','good'],fallen4:['Fallen: 4','good'],fallen5:['Fallen: 5','good'],noretreat:['No Retreat','bad'],octolock:['Octolock','bad'],tarshot:['Tar Shot','bad'],saltcure:['Salt Cure','bad'],syrupbomb:['Syrupy','bad'],doomdesire:null,futuresight:null,mimic:['Mimic','good'],watersport:['Water Sport','good'],mudsport:['Mud Sport','good'],substitute:null,allured:['Allured','bad'],uproar:null,rage:['Rage','neutral'],roost:['Landed','neutral'],protect:['Protect','good'],guard:['Guard','good'],guardlv2:['GuardLv2','good'],mirrorshield:['Mirror Shield','good'],quickguard:['Quick Guard','good'],wideguard:['Wide Guard','good'],craftyshield:['Crafty Shield','good'],matblock:['Mat Block','good'],maxguard:['Max Guard','good'],helpinghand:['Helping Hand','good'],magiccoat:['Magic Coat','good'],destinybond:['Destiny Bond','good'],snatch:['Snatch','good'],grudge:['Grudge','good'],charge:['Charge','good'],endure:['Endure','good'],focuspunch:['Focusing','neutral'],shelltrap:['Trap set','neutral'],powder:['Powder','bad'],electrify:['Electrify','bad'],glaiverush:['Glaive Rush','bad'],ragepowder:['Rage Powder','good'],followme:['Follow Me','good'],instruct:['Instruct','neutral'],beakblast:['Beak Blast','neutral'],laserfocus:['Laser Focus','good'],spotlight:['Spotlight','neutral'],itemremoved:null,bind:['Bind','bad'],clamp:['Clamp','bad'],firespin:['Fire Spin','bad'],infestation:['Infestation','bad'],magmastorm:['Magma Storm','bad'],sandtomb:['Sand Tomb','bad'],snaptrap:['Snap Trap','bad'],thundercage:['Thunder Cage','bad'],whirlpool:['Whirlpool','bad'],wrap:['Wrap','bad'],bubbletrap:['Bubble Trap','bad'],burrow:['Burrowed','good'],coil:['Coiled','good'],defeathered:['Defeathered','bad'],disperse:['Dispersed','good'],fairylockfree:['Freed','good'],harden:['Hardened','good'],hitchhiking:['Hitchhiking','good'],hyperspacebarrier:['Hyperspace Barrier','good'],lagging:['Lagging','bad'],leap:['Sky High','good'],liquify:['Liquified','good'],needles:['Needles','bad'],shadowshielded:['Obscured','good'],shelter:['Shelter','good'],spent:['Spent','bad'],tripped:['Tripped','bad'],skyattack:['Sky Attack','good'],windswept:['Windswept','good'],revealed:['Revealed','bad'],rainboweffect:['Rainbow','good'],luckeffect:['Luck','good'],airborne:['Airborne','good']};PokemonSprite.indigoAssetCache=new Map();







Object.assign($.easing,{
ballisticUp:function(x,t,b,c,d){return-3*x*x+4*x;},
ballisticDown:function(x,t,b,c,d){
x=1-x;
return 1-(-3*x*x+4*x);
},
quadUp:function(x,t,b,c,d){
x=1-x;
return 1-x*x;
},
quadDown:function(x,t,b,c,d){return x*x;}
});







var BattleEffects={
wisp:{url:'wisp.png',w:100,h:100},
poisonwisp:{url:'poisonwisp.png',w:100,h:100},
waterwisp:{url:'waterwisp.png',w:100,h:100},
mudwisp:{url:'mudwisp.png',w:100,h:100},
blackwisp:{url:'blackwisp.png',w:100,h:100},
fireball:{url:'fireball.png',w:64,h:64},
bluefireball:{url:'bluefireball.png',w:64,h:64},
icicle:{url:'icicle.png',w:80,h:60},
pinkicicle:{url:'icicle-pink.png',w:80,h:60},
lightning:{url:'lightning.png',w:41,h:229},
rocks:{url:'rocks.png',w:100,h:100},
rock1:{url:'rock1.png',w:64,h:80},
rock2:{url:'rock2.png',w:66,h:72},
rock3:{url:'rock3.png',w:66,h:72},
leaf1:{url:'leaf1.png',w:32,h:26},
leaf2:{url:'leaf2.png',w:40,h:26},
bone:{url:'bone.png',w:29,h:29},
caltrop:{url:'caltrop.png',w:80,h:80},
greenmetal1:{url:'greenmetal1.png',w:45,h:45},
greenmetal2:{url:'greenmetal2.png',w:45,h:45},
poisoncaltrop:{url:'poisoncaltrop.png',w:80,h:80},
shadowball:{url:'shadowball.png',w:100,h:100},
energyball:{url:'energyball.png',w:100,h:100},
electroball:{url:'electroball.png',w:100,h:100},
mistball:{url:'mistball.png',w:100,h:100},
iceball:{url:'iceball.png',w:100,h:100},
flareball:{url:'flareball.png',w:100,h:100},
moon:{url:'moon.png',w:100,h:100},
pokeball:{url:'pokeball.png',w:24,h:24},
fist:{url:'fist.png',w:55,h:49},
fist1:{url:'fist1.png',w:49,h:55},
foot:{url:'foot.png',w:50,h:75},
topbite:{url:'topbite.png',w:108,h:64},
bottombite:{url:'bottombite.png',w:108,h:64},
web:{url:'web.png',w:120,h:122},
leftclaw:{url:'leftclaw.png',w:44,h:60},
rightclaw:{url:'rightclaw.png',w:44,h:60},
leftslash:{url:'leftslash.png',w:57,h:56},
rightslash:{url:'rightslash.png',w:57,h:56},
leftchop:{url:'leftchop.png',w:100,h:130},
rightchop:{url:'rightchop.png',w:100,h:130},
angry:{url:'angry.png',w:30,h:30},
heart:{url:'heart.png',w:30,h:30},
pointer:{url:'pointer.png',w:100,h:100},
sword:{url:'sword.png',w:48,h:100},
impact:{url:'impact.png',w:127,h:119},
stare:{url:'stare.png',w:100,h:35},
shine:{url:'shine.png',w:127,h:119},
feather:{url:'feather.png',w:100,h:38},
shell:{url:'shell.png',w:100,h:91.5},
petal:{url:'petal.png',w:60,h:60},
gear:{url:'gear.png',w:100,h:100},
alpha:{url:'alpha.png',w:80,h:80},
omega:{url:'omega.png',w:80,h:80},
rainbow:{url:'rainbow.png',w:128,h:128},
zsymbol:{url:'z-symbol.png',w:150,h:100},
ultra:{url:'ultra.png',w:113,h:165},
hitmark:{url:'hitmarker.png',w:100,h:100},
protect:{rawHTML:'<div class="turnstatus-protect" style="display:none;position:absolute" />',w:100,h:70},
guard:{rawHTML:'<div class="turnstatus-guard" style="display:none;position:absolute" />',w:100,h:70},
guardlv2:{rawHTML:'<div class="turnstatus-guard" style="display:none;position:absolute" />',w:100,h:70},
mirrorshield:{rawHTML:'<div class="turnstatus-mirrorshield" style="display:none;position:absolute" />',w:100,h:70},
auroraveil:{rawHTML:'<div class="sidecondition-auroraveil" style="display:none;position:absolute" />',w:100,h:50},
reflect:{rawHTML:'<div class="sidecondition-reflect" style="display:none;position:absolute" />',w:100,h:50},
safeguard:{rawHTML:'<div class="sidecondition-safeguard" style="display:none;position:absolute" />',w:100,h:50},
lightscreen:{rawHTML:'<div class="sidecondition-lightscreen" style="display:none;position:absolute" />',w:100,h:50},
mist:{rawHTML:'<div class="sidecondition-mist" style="display:none;position:absolute" />',w:100,h:50}



};
(function(){
if(!window.Dex||!Dex.resourcePrefix)return;
for(var id in BattleEffects){
if(!BattleEffects[id].url)continue;
BattleEffects[id].url=Dex.fxPrefix+BattleEffects[id].url;
}
})();

var BattleBackdropsThree=[
'bg-gen3.png',
'bg-gen3-cave.png',
'bg-gen3-ocean.png',
'bg-gen3-sand.png',
'bg-gen3-forest.png',
'bg-gen3-arena.png'];

var BattleBackdropsFour=[
'bg-gen4.png',
'bg-gen4-cave.png',
'bg-gen4-snow.png',
'bg-gen4-indoors.png',
'bg-gen4-water.png'];

var BattleBackdropsFive=[
'bg-beach.png',
'bg-beachshore.png',
'bg-desert.png',
'bg-meadow.png',
'bg-thunderplains.png',
'bg-city.png',
'bg-earthycave.png',
'bg-mountain.png',
'bg-volcanocave.png',
'bg-dampcave.png',
'bg-forest.png',
'bg-river.png',
'bg-deepsea.png',
'bg-icecave.png',
'bg-route.png'];

var BattleBackdrops=[
'bg-aquacordetown.jpg',
'bg-beach.jpg',
'bg-city.jpg',
'bg-dampcave.jpg',
'bg-darkbeach.jpg',
'bg-darkcity.jpg',
'bg-darkmeadow.jpg',
'bg-deepsea.jpg',
'bg-desert.jpg',
'bg-earthycave.jpg',
'bg-elite4drake.jpg',
'bg-forest.jpg',
'bg-icecave.jpg',
'bg-leaderwallace.jpg',
'bg-library.jpg',
'bg-meadow.jpg',
'bg-orasdesert.jpg',
'bg-orassea.jpg',
'bg-skypillar.jpg'];


var BattleOtherAnims={
hitmark:{
anim:function(scene,_ref7){var attacker=_ref7[0];
scene.showEffect('hitmark',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1},
{opacity:0.5,time:250},'linear','fade');
}
},
attack:{
anim:function(scene,_ref8){var attacker=_ref8[0],defender=_ref8[1];
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.1,opacity:1},
{x:defender.x,y:defender.y,z:defender.behind(40),scale:1,opacity:0.5},'linear');
}
},
contactattack:{
anim:function(scene,_ref9){var attacker=_ref9[0],defender=_ref9[1];
attacker.anim({x:defender.x,y:defender.y+80,z:defender.behind(-30),time:400},'ballistic');
attacker.anim({x:defender.x,y:defender.y+5,z:defender.z,time:100});
attacker.anim({time:500},'ballistic2Back');
defender.delay(450);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
scene.wait(500);
}
},
xattack:{
anim:function(scene,_ref10){var attacker=_ref10[0],defender=_ref10[1];
scene.showEffect('wisp',
{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:1,time:400},
{x:defender.leftof(-20),y:defender.y,z:defender.behind(20),scale:3,opacity:0,time:700},'linear');
scene.showEffect('wisp',{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:1,time:700},
{x:defender.leftof(-20),y:defender.y,z:defender.behind(20),scale:3,opacity:0,time:1000},'linear');
defender.delay(480);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:200},'swing');
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
attacker.anim({x:defender.leftof(-30),y:defender.y+80,z:defender.behind(-30),time:400},'ballistic');
attacker.anim({x:defender.leftof(30),y:defender.y+5,z:defender.z,time:100});
attacker.anim({x:defender.leftof(30),y:defender.y+80,z:defender.behind(-30),time:200},'ballisticUp');
attacker.anim({x:defender.leftof(-30),y:defender.y+5,z:defender.z,time:100});
attacker.anim({time:500},'ballistic2Back');
}
},
slashattack:{
anim:function(scene,_ref11){var attacker=_ref11[0],defender=_ref11[1];
attacker.anim({x:defender.x,y:defender.y+80,z:defender.behind(-30),time:400},'ballistic');
attacker.anim({x:defender.x,y:defender.y+5,z:defender.z,time:100});
attacker.anim({time:500},'ballistic2Back');
defender.delay(450);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
scene.showEffect('rightslash',{x:defender.x,y:defender.y,z:defender.z,scale:1,opacity:1,time:500},{scale:3,opacity:0,time:800},'linear','fade');
}
},
clawattack:{
anim:function(scene,_ref12){var attacker=_ref12[0],defender=_ref12[1];
attacker.anim({x:defender.leftof(-30),y:defender.y+80,z:defender.behind(-30),time:400},'ballistic');
attacker.anim({x:defender.leftof(30),y:defender.y+5,z:defender.z,time:100});
attacker.anim({x:defender.leftof(30),y:defender.y+80,z:defender.behind(-30),time:200},'ballisticUp');
attacker.anim({x:defender.leftof(-30),y:defender.y+5,z:defender.z,time:100});
attacker.anim({time:500},'ballistic2Back');
defender.delay(450);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:200},'swing');
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
scene.showEffect('leftclaw',
{x:defender.x-20,y:defender.y+20,z:defender.z,scale:0,opacity:1,time:400},
{x:defender.x-20,y:defender.y+20,z:defender.z,scale:3,opacity:0,time:700},
'linear','fade');
scene.showEffect('leftclaw',
{x:defender.x-20,y:defender.y-20,z:defender.z,scale:0,opacity:1,time:400},
{x:defender.x-20,y:defender.y-20,z:defender.z,scale:3,opacity:0,time:700},
'linear','fade');
scene.showEffect('rightclaw',
{x:defender.x+20,y:defender.y+20,z:defender.z,scale:0,opacity:1,time:700},
{x:defender.x+20,y:defender.y+20,z:defender.z,scale:3,opacity:0,time:1000},
'linear','fade');
scene.showEffect('rightclaw',
{x:defender.x+20,y:defender.y-20,z:defender.z,scale:0,opacity:1,time:700},
{x:defender.x+20,y:defender.y-20,z:defender.z,scale:3,opacity:0,time:1000},
'linear','fade');
}
},
punchattack:{
anim:function(scene,_ref13){var attacker=_ref13[0],defender=_ref13[1];
scene.showEffect('wisp',
{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:1,time:400},
{x:defender.leftof(-20),y:defender.y,z:defender.behind(20),scale:3,opacity:0,time:700},
'linear');
scene.showEffect('wisp',
{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:1,time:500},
{x:defender.leftof(-20),y:defender.y,z:defender.behind(20),scale:3,opacity:0,time:800},
'linear');
scene.showEffect('fist',
{x:defender.x,y:defender.y,z:defender.z,scale:1,opacity:1,time:400},
{x:defender.leftof(-20),y:defender.y,z:defender.behind(20),scale:2,opacity:0,time:800},
'linear');
attacker.anim({x:defender.leftof(20),y:defender.y,z:defender.behind(-20),time:400},'ballistic2Under');
attacker.anim({x:defender.x,y:defender.y,z:defender.z,time:50});
attacker.anim({time:500},'ballistic2');
defender.delay(425);
defender.anim({x:defender.leftof(-15),y:defender.y,z:defender.behind(15),time:50},'swing');
defender.anim({time:300},'swing');
}
},
bite:{
anim:function(scene,_ref14){var attacker=_ref14[0],defender=_ref14[1];
scene.showEffect('topbite',
{x:defender.x,y:defender.y+50,z:defender.z,scale:0.5,opacity:0,time:370},
{x:defender.x,y:defender.y+10,z:defender.z,scale:0.5,opacity:1,time:500},
'linear','fade');
scene.showEffect('bottombite',
{x:defender.x,y:defender.y-50,z:defender.z,scale:0.5,opacity:0,time:370},
{x:defender.x,y:defender.y-10,z:defender.z,scale:0.5,opacity:1,time:500},
'linear','fade');
}
},
kick:{
anim:function(scene,_ref15){var attacker=_ref15[0],defender=_ref15[1];
scene.showEffect('foot',
{x:defender.x,y:defender.y,z:defender.z,scale:1,opacity:1,time:400},
{x:defender.x,y:defender.y-20,z:defender.behind(15),scale:2,opacity:0,time:800},
'linear');
}
},
fastattack:{
anim:function(scene,_ref16){var attacker=_ref16[0],defender=_ref16[1];
scene.showEffect('wisp',
{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:0.5,time:260},
{scale:2,opacity:0,time:560},
'linear');
scene.showEffect('wisp',
{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:0.5,time:310},
{scale:2,opacity:0,time:610},
'linear');
scene.showEffect(attacker.sp,
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0.3,time:50},
{x:defender.x,y:defender.y,z:defender.behind(70),time:350},
'accel','fade');
scene.showEffect(attacker.sp,
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0.3,time:100},
{x:defender.x,y:defender.y,z:defender.behind(70),time:400},
'accel','fade');
attacker.anim({x:defender.x,y:defender.y,z:defender.behind(70),time:300,opacity:0.5},'accel');
attacker.anim({x:defender.x,y:defender.x,z:defender.behind(100),opacity:0,time:100},'linear');
attacker.anim({x:attacker.x,y:attacker.y,z:attacker.behind(70),opacity:0,time:1},'linear');
attacker.anim({opacity:1,time:500},'decel');
defender.delay(260);
defender.anim({z:defender.behind(30),time:100},'swing');
defender.anim({time:300},'swing');
}
},
fastanimattack:{
anim:function(scene,_ref17){var attacker=_ref17[0],defender=_ref17[1];
attacker.anim({z:attacker.behind(-70),time:50,opacity:1},'decel');
attacker.anim({opacity:1,time:150},'accel');
defender.anim({z:defender.behind(30),time:70},'decel');
defender.anim({time:170},'accel');
}
},
fastanimspecial:{
anim:function(scene,_ref18){var attacker=_ref18[0],defender=_ref18[1];
scene.showEffect('shadowball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.8,time:0},
{x:defender.x,y:defender.y,z:defender.z,time:100},'decel');
scene.showEffect('shadowball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.8,time:70},
{x:defender.x,y:defender.y,z:defender.z,time:170},'decel');
defender.anim({z:defender.behind(30),time:70},'decel');
defender.anim({time:170},'accel');
}
},
fastanimself:{
anim:function(scene,_ref19){var attacker=_ref19[0],defender=_ref19[1];
attacker.anim({scale:1.5,time:50},'decel');
attacker.anim({time:170},'accel');
}
},
sneakattack:{
anim:function(scene,_ref20){var attacker=_ref20[0],defender=_ref20[1];
attacker.anim({x:attacker.leftof(-20),y:attacker.y,z:attacker.behind(-20),opacity:0,time:200},'linear');
attacker.anim({x:defender.x,y:defender.y,z:defender.behind(-120),opacity:0,time:1},'linear');
attacker.anim({x:defender.x,y:defender.y,z:defender.behind(40),opacity:1,time:250},'linear');
attacker.anim({x:defender.x,y:defender.y,z:defender.behind(-5),opacity:0,time:300},'linear');
attacker.anim({opacity:0,time:1},'linear');
attacker.anim({time:300,opacity:1},'linear');
defender.delay(330);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
}
},
spinattack:{
anim:function(scene,_ref21){var attacker=_ref21[0],defender=_ref21[1];
attacker.anim({x:defender.x,y:defender.y+60,z:defender.behind(-30),time:400},'ballistic2');
attacker.anim({x:defender.x,y:defender.y+5,z:defender.z,time:100});
attacker.anim({time:500},'ballistic2');
defender.delay(450);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
scene.wait(500);
}
},
bound:{
anim:function(scene,_ref22){var attacker=_ref22[0];
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y+15,z:attacker.z,scale:0.7,xscale:2,opacity:0.3,time:0},
{scale:0.4,xscale:1,opacity:0.1,time:500},
'decel','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y-5,z:attacker.z,scale:0.7,xscale:2,opacity:0.3,time:50},
{scale:0.4,xscale:1,opacity:0.1,time:550},
'decel','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y-20,z:attacker.z,scale:0.7,xscale:2,opacity:0.3,time:100},
{scale:0.4,xscale:1,opacity:0.1,time:600},
'decel','fade');
attacker.anim({y:attacker.y+15,z:attacker.behind(10),yscale:1.3,time:200},'swing');
attacker.anim({time:200},'swing');
attacker.delay(25);
attacker.anim({x:attacker.leftof(-10),y:attacker.y+15,z:attacker.behind(5),yscale:1.3,time:200},'swing');
attacker.anim({time:200},'swing');
}
},
selfstatus:{
anim:function(scene,_ref23){var attacker=_ref23[0];
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0.2,time:0},
{scale:0,opacity:1,time:300},
'linear');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0.2,time:200},
{scale:0,opacity:1,time:500},
'linear');
}
},
lightstatus:{
anim:function(scene,_ref24){var attacker=_ref24[0];
scene.showEffect('electroball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0.1,time:0},
{scale:0,opacity:0.5,time:600},
'linear');
}
},
chargestatus:{
anim:function(scene,_ref25){var attacker=_ref25[0];
scene.showEffect('electroball',
{x:attacker.x-60,y:attacker.y+40,z:attacker.z,scale:0.7,opacity:0.7,time:0},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:300},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x+60,y:attacker.y-5,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:300},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x-30,y:attacker.y+60,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:400},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x+20,y:attacker.y-50,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:400},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x-70,y:attacker.y-50,z:attacker.z,scale:0.7,opacity:0.7,time:200},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:500},
'linear','fade');
}
},
heal:{
anim:function(scene,_ref26){var attacker=_ref26[0];
scene.showEffect('iceball',
{x:attacker.x+30,y:attacker.y+5,z:attacker.z,scale:0.1,opacity:0.7,time:200},
{x:attacker.x+40,y:attacker.y+10,opacity:0,time:600},
'accel');
scene.showEffect('iceball',
{x:attacker.x-30,y:attacker.y-10,z:attacker.z,scale:0.1,opacity:0.7,time:300},
{x:attacker.x-40,y:attacker.y-20,opacity:0,time:700},
'accel');
scene.showEffect('iceball',
{x:attacker.x+15,y:attacker.y+10,z:attacker.z,scale:0.1,opacity:0.7,time:400},
{x:attacker.x+25,y:attacker.y+20,opacity:0,time:800},
'accel');
scene.showEffect('iceball',
{x:attacker.x-15,y:attacker.y-30,z:attacker.z,scale:0.1,opacity:0.7,time:500},
{x:attacker.x-25,y:attacker.y-40,opacity:0,time:900},
'accel');
}
},
shiny:{
anim:function(scene,_ref27){var attacker=_ref27[0];
scene.backgroundEffect('#000000',800,0.3,100);
scene.showEffect('shine',
{x:attacker.x+5,y:attacker.y+20,z:attacker.z,scale:0.1,opacity:0.7,time:450},
{y:attacker.y+35,opacity:0,time:675},
'decel');
scene.showEffect('shine',
{x:attacker.x+15,y:attacker.y+20,z:attacker.z,scale:0.2,opacity:0.7,time:475},
{x:attacker.x+25,y:attacker.y+30,opacity:0,time:700},
'decel');
scene.showEffect('shine',
{x:attacker.x-15,y:attacker.y+20,z:attacker.z,scale:0.2,opacity:0.7,time:500},
{x:attacker.x-25,y:attacker.y+30,opacity:0,time:725},
'decel');
scene.showEffect('shine',
{x:attacker.x-20,y:attacker.y+5,z:attacker.z,scale:0.2,opacity:0.7,time:550},
{x:attacker.x-30,y:attacker.y-5,opacity:0,time:775},
'decel');
scene.showEffect('shine',
{x:attacker.x+15,y:attacker.y+10,z:attacker.z,scale:0.2,opacity:0.7,time:650},
{x:attacker.x+35,y:attacker.y-5,opacity:0,time:875},
'decel');
scene.showEffect('shine',
{x:attacker.x+5,y:attacker.y-5,z:attacker.z,scale:0.2,opacity:0.7,time:675},
{y:attacker.y-20,opacity:0,time:900},
'decel');
}
},
flight:{
anim:function(scene,_ref28){var attacker=_ref28[0],defender=_ref28[1];
attacker.anim({x:attacker.leftof(-200),y:attacker.y+80,z:attacker.z,opacity:0,time:350},'accel');
attacker.anim({x:defender.leftof(-200),y:defender.y+80,z:defender.z,time:1},'linear');
attacker.anim({x:defender.x,y:defender.y,z:defender.z,opacity:1,time:350},'accel');
scene.showEffect('wisp',
{x:defender.x,y:defender.y,z:defender.z,scale:0,opacity:0.5,time:700},
{scale:2,opacity:0,time:900},
'linear');
attacker.anim({x:defender.leftof(100),y:defender.y-40,z:defender.z,opacity:0,time:175});
attacker.anim({x:attacker.x,y:attacker.y+40,z:attacker.behind(40),time:1});
attacker.anim({x:attacker.x,y:attacker.y,z:attacker.z,time:250},'decel');
defender.delay(700);
defender.anim({z:defender.behind(20),time:100},'swing');
defender.anim({time:300},'swing');
}
},
shake:{
anim:function(scene,_ref29){var attacker=_ref29[0];
attacker.anim({x:attacker.x-10,time:200});
attacker.anim({x:attacker.x+10,time:300});
attacker.anim({x:attacker.x,time:200});
}
},
dance:{
anim:function(scene,_ref30){var attacker=_ref30[0];
attacker.anim({x:attacker.x-10});
attacker.anim({x:attacker.x+10});
attacker.anim({x:attacker.x});
}
},
consume:{
anim:function(scene,_ref31){var defender=_ref31[0];
scene.showEffect('wisp',
{x:defender.leftof(-25),y:defender.y+40,z:defender.behind(-20),scale:0.5,opacity:1},
{x:defender.leftof(-15),y:defender.y+35,z:defender.z,scale:0,opacity:0.2,time:500},
'swing','fade');
defender.delay(400);
defender.anim({y:defender.y+5,yscale:1.1,time:200},'swing');
defender.anim({time:200},'swing');
defender.anim({y:defender.y+5,yscale:1.1,time:200},'swing');
defender.anim({time:200},'swing');
}
},
leech:{
anim:function(scene,_ref32){var attacker=_ref32[0],defender=_ref32[1];
scene.showEffect('energyball',
{x:defender.x-30,y:defender.y-40,z:defender.z,scale:0.2,opacity:0.7,time:0},
{x:attacker.x,y:attacker.y,z:attacker.z,time:500,opacity:0.1},
'ballistic2','fade');
scene.showEffect('energyball',
{x:defender.x+40,y:defender.y-35,z:defender.z,scale:0.2,opacity:0.7,time:50},
{x:attacker.x,y:attacker.y,z:attacker.z,time:550,opacity:0.1},'linear','fade');
scene.showEffect('energyball',
{x:defender.x+20,y:defender.y-25,z:defender.z,scale:0.2,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,z:attacker.z,time:600,opacity:0.1},
'ballistic2Under','fade');
}
},
drain:{
anim:function(scene,_ref33){var attacker=_ref33[0],defender=_ref33[1];
scene.showEffect('energyball',
{x:defender.x,y:defender.y,z:defender.z,scale:0.6,opacity:0.6,time:0},
{x:attacker.x,y:attacker.y,z:attacker.z,time:500,opacity:0},
'ballistic2');
scene.showEffect('energyball',
{x:defender.x,y:defender.y,z:defender.z,scale:0.6,opacity:0.6,time:50},
{x:attacker.x,y:attacker.y,z:attacker.z,time:550,opacity:0},
'linear');
scene.showEffect('energyball',
{x:defender.x,y:defender.y,z:defender.z,scale:0.6,opacity:0.6,time:100},
{x:attacker.x,y:attacker.y,z:attacker.z,time:600,opacity:0},
'ballistic2Under');
}
},
hydroshot:{
anim:function(scene,_ref34){var attacker=_ref34[0],defender=_ref34[1];
scene.showEffect('waterwisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.4,opacity:0.3},
{x:defender.x+10,y:defender.y+5,z:defender.behind(30),scale:1,opacity:0.6},
'decel','explode');
scene.showEffect('waterwisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.4,opacity:0.3,time:75},
{x:defender.x-10,y:defender.y-5,z:defender.behind(30),scale:1,opacity:0.6},
'decel','explode');
scene.showEffect('waterwisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.4,opacity:0.3,time:150},
{x:defender.x,y:defender.y+5,z:defender.behind(30),scale:1,opacity:0.6},
'decel','explode');
}
},
sound:{
anim:function(scene,_ref35){var attacker=_ref35[0];
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0,opacity:0.7,time:0},
{z:attacker.behind(-50),scale:5,opacity:0,time:400},
'linear');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0,opacity:0.7,time:150},
{z:attacker.behind(-50),scale:5,opacity:0,time:600},
'linear');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0,opacity:0.7,time:300},
{z:attacker.behind(-50),scale:5,opacity:0,time:800},
'linear');
}
},
gravity:{
anim:function(scene,_ref36){var attacker=_ref36[0];
attacker.anim({y:attacker.y-20,yscale:0.5,time:300},'decel');
attacker.delay(200);
attacker.anim({time:300});
}
},
futuresighthit:{
anim:function(scene,_ref37){var defender=_ref37[0];
scene.backgroundEffect('#AA44BB',250,0.6);
scene.backgroundEffect('#AA44FF',250,0.6,400);
defender.anim({scale:1.2,time:100});
defender.anim({scale:1,time:100});
defender.anim({scale:1.4,time:150});
defender.anim({scale:1,time:150});
scene.wait(700);
}
},
doomdesirehit:{
anim:function(scene,_ref38){var defender=_ref38[0];
scene.backgroundEffect('#ffffff',600,0.6);
scene.showEffect('fireball',
{x:defender.x+40,y:defender.y,z:defender.z,scale:0,opacity:0.6},
{scale:6,opacity:0},
'linear');
scene.showEffect('fireball',
{x:defender.x-40,y:defender.y-20,z:defender.z,scale:0,opacity:0.6,time:150},
{scale:6,opacity:0},
'linear');
scene.showEffect('fireball',
{x:defender.x+10,y:defender.y+20,z:defender.z,scale:0,opacity:0.6,time:300},
{scale:6,opacity:0},
'linear');
defender.delay(100);
defender.anim({x:defender.x-30,time:75});
defender.anim({x:defender.x+30,time:100});
defender.anim({x:defender.x-30,time:100});
defender.anim({x:defender.x+30,time:100});
defender.anim({x:defender.x,time:100});
}
},
itemoff:{
anim:function(scene,_ref39){var defender=_ref39[0];
scene.showEffect('pokeball',
{x:defender.x,y:defender.y,z:defender.z,scale:1,opacity:1},
{x:defender.x,y:defender.y+40,z:defender.behind(70),opacity:0,time:400},
'ballistic2');
}
},
anger:{
anim:function(scene,_ref40){var attacker=_ref40[0];
scene.showEffect('angry',
{x:attacker.x+20,y:attacker.y+20,z:attacker.z,scale:0.5,opacity:0.5,time:0},
{scale:1,opacity:1,time:300},
'ballistic2Under','fade');
scene.showEffect('angry',
{x:attacker.x-20,y:attacker.y+10,z:attacker.z,scale:0.5,opacity:0.5,time:100},
{scale:1,opacity:1,time:400},
'ballistic2Under','fade');
scene.showEffect('angry',
{x:attacker.x,y:attacker.y+40,z:attacker.z,scale:0.5,opacity:0.5,time:200},
{scale:1,opacity:1,time:500},
'ballistic2Under','fade');
}
},
bidecharge:{
anim:function(scene,_ref41){var attacker=_ref41[0];
scene.showEffect('wisp',
{x:attacker.x+30,y:attacker.y,z:attacker.z,scale:1,opacity:1,time:0},
{y:attacker.y+60,opacity:0.2,time:400},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x-30,y:attacker.y,z:attacker.z,scale:1,opacity:1,time:100},
{y:attacker.y+60,opacity:0.2,time:500},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x+15,y:attacker.y,z:attacker.z,scale:1,opacity:1,time:200},
{y:attacker.y+60,opacity:0.2,time:600},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x-15,y:attacker.y,z:attacker.z,scale:1,opacity:1,time:300},
{y:attacker.y+60,opacity:0.2,time:700},
'linear','fade');
attacker.anim({x:attacker.x-2.5,time:75},'swing');
attacker.anim({x:attacker.x+2.5,time:75},'swing');
attacker.anim({x:attacker.x-2.5,time:75},'swing');
attacker.anim({x:attacker.x+2.5,time:75},'swing');
attacker.anim({x:attacker.x-2.5,time:75},'swing');
attacker.anim({time:100},'accel');
}
},
bideunleash:{
anim:function(scene,_ref42){var attacker=_ref42[0];
scene.showEffect('fireball',
{x:attacker.x+40,y:attacker.y,z:attacker.z,scale:0,opacity:0.6},
{scale:6,opacity:0},
'linear');
scene.showEffect('fireball',
{x:attacker.x-40,y:attacker.y-20,z:attacker.z,scale:0,opacity:0.6,time:150},
{scale:6,opacity:0},
'linear');
scene.showEffect('fireball',
{x:attacker.x+10,y:attacker.y+20,z:attacker.z,scale:0,opacity:0.6,time:300},
{scale:6,opacity:0},
'linear');
attacker.anim({x:attacker.x-30,time:75});
attacker.anim({x:attacker.x+30,time:100});
attacker.anim({x:attacker.x-30,time:100});
attacker.anim({x:attacker.x+30,time:100});
attacker.anim({x:attacker.x-30,time:100});
attacker.anim({x:attacker.x+30,time:100});
attacker.anim({x:attacker.x,time:100});
}
},
spectralthiefboost:{
anim:function(scene,_ref43){var attacker=_ref43[0],defender=_ref43[1];
scene.backgroundEffect('linear-gradient(#000000 30%, #440044',1400,0.5);
scene.showEffect('shadowball',
{x:defender.x,y:defender.y-30,z:defender.z,scale:0.5,xscale:0.5,yscale:1,opacity:0.5},
{scale:2,xscale:4,opacity:0.1,time:400},
'decel','fade');
scene.showEffect('poisonwisp',
{x:defender.x,y:defender.y-25,z:defender.z,scale:1},
{x:defender.x+50,scale:3,xscale:3.5,opacity:0.3,time:500},
'linear','fade');
scene.showEffect('poisonwisp',
{x:defender.x,y:defender.y-25,z:defender.z,scale:1},
{x:defender.x-50,scale:3,xscale:3.5,opacity:0.3,time:500},
'linear','fade');
scene.showEffect('shadowball',
{x:defender.x+35,y:defender.y,z:defender.z,opacity:0.4,scale:0.25,time:50},
{y:defender.y-40,opacity:0,time:300},
'accel');
scene.showEffect('shadowball',
{x:defender.x-35,y:defender.y,z:defender.z,opacity:0.4,scale:0.25,time:100},
{y:defender.y-40,opacity:0,time:350},
'accel');
scene.showEffect('shadowball',
{x:defender.x+15,y:defender.y,z:defender.z,opacity:0.4,scale:0.5,time:150},
{y:defender.y-40,opacity:0,time:400},
'accel');
scene.showEffect('shadowball',
{x:defender.x+15,y:defender.y,z:defender.z,opacity:0.4,scale:0.25,time:200},
{y:defender.y-40,opacity:0,time:450},
'accel');
scene.showEffect('poisonwisp',
{x:defender.x-50,y:defender.y-40,z:defender.z,scale:2,opacity:0.3,time:300},
{x:attacker.x-50,y:attacker.y-40,z:attacker.z,time:900},
'decel','fade');
scene.showEffect('poisonwisp',
{x:defender.x-50,y:defender.y-40,z:defender.z,scale:2,opacity:0.3,time:400},
{x:attacker.x-50,y:attacker.y-40,z:attacker.z,time:900},
'decel','fade');
scene.showEffect('poisonwisp',
{x:defender.x,y:defender.y-40,z:defender.z,scale:2,opacity:0.3,time:450},
{x:attacker.x,y:attacker.y-40,z:attacker.z,time:950},
'decel','fade');
scene.showEffect('shadowball',
{x:attacker.x,y:attacker.y-30,z:attacker.z,scale:0,xscale:0.5,yscale:1,opacity:0.5,time:750},
{scale:2,xscale:4,opacity:0.1,time:1200},
'decel','fade');
scene.showEffect('shadowball',
{x:attacker.x+35,y:attacker.y-40,z:attacker.z,opacity:0.4,scale:0.25,time:750},
{y:attacker.y,opacity:0,time:1000},
'decel');
scene.showEffect('shadowball',
{x:attacker.x-35,y:attacker.y-40,z:attacker.z,opacity:1,scale:0.25,time:800},
{y:attacker.y,opacity:0,time:1150},
'decel');
scene.showEffect('shadowball',
{x:attacker.x+15,y:attacker.y-40,z:attacker.z,opacity:1,scale:0.25,time:950},
{y:attacker.y,opacity:0,time:1200},
'decel');
scene.showEffect('shadowball',
{x:attacker.x+15,y:attacker.y-40,z:attacker.z,opacity:1,scale:0.25,time:1000},
{y:attacker.y,opacity:0,time:1350},
'decel');
scene.showEffect('poisonwisp',
{x:attacker.x,y:attacker.y-25,z:attacker.z,scale:2,opacity:1,time:750},
{x:attacker.x+75,opacity:0.3,time:1200},
'linear','fade');
scene.showEffect('poisonwisp',
{x:attacker.x,y:attacker.y-25,z:attacker.z,scale:2,opacity:1,time:750},
{x:attacker.x-75,opacity:0.3,time:1200},
'linear','fade');
defender.anim({x:defender.x-15,time:75});
defender.anim({x:defender.x+15,time:100});
defender.anim({x:defender.x-15,time:100});
defender.anim({x:defender.x+15,time:100});
defender.anim({x:defender.x-15,time:100});
defender.anim({x:defender.x+15,time:100});
defender.anim({x:defender.x,time:100});
}
},
schoolingin:{
anim:function(scene,_ref44){var attacker=_ref44[0];
scene.backgroundEffect('#0000DD',600,0.2);
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2.5,opacity:1},
{scale:3,time:600},
'linear','explode');
scene.showEffect('waterwisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:3,opacity:0.3},
{scale:3.25,time:600},
'linear','explode');
scene.showEffect('iceball',
{x:attacker.leftof(200),y:attacker.y+40,z:attacker.z,scale:0.5,opacity:0.5},
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0,time:200},
'ballistic','fade');
scene.showEffect('iceball',
{x:attacker.leftof(-140),y:attacker.y-60,z:attacker.z,scale:0.5,opacity:0.5,time:100},
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0,time:300},
'ballistic2Under','fade');
scene.showEffect('iceball',
{x:attacker.leftof(-140),y:attacker.y+50,z:attacker.behind(170),scale:0.5,opacity:0.5,time:200},
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0,time:400},
'ballistic2','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y+30,z:attacker.behind(-250),scale:0.5,opacity:0.5,time:200},
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0,time:500},
'ballistic','fade');
scene.showEffect('iceball',
{x:attacker.leftof(240),y:attacker.y-80,z:attacker.z,scale:0.5,opacity:0.5,time:300},
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0,time:600},
'ballistic2Under');
}
},
schoolingout:{
anim:function(scene,_ref45){var attacker=_ref45[0];
scene.backgroundEffect('#0000DD',600,0.2);
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:3,opacity:1},
{scale:2,time:600},
'linear','explode');
scene.showEffect('waterwisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:3.25,opacity:0.3},
{scale:2.5,time:600},
'linear','explode');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0},
{x:attacker.leftof(200),y:attacker.y+40,z:attacker.z,scale:0.5,opacity:0.5,time:200},
'ballistic','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0,time:100},
{x:attacker.leftof(-140),y:attacker.y-60,z:attacker.z,opacity:0.5,time:300},
'ballistic2Under','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0,time:200},
{x:attacker.leftof(-140),y:attacker.y+50,z:attacker.behind(170),opacity:0.5,time:400},
'ballistic2','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0,time:200},
{x:attacker.x,y:attacker.y+30,z:attacker.behind(-250),opacity:0.5,time:500},
'ballistic','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0,time:300},
{x:attacker.leftof(240),y:attacker.y-80,z:attacker.z,opacity:0.5,time:600},
'ballistic2Under');
}
},
primalalpha:{
anim:function(scene,_ref46){var attacker=_ref46[0];
scene.backgroundEffect('#0000DD',500,0.4);
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0.2,time:0},
{scale:0.5,opacity:1,time:300},
'linear','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:300},
{scale:4,opacity:0,time:700},
'linear','fade');
scene.showEffect('shadowball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.5,time:300},
{scale:5,opacity:0,time:600},
'linear','fade');
scene.showEffect('alpha',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:300},
{scale:2.5,opacity:0,time:600},
'decel');
}
},
primalomega:{
anim:function(scene,_ref47){var attacker=_ref47[0];
scene.backgroundEffect('linear-gradient(#390000 30%, #B84038)',500,0.4);
scene.showEffect('flareball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0.2,time:0},
{scale:0.5,opacity:1,time:300},
'linear','fade');
scene.showEffect('flareball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:300},
{scale:4,opacity:0,time:700},
'linear','fade');
scene.showEffect('shadowball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.5,time:300},
{scale:5,opacity:0,time:600},
'linear','fade');
scene.showEffect('omega',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:300},
{scale:2.5,opacity:0,time:600},
'decel');
}
},
megaevo:{
anim:function(scene,_ref48){var attacker=_ref48[0];
scene.backgroundEffect('#835BA5',500,0.6);
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0.2,time:0},
{scale:0.5,opacity:1,time:300},
'linear','fade');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:300},
{scale:4,opacity:0,time:700},
'linear','fade');
scene.showEffect('mistball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.5,time:300},
{scale:5,opacity:0,time:600},
'linear','fade');
scene.showEffect('rainbow',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:300},
{scale:5,opacity:0,time:600},
'linear','fade');
}
},
powerconstruct:{
anim:function(scene,_ref49){var attacker=_ref49[0];
var xf=[1,-1,1,-1];
var yf=[1,-1,-1,1];
var xf2=[1,0,-1,0];
var yf2=[0,1,0,-1];
scene.backgroundEffect('#000000',1000,0.7);
for(var i=0;i<4;i++){
scene.showEffect('energyball',
{x:attacker.x+150*xf[i],y:attacker.y-50,z:attacker.z+70*yf[i],scale:0.1,xscale:0.5,opacity:0.4},
{x:attacker.x,y:attacker.y-50,z:attacker.z,scale:0.3,xscale:0.8,opacity:0,time:500},
'decel','fade');
scene.showEffect('energyball',
{x:attacker.x+200*xf2[i],y:attacker.y-50,z:attacker.z+90*yf2[i],scale:0.1,xscale:0.5,opacity:0.4},
{x:attacker.x,y:attacker.y-50,z:attacker.z,scale:0.3,xscale:0.8,opacity:0,time:500},
'decel','fade');
scene.showEffect('energyball',
{x:attacker.x+50*xf[i],y:attacker.y-50,z:attacker.z+100*yf[i],scale:0.1,xscale:0.5,opacity:0.4,time:200},
{x:attacker.x,y:attacker.y-50,z:attacker.z,scale:0.3,xscale:0.8,opacity:0,time:500},
'decel','fade');
scene.showEffect('energyball',
{x:attacker.x+100*xf2[i],y:attacker.y-50,z:attacker.z+90*yf2[i],scale:0.1,xscale:0.5,opacity:0.4,time:200},
{x:attacker.x,y:attacker.y-50,z:attacker.z,scale:0.3,xscale:0.8,opacity:0,time:500},
'decel','fade');
}
scene.showEffect('energyball',
{x:attacker.x,y:attacker.y-25,z:attacker.z,scale:3,opacity:0,time:50},
{scale:1,opacity:0.8,time:300},
'linear','fade');
scene.showEffect('energyball',
{x:attacker.x,y:attacker.y-25,z:attacker.z,scale:3.5,opacity:0,time:150},
{scale:1.5,opacity:1,time:350},
'linear','fade');
scene.showEffect('energyball',
{x:attacker.x,y:attacker.y-25,z:attacker.z,scale:0.5,opacity:1,time:200},
{scale:3,opacity:0,time:600},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y-25,z:attacker.z,scale:1,opacity:0.6,time:100},
{scale:3.5,opacity:0.8,time:500},
'linear','explode');
}
},
ultraburst:{
anim:function(scene,_ref50){var attacker=_ref50[0];
scene.backgroundEffect('#000000',600,0.5);
scene.backgroundEffect('#ffffff',500,1,550);
scene.showEffect('wisp',
{x:attacker.x-60,y:attacker.y+40,z:attacker.z,scale:0.7,opacity:0.7,time:0},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:150},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x+60,y:attacker.y-5,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:150},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x-30,y:attacker.y+60,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:250},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x+20,y:attacker.y-50,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:250},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x-70,y:attacker.y-50,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:300},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:1.5,opacity:1},
{scale:4,time:600},
'linear','explode');
scene.showEffect('electroball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0},
{scale:2.25,opacity:0.1,time:600},
'linear','explode');
scene.showEffect('energyball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:2,opacity:0,time:200},
{scale:2.25,opacity:0.1,time:600},
'linear','explode');
scene.showEffect('electroball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:6,opacity:0.2},
{scale:1,opacity:0,time:300},
'linear');
scene.showEffect('electroball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:6,opacity:0.2,time:150},
{scale:1,opacity:0,time:450},
'linear');
scene.showEffect('electroball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:6,opacity:0.2,time:300},
{scale:1,opacity:0,time:600},
'linear');
scene.showEffect('ultra',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.5,opacity:1,time:600},
{scale:1,opacity:0,time:900},
'decel');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y-60,z:attacker.z,scale:0.5,xscale:0.25,yscale:0,opacity:0.5,time:600},
{scale:2,xscale:6,yscale:1,opacity:0,time:800},
'linear');
scene.showEffect('iceball',
{x:attacker.x,y:attacker.y-60,z:attacker.z,scale:0.5,xscale:0.25,yscale:0.75,opacity:0.5,time:800},
{scale:2,xscale:6,opacity:0.1,time:1000},
'linear');
}
}
};

var BattleStatusAnims={
aura:{
anim:function(scene,_ref51){var attacker=_ref51[0];
scene.backgroundEffect('linear-gradient(#000000 20%, #0000DD)',1800,0.4);
scene.showEffect('electroball',
{x:attacker.x-60,y:attacker.y+40,z:attacker.z,scale:0.7,opacity:0.7,time:0},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:300},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x+60,y:attacker.y-5,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:300},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x-30,y:attacker.y+60,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:400},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x+20,y:attacker.y-50,z:attacker.z,scale:0.7,opacity:0.7,time:100},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:400},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x-70,y:attacker.y-50,z:attacker.z,scale:0.7,opacity:0.7,time:200},
{x:attacker.x,y:attacker.y,scale:0.2,opacity:0.2,time:500},
'linear','fade');
scene.showEffect('zsymbol',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0.7,opacity:1,time:500},
{scale:1,opacity:0.5,time:800},
'decel','explode');
scene.showEffect(attacker.sp,
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0.3,time:800},
{y:attacker.y+20,scale:2,opacity:0,time:1200},
'accel');
scene.showEffect(attacker.sp,
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0.3,time:1000},
{y:attacker.y+20,scale:2,opacity:0,time:1400},
'accel');
scene.showEffect(attacker.sp,
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0.3,time:1200},
{y:attacker.y+20,scale:2,opacity:0,time:1600},
'accel');
}
},
brn:{
anim:function(scene,_ref52){var attacker=_ref52[0];
scene.showEffect('fireball',
{x:attacker.x-20,y:attacker.y-15,z:attacker.z,scale:0.2,opacity:0.3},
{x:attacker.x+40,y:attacker.y+15,z:attacker.z,scale:1,opacity:1,time:300},
'swing','fade');
}
},
psn:{
anim:function(scene,_ref53){var attacker=_ref53[0];
scene.showEffect('poisonwisp',
{x:attacker.x+30,y:attacker.y-40,z:attacker.z,scale:0.2,opacity:1,time:0},
{y:attacker.y,scale:1,opacity:0.5,time:300},
'decel','fade');
scene.showEffect('poisonwisp',
{x:attacker.x-30,y:attacker.y-40,z:attacker.z,scale:0.2,opacity:1,time:100},
{y:attacker.y,scale:1,opacity:0.5,time:400},
'decel','fade');
scene.showEffect('poisonwisp',
{x:attacker.x,y:attacker.y-40,z:attacker.z,scale:0.2,opacity:1,time:200},
{y:attacker.y,scale:1,opacity:0.5,time:500},
'decel','fade');
}
},
slp:{
anim:function(scene,_ref54){var attacker=_ref54[0];
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y+20,z:attacker.z,scale:0.5,opacity:0.1},
{x:attacker.x,y:attacker.y+20,z:attacker.behind(-50),scale:1.5,opacity:1,time:400},
'ballistic2Under','fade');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y+20,z:attacker.z,scale:0.5,opacity:0.1,time:200},
{x:attacker.x,y:attacker.y+20,z:attacker.behind(-50),scale:1.5,opacity:1,time:600},
'ballistic2Under','fade');
}
},
par:{
anim:function(scene,_ref55){var attacker=_ref55[0];
scene.showEffect('electroball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:1.5,opacity:0.2},
{scale:2,opacity:0.1,time:300},
'linear','fade');
attacker.delay(100);
attacker.anim({x:attacker.x-1,time:75},'swing');
attacker.anim({x:attacker.x+1,time:75},'swing');
attacker.anim({x:attacker.x-1,time:75},'swing');
attacker.anim({x:attacker.x+1,time:75},'swing');
attacker.anim({x:attacker.x-1,time:75},'swing');
attacker.anim({time:100},'accel');
}
},
frz:{
anim:function(scene,_ref56){var attacker=_ref56[0];
scene.showEffect('icicle',
{x:attacker.x-30,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.5,time:200},
{scale:0.9,opacity:0,time:600},
'linear','fade');
scene.showEffect('icicle',
{x:attacker.x,y:attacker.y-30,z:attacker.z,scale:0.5,opacity:0.5,time:300},
{scale:0.9,opacity:0,time:650},
'linear','fade');
scene.showEffect('icicle',
{x:attacker.x+15,y:attacker.y,z:attacker.z,scale:0.5,opacity:0.5,time:400},
{scale:0.9,opacity:0,time:700},
'linear','fade');
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:1,opacity:0.5},
{scale:3,opacity:0,time:600},
'linear','fade');
}
},
flinch:{
anim:function(scene,_ref57){var attacker=_ref57[0];
scene.showEffect('shadowball',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:1,opacity:0.2},
{scale:3,opacity:0.1,time:300},
'linear','fade');
}
},
attracted:{
anim:function(scene,_ref58){var attacker=_ref58[0];
scene.showEffect('heart',
{x:attacker.x+20,y:attacker.y+20,z:attacker.z,scale:0.5,opacity:0.5,time:0},
{scale:1,opacity:1,time:300},
'ballistic2Under','fade');
scene.showEffect('heart',
{x:attacker.x-20,y:attacker.y+10,z:attacker.z,scale:0.5,opacity:0.5,time:100},
{scale:1,opacity:1,time:400},
'ballistic2Under','fade');
scene.showEffect('heart',
{x:attacker.x,y:attacker.y+40,z:attacker.z,scale:0.5,opacity:0.5,time:200},
{scale:1,opacity:1,time:500},
'ballistic2Under','fade');
}
},
cursed:{
anim:function(scene,_ref59){var attacker=_ref59[0];
scene.backgroundEffect('#000000',700,0.2);
attacker.delay(300);
attacker.anim({x:attacker.x-5,time:50});
attacker.anim({x:attacker.x+5,time:50});
attacker.anim({x:attacker.x-5,time:50});
attacker.anim({x:attacker.x+5,time:50});
attacker.anim({x:attacker.x,time:50});
scene.showEffect(attacker.sp,
{x:attacker.x,y:attacker.y,z:attacker.z,opacity:0.5,time:0},
{z:attacker.behind(20),opacity:0,time:600},
'decel');
}
},
confused:{
anim:function(scene,_ref60){var attacker=_ref60[0];
scene.showEffect('electroball',
{x:attacker.x+50,y:attacker.y+30,z:attacker.z,scale:0.1,opacity:1,time:400},
{x:attacker.x-50,scale:0.15,opacity:0.4,time:600},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x-50,y:attacker.y+30,z:attacker.z,scale:0.1,opacity:1,time:400},
{x:attacker.x+50,scale:0.15,opacity:0.4,time:600},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x+50,y:attacker.y+30,z:attacker.z,scale:0.1,opacity:1,time:600},
{x:attacker.x-50,scale:0.4,opacity:0.4,time:800},
'linear','fade');
scene.showEffect('electroball',
{x:attacker.x-50,y:attacker.y+30,z:attacker.z,scale:0.15,opacity:1,time:600},
{x:attacker.x+50,scale:0.4,opacity:0.4,time:800},
'linear','fade');
}
},
confusedselfhit:{
anim:function(scene,_ref61){var attacker=_ref61[0];
scene.showEffect('wisp',
{x:attacker.x,y:attacker.y,z:attacker.z,scale:0,opacity:0.5},
{scale:2,opacity:0,time:200},
'linear');
attacker.delay(50);
attacker.anim({x:attacker.leftof(2),z:attacker.behind(5),time:100},'swing');
attacker.anim({time:300},'swing');
}
}
};
BattleStatusAnims['focuspunch']={anim:BattleStatusAnims['flinch'].anim};
//# sourceMappingURL=battle-animations.js.map