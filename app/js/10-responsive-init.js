function setDynamicHeight(panel){
  if(!panel)return;
  var h=panel.scrollHeight;
  panel.style.maxHeight=h+'px';
}
function clearDynamicHeight(panel){
  if(!panel)return;
  panel.style.maxHeight='';
}

var ppanel=document.getElementById('postcode-panel'),cs=document.getElementById('content-selector'),tp=document.getElementById('household-total-panel'),bp=document.getElementById('bed-chart-panel'),hp=document.getElementById('headlines-panel'),dp=document.getElementById('dynamic-data-matrix-panel'),barPanel=document.getElementById('dynamic-bar-chart-panel'),columnPanel=document.getElementById('dynamic-column-chart-panel'),scatterPanel=document.getElementById('dynamic-scatter-plot-panel'),summaryPanel=document.getElementById('dynamic-summary-charts-panel'),filtersPanel=document.getElementById('filters-panel');

/* Observe postcode panel for height changes */
var pObserver=new MutationObserver(function(){if(ppanel.classList.contains('open'))setDynamicHeight(ppanel)});
pObserver.observe(ppanel,{childList:true,subtree:true});
new ResizeObserver(function(){if(ppanel.classList.contains('open'))setDynamicHeight(ppanel)}).observe(ppanel);
var origPanelOpen=ppanel.classList.add;
ppanel.addEventListener('transitionend',function(){
  if(!this.classList.contains('open')){
    clearDynamicHeight(this);
    reflowOpenDynamicContentPanels();
  }
});

/* Observe content selector */
cs.addEventListener('transitionend',function(){if(!this.classList.contains('open'))clearDynamicHeight(this)});

/* Observe household total panel */
tp.addEventListener('transitionend',function(){if(!this.classList.contains('open'))clearDynamicHeight(this)});

/* Observe bed chart panel */
bp.addEventListener('transitionend',function(){if(!this.classList.contains('open'))clearDynamicHeight(this)});

/* Observe headlines panel */
hp.addEventListener('transitionend',function(){if(!this.classList.contains('open'))clearDynamicHeight(this)});

/* Observe dynamic data matrix panel */
dp.addEventListener('transitionend',function(){if(!this.classList.contains('open'))clearDynamicHeight(this)});
[barPanel,columnPanel,scatterPanel,filtersPanel].forEach(function(panel){if(panel)panel.addEventListener('transitionend',function(){if(!this.classList.contains('open'))clearDynamicHeight(this)});});

/* Hook into existing open/close handlers */
var origSettingsClick=settingsBtn.onclick;
var origSetOpen=function(panel){setDynamicHeight(panel)};
var origSetClose=function(panel){clearDynamicHeight(panel)};

/* Update postcode panel handler */
var origPinClick=pinBtn.onclick;
pinBtn.addEventListener('click',function(){
  setTimeout(function(){
    if(panelOpen){
      setDynamicHeight(ppanel);
    }else{
      clearDynamicHeight(ppanel);
      reflowOpenDynamicContentPanels();
    }
  },10);
});

/* Update settings panel handler */  
var origSettingsClick2=settingsBtn.addEventListener('click',function(e){
  setTimeout(function(){
    if(settingsOpen){
      setDynamicHeight(cs);
      if(document.getElementById('content-select').value==='map-key'){setDynamicHeight(tp);setDynamicHeight(bp);}
      else if(document.getElementById('content-select').value==='map-headlines')setDynamicHeight(hp);
      else updateOpenDynamicPanelPosition();
    }else{
      clearDynamicHeight(cs);
      clearDynamicHeight(tp);
      clearDynamicHeight(bp);
      clearDynamicHeight(hp);
      clearDynamicHeight(dp);
    }
  },10);
});

/* Observe content selector size — reflow child panels when its height changes */
var csObserver=new ResizeObserver(function(){
  if(cs.classList.contains('open')){
    setDynamicHeight(cs);
    var sel=document.getElementById('content-select');
    if(sel.value==='map-key'&&bp.classList.contains('open')){positionHouseholdTotal();positionBedChart();}
    if(sel.value==='map-headlines'&&hp.classList.contains('open'))positionHeadlines();
    if(['dynamic-data-matrix','dynamic-bar-chart','dynamic-column-chart','dynamic-scatter-plot','dynamic-summary-charts','filters'].indexOf(sel.value)>=0)updateOpenDynamicPanelPosition();
  }
});
csObserver.observe(cs);

/* Centre map controls vertically within the map container */
function centreMapControls(){
  var container=document.querySelector('.leaflet-top.leaflet-right');
  var mapEl=document.getElementById('map');
  if(!container||!mapEl)return;
  var mapH=mapEl.offsetHeight;
  var ctrlH=container.offsetHeight;
  container.style.top=Math.round((mapH-ctrlH)/2)+'px';
  container.style.bottom='auto';
}

var hdr=document.querySelector('.header'),hdrT=document.querySelector('.header-title'),
    ftr=document.querySelector('.footer'),ftrT=document.querySelector('.footer-text');

function placeFooterAnchors(){
  var logoEl=document.getElementById('logo-element'),infoB=document.getElementById('info-btn');
  var bottom=(ftr.offsetHeight+10)+'px';
  if(logoEl){logoEl.style.bottom=bottom;logoEl.style.height='auto';logoEl.style.padding='12px 18px';}
  if(infoB) infoB.style.bottom=(ftr.offsetHeight+34)+'px'; // sits above the map attribution
}

