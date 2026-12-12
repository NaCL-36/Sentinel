(function(){
 'use strict';
 var section=document.getElementById('problems'),viewport=document.getElementById('arcViewport'),track=document.getElementById('arcTrack');
 if(!section||!viewport||!track)return;
 var items=[].slice.call(track.querySelectorAll('.arc-item')),cursor=document.getElementById('arcCursor'),counter=document.getElementById('arcPosition');
 var previous=document.getElementById('arcPrev'),next=document.getElementById('arcNext');
 var root=document.documentElement;
 var base=0,offset=0,velocity=0,scrollSpeed=0,dragging=false,dragged=false,startX=0,startOffset=0,lastX=0,snapTarget=null,frame=0,pointerX=0,pointerY=0;
 var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
 var wrap=function(v,n){return ((v%n)+n)%n};
 var shortest=function(v,n){return wrap(v+n/2,n)-n/2};

 function measureScroll(){
  var rect=section.getBoundingClientRect(),range=Math.max(1,rect.height-window.innerHeight),nextBase=clamp(-rect.top/range,0,1)*items.length;
  scrollSpeed=Math.min(1,Math.abs(nextBase-base)*2.5);base=nextBase;
  render();
  if(scrollSpeed>.015)startMotion();
 }
 function render(){
  var position=wrap(base+offset,items.length),speed=root.dataset.motion==='off'?0:Math.min(1,Math.max(Math.abs(velocity)*.22,scrollSpeed)),step=Math.min(390,Math.max(250,viewport.clientWidth*.58));
  root.style.setProperty('--arc-speed',speed.toFixed(3));
  var selected=wrap(Math.round(position),items.length);
  items.forEach(function(item,index){
   var distance=shortest(index-position,items.length),abs=Math.abs(distance),center=Math.max(0,1-abs),swell=center*speed*.13;
   var x=distance*step,y=Math.min(70,abs*abs*18),z=170-abs*72+center*speed*110;
   var scale=clamp(1-abs*.15+swell,.58,1.12),turn=clamp(-distance*13,-42,42),fade=clamp(1-abs*.21,.22,1);
   item.style.transform='translate3d(calc(-50% + '+x.toFixed(1)+'px),calc(-50% + '+y.toFixed(1)+'px),'+z.toFixed(1)+'px) rotateY('+turn.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
   item.style.opacity=fade.toFixed(3);item.style.zIndex=String(100-Math.round(abs*10));item.style.setProperty('--arc-split',(speed*9).toFixed(2)+'px');
   item.setAttribute('aria-current',index===selected?'true':'false');
  });
  if(counter)counter.textContent=String(selected+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
 }
 function animate(){
  frame=0;
  if(snapTarget!==null){offset+=(snapTarget-offset)*.19;if(Math.abs(snapTarget-offset)<.001){offset=snapTarget;snapTarget=null;velocity=0}}
  else {offset+=velocity;velocity*=.91;if(Math.abs(velocity)<.0007)velocity=0}
  scrollSpeed*=.88;if(scrollSpeed<.004)scrollSpeed=0;
  render();if(snapTarget!==null||velocity!==0||scrollSpeed!==0)frame=requestAnimationFrame(animate);
 }
 function startMotion(){if(!frame)frame=requestAnimationFrame(animate)}
 function moveBy(amount){var position=base+offset,target=wrap(Math.round(position)+amount,items.length);snapTarget=offset+shortest(target-position,items.length);velocity=0;startMotion()}
 if(previous)previous.addEventListener('click',function(){moveBy(-1)});
 if(next)next.addEventListener('click',function(){moveBy(1)});

 viewport.addEventListener('pointerdown',function(e){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  dragging=true;dragged=false;startX=lastX=e.clientX;startOffset=offset;velocity=0;snapTarget=null;viewport.classList.add('is-dragging');
  try{viewport.setPointerCapture(e.pointerId)}catch(_e){}
 });
 viewport.addEventListener('pointermove',function(e){
  pointerX=e.clientX;pointerY=e.clientY;
  if(cursor){cursor.style.left=pointerX+'px';cursor.style.top=pointerY+'px';cursor.classList.add('is-visible')}
  if(!dragging)return;
  var step=Math.min(390,Math.max(250,viewport.clientWidth*.58));
  if(Math.abs(e.clientX-startX)>5)dragged=true;
  offset=startOffset-(e.clientX-startX)/step;
  velocity=-(e.clientX-lastX)/step;lastX=e.clientX;render();
 });
 function release(){
  if(!dragging)return;dragging=false;viewport.classList.remove('is-dragging');
  if(dragged){var position=base+offset,target=wrap(Math.round(position+velocity*3),items.length);snapTarget=offset+shortest(target-position,items.length)}
  startMotion();
 }
 viewport.addEventListener('pointerup',release);viewport.addEventListener('pointercancel',release);
 viewport.addEventListener('pointerleave',function(){if(cursor)cursor.classList.remove('is-visible')});
 viewport.addEventListener('click',function(e){if(dragged){e.preventDefault();e.stopPropagation();dragged=false}},true);
 viewport.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();moveBy(1)}else if(e.key==='ArrowLeft'){e.preventDefault();moveBy(-1)}});
 viewport.addEventListener('wheel',function(e){
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>2){e.preventDefault();offset+=e.deltaX/Math.max(1,viewport.clientWidth*.7);velocity=0;snapTarget=null;render()}
 },{passive:false});
 items.forEach(function(item,index){item.addEventListener('focus',function(){var position=base+offset;snapTarget=offset+shortest(index-position,items.length);startMotion()})});
 addEventListener('scroll',measureScroll,{passive:true});addEventListener('resize',measureScroll);
 measureScroll();
})();
