var dynamicMatrixMeasures={
  orders:{label:'Number of Order Lines',field:null,agg:'count',format:'int'},
  sales:{label:'Total Sales (USD)',field:'sales',agg:'sum',format:'money'},
  profit:{label:'Total Profit (USD)',field:'profit',agg:'sum',format:'money'},
  quantity:{label:'Total Quantity',field:'quantity',agg:'sum',format:'int'},
  discount:{label:'Total Discount',field:'discount',agg:'sum',format:'num1'},
  numOrders:{label:'Number of Orders',field:'orderId',agg:'distinct',format:'int'},
  numCustomers:{label:'Number of Customers',field:'customerId',agg:'distinct',format:'int'},
  avgSale:{label:'Average Sales Value (USD)',field:'sales',agg:'avgSale',format:'money'}
};
function getDimensionInfo(key){return mapKeyOptions[key]||mapKeyOptions.category;}
function getDimensionValue(row,key){var opt=getDimensionInfo(key);return pdVal(row[opt.field]);}
function getDimensionCategories(key){
  var opt=getDimensionInfo(key),seen={};
  for(var i=0;i<visiblePropertyData.length;i++) seen[pdVal(visiblePropertyData[i][opt.field])]=true;
  return sortMapKeyCategories(Object.keys(seen),opt);
}
function median(vals){
  if(!vals.length) return null;
  vals=vals.slice().sort(function(a,b){return a-b});
  var mid=Math.floor(vals.length/2);
  return vals.length%2?vals[mid]:(vals[mid-1]+vals[mid])/2;
}
function getMeasureRaw(rows,measure){
  if(measure.agg==='count') return rows.length;
  if(measure.agg==='distinct'){
    var seen={};
    for(var d=0;d<rows.length;d++) seen[rows[d][measure.field]]=true;
    return Object.keys(seen).length;
  }
  if(measure.agg==='avgSale'){
    var sSum=0,qSum=0;
    for(var a=0;a<rows.length;a++){sSum+=rows[a].sales;qSum+=rows[a].quantity;}
    return qSum>0?sSum/qSum:null;
  }
  var vals=[];
  for(var i=0;i<rows.length;i++){
    var v=rows[i][measure.field];
    if(typeof v==='number'&&!isNaN(v)) vals.push(v);
  }
  if(!vals.length) return null;
  if(measure.agg==='median') return median(vals);
  var sum=0;for(var j=0;j<vals.length;j++) sum+=vals[j];
  return measure.agg==='sum'?sum:sum/vals.length;
}
function formatDynamicMeasure(v,measure){
  if(v===null||v===undefined||isNaN(v)) return '—';
  if(measure.format==='money') return '$'+Math.round(v).toLocaleString();
  if(measure.format==='num1') return v.toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1});
  return Math.round(v).toLocaleString();
}
function dynamicCellColour(v,min,max){
  if(v===null||v===undefined||isNaN(v)) return 'rgba(255,255,255,0.06)';
  if(max<=min) return bedColours[Math.floor(bedColours.length/2)];
  var ratio=(v-min)/(max-min);
  var idx=Math.round(ratio*(bedColours.length-1));
  return bedColours[Math.max(0,Math.min(bedColours.length-1,idx))];
}
function updateDynamicDataMatrix(){
  positionDynamicDataMatrix();
  var measureSel=document.getElementById('dynamic-matrix-measure-select');
  var acrossSel=document.getElementById('dynamic-matrix-across-select');
  var downSel=document.getElementById('dynamic-matrix-down-select');
  var title=document.getElementById('dynamic-matrix-title');
  var grid=document.getElementById('dynamic-matrix-grid');
  if(!measureSel||!acrossSel||!downSel||!title||!grid) return;
  var measure=dynamicMatrixMeasures[measureSel.value]||dynamicMatrixMeasures.orders;
  var across=getDimensionInfo(acrossSel.value),down=getDimensionInfo(downSel.value);
  title.textContent=measure.label+' by '+across.label+' (across) by '+down.label+' (down)';
  var acrossCats=getDimensionCategories(acrossSel.value),downCats=getDimensionCategories(downSel.value);
  var vals=[],matrix=[],rowTotals=[],colTotals=[];
  for(var r=0;r<downCats.length;r++){
    var row=[];
    for(var c=0;c<acrossCats.length;c++){
      var rows=visiblePropertyData.filter(function(h){return getDimensionValue(h,downSel.value)===downCats[r]&&getDimensionValue(h,acrossSel.value)===acrossCats[c];});
      var raw=getMeasureRaw(rows,measure);
      row.push(raw);
      if(raw!==null&&raw!==undefined&&!isNaN(raw)) vals.push(raw);
    }
    matrix.push(row);
    var rowRows=visiblePropertyData.filter(function(h){return getDimensionValue(h,downSel.value)===downCats[r];});
    rowTotals.push(getMeasureRaw(rowRows,measure));
  }
  for(var ci=0;ci<acrossCats.length;ci++){
    var colRows=visiblePropertyData.filter(function(h){return getDimensionValue(h,acrossSel.value)===acrossCats[ci];});
    colTotals.push(getMeasureRaw(colRows,measure));
  }
  var grandTotal=getMeasureRaw(visiblePropertyData,measure);
  var min=vals.length?Math.min.apply(null,vals):0,max=vals.length?Math.max.apply(null,vals):0;
  var html='<table class="dynamic-matrix-table"><thead><tr><th>'+down.label+' / '+across.label+'</th>';
  for(var i=0;i<acrossCats.length;i++) html+='<th title="'+acrossCats[i]+'">'+acrossCats[i]+'</th>';
  html+='<th class="matrix-total-heading" title="Total">Total</th>';
  html+='</tr></thead><tbody>';
  for(var y=0;y<downCats.length;y++){
    html+='<tr><td title="'+downCats[y]+'">'+downCats[y]+'</td>';
    for(var x=0;x<acrossCats.length;x++){
      var rawVal=matrix[y][x];
      html+='<td class="matrix-cell" style="background:'+dynamicCellColour(rawVal,min,max)+'" title="'+synthTip(downCats[y]+' / '+acrossCats[x])+'">'+formatDynamicMeasure(rawVal,measure)+'</td>';
    }
    html+='<td class="matrix-total-cell matrix-row-total" title="'+synthTip('Total for '+downCats[y])+'">'+formatDynamicMeasure(rowTotals[y],measure)+'</td>';
    html+='</tr>';
  }
  html+='<tr class="matrix-total-row"><td class="matrix-total-cell" title="Total">Total</td>';
  for(var tx=0;tx<acrossCats.length;tx++) html+='<td class="matrix-total-cell" title="'+synthTip('Total for '+acrossCats[tx])+'">'+formatDynamicMeasure(colTotals[tx],measure)+'</td>';
  html+='<td class="matrix-total-cell matrix-row-total" title="'+synthTip('Grand total')+'">'+formatDynamicMeasure(grandTotal,measure)+'</td>';
  html+='</tr></tbody></table>';
  grid.innerHTML=html;
}


