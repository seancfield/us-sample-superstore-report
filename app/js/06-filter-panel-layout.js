function positionFiltersPanel(){
  var panel=document.getElementById('filters-panel');
  var canvas=document.querySelector('.canvas');
  var cnt=document.querySelector('.content');
  var logoEl=document.getElementById('logo-element');
  if(!panel||!canvas||!cnt||!logoEl)return;
  var cRect=canvas.getBoundingClientRect(),contRect=cnt.getBoundingClientRect();
  var logoRect=logoEl.getBoundingClientRect();
  var topPos=contRect.top-cRect.top+10;
  var bottomLimit=logoRect.top-cRect.top-10;
  var mapBottom=contRect.bottom-cRect.top-10;
  bottomLimit=Math.min(bottomLimit,mapBottom);
  if(bottomLimit<=topPos+40) bottomLimit=topPos+40;
  panel.style.top=topPos+'px';
  panel.style.bottom=(cRect.height-bottomLimit)+'px';
  panel.style.left='calc(25% + 5px)';
  panel.style.right='calc(25% + 5px)';
}
function closeDynamicContentPanels(){
  ['dynamic-data-matrix-panel','dynamic-bar-chart-panel','dynamic-column-chart-panel','dynamic-scatter-plot-panel','dynamic-summary-charts-panel','filters-panel'].forEach(function(id){var el=document.getElementById(id);if(el)el.classList.remove('open');});
}
function openSelectedContentPanel(value){
  var tp=document.getElementById('household-total-panel'),bp=document.getElementById('bed-chart-panel'),hp=document.getElementById('headlines-panel');
  var dp=document.getElementById('dynamic-data-matrix-panel'),bar=document.getElementById('dynamic-bar-chart-panel'),col=document.getElementById('dynamic-column-chart-panel'),scat=document.getElementById('dynamic-scatter-plot-panel'),summary=document.getElementById('dynamic-summary-charts-panel'),filters=document.getElementById('filters-panel');
  if(value==='map-key'){positionHouseholdTotal();tp.classList.add('open');updateHouseholdTotal();positionBedChart();bp.classList.add('open');updateBedChart();}
  else if(value==='map-headlines'){positionHeadlines();hp.classList.add('open');updateHeadlines();}
  else if(value==='dynamic-data-matrix'){positionDynamicDataMatrix();dp.classList.add('open');updateDynamicDataMatrix();}
  else if(value==='dynamic-bar-chart'){positionDynamicBarChart();bar.classList.add('open');updateDynamicBarChart();}
  else if(value==='dynamic-column-chart'){positionDynamicColumnChart();col.classList.add('open');updateDynamicColumnChart();}
  else if(value==='dynamic-scatter-plot'){positionDynamicScatterPlot();scat.classList.add('open');updateDynamicScatterPlot();}
  else if(value==='dynamic-summary-charts'){positionDynamicSummaryCharts();summary.classList.add('open');updateDynamicSummaryCharts();}
  else if(value==='filters'){positionFiltersPanel();filters.classList.add('open');renderFiltersPanel();}
}
function updateOpenDynamicPanelPosition(){
  var dp=document.getElementById('dynamic-data-matrix-panel'),bar=document.getElementById('dynamic-bar-chart-panel'),col=document.getElementById('dynamic-column-chart-panel'),scat=document.getElementById('dynamic-scatter-plot-panel'),summary=document.getElementById('dynamic-summary-charts-panel'),fp=document.getElementById('filters-panel');
  if(dp&&dp.classList.contains('open')) updateDynamicDataMatrix();
  var barEl=document.getElementById('dynamic-bar-chart-panel');
  var colEl=document.getElementById('dynamic-column-chart-panel');
  var scatEl=document.getElementById('dynamic-scatter-plot-panel');
  var summaryEl=document.getElementById('dynamic-summary-charts-panel');
  var filtersEl=document.getElementById('filters-panel');
  if(barEl&&barEl.classList.contains('open')) updateDynamicBarChart();
  if(colEl&&colEl.classList.contains('open')) positionDynamicColumnChart();
  if(scatEl&&scatEl.classList.contains('open')) updateDynamicScatterPlot();
  if(summaryEl&&summaryEl.classList.contains('open')) updateDynamicSummaryCharts();
  if(filtersEl&&filtersEl.classList.contains('open')) positionFiltersPanel();
  if(bar&&bar.classList.contains('open')) updateDynamicBarChart();
  if(col&&col.classList.contains('open')) updateDynamicColumnChart();
  if(scat&&scat.classList.contains('open')) updateDynamicScatterPlot();
  if(summary&&summary.classList.contains('open')) updateDynamicSummaryCharts();
  if(fp&&fp.classList.contains('open')) positionFiltersPanel();
}
function reflowOpenDynamicContentPanels(){
  requestAnimationFrame(function(){
    updateOpenDynamicPanelPosition();
    requestAnimationFrame(updateOpenDynamicPanelPosition);
  });
}
