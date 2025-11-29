import { $, toast, store, initThemeToggle, initSmoothScroll } from './utils.js';
import { initRouter } from '..js';
import { initAuth } from '..js';
import { initAddPage, renderTimeline } from '..js';
import { initReview } from '.js';
import { initConceptMap } from '..js';

/* Hero FX: morphing blobs + magnetic cursor */
function initHeroFX(){
  const c = $('#heroFX'); if(!c) return; const ctx = c.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio||1,2);
  let W,H,t=0;
  function resize(){ c.width=c.offsetWidth*DPR; c.height=c.offsetHeight*DPR; W=c.width; H=c.height; }
  resize(); window.addEventListener('resize', resize);

  function blob(x,y,r,ph,clr){
    ctx.beginPath();
    for(let a=0;a<Math.PI*2;a+=Math.PI/40){
      const nr = r + Math.sin(a*3 + ph + t*.02)*16;
      const px = x + Math.cos(a)*nr, py = y + Math.sin(a)*nr;
      if(a===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.closePath(); ctx.fillStyle=clr; ctx.fill();
  }
  function loop(){
    t++;
    ctx.clearRect(0,0,W,H);
    blob(W*.35,H*.55,120,0,'rgba(138,197,255,.16)');
    blob(W*.55,H*.45,160,2,'rgba(165,139,255,.16)');
    blob(W*.50,H*.70,140,4,'rgba(103,255,217,.12)');
    requestAnimationFrame(loop);
  }
  loop();

  const magnet = $('#magnet');
  window.addEventListener('mousemove', e=>{
    const r = c.getBoundingClientRect(); magnet.style.opacity='.9';
    magnet.style.left = e.clientX+'px'; magnet.style.top = e.clientY+'px';
  });
}

/* Seed initial content for wow */
function seedOnce(){
  if(localStorage.getItem('lexi_v2_seed')) return;
  store.dayBlocks.unshift({
    date:new Date(),
    tldr:'Welcome to Lexient — a daily block seeded for demo.',
    bullets:['Add content to create your own blocks.','Click Concept Map to play with nodes.','Try the Review flow with 1–5 keys.'],
    keynotes:[{text:'Welcome'},{text:'Concept Map'},{text:'Review'},{text:'Timeline'}]
  });
  localStorage.setItem('lexi_v2_seed','1');
}

function bindRouteInits(){
  // Called after router shows a page
  window.addEventListener('hashchange', afterRoute);
  function afterRoute(){
    const page = location.hash.replace('#/','');
    if(page==='add') initAddPage();
    if(page==='review') initReview();
    if(page==='timeline') renderTimeline();
    if(page==='concept') initConceptMap();
  }
}

function boot(){
  initThemeToggle();
  initSmoothScroll();
  initRouter();
  initAuth();
  initHeroFX();
  bindRouteInits();

  seedOnce();
  renderTimeline();   // if timeline page opens first
  if(location.hash==='#/concept') initConceptMap();

  toast('Frontend v2 ready');
}
document.addEventListener('DOMContentLoaded', boot);
