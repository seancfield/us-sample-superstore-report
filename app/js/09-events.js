var pinBtn=document.getElementById('pin-btn'),ppanel=document.getElementById('postcode-panel'),
  pcInput=document.getElementById('postcode-input'),pcResults=document.getElementById('postcode-results'),panelOpen=false;
var pinSvg='<svg viewBox="0 0 24 24" fill="none" stroke="#131e1e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5" fill="#131e1e" stroke="none"/></svg>';
var chevSvg='<svg viewBox="0 0 24 24" fill="none" stroke="#131e1e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
function updBtn(){if(panelOpen){pinBtn.innerHTML=chevSvg;pinBtn.classList.add('active')}else{pinBtn.innerHTML=pinSvg;pinBtn.classList.remove('active')}}
function posPanel(){
  var t=document.getElementById('title-text'),cr=document.querySelector('.canvas').getBoundingClientRect(),r=t.getBoundingClientRect();
  ppanel.style.top=(r.bottom-cr.top+10)+'px';
  if(panelOpen) setDynamicHeight(ppanel);
  if(dp&&dp.classList.contains('open')) updateDynamicDataMatrix();
  var barEl=document.getElementById("dynamic-bar-chart-panel");
  var colEl=document.getElementById("dynamic-column-chart-panel");
  var scatEl=document.getElementById("dynamic-scatter-plot-panel");
  var summaryEl=document.getElementById("dynamic-summary-charts-panel");
  var filtersEl=document.getElementById("filters-panel");
  if(barEl&&barEl.classList.contains("open")) updateDynamicBarChart();
  if(colEl&&colEl.classList.contains("open")) updateDynamicColumnChart();
  if(scatEl&&scatEl.classList.contains("open")) positionDynamicScatterPlot();
  if(summaryEl&&summaryEl.classList.contains("open")) updateDynamicSummaryCharts();
  if(filtersEl&&filtersEl.classList.contains("open")) positionFiltersPanel();
}
window.addEventListener('resize',function(){if(panelOpen){posPanel();setDynamicHeight(ppanel)}});
new ResizeObserver(function(){if(panelOpen)posPanel()}).observe(document.getElementById('title-text'));

pinBtn.addEventListener('click',function(e){
  e.stopPropagation();panelOpen=!panelOpen;updBtn();
  if(panelOpen){posPanel();ppanel.classList.add('open');pcInput.value='';pcResults.innerHTML='';requestAnimationFrame(function(){setDynamicHeight(ppanel)});setTimeout(function(){pcInput.focus();setDynamicHeight(ppanel)},50)}
  else{
    ppanel.classList.remove('open');
    reflowOpenDynamicContentPanels();
  }
});
pcInput.addEventListener('input',function(){
  var v=this.value.trim().toUpperCase();pcResults.innerHTML='';if(v.length<1)return;
  var m=searchIndex.filter(function(p){return p.code.toUpperCase().replace(/\s/g,'').indexOf(v.replace(/\s/g,''))>=0||p.area.toUpperCase().indexOf(v)>=0}).slice(0,6);
  for(var i=0;i<m.length;i++){(function(mm){
    var it=document.createElement('div');it.className='postcode-result-item';
    it.innerHTML=mm.code+'<div class="result-sub">'+mm.area+'</div>';
    it.addEventListener('click',function(){locMode='postcode';chooseSearchResult(mm);ppanel.classList.remove('open');panelOpen=false;updBtn();reflowOpenDynamicContentPanels()});
    pcResults.appendChild(it);
  })(m[i])}
});
pcInput.addEventListener('keydown',function(e){
  if(e.key==='Enter'){var v=this.value.trim().toUpperCase();if(v.length<1)return;
    var m=searchIndex.filter(function(p){return p.code.toUpperCase().replace(/\s/g,'').indexOf(v.replace(/\s/g,''))>=0||p.area.toUpperCase().indexOf(v)>=0});
    if(m.length>0){locMode='postcode';chooseSearchResult(m[0]);ppanel.classList.remove('open');panelOpen=false;updBtn();reflowOpenDynamicContentPanels()}}
});
document.addEventListener('click',function(e){
  if(panelOpen&&!ppanel.contains(e.target)&&!pinBtn.contains(e.target)){ppanel.classList.remove('open');panelOpen=false;updBtn();reflowOpenDynamicContentPanels()}
});

