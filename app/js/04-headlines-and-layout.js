// Headline metrics definition
function fmtInt(v){return typeof v==='number'&&!isNaN(v)?Math.round(v).toLocaleString():'—';}
function fmtPct(n,d){return d>0?Math.round((n/d)*100)+'%':'0%';}
function fmtCurrencyAvg(sum,count){return count>0?'$'+Math.round(sum/count).toLocaleString():'—';}
function topEntry(obj){
  var keys=Object.keys(obj||{});
  if(!keys.length) return {key:'—',count:0};
  keys.sort(function(a,b){return (obj[b]||0)-(obj[a]||0)||a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});});
  return {key:keys[0],count:obj[keys[0]]||0};
}
function buildZoneAgg(label,rows){
  var agg={label:label,total:rows.length,catCounts:{},segCounts:{},subCatCounts:{},
    salesSum:0,profitSum:0,qtySum:0,discountSum:0,orderIds:{},customerIds:{}};
  rows.forEach(function(o){
    agg.catCounts[o.category]=(agg.catCounts[o.category]||0)+1;
    agg.segCounts[o.segment]=(agg.segCounts[o.segment]||0)+1;
    agg.subCatCounts[o.subCategory]=(agg.subCatCounts[o.subCategory]||0)+1;
    agg.salesSum+=o.sales;agg.profitSum+=o.profit;agg.qtySum+=o.quantity;agg.discountSum+=o.discount;
    agg.orderIds[o.orderId]=true;agg.customerIds[o.customerId]=true;
  });
  return agg;
}
function emptyZone(){return buildZoneAgg('',[]);}
function combineZones(){
  var overall=emptyZone();
  for(var z=0;z<4;z++){
    var s=zoneData[z];
    overall.total+=s.total;
    mergeCounts(overall.catCounts,s.catCounts);
    mergeCounts(overall.segCounts,s.segCounts);
    mergeCounts(overall.subCatCounts,s.subCatCounts);
    overall.salesSum+=s.salesSum;overall.profitSum+=s.profitSum;
    overall.qtySum+=s.qtySum;overall.discountSum+=s.discountSum;
    for(var k in s.orderIds)overall.orderIds[k]=true;
    for(var k2 in s.customerIds)overall.customerIds[k2]=true;
  }
  return overall;
}
function mergeCounts(target,source){for(var k in source) target[k]=(target[k]||0)+source[k];}
function commonMetric(countField,label){
  return {
    label:label,
    val:function(z){var t=topEntry(z[countField]);return z.total?t.key+' '+fmtPct(t.count,z.total)+' ('+fmtInt(t.count)+')':'—';},
    numeric:function(z){var t=topEntry(z[countField]);return z.total?Math.round((t.count/z.total)*100):0;},
    chartHtml:function(z){var t=topEntry(z[countField]);return z.total?t.key+' '+fmtPct(t.count,z.total)+' <span class="bracket-value">('+fmtInt(t.count)+')</span>':'—';}
  };
}
var hlMetrics=[
  {label:'Number of order lines',val:function(z){return fmtInt(z.total)+' ('+fmtPct(z.total,visiblePropertyData.length)+')';},numeric:function(z){return z.total;},chartHtml:function(z){return fmtInt(z.total)+' <span class="bracket-value">('+fmtPct(z.total,visiblePropertyData.length)+')</span>'; }},
  {label:'Total sales (USD)',val:function(z){return fmtMoney(z.salesSum);},numeric:function(z){return Math.round(z.salesSum);},chartHtml:function(z){return fmtMoney(z.salesSum);}},
  {label:'Total profit (USD)',val:function(z){return fmtMoney(z.profitSum);},numeric:function(z){return Math.round(z.profitSum);},chartHtml:function(z){return fmtMoney(z.profitSum);}},
  {label:'Number of orders',val:function(z){return fmtInt(Object.keys(z.orderIds).length);},numeric:function(z){return Object.keys(z.orderIds).length;},chartHtml:function(z){return fmtInt(Object.keys(z.orderIds).length);}},
  {label:'Number of customers',val:function(z){return fmtInt(Object.keys(z.customerIds).length);},numeric:function(z){return Object.keys(z.customerIds).length;},chartHtml:function(z){return fmtInt(Object.keys(z.customerIds).length);}},
  commonMetric('catCounts','Most common category'),
  commonMetric('segCounts','Most common segment'),
  {label:'Average sales value (USD)',val:function(z){return fmtCurrencyAvg(z.salesSum,z.qtySum);},numeric:function(z){return z.qtySum?Math.round(z.salesSum/z.qtySum):0;},chartHtml:function(z){return fmtCurrencyAvg(z.salesSum,z.qtySum);}}
];

