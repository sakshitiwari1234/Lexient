import { $, toast, store, formatIST } from '.js';

const jobList = () => $('#jobList');

function addJob(title){
  const id = 'job_'+Math.random().toString(36).slice(2);
  const li = document.createElement('li');
  li.className='job';
  li.innerHTML = `
    <div class="job__row"><strong>${title}</strong><span class="job__meta" id="${id}_state">Queued</span></div>
    <div class="progress"><span id="${id}_bar"></span></div>`;
  jobList().prepend(li);
  simulate(id, title);
}

function simulate(id, title){
  const steps = ['Extracting','Cleaning','Chunking','Summarizing','Keynotes','Cards'];
  let k=0, p=0;
  const s = $('#'+id+'_state'), bar=$('#'+id+'_bar');
  const t = setInterval(()=>{
    p += Math.random()*14+6;
    if(p>=100){ k++; p=0; if(k>=steps.length){ clearInterval(t); s.textContent='Done'; bar.style.width='100%'; seedDayBlock(title); toast('Processed: '+title); return; } }
    s.textContent = steps[k]; bar.style.width = Math.min(98,p)+'%';
  }, 280);
}

function seedDayBlock(title){
  const bullets = [
    'Summaries cite their source chunks (Chunk 3).',
    'Keynotes highlight entities, dates, and metrics (Chunk 7).',
    'Flashcards are evidence-backed for trust (Chunk 9).',
    'Concept map links prerequisite & causal relations (Chunk 12).',
    'Timeline aggregates your daily learning (Chunk 15).'
  ];
  const keynotes = ['Chunk IDs','Concept Map','Spaced Repetition','Timeline','Weekly Digest'].map(t=>({text:t}));
  const tldr = `Processed “${title}” into a clear TL;DR and study set.`;
  store.dayBlocks.unshift({ date: new Date(), tldr, bullets, keynotes });
  renderTimeline(); // refresh timeline
}

function initTabs(scope=document){
  scope.querySelectorAll('.tabs .tab').forEach(tab=>{
    tab.addEventListener('click', ()=>{
      const parent = tab.closest('.tabs').parentElement;
      parent.querySelectorAll('.tab').forEach(t=>t.classList.toggle('is-active', t===tab));
      const name = tab.dataset.tab;
      parent.querySelectorAll('.panel').forEach(p=>p.classList.toggle('is-active', p.dataset.panel===name));
    });
  });
}

/* Timeline render (public) */
export function renderTimeline(){
  const rail = $('#timelineRail'); if(!rail) return;
  rail.innerHTML = '';
  if(!store.dayBlocks.length){
    const card = document.createElement('div');
    card.className='tcard';
    card.innerHTML = `<strong>No entries yet</strong><p class="muted">Ingest something to see your timeline populate.</p>`;
    rail.appendChild(card); return;
  }
  store.dayBlocks.forEach(block=>{
    const el = document.createElement('div'); el.className='tcard';
    el.innerHTML = `
      <div class="muted tiny">${formatIST(block.date)}</div>
      <div class="tldr" style="font-weight:700;margin-top:4px">${block.tldr}</div>
      <ul class="list">${block.bullets.slice(0,3).map(b=>`<li>${b}</li>`).join('')}</ul>
      <div class="chips">${block.keynotes.slice(0,4).map(k=>`<span class="chip">${k.text}</span>`).join('')}</div>`;
    rail.appendChild(el);
  });
}

/* Public initializer for Add page */
export function initAddPage(){
  initTabs(document);

  const dz = $('#dropzone'); const fileInput = $('#fileInput');
  $('#chooseFiles').addEventListener('click', ()=> fileInput.click());
  dz.addEventListener('click', ()=> fileInput.click());
  dz.addEventListener('dragover', e=>{ e.preventDefault(); dz.style.borderColor='#6df'; });
  dz.addEventListener('dragleave', ()=> dz.style.borderColor='');
  dz.addEventListener('drop', e=>{
    e.preventDefault(); dz.style.borderColor='';
    const f = e.dataTransfer.files?.[0]; if(f){ addJob(f.name); }
  });
  fileInput.addEventListener('change', e=>{
    const f = e.target.files?.[0]; if(f){ addJob(f.name); fileInput.value=''; }
  });

  $('#ingestTextBtn').addEventListener('click', ()=>{
    const v = $('#pasteBox').value.trim(); if(!v) return toast('Paste some text first');
    addJob('Pasted Text');
  });
  $('#ingestUrlBtn').addEventListener('click', ()=>{
    const v = $('#urlInput').value.trim(); if(!/^https?:\/\//.test(v)) return toast('Enter a valid URL (https://…)');
    addJob(v);
  });
  $('#ingestYtBtn').addEventListener('click', ()=>{
    const v = $('#ytInput').value.trim(); if(!v) return toast('Enter a YouTube URL or ID');
    addJob('YouTube: '+v);
  });
}