var rSlider=document.getElementById('radius-slider'),rValue=document.getElementById('radius-value');
function applyCatchmentChange(){
  if(currentLevel!==4){currentLevel=4;var sel=document.getElementById('drill-level-select');if(sel)sel.value='4';}
  rValue.textContent=currentRadius+' mile radius of';
  cMain.setRadius(currentRadius*milesToMeters);c25.setRadius(currentRadius*milesToMeters*0.25);
  c50.setRadius(currentRadius*milesToMeters*0.50);c75.setRadius(currentRadius*milesToMeters*0.75);
  var b=cMain.getBounds().pad(0.1);map.setMaxBounds(b);map.fitBounds(cMain.getBounds());
  renderH(currentLat,currentLng,currentRadius);updateTitle();
}

rSlider.addEventListener('input',function(){
  currentRadius=parseFloat(this.value);
  applyCatchmentChange();
});

var mr=document.querySelectorAll('input[name="input-mode"]'),pSec=document.getElementById('postcode-section'),lSec=document.getElementById('latlng-section');
for(var i=0;i<mr.length;i++){mr[i].addEventListener('change',function(){
  if(this.value==='postcode'){pSec.classList.add('active');lSec.classList.remove('active')}
  else{pSec.classList.remove('active');lSec.classList.add('active')}
  if(panelOpen) setDynamicHeight(ppanel);
})}
document.getElementById('latlng-go-btn').addEventListener('click',function(){
  var la=parseFloat(document.getElementById('lat-input').value),ln=parseFloat(document.getElementById('lng-input').value);
  if(!isNaN(la)&&!isNaN(ln)){locMode='latlng';recentre(la,ln,la.toFixed(4)+', '+ln.toFixed(4));ppanel.classList.remove('open');panelOpen=false;updBtn();reflowOpenDynamicContentPanels()}
});
document.getElementById('lat-input').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('latlng-go-btn').click()});
document.getElementById('lng-input').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('latlng-go-btn').click()});

var settingsBtn=document.getElementById('settings-btn'),settingsOpen=true;
var gearSvg='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
var chevRSvg='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';

settingsBtn.addEventListener('click',function(e){
  e.stopPropagation();settingsOpen=!settingsOpen;
  var cs=document.getElementById('content-selector'),tp=document.getElementById('household-total-panel'),bp=document.getElementById('bed-chart-panel'),hp=document.getElementById('headlines-panel'),dp=document.getElementById('dynamic-data-matrix-panel'),bar=document.getElementById('dynamic-bar-chart-panel'),col=document.getElementById('dynamic-column-chart-panel'),scat=document.getElementById('dynamic-scatter-plot-panel'),fp=document.getElementById('filters-panel');
  if(settingsOpen){
    settingsBtn.innerHTML=chevRSvg;settingsBtn.classList.add('active');
    cs.style.display='block';
    requestAnimationFrame(function(){
      cs.classList.add('open');
      setTimeout(function(){
        var sel=document.getElementById('content-select');
        openSelectedContentPanel(sel.value)
      },500);
    });
  } else {
    settingsBtn.innerHTML=gearSvg;settingsBtn.classList.remove('active');
    cs.classList.remove('open');tp.classList.remove('open');bp.classList.remove('open');hp.classList.remove('open');closeDynamicContentPanels();
    setTimeout(function(){cs.style.display='';},500);
  }
});

document.getElementById('content-select').addEventListener('change',function(){
  var tp=document.getElementById('household-total-panel'),bp=document.getElementById('bed-chart-panel'),hp=document.getElementById('headlines-panel');
  tp.classList.remove('open');bp.classList.remove('open');hp.classList.remove('open');closeDynamicContentPanels();
  openSelectedContentPanel(this.value);
});

['dynamic-matrix-measure-select','dynamic-matrix-across-select','dynamic-matrix-down-select'].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.addEventListener('change',updateDynamicDataMatrix);
});
['dynamic-bar-x-select','dynamic-bar-y-select'].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.addEventListener('change',updateDynamicBarChart);
});

['dynamic-column-y-select','dynamic-column-x-select','dynamic-column-detail-select'].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.addEventListener('change',updateDynamicColumnChart);
});
['dynamic-scatter-dimension-select','dynamic-scatter-x-select','dynamic-scatter-y-select','dynamic-scatter-size-select'].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.addEventListener('change',updateDynamicScatterPlot);
});
['dynamic-summary-doughnut-select','dynamic-summary-bar-select','dynamic-summary-column1-select','dynamic-summary-column2-select','dynamic-summary-treemap-select'].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.addEventListener('change',updateDynamicSummaryCharts);
});

var dynamicMatrixSettingsBtn=document.getElementById('dynamic-matrix-settings-btn');
var dynamicMatrixOptionsPanel=document.getElementById('dynamic-matrix-options-panel');
if(dynamicMatrixSettingsBtn&&dynamicMatrixOptionsPanel){
  dynamicMatrixSettingsBtn.addEventListener('click',function(e){
    e.stopPropagation();
    dynamicMatrixOptionsPanel.classList.toggle('open');
    requestAnimationFrame(positionDynamicDataMatrix);
  });
}