function updateDynamicBarChart(){
  positionDynamicBarChart();
  var xSel=document.getElementById('dynamic-bar-x-select');
  var ySel=document.getElementById('dynamic-bar-y-select');
  var title=document.getElementById('dynamic-bar-title');
  var wrap=document.getElementById('dynamic-bar-chart-wrap');
  if(!xSel||!ySel||!title||!wrap) return;
  var xMeasure=dynamicMatrixMeasures[xSel.value]||dynamicMatrixMeasures.orders;
  var xLabel=xSel.options[xSel.selectedIndex]?xSel.options[xSel.selectedIndex].text:xMeasure.label;
  var yDim=getDimensionInfo(ySel.value);
  title.textContent=xLabel+' by '+yDim.label+' [y axis]';
  var cats=getDimensionCategories(ySel.value);
  var data=[];
  for(var i=0;i<cats.length;i++){
    var cat=cats[i];
    var rows=visiblePropertyData.filter(function(h){return getDimensionValue(h,ySel.value)===cat;});
    var raw=getMeasureRaw(rows,xMeasure);
    if(raw!==null&&raw!==undefined&&!isNaN(raw)) data.push({cat:cat,value:raw});
  }
  data.sort(function(a,b){return b.value-a.value||a.cat.localeCompare(b.cat,undefined,{numeric:true,sensitivity:'base'});});
  if(!data.length){wrap.innerHTML='<div class="bar-empty">No data available for the selected bar chart settings.</div>';return;}
  var w=Math.max(300,wrap.clientWidth||900),h=Math.max(220,wrap.clientHeight||420);
  var m={l:150,r:32,t:18,b:44};
  var chartW=Math.max(80,w-m.l-m.r),chartH=Math.max(80,h-m.t-m.b);
  var maxVal=Math.max.apply(null,data.map(function(d){return d.value;}));
  if(maxVal<=0) maxVal=1;
  var rowGap=6,rowH=Math.max(14,(chartH-(data.length-1)*rowGap)/data.length),barH=Math.max(8,Math.min(26,rowH));
  function esc(v){return escapeHtml(v);}
  function sx(v){return m.l+(v/maxVal)*chartW;}
  var html='<svg class="dynamic-bar-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">';
  for(var g=0;g<=4;g++){
    var gx=m.l+g*chartW/4;
    html+='<line class="bar-grid-line" x1="'+gx+'" y1="'+m.t+'" x2="'+gx+'" y2="'+(h-m.b)+'"/>';
    html+='<text class="bar-axis-label" x="'+gx+'" y="'+(h-m.b+18)+'" text-anchor="middle">'+esc(formatDynamicMeasure(g*maxVal/4,xMeasure))+'</text>';
  }
  html+='<line class="bar-axis" x1="'+m.l+'" y1="'+(h-m.b)+'" x2="'+(w-m.r)+'" y2="'+(h-m.b)+'"/>';
  html+='<line class="bar-axis" x1="'+m.l+'" y1="'+m.t+'" x2="'+m.l+'" y2="'+(h-m.b)+'"/>';
  html+='<text class="bar-axis-label" x="'+(m.l+chartW/2)+'" y="'+(h-14)+'" text-anchor="middle">'+esc(xLabel)+'</text>';
  for(var bi=0;bi<data.length;bi++){
    var d=data[bi],cy=m.t+bi*(rowH+rowGap)+rowH/2,barY=cy-barH/2,bw=Math.max(0,(d.value/maxVal)*chartW);
    var label=d.cat+' · '+formatDynamicMeasure(d.value,xMeasure);
    var tt=yDim.label+': '+d.cat+'\n'+xLabel+': '+formatDynamicMeasure(d.value,xMeasure);
    html+='<text class="bar-category-label" x="'+(m.l-8)+'" y="'+(cy+4)+'" text-anchor="end">'+esc(d.cat)+'</text>';
    html+='<rect class="dynamic-bar-fill" x="'+m.l+'" y="'+barY+'" width="'+bw+'" height="'+barH+'" rx="4"><title>'+esc(synthTip(tt))+'</title></rect>';
    if(bw>70) html+='<text class="bar-value-label bar-value-inside" x="'+(m.l+bw-6)+'" y="'+(cy+4)+'" text-anchor="end">'+esc(label)+'</text>';
    else html+='<text class="bar-value-label" x="'+(m.l+bw+6)+'" y="'+(cy+4)+'">'+esc(label)+'</text>';
  }
  html+='</svg>';
  wrap.innerHTML=html;
}