function chkOvf(){
  var tEl=document.getElementById('title-text');
  var canvas=document.querySelector('.canvas');
  var cnt=document.querySelector('.content');
  var logoEl=document.getElementById('logo-element');
  var hp=document.getElementById('headlines-panel');
  var dp=document.getElementById('dynamic-data-matrix-panel');
  var bar=document.getElementById('dynamic-bar-chart-panel');
  var col=document.getElementById('dynamic-column-chart-panel');
  var scat=document.getElementById('dynamic-scatter-plot-panel');
  var summary=document.getElementById('dynamic-summary-charts-panel');
  var fp=document.getElementById('filters-panel');
  var tp=document.getElementById('household-total-panel');
  var bp=document.getElementById('bed-chart-panel');
  tEl.classList.remove('stacked');
  hdr.classList.remove('compact');
  var hdrTg=document.querySelector('.header-toggles');
  if(hdrTg&&hdrT.getBoundingClientRect().right>hdrTg.getBoundingClientRect().left-10) hdr.classList.add('compact');
  if(tEl.offsetWidth<200) tEl.classList.add('stacked');
  // Footer stays in its own bar and wraps its text; the logo box and info button sit just above it.
  cnt.style.paddingBottom='0px';
  logoEl.style.right='auto';logoEl.style.left='20px';
  placeFooterAnchors();
  var canvasWidth=canvas.offsetWidth;
  tEl.style.top=(canvasWidth<700?60:35)+'px';
  if(panelOpen) posPanel();
  if(panelOpen) setDynamicHeight(ppanel);
  centreMapControls();
  if(cs.classList.contains('open')) setDynamicHeight(cs);
  if(settingsOpen&&document.getElementById('content-select').value==='map-headlines') positionHeadlines();
  if(tp&&tp.classList.contains('open')) positionHouseholdTotal();
  if(hp.classList.contains('open')) positionHeadlines();
  if(bp.classList.contains('open')) positionBedChart();
  if(dp&&dp.classList.contains('open')) updateDynamicDataMatrix();
  var openBarPanel=document.getElementById("dynamic-bar-chart-panel");
  var openColumnPanel=document.getElementById("dynamic-column-chart-panel");
  var openScatterPanel=document.getElementById("dynamic-scatter-plot-panel");
  var openSummaryPanel=document.getElementById("dynamic-summary-charts-panel");
  var openFiltersPanel=document.getElementById("filters-panel");
  if(openBarPanel&&openBarPanel.classList.contains("open")) updateDynamicBarChart();
  if(openColumnPanel&&openColumnPanel.classList.contains("open")) updateDynamicColumnChart();
  if(openScatterPanel&&openScatterPanel.classList.contains("open")) updateDynamicScatterPlot();
  if(openSummaryPanel&&openSummaryPanel.classList.contains("open")) updateDynamicSummaryCharts();
  if(openFiltersPanel&&openFiltersPanel.classList.contains("open")) positionFiltersPanel();
}
chkOvf();
window.addEventListener('resize',chkOvf);
var co=new ResizeObserver(chkOvf);
co.observe(document.querySelector('.canvas'));
co.observe(document.getElementById('title-text'));
co.observe(ftr); // footer height changes when its text wraps

/* Auto-open settings with map-key on load */
(function(){
  var cs=document.getElementById('content-selector'),tp=document.getElementById('household-total-panel'),bp=document.getElementById('bed-chart-panel'),hp=document.getElementById('headlines-panel');
  settingsBtn.innerHTML=chevRSvg;settingsBtn.classList.add('active');
  cs.style.display='block';
  requestAnimationFrame(function(){
    cs.classList.add('open');
    setDynamicHeight(cs);
    setTimeout(function(){
      positionHouseholdTotal();tp.classList.add('open');updateHouseholdTotal();positionBedChart();bp.classList.add('open');updateBedChart();
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          setDynamicHeight(tp);setDynamicHeight(bp);
          centreMapControls();
        });
      });
      /* Set settings button vertical position once from content-selector midpoint — never changes on resize */
      var csRect=cs.getBoundingClientRect(),cRect=document.querySelector('.canvas').getBoundingClientRect();
      var csMid=csRect.top-cRect.top+csRect.height/2;
      settingsBtn.style.top=csMid+'px';
      settingsBtn.style.transform='translateY(-50%)';
    },500);
  });
})();

/* UI-only light / dark panel toggle */
(function(){
  var panelThemeToggle=document.getElementById('panel-theme-toggle');
  if(!panelThemeToggle) return;
  function applyPanelTheme(isLight){
    document.body.classList.toggle('light-panels',!!isLight);
  }
  var savedTheme=localStorage.getItem('adpCorePanelTheme');
  var useLight=savedTheme==='light';
  panelThemeToggle.checked=useLight;
  applyPanelTheme(useLight);
  panelThemeToggle.addEventListener('change',function(){
    var isLight=panelThemeToggle.checked;
    applyPanelTheme(isLight);
    localStorage.setItem('adpCorePanelTheme',isLight?'light':'dark');
  });
})();

/* UI-only light / dark map toggle */
(function(){
  var darkMapToggle=document.getElementById('dark-map-toggle');
  if(!darkMapToggle||typeof applyMapTheme!=='function') return;
  var savedMapTheme=localStorage.getItem('adpCoreMapTheme');
  var useDark=savedMapTheme==='dark';
  darkMapToggle.checked=useDark;
  applyMapTheme(useDark);
  darkMapToggle.addEventListener('change',function(){
    var isDark=darkMapToggle.checked;
    applyMapTheme(isDark);
    localStorage.setItem('adpCoreMapTheme',isDark?'dark':'light');
  });
})();
/* Initial dashboard render - kept last so all functions are defined before the first render. */
renderH(currentLat,currentLng,currentRadius);
if(typeof updateRadialUi==='function')updateRadialUi();
