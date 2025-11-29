import { $, toast, store } from '..js';

const modal = $('#authModal');
const openBtn = $('#authOpenBtn');
const userChip = $('#userChip');

function switchTab(which){
  modal.querySelectorAll('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.tab===which));
  modal.querySelectorAll('.panel').forEach(p => p.classList.toggle('is-active', p.dataset.panel===which));
}

function setLoggedIn(user){
  store.user = user;
  localStorage.setItem('lexient_user', JSON.stringify(user));
  modal.close();
  $('#authOpenBtn').classList.add('hidden');
  userChip.classList.remove('hidden');
  userChip.innerHTML = `
    <img src="./assets/avatar.svg" alt="">
    <span>${user.name || user.email}</span>
    <button id="logoutBtn" class="btn btn--ghost">Logout</button>`;
  $('#logoutBtn').addEventListener('click', ()=>{
    localStorage.removeItem('lexient_user'); store.user=null;
    userChip.classList.add('hidden'); $('#authOpenBtn').classList.remove('hidden'); toast('Logged out');
  });
  toast(`Welcome, ${user.name || user.email}`);
}

export function initAuth(){
  const saved = localStorage.getItem('lexient_user');
  if(saved){ try{ setLoggedIn(JSON.parse(saved)); } catch {} }

  openBtn?.addEventListener('click', ()=> modal.showModal());
  modal.querySelector('.modal__close')?.addEventListener('click', ()=> modal.close());

  modal.querySelectorAll('.tab').forEach(b => b.addEventListener('click', ()=> switchTab(b.dataset.tab)));

  $('#loginBtn', modal)?.addEventListener('click', e=>{
    e.preventDefault();
    const email = $('#loginEmail').value.trim(); const pass = $('#loginPass').value;
    if(!email || pass.length<6) return toast('Enter a valid email & 6+ char password');
    setLoggedIn({ email });
  });

  $('#signupBtn', modal)?.addEventListener('click', e=>{
    e.preventDefault();
    const name = $('#signupName').value.trim();
    const email = $('#signupEmail').value.trim(); const pass = $('#signupPass').value;
    if(!name || !email || pass.length<6) return toast('Fill all fields; 6+ char password');
    setLoggedIn({ name, email });
  });
}
