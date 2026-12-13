(function(){
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function reset(d){
 if(d.classList.contains('quiz')){delete d.dataset.done;d.querySelectorAll('.opt').forEach(function(o){o.className='opt';o.removeAttribute('aria-disabled');});d.querySelector('.fb').textContent='';d.querySelector('.rev').hidden=true;d.querySelector('.skip').hidden=false;}
 if(d.classList.contains('letter')){var e=d.querySelector('.env');e.classList.remove('open');e.setAttribute('aria-expanded','false');d.querySelector('.note').hidden=true;d.querySelector('.hint').hidden=false;}
}
function finish(d,msg){d.dataset.done='1';d.querySelectorAll('.opt').forEach(function(o){o.setAttribute('aria-disabled','true');if(o.dataset.ok)o.classList.add('right');});
 d.querySelector('.fb').textContent=msg;d.querySelector('.rev').hidden=false;d.querySelector('.skip').hidden=true;}
function openEnv(d){var e=d.querySelector('.env');if(e.classList.contains('open'))return;e.classList.add('open');e.setAttribute('aria-expanded','true');d.querySelector('.hint').hidden=true;
 var n=d.querySelector('.note');setTimeout(function(){n.hidden=false;n.focus({preventScroll:true});},reduce?0:450);}
document.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(){var d=document.getElementById(b.dataset.open);reset(d);d.showModal();});});
document.querySelectorAll('dialog').forEach(function(d){
 d.addEventListener('click',function(e){if(e.target===d||e.target.hasAttribute('data-close'))d.close();});
 d.querySelectorAll('.opt').forEach(function(o){o.addEventListener('click',function(){if(d.dataset.done||o.getAttribute('aria-disabled'))return;
  if(o.dataset.ok){finish(d,'Certo! Esta foi a resposta da '+d.dataset.name+':');}else{o.classList.add('wrong');o.setAttribute('aria-disabled','true');d.querySelector('.fb').textContent='Quase! Tenta outra vez.';}});});
 var sk=d.querySelector('.skip');if(sk)sk.addEventListener('click',function(){finish(d,'Esta foi a resposta da '+d.dataset.name+':');});
 var env=d.querySelector('.env');if(env){env.addEventListener('click',function(){openEnv(d);});env.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openEnv(d);}});}
});
})();
