(function(){
var box=document.getElementById('globo');if(!box||!window.d3)return;
var data=JSON.parse(document.getElementById('globo-data').textContent);
var svg=d3.select(box).select('svg'),card=box.querySelector('.pcard'),chipsUl=document.getElementById('chips');
var W=600,R=268,proj=d3.geoOrthographic().scale(R).translate([W/2,W/2]).clipAngle(90).precision(0.5);
var path=d3.geoPath(proj),grat=d3.geoGraticule10();
var rot=[25,-24],land=null,paused=false,drag=null,cur=null,idx=0,pin=false,hideT=0,anim=false;
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
svg.attr('viewBox','0 0 '+W+' '+W);
svg.append('circle').attr('class','g-ocean').attr('cx',W/2).attr('cy',W/2).attr('r',R);
var gGrat=svg.append('path').attr('class','g-grat'),gLand=svg.append('path').attr('class','g-land');
svg.append('circle').attr('class','g-rim').attr('cx',W/2).attr('cy',W/2).attr('r',R);
var pts=svg.selectAll('g.pt').data(data).join('g').attr('class','pt').attr('tabindex',0).attr('role','button').attr('aria-label',function(d){return d.name+': ver testemunhos';});
pts.append('circle').attr('class','pt-ring').attr('r',11);
pts.append('circle').attr('class','pt-dot').attr('r',6.5);
pts.append('circle').attr('class','pt-hit').attr('r',13);
function draw(){
 proj.rotate(rot);gGrat.attr('d',path(grat));if(land)gLand.attr('d',path(land));
 var c=[-rot[0],-rot[1]];
 pts.each(function(d){var p=proj([d.lon,d.lat]);d.vis=d3.geoDistance([d.lon,d.lat],c)<Math.PI/2-0.06;d.x=p[0];d.y=p[1];
  d3.select(this).attr('transform','translate('+p[0]+','+p[1]+')').style('display',d.vis?null:'none');});
 if(cur){if(cur.vis)place();else{hideCard();pin=false;paused=false;}}
}
function fill(){var s=cur.stories[idx],n=cur.stories.length;
 card.innerHTML='<button type="button" class="pc-x" data-x="1" aria-label="Fechar">×</button><p class="pc-city">'+esc(cur.name)+'</p><img src="'+esc(s.img)+'" alt="'+esc(s.alt)+'"><blockquote>“'+esc(s.quote)+'”</blockquote><p class="pc-name">'+esc(s.name)+'<span>'+esc(s.route)+'</span></p><a class="pc-link" href="'+esc(s.href)+'">Ler a história →</a>'+
 (n>1?'<div class="pc-nav"><button type="button" data-d="-1" aria-label="Testemunho anterior">‹</button><span>'+(idx+1)+' / '+n+'</span><button type="button" data-d="1" aria-label="Testemunho seguinte">›</button></div>':'');}
function place(){var bw=box.clientWidth,bh=box.clientHeight,k=bw/W,x=cur.x*k,y=cur.y*k,cw=card.offsetWidth,ch=card.offsetHeight,l=x+18;
 if(l+cw>bw)l=x-18-cw;l=Math.max(4,Math.min(l,bw-cw-4));card.style.left=l+'px';card.style.top=Math.max(4,Math.min(y-ch/2,bh-ch-4))+'px';}
function show(d,i){cur=d;idx=i||0;fill();card.hidden=false;place();}
function hideCard(){cur=null;card.hidden=true;}
function close(){hideCard();pin=false;paused=false;}
function sched(){clearTimeout(hideT);hideT=setTimeout(function(){if(!pin)close();},350);}
pts.on('pointerenter',function(e,d){if(e.pointerType!=='mouse')return;clearTimeout(hideT);paused=true;if(cur!==d)show(d);})
 .on('pointerleave',function(e){if(e.pointerType==='mouse')sched();})
 .on('focus',function(e,d){clearTimeout(hideT);paused=true;if(cur!==d)show(d);})
 .on('blur',function(){if(!pin)sched();})
 .on('click',function(e,d){e.stopPropagation();if(cur===d&&pin){close();}else{show(d);pin=true;paused=true;}})
 .on('keydown',function(e,d){if(e.key==='Enter'||e.key===' '){e.preventDefault();show(d);pin=true;paused=true;}});
card.addEventListener('pointerenter',function(){clearTimeout(hideT);paused=true;});
card.addEventListener('pointerleave',sched);
card.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x){close();return;}
 var n=cur.stories.length;idx=(idx+parseInt(b.dataset.d,10)+n)%n;fill();place();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur)close();});
document.addEventListener('pointerdown',function(e){if(cur&&pin&&!box.contains(e.target)&&!e.target.closest('#chips'))close();});
svg.on('pointerdown',function(e){if(e.target.closest('.pt'))return;drag={x:e.clientX,y:e.clientY,r:rot.slice(),m:false};});
window.addEventListener('pointermove',function(e){if(!drag)return;var k=W/box.clientWidth,dx=(e.clientX-drag.x)*k,dy=(e.clientY-drag.y)*k;
 if(Math.abs(dx)+Math.abs(dy)>4)drag.m=true;rot=[drag.r[0]+dx*0.4,Math.max(-70,Math.min(70,drag.r[1]-dy*0.4))];draw();});
window.addEventListener('pointerup',function(){if(drag){var m=drag.m;drag=null;if(!m&&cur)close();}});
function fly(d,done){var f=rot.slice(),t=[-d.lon,Math.max(-60,Math.min(60,-d.lat*0.6))],dl=((t[0]-f[0]+540)%360)-180,t0=performance.now(),dur=reduce?1:900;anim=true;
 (function step(now){var u=Math.min(1,(now-t0)/dur),e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;rot=[f[0]+dl*e,f[1]+(t[1]-f[1])*e];draw();
  if(u<1)requestAnimationFrame(step);else{anim=false;if(done)done();}})(t0);}
data.forEach(function(d){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='chip';b.textContent=d.name;
 b.addEventListener('click',function(){close();pin=true;paused=true;fly(d,function(){show(d,0);pin=true;paused=true;});});li.appendChild(b);chipsUl.appendChild(li);});
function topo(t){var tf=t.transform,sc=tf.scale,tr=tf.translate;
 var arcs=t.arcs.map(function(a){var x=0,y=0;return a.map(function(p){x+=p[0];y+=p[1];return [x*sc[0]+tr[0],y*sc[1]+tr[1]];});});
 function ring(r){var o=[];r.forEach(function(i){var a=i<0?arcs[~i].slice().reverse():arcs[i];if(o.length)a=a.slice(1);o=o.concat(a);});return o;}
 var g=t.objects.land,gs=g.type==='GeometryCollection'?g.geometries:[g],polys=[];
 gs.forEach(function(x){if(x.type==='MultiPolygon')x.arcs.forEach(function(p){polys.push(p.map(ring));});else if(x.type==='Polygon')polys.push(x.arcs.map(ring));});
 return {type:'MultiPolygon',coordinates:polys};}
fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json').then(function(r){return r.json();}).then(function(t){land=topo(t);if(d3.geoArea(land)>2*Math.PI)land.coordinates.forEach(function(p){p.forEach(function(r){r.reverse();});});draw();}).catch(function(){});
(function tick(){if(!paused&&!drag&&!anim&&!reduce&&!document.hidden){rot[0]+=0.18;draw();}requestAnimationFrame(tick);})();
draw();
})();
