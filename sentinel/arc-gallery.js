(function(){
 'use strict';
 var stage=document.getElementById('riskStage');
 if(!stage)return;
 var cards=Array.from(stage.querySelectorAll('.risk-card'));
 var dots=Array.from(document.querySelectorAll('.risk-dots [data-risk]'));
 var position=document.getElementById('riskPosition');
 var previous=document.getElementById('riskPrev');
 var next=document.getElementById('riskNext');
 var active=0,startX=0,dragging=false;
 function setExpanded(card,on){
  card.classList.toggle('is-expanded',on);
  var trigger=card.querySelector('.risk-morph-trigger');
  if(trigger){trigger.setAttribute('aria-expanded',String(on));trigger.setAttribute('aria-label',on?'Close threat briefing':'Read threat briefing');trigger.querySelector('span').textContent=on?'×':'↗';trigger.firstChild.textContent=on?'Close briefing ':'Read briefing ';}
  var detail=card.querySelector('.risk-detail');
  if(detail)detail.inert=!on;
 }
 function show(index){
  active=(index+cards.length)%cards.length;
  cards.forEach(function(card,i){
   var selected=i===active;
   setExpanded(card,false);
   card.classList.toggle('is-active',selected);
   card.classList.toggle('is-center',selected);
   card.classList.toggle('is-left',i===(active+cards.length-1)%cards.length);
   card.classList.toggle('is-right',i===(active+1)%cards.length);
   card.setAttribute('aria-current',String(selected));
   card.setAttribute('aria-hidden','false');
   card.inert=false;
   card.tabIndex=0;
  });
  dots.forEach(function(dot,i){dot.classList.toggle('is-active',i===active);dot.setAttribute('aria-current',String(i===active));});
  if(position)position.textContent=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
 }
 if(previous)previous.addEventListener('click',function(){show(active-1)});
 if(next)next.addEventListener('click',function(){show(active+1)});
 dots.forEach(function(dot){dot.addEventListener('click',function(){show(Number(dot.dataset.risk))})});
 stage.addEventListener('keydown',function(event){
  if(event.key==='ArrowLeft'){event.preventDefault();show(active-1)}
  else if(event.key==='ArrowRight'){event.preventDefault();show(active+1)}
 });
 stage.addEventListener('pointerdown',function(event){if(event.target.closest('a,button'))return;startX=event.clientX;dragging=true;try{stage.setPointerCapture(event.pointerId)}catch(_e){}});
 stage.addEventListener('pointerup',function(event){
  if(!dragging)return;dragging=false;var delta=event.clientX-startX;
  if(Math.abs(delta)>45)show(active+(delta<0?1:-1));
 });
 stage.addEventListener('pointercancel',function(){dragging=false});
 cards.forEach(function(card,index){
  var trigger=card.querySelector('.risk-morph-trigger');
  var expandedBeforePointer=null;
  var hoverTimer=null;
  card.addEventListener('pointerenter',function(event){
   if(event.pointerType!=='mouse')return;
   window.clearTimeout(hoverTimer);
   hoverTimer=window.setTimeout(function(){setExpanded(card,true)},110);
  });
  card.addEventListener('pointerleave',function(event){
   if(event.pointerType!=='mouse')return;
   window.clearTimeout(hoverTimer);
   setExpanded(card,false);
  });
  card.addEventListener('click',function(event){
   if(index===active||event.target.closest('a,button'))return;
   show(index);
   setExpanded(card,true);
  });
  card.addEventListener('focusin',function(){if(index!==active)show(index);setExpanded(card,true)});
  card.addEventListener('focusout',function(event){if(!card.contains(event.relatedTarget))setExpanded(card,false)});
  if(trigger){
   trigger.addEventListener('pointerdown',function(){expandedBeforePointer=card.classList.contains('is-expanded')});
   trigger.addEventListener('click',function(){
    var wasExpanded=expandedBeforePointer===null?card.classList.contains('is-expanded'):expandedBeforePointer;
    setExpanded(card,!wasExpanded);expandedBeforePointer=null;
   });
  }
 });
 show(0);
})();