var dynamicBarSettingsBtn=document.getElementById('dynamic-bar-settings-btn');
var dynamicBarOptionsPanel=document.getElementById('dynamic-bar-options-panel');
if(dynamicBarSettingsBtn&&dynamicBarOptionsPanel){
  dynamicBarSettingsBtn.addEventListener('click',function(e){
    e.stopPropagation();
    dynamicBarOptionsPanel.classList.toggle('open');
    requestAnimationFrame(updateDynamicBarChart);
  });
}
var dynamicColumnSettingsBtn=document.getElementById('dynamic-column-settings-btn');
var dynamicColumnOptionsPanel=document.getElementById('dynamic-column-options-panel');
if(dynamicColumnSettingsBtn&&dynamicColumnOptionsPanel){
  dynamicColumnSettingsBtn.addEventListener('click',function(e){
    e.stopPropagation();
    dynamicColumnOptionsPanel.classList.toggle('open');
    requestAnimationFrame(updateDynamicColumnChart);
  });
}
var dynamicScatterSettingsBtn=document.getElementById('dynamic-scatter-settings-btn');
var dynamicScatterOptionsPanel=document.getElementById('dynamic-scatter-options-panel');
if(dynamicScatterSettingsBtn&&dynamicScatterOptionsPanel){
  dynamicScatterSettingsBtn.addEventListener('click',function(e){
    e.stopPropagation();
    dynamicScatterOptionsPanel.classList.toggle('open');
    requestAnimationFrame(updateDynamicScatterPlot);
  });
}
initialiseFiltersPanelEvents();

function updateMapKeySelect(){
  var sel=document.getElementById('map-key-select');
  if(!sel)return;
  var opts=mapColourDims[currentLevel]||mapColourDims[1];
  sel.innerHTML='';
  opts.forEach(function(d){
    var o=document.createElement('option');
    o.value=d.id;o.textContent=d.label;
    if(d.id===currentMapColourDim[currentLevel])o.selected=true;
    sel.appendChild(o);
  });
  var heading=document.getElementById('map-key-heading');
  if(heading){var dl=opts.filter(function(d){return d.id===currentMapColourDim[currentLevel];})[0];heading.textContent='Map key: '+(dl?dl.label:'');}
}
updateMapKeySelect();
document.getElementById('map-key-select').addEventListener('change',function(){
  currentMapColourDim[currentLevel]=this.value;
  renderH(currentLat,currentLng,currentRadius);
  if(typeof refreshVisibleOutputs==='function')refreshVisibleOutputs();
});
document.getElementById('map-measure-select').addEventListener('change',function(){
  currentMapMeasure=parseInt(this.value,10);
  renderMapPoints();
  if(document.getElementById('bed-chart-panel').classList.contains('open'))updateBedChart();
});

/* Dynamic panel height management */

// Drill level select (as in the Tableau workbook: country by state, state by city,
// city by postal code, postal code radius).
var drillSel=document.getElementById('drill-level-select');
if(drillSel){
  drillSel.addEventListener('change',function(){
    setLevel(parseInt(this.value,10));
    if(panelOpen)setDynamicHeight(ppanel);
  });
}

/* Keep paired selectors different: the matrix's two dimensions and the scatter's
   two measures must never be the same, so changing one bumps the other. */
function enforceDifferent(aId,bId){
  var a=document.getElementById(aId),b=document.getElementById(bId);
  if(!a||!b)return;
  function bump(changed,other){
    if(changed.value!==other.value)return;
    var opts=Array.prototype.slice.call(other.options).map(function(o){return o.value;});
    var idx=opts.indexOf(changed.value);
    other.value=opts[(idx+1)%opts.length];
    other.dispatchEvent(new Event('change',{bubbles:true}));
  }
  a.addEventListener('change',function(){bump(a,b);});
  b.addEventListener('change',function(){bump(b,a);});
}
enforceDifferent('dynamic-matrix-across-select','dynamic-matrix-down-select');
enforceDifferent('dynamic-scatter-x-select','dynamic-scatter-y-select');

/* Re-render the visible chart when the window is resized, so nothing keeps a
   stale size from before the change. */
var _rzT=null;
window.addEventListener('resize',function(){
  clearTimeout(_rzT);
  _rzT=setTimeout(function(){
    if(typeof refreshVisibleOutputs==='function')refreshVisibleOutputs();
  },200);
});

// Colour theme switch
var themeSel=document.getElementById('colour-theme-select');
if(themeSel)themeSel.addEventListener('change',function(){applyTheme(themeSel.value);});
