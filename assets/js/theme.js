(function(){
  const key='videokit-theme';
  const root=document.documentElement;
  const button=document.getElementById('themeToggle');
  function setTheme(theme){
    const dark=theme==='dark';
    if(dark)root.dataset.theme='dark';else delete root.dataset.theme;
    try{localStorage.setItem(key,dark?'dark':'light');}catch(e){}
    if(button){button.innerHTML=dark?'<i class="fa-solid fa-sun" aria-hidden="true"></i>':'<i class="fa-solid fa-moon" aria-hidden="true"></i>';button.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');button.setAttribute('title',dark?'Switch to light theme':'Switch to dark theme');}
  }
  let initial='light';try{initial=localStorage.getItem(key)||'light';}catch(e){}
  setTheme(initial);
  if(button)button.addEventListener('click',function(){setTheme(root.dataset.theme==='dark'?'light':'dark');});
})();
