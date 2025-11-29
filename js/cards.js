import { $, toast, store } from '..js';

let idx=0, due=[];

function render(){
  const c = due[idx]; const shell = $('#reviewCard');
  if(!c){ shell.innerHTML = `<div class="muted">All caught up. Come back tomorrow at 08:00 IST.</div>`; return; }
  shell.innerHTML = `
    <div class="tiny muted">${c.kind.toUpperCase()}</div>
    <div class="tldr" style="margin-top:6px">${c.question}</div>
    <details style="margin-top:8px"><summary>Reveal Answer</summary><p>${c.answer}</p></details>
    <button class="btn btn--ghost tiny" id="evBtn">Evidence: Chunks ${c.evidence_chunk_ids.join(', ')}</button>`;
  $('#evBtn')?.addEventListener('click', ()=> toast('Evidence preview (demo)'));
  $('#reviewMeta').textContent = `${idx+1} of ${due.length}`;
  $('#reviewProgress').style.width = `${(idx/Math.max(due.length,1))*100}%`;
}

export function initReview(){
  if(!store.cards.length){
    store.cards = [
      {id:1,kind:'qa',question:'What does Lexient produce after ingest?',answer:'TL;DR, keynotes, flashcards, and a concept map.',evidence_chunk_ids:[2],EF:2.5,interval:1,due:Date.now()},
      {id:2,kind:'cloze',question:'Weekly digest includes a {{reflective question}}.',answer:'reflective question',evidence_chunk_ids:[5],EF:2.5,interval:1,due:Date.now()},
      {id:3,kind:'qa',question:'What relationships can the concept map show?',answer:'Prerequisite, causal, part-of (demo).',evidence_chunk_ids:[7],EF:2.5,interval:1,due:Date.now()},
    ];
  }
  idx=0; due=store.cards; render();

  document.querySelectorAll('.ratingbar [data-rate]').forEach(b=>{
    b.addEventListener('click', ()=>{
      const r = Number(b.dataset.rate), card = due[idx];
      if(r<3){ card.interval=1; card.EF=Math.max(1.3,(card.EF||2.5)-0.2); }
      else { card.interval = card.interval===1 ? 6 : Math.round(card.interval*(card.EF||2.5)); card.EF=Math.min(3.0,(card.EF||2.5)+0.1); }
      card.due = Date.now()+card.interval*24*3600*1000;
      idx = Math.min(idx+1, due.length);
      if(idx>=due.length){ $('#reviewProgress').style.width='100%'; $('#reviewCard').innerHTML='<div class="tldr">Great session!</div><p class="muted">All cards reviewed.</p>'; $('#reviewMeta').textContent=`${due.length} of ${due.length}`; toast('Session complete'); }
      else render();
    });
  });
}
