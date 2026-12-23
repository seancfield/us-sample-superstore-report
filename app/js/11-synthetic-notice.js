// Synthetic data notice: "i" button opens a darkened full-app overlay explaining the data is fictitious.
(function(){
  var btn=document.getElementById('info-btn'),ov=document.getElementById('synth-overlay'),
      closeX=document.getElementById('synth-close'),closeOk=document.getElementById('synth-ok'),modal=document.getElementById('synth-modal');
  if(!btn||!ov) return;
  function open(){ov.hidden=false;document.body.classList.add('synth-open');closeOk.focus();}
  function close(){ov.hidden=true;document.body.classList.remove('synth-open');btn.focus();}
  btn.addEventListener('click',open);
  closeX.addEventListener('click',close);closeOk.addEventListener('click',close);
  ov.addEventListener('mousedown',function(e){if(e.target===ov)close();});
  document.addEventListener('keydown',function(e){
    if(ov.hidden) return;
    if(e.key==='Escape'){e.preventDefault();close();}
    else if(e.key==='Tab'){ // keep focus inside the dialog
      var f=[closeX,closeOk],i=f.indexOf(document.activeElement);
      e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();
    }
  });
})();
