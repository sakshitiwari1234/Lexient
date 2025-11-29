export const $  = (q, sc=document) => sc.querySelector(q);
export const $$ = (q, sc=document) => Array.from(sc.querySelectorAll(q));

export function toast(msg, t=2400){
  const host = $('#toastHost'); const el = document.createElement('div');
  el.className='toast'; el.textContent = msg; host.appendChild(el);
  setTimeout(()=> el.remove(), t);
}

export function formatIST(date=new Date()){
  try{ return date.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'}); }
  catch{ return date.toDateString(); }
}

/* Store (demo only) */
export const store = {
  user: null,
  jobs: [],
  dayBlocks: [],
  cards: []
};

/* Theme */
export function initThemeToggle(){
  const btn = $('#themeToggle');
  const saved = localStorage.getItem('lexi_theme');
  if(saved==='light') document.documentElement.classList.add('light');
  btn.textContent = document.documentElement.classList.contains('light') ? '◑' : '◐';
  btn.addEventListener('click', ()=>{
    document.documentElement.classList.toggle('light');
    localStorage.setItem('lexi_theme', document.documentElement.classList.contains('light') ? 'light' : 'dark');
    btn.textContent = document.documentElement.classList.contains('light') ? '◑' : '◐';
  });
}

/* Smooth scroll for same-page links */
export function initSmoothScroll(){
  $$('[data-scroll]').forEach(a=>{
    a.addEventListener('click', e=>{
      const href = a.getAttribute('href') || a.getAttribute('data-scroll');
      if(href?.startsWith('#')){ e.preventDefault(); $(href)?.scrollIntoView({behavior:'smooth',block:'center'}); }
    });
  });
}