function columnSegmentColour(v,min,max,detailKey){
  if(detailKey==='none') return ACCD();
  return dynamicCellColour(v,min,max);
}
function updateDynamicColumnChart(){
  positionDynamicColumnChart();
  var ySel=document.getElementById('dynamic-column-y-select');
  var xSel=document.getElementById('dynamic-column-x-select');
  var detailSel=document.getElementById('dynamic-column-detail-select');
  var title=document.getElementById('dynamic-column-title');
  var wrap=document.getElementById('dynamic-column-chart-wrap');
  if(!ySel||!xSel||!detailSel||!title||!wrap) return;
  var yMeasure=dynamicMatrixMeasures[ySel.value]||dynamicMatrixMeasures.orders;
  var xDim=getDimensionInfo(xSel.value);
  var detailKey=detailSel.value;
  var detailDim=detailKey==='none'?null:getDimensionInfo(detailKey);
  title.textContent=yMeasure.label+' [y axis] by '+xDim.label+' [x axis]'+(detailDim?', detailing the '+detailDim.label+' [column segment]':'');
  var xCats=getDimensionCategories(xSel.value);
  var detailCats=detailDim?getDimensionCategories(detailKey):[''];
  var columns=[],vals=[],segmentVals=[];
  for(var xi=0;xi<xCats.length;xi++){
    var xCat=xCats[xi];
    if(detailDim){
      var segments=[],total=0;
      for(var di=0;di<detailCats.length;di++){
        var dCat=detailCats[di];
        var rows=visiblePropertyData.filter(function(h){return getDimensionValue(h,xSel.value)===xCat&&getDimensionValue(h,detailKey)===dCat;});
        if(!rows.length) continue;
        var raw=getMeasureRaw(rows,yMeasure);
        if(raw!==null&&raw!==undefined&&!isNaN(raw)){
          segments.push({detail:dCat,value:raw});
          total+=raw;
          segmentVals.push(raw);
        }
      }
      if(segments.length){columns.push({xCat:xCat,total:total,segments:segments});vals.push(total);}
    } else {
      var rows2=visiblePropertyData.filter(function(h){return getDimensionValue(h,xSel.value)===xCat;});
      var raw2=getMeasureRaw(rows2,yMeasure);
      if(raw2!==null&&raw2!==undefined&&!isNaN(raw2)){
        columns.push({xCat:xCat,total:raw2,segments:[{detail:null,value:raw2}]});
        vals.push(raw2);segmentVals.push(raw2);
      }
    }
  }
  if(!columns.length){wrap.innerHTML='<div class="column-empty">No data available for the selected column chart settings.</div>';return;}
  var w=Math.max(320,wrap.clientWidth||900),h=Math.max(240,wrap.clientHeight||420);
  var m={l:70,r:28,t:20,b:86};
  var yMax=Math.max.apply(null,vals); if(yMax<=0) yMax=1; yMax*=1.12;
  var min=segmentVals.length?Math.min.apply(null,segmentVals):0,max=segmentVals.length?Math.max.apply(null,segmentVals):0;
  var chartW=w-m.l-m.r,chartH=h-m.t-m.b,groupW=chartW/Math.max(1,xCats.length);
  function sy(v){return h-m.b-(v/yMax)*chartH;}
  function esc(v){return escapeHtml(v);}
  var html='<svg class="dynamic-column-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">';
  for(var g=0;g<=4;g++){var gy=m.t+g*chartH/4;html+='<line class="column-grid-line" x1="'+m.l+'" y1="'+gy+'" x2="'+(w-m.r)+'" y2="'+gy+'"/>';}
  html+='<line class="column-axis" x1="'+m.l+'" y1="'+(h-m.b)+'" x2="'+(w-m.r)+'" y2="'+(h-m.b)+'"/>';
  html+='<line class="column-axis" x1="'+m.l+'" y1="'+m.t+'" x2="'+m.l+'" y2="'+(h-m.b)+'"/>';
  for(var t=0;t<=4;t++){var yv=t*yMax/4;html+='<text class="column-axis-label" x="'+(m.l-8)+'" y="'+(sy(yv)+3)+'" text-anchor="end">'+esc(formatDynamicMeasure(yv,yMeasure))+'</text>';}
  for(var x=0;x<xCats.length;x++){
    var cx=m.l+x*groupW+groupW/2;
    var label=xCats[x];
    html+='<text class="column-axis-label" x="'+cx+'" y="'+(h-m.b+18)+'" text-anchor="middle">'+esc(label)+'</text>';
  }
  html+='<text class="column-axis-label" x="'+(m.l+chartW/2)+'" y="'+(h-18)+'" text-anchor="middle">'+esc(xDim.label)+'</text>';
  html+='<text class="column-axis-label" transform="translate(16 '+(m.t+chartH/2)+') rotate(-90)" text-anchor="middle">'+esc(yMeasure.label)+'</text>';
  for(var xi2=0;xi2<xCats.length;xi2++){
    var col=null;
    for(var ci=0;ci<columns.length;ci++){if(columns[ci].xCat===xCats[xi2]){col=columns[ci];break;}}
    if(!col) continue;
    var bw=Math.max(8,groupW*0.62),barX=m.l+xi2*groupW+(groupW-bw)/2;
    var stackBase=h-m.b;
    for(var si=0;si<col.segments.length;si++){
      var seg=col.segments[si];
      var bh=(seg.value/yMax)*chartH;
      var barY=stackBase-bh;
      var label=(detailDim?seg.detail:col.xCat)+' · '+formatDynamicMeasure(seg.value,yMeasure);
      var tt=xDim.label+': '+col.xCat+'\n'+yMeasure.label+': '+formatDynamicMeasure(seg.value,yMeasure)+(detailDim?'\n'+detailDim.label+': '+seg.detail+'\nStack total: '+formatDynamicMeasure(col.total,yMeasure):'');
      html+='<rect x="'+barX+'" y="'+barY+'" width="'+bw+'" height="'+Math.max(0,bh)+'" rx="3" fill="'+columnSegmentColour(seg.value,min,max,detailKey)+'"><title>'+esc(synthTip(tt))+'</title></rect>';
      if(bw>=18&&bh>24) html+='<text class="column-bar-label" transform="translate('+(barX+bw/2)+' '+(barY+bh-6)+') rotate(-90)" text-anchor="start">'+esc(label)+'</text>';
      stackBase=barY;
    }
  }
  html+='</svg>';
  wrap.innerHTML=html;
}

