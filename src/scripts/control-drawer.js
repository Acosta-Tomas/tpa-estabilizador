document.querySelectorAll('[data-revised-experiment]').forEach(page=>{
  const panel=page.querySelector('[data-controls-drawer]');
  const opener=page.querySelector('[data-open-controls]');
  const closer=page.querySelector('[data-close-controls]');
  const desktop=window.matchMedia('(min-width: 1366px)');
  const previousOverflow=document.documentElement.style.overflow;
  function synchronizeState(){
    const modal=panel.matches(':modal');
    opener.setAttribute('aria-expanded',String(modal));
    document.documentElement.style.overflow=modal?'hidden':previousOverflow;
  }
  function synchronizeLayout(){
    if(desktop.matches){
      if(panel.matches(':modal'))panel.close();
      panel.setAttribute('role','complementary');
      if(!panel.open)panel.show();
    }else{
      panel.setAttribute('role','dialog');
      if(panel.open&&!panel.matches(':modal'))panel.close();
    }
    synchronizeState();
  }
  opener.addEventListener('click',()=>{
    if(desktop.matches)return;
    if(panel.open)panel.close();
    panel.showModal();synchronizeState();
  });
  closer.addEventListener('click',()=>{if(!desktop.matches)panel.close();});
  panel.addEventListener('cancel',event=>{if(desktop.matches)event.preventDefault();});
  panel.addEventListener('close',synchronizeState);
  panel.addEventListener('click',event=>{
    if(desktop.matches||event.target!==panel)return;
    const rect=panel.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)panel.close();
  });
  for(const event of ['controls:perturbation-request']){
    page.addEventListener(event,()=>{
      if(!desktop.matches&&panel.matches(':modal'))panel.close();
    });
  }
  desktop.addEventListener('change',synchronizeLayout);
  synchronizeLayout();
});
