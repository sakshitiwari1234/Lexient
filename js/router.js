import { $, $$ } from '..js';

const routes = ['home','add','review','weekly','timeline','concept','about'];

export function initRouter(){
  function setActiveLink(hash){
    $$('.nav__link').forEach(a => a.classList.toggle('is-active', a.getAttribute('href')===hash));
  }
  function showPage(name){
    routes.forEach(r => $('#page-'+r)?.classList.toggle('is-active', r===name));
    setActiveLink('#/'+name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function onHash(){
    const name = (location.hash.replace('#/','') || 'home');
    if(!routes.includes(name)) return showPage('home');
    showPage(name);
  }
  window.addEventListener('hashchange', onHash);
  if(!location.hash) location.hash = '#/home';
  onHash();
}