function scatterPointColour(v,min,max,sizeKey){
  if(sizeKey==='none') return 'rgba(18,127,119,0.8)';
  if(v===null||v===undefined||isNaN(v)) return 'rgba(18,127,119,0.8)';
  var col=dynamicCellColour(v,min,max);
  if(col.indexOf('#')===0){
    var r=parseInt(col.substr(1,2),16),g=parseInt(col.substr(3,2),16),b=parseInt(col.substr(5,2),16);
    return 'rgba('+r+','+g+','+b+',0.8)';
  }
  return col;
}
function getScatterDimensionCategories(key){return getDimensionCategories(key);}
function updateDynamicScatterPlot(){
  positionDynamicScatterPlot();
  var dimSel=document.getElementById('dynamic-scatter-dimension-select');
  var xSel=document.getElementById('dynamic-scatter-x-select');
  var ySel=document.getElementById('dynamic-scatter-y-select');
  var sizeSel=document.getElementById('dynamic-scatter-size-select');
  var title=document.getElementById('dynamic-scatter-title');
  var wrap=document.getElementById('dynamic-scatter-chart-wrap');
  if(!dimSel||!xSel||!ySel||!sizeSel||!title||!wrap) return;
  var dim=getDimensionInfo(dimSel.value);
  var xMeasure=dynamicMatrixMeasures[xSel.value]||dynamicMatrixMeasures.medianPropertyValue;
  var yMeasure=dynamicMatrixMeasures[ySel.value]||dynamicMatrixMeasures.orders;
  var sizeKey=sizeSel.value;
  var sizeMeasure=sizeKey==='none'?null:(dynamicMatrixMeasures[sizeKey]||dynamicMatrixMeasures.medianIncome);
  title.textContent=dim.label+' by '+xMeasure.label+' [x axis] and '+yMeasure.label+' [y axis]'+(sizeMeasure?', detailing the '+sizeMeasure.label+' [plot point size]':'');
  var cats=getScatterDimensionCategories(dimSel.value);
  var data=[];
  for(var i=0;i<cats.length;i++){
    var cat=cats[i];
    var rows=visiblePropertyData.filter(function(h){return getDimensionValue(h,dimSel.value)===cat;});
    var xv=getMeasureRaw(rows,xMeasure),yv=getMeasureRaw(rows,yMeasure),sv=sizeMeasure?getMeasureRaw(rows,sizeMeasure):null;
    if(xv!==null&&xv!==undefined&&!isNaN(xv)&&yv!==null&&yv!==undefined&&!isNaN(yv)) data.push({cat:cat,rows:rows,x:xv,y:yv,size:sv});
  }
  if(!data.length){wrap.innerHTML='<div class="scatter-empty">No data available for the selected scatter plot settings.</div>';return;}
  var w=Math.max(300,wrap.clientWidth||900),h=Math.max(220,wrap.clientHeight||420);
  var m={l:70,r:28,t:20,b:55};
  var xs=data.map(function(d){return d.x}),ys=data.map(function(d){return d.y}),ss=data.map(function(d){return d.size}).filter(function(v){return v!==null&&v!==undefined&&!isNaN(v)});
  var xMin=Math.min.apply(null,xs),xMax=Math.max.apply(null,xs),yMin=Math.min.apply(null,ys),yMax=Math.max.apply(null,ys);
  if(xMin===xMax){xMin=xMin*0.9-1;xMax=xMax*1.1+1;}
  if(yMin===yMax){yMin=yMin*0.9-1;yMax=yMax*1.1+1;}
  var xPad=(xMax-xMin)*0.08,yPad=(yMax-yMin)*0.08;xMin-=xPad;xMax+=xPad;yMin-=yPad;yMax+=yPad;
  var sMin=ss.length?Math.min.apply(null,ss):0,sMax=ss.length?Math.max.apply(null,ss):0;
  function sx(v){return m.l+((v-xMin)/(xMax-xMin))*(w-m.l-m.r);}
  function sy(v){return h-m.b-((v-yMin)/(yMax-yMin))*(h-m.t-m.b);}
  function sr(v){if(sizeKey==='none'||v===null||v===undefined||isNaN(v))return 8;if(sMax<=sMin)return 10;return 6+((v-sMin)/(sMax-sMin))*18;}
  function esc(v){return escapeHtml(v);}
  var html='<svg class="dynamic-scatter-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">';
  for(var g=0;g<=4;g++){
    var gx=m.l+g*(w-m.l-m.r)/4,gy=m.t+g*(h-m.t-m.b)/4;
    html+='<line class="scatter-grid-line" x1="'+gx+'" y1="'+m.t+'" x2="'+gx+'" y2="'+(h-m.b)+'"/>';
    html+='<line class="scatter-grid-line" x1="'+m.l+'" y1="'+gy+'" x2="'+(w-m.r)+'" y2="'+gy+'"/>';
  }
  html+='<line class="scatter-axis" x1="'+m.l+'" y1="'+(h-m.b)+'" x2="'+(w-m.r)+'" y2="'+(h-m.b)+'"/>';
  html+='<line class="scatter-axis" x1="'+m.l+'" y1="'+m.t+'" x2="'+m.l+'" y2="'+(h-m.b)+'"/>';
  for(var t=0;t<=4;t++){
    var xv=xMin+t*(xMax-xMin)/4,yv=yMin+t*(yMax-yMin)/4;
    html+='<text class="scatter-axis-label" x="'+(m.l+t*(w-m.l-m.r)/4)+'" y="'+(h-m.b+18)+'" text-anchor="middle">'+esc(formatDynamicMeasure(xv,xMeasure))+'</text>';
    html+='<text class="scatter-axis-label" x="'+(m.l-8)+'" y="'+(sy(yv)+3)+'" text-anchor="end">'+esc(formatDynamicMeasure(yv,yMeasure))+'</text>';
  }
  html+='<text class="scatter-axis-label" x="'+(m.l+(w-m.l-m.r)/2)+'" y="'+(h-16)+'" text-anchor="middle">'+esc(xMeasure.label)+'</text>';
  html+='<text class="scatter-axis-label" transform="translate(16 '+(m.t+(h-m.t-m.b)/2)+') rotate(-90)" text-anchor="middle">'+esc(yMeasure.label)+'</text>';
  data.forEach(function(d){
    var cx=sx(d.x),cy=sy(d.y),r=sr(d.size),label=d.cat+(sizeMeasure?' · '+formatDynamicMeasure(d.size,sizeMeasure):'');
    var tt=dim.label+': '+d.cat+'\n'+xMeasure.label+': '+formatDynamicMeasure(d.x,xMeasure)+'\n'+yMeasure.label+': '+formatDynamicMeasure(d.y,yMeasure)+(sizeMeasure?'\n'+sizeMeasure.label+': '+formatDynamicMeasure(d.size,sizeMeasure):'');
    html+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+scatterPointColour(d.size,sMin,sMax,sizeKey)+'" stroke="rgba(255,255,255,0.85)" stroke-width="1"><title>'+esc(synthTip(tt))+'</title></circle>';
    html+='<text class="scatter-point-label" x="'+(cx+r+4)+'" y="'+(cy+3)+'">'+esc(label)+'</text>';
  });
  html+='</svg>';
  wrap.innerHTML=html;
}