function buildColChart(zValues,maxVal,metric){
  var wrap=document.createElement('div');wrap.className='col-chart';
  for(var i=0;i<4;i++){
    var bw=document.createElement('div');bw.className='col-bar-wrap';
    var bt=document.createElement('div');bt.className='col-bar-track';
    var bf=document.createElement('div');bf.className='col-bar-fill';
    var pct=maxVal>0?Math.round((zValues[i]/maxVal)*100):0;
    bf.style.height=pct+'%';
    bf.style.background='rgba(18,127,119,'+(0.4+i*0.2)+')';
    bt.appendChild(bf);
    var top=document.createElement('div');top.className='col-bar-top';
    var bl=document.createElement('div');bl.className='col-bar-label';bl.textContent=zoneLabels[i];
    var bv=document.createElement('div');bv.className='col-bar-val';bv.innerHTML=metric.chartHtml?metric.chartHtml(zoneData[i]):metric.val(zoneData[i]);
    top.appendChild(bl);top.appendChild(bv);
    bt.appendChild(top);
    bw.appendChild(bt);
    wrap.appendChild(bw);
  }
  return wrap;
}

function positionHeadlines(){
  var panel=document.getElementById('headlines-panel');
  var selectorEl=document.getElementById('content-selector');
  var canvas=document.querySelector('.canvas');
  var cnt=document.querySelector('.content');
  var ftr=document.querySelector('.footer');
  var sRect=selectorEl.getBoundingClientRect(),cRect=canvas.getBoundingClientRect();
  var contRect=cnt.getBoundingClientRect();
  var topPos=sRect.bottom-cRect.top+10;
  var mapBottom=contRect.bottom-cRect.top-10;
  panel.style.top=topPos+'px';
  panel.style.bottom=(cRect.height-mapBottom)+'px';
}

function updateHeadlines(){
  positionHeadlines();
  for(var m=0;m<8;m++){
    var cell=document.getElementById('hc-'+m);
    var metric=hlMetrics[m];
    var overall=combineZones();
    var zVals=[metric.numeric(zoneData[0]),metric.numeric(zoneData[1]),metric.numeric(zoneData[2]),metric.numeric(zoneData[3])];
    var maxV=Math.max.apply(null,zVals);
    cell.innerHTML='';
    var top=document.createElement('div');top.className='headline-top';
    var lbl=document.createElement('span');lbl.className='headline-metric';lbl.textContent=metric.label;
    var val=document.createElement('span');val.className='headline-value';val.textContent=metric.val(overall);
    top.appendChild(lbl);top.appendChild(val);
    cell.appendChild(top);
    cell.appendChild(buildColChart(zVals,maxV,metric));
  }
}


function positionStandardDynamicPanel(panel){
  var canvas=document.querySelector('.canvas');
  var cnt=document.querySelector('.content');
  var titleEl=document.getElementById('title-text');
  var selectorEl=document.getElementById('content-selector');
  var logoEl=document.getElementById('logo-element');
  if(!panel||!canvas||!cnt||!titleEl||!selectorEl||!logoEl)return;
  var cRect=canvas.getBoundingClientRect(),contRect=cnt.getBoundingClientRect();
  var titleRect=titleEl.getBoundingClientRect();
  var topLimit=titleRect.bottom-cRect.top;
  if(selectorEl.classList.contains('open')||selectorEl.style.display==='block'){
    var sRect=selectorEl.getBoundingClientRect();
    topLimit=Math.max(topLimit,sRect.bottom-cRect.top);
  }
  var topPos=topLimit+10;
  var logoRect=logoEl.getBoundingClientRect();
  var bottomLimit=logoRect.top-cRect.top-10;
  var mapBottom=contRect.bottom-cRect.top-10;
  bottomLimit=Math.min(bottomLimit,mapBottom);
  if(bottomLimit<=topPos+40) bottomLimit=topPos+40;
  panel.style.top=topPos+'px';
  panel.style.bottom=(cRect.height-bottomLimit)+'px';
  panel.style.left=panelOpen?'calc(25% + 5px)':'20px';
  panel.style.right='20px';
}
function positionDynamicDataMatrix(){positionStandardDynamicPanel(document.getElementById('dynamic-data-matrix-panel'));}
function positionDynamicBarChart(){positionStandardDynamicPanel(document.getElementById('dynamic-bar-chart-panel'));}
function positionDynamicColumnChart(){positionStandardDynamicPanel(document.getElementById('dynamic-column-chart-panel'));}
function positionDynamicScatterPlot(){positionStandardDynamicPanel(document.getElementById('dynamic-scatter-plot-panel'));}

function positionDynamicSummaryCharts(){positionStandardDynamicPanel(document.getElementById('dynamic-summary-charts-panel'));}
