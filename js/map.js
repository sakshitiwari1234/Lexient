import { $, toast } from '..js';

/* simple force-ish layout */
export function initConceptMap(){
  const cvs = $('#conceptCanvas'); if(!cvs) return;
  const ctx = cvs.getContext('2d');
  let W = cvs.width, H = cvs.height;
  const DPR = Math.min(window.devicePixelRatio||1,2);
  function resize(){ W=cvs.width=cvs.clientWidth*DPR; H=cvs.height=640*DPR; }
  resize(); window.addEventListener('resize', resize);

  const nodes = [
    {id:'Summaries', x:W*.35, y:H*.35, r:26, c:'#8ac5ff'},
    {id:'Keynotes',  x:W*.55, y:H*.35, r:24, c:'#a58bff'},
    {id:'Flashcards',x:W*.45, y:H*.55, r:26, c:'#67ffd9'},
    {id:'Concept Map',x:W*.25,y:H*.55, r:26, c:'#9fd3ff'},
    {id:'Timeline',  x:W*.65, y:H*.55, r:24, c:'#8aeed9'}
  ];
  const edges = [
    ['Summaries','Keynotes','prereq'],
    ['Keynotes','Flashcards','supports'],
    ['Summaries','Concept Map','informs'],
    ['Keynotes','Concept Map','part-of'],
    ['Flashcards','Timeline','reinforces']
  ];

  let scale=1, tx=0, ty=0, sel=null, dragging=false, last={x:0,y:0};

  function draw(){
    ctx.save(); ctx.clearRect(0,0,W,H);
    ctx.translate(tx,ty); ctx.scale(scale,scale);

    // edges
    ctx.lineWidth = 2; ctx.font = `${14*DPR}px system-ui`;
    edges.forEach(([a,b,label])=>{
      const A = nodes.find(n=>n.id===a), B = nodes.find(n=>n.id===b);
      ctx.strokeStyle = 'rgba(160,180,255,.4)';
      ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke();
      const mx=(A.x+B.x)/2, my=(A.y+B.y)/2;
      ctx.fillStyle='rgba(160,180,255,.65)';
      ctx.fillText(label, mx+8, my-8);
    });

    // nodes
    nodes.forEach(n=>{
      ctx.beginPath(); ctx.fillStyle = n.c;
      ctx.arc(n.x,n.y,n.r,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#0a0e15'; ctx.font=`${16*DPR}px system-ui`; ctx.textAlign='center';
      ctx.fillText(n.id, n.x, n.y - n.r - 8);
    });

    ctx.restore();
    requestAnimationFrame(draw);
  }
  draw();

  function toWorld(px,py){ return { x:(px-tx)/scale, y:(py-ty)/scale }; }
  function pick(px,py){
    const p = toWorld(px,py);
    return nodes.find(n => Math.hypot(n.x-p.x,n.y-p.y) <= n.r+6);
  }

  cvs.addEventListener('mousedown', e=>{
    const r = cvs.getBoundingClientRect(); const x=(e.clientX-r.left)*DPR, y=(e.clientY-r.top)*DPR;
    sel = pick(x,y); dragging=true; last={x,y};
  });
  cvs.addEventListener('mousemove', e=>{
    const r = cvs.getBoundingClientRect(); const x=(e.clientX-r.left)*DPR, y=(e.clientY-r.top)*DPR;
    const hover = pick(x,y); cvs.style.cursor = hover ? 'grab' : 'default';
    if(dragging){
      if(sel){ const p = toWorld(x,y); sel.x=p.x; sel.y=p.y; }
      else { tx += (x-last.x); ty += (y-last.y); }
      last={x,y};
    }
  });
  cvs.addEventListener('mouseup', ()=> dragging=false);
  cvs.addEventListener('mouseleave', ()=> dragging=false);
  cvs.addEventListener('wheel', e=>{
    e.preventDefault();
    const delta = Math.sign(e.deltaY)*-0.1; const s = Math.min(2.2, Math.max(0.6, scale + delta));
    scale = s;
  }, {passive:false});
  cvs.addEventListener('dblclick', e=>{
    const r = cvs.getBoundingClientRect(); const x=(e.clientX-r.left)*DPR, y=(e.clientY-r.top)*DPR;
    const t = pick(x,y); if(t){ toast(`Focused on: ${t.id}`); }
  });

  $('#mapReset')?.addEventListener('click', ()=>{ scale=1; tx=0; ty=0; });
  $('#mapHint')?.addEventListener('click', ()=> toast('Edges: prereq / supports / informs / part-of / reinforces'));
}
