function positionHouseholdTotal(){
  var panel=document.getElementById('household-total-panel');
  var selectorEl=document.getElementById('content-selector');
  if(!panel||!selectorEl) return;
  var sRect=selectorEl.getBoundingClientRect(),cRect=document.querySelector('.canvas').getBoundingClientRect();
  panel.style.top=(sRect.bottom-cRect.top+10)+'px';
}

function updateHouseholdTotal(){
  var el=document.getElementById('household-total-value');
  if(el) el.textContent=(visiblePropertyData.length||0).toLocaleString();
}

function positionBedChart(){
  var panel=document.getElementById('bed-chart-panel');
  var totalPanel=document.getElementById('household-total-panel');
  var selectorEl=document.getElementById('content-selector');
  var cRect=document.querySelector('.canvas').getBoundingClientRect();
  var contRect=document.querySelector('.content').getBoundingClientRect();
  var mapBottom=contRect.bottom-cRect.top-10;
  var topPos;
  if(totalPanel&&totalPanel.classList.contains('open')){
    var tRect=totalPanel.getBoundingClientRect();
    topPos=tRect.bottom-cRect.top+10;
  } else {
    var sRect=selectorEl.getBoundingClientRect();
    topPos=sRect.bottom-cRect.top+10;
  }
  panel.style.top=topPos+'px';
  panel.style.maxHeight=Math.max(120,mapBottom-topPos)+'px';
}


function resizeMapKeyPanelAfterDataLoaded(){
  var panel=document.getElementById('bed-chart-panel');
  var chart=document.getElementById('bed-chart');
  var selector=document.querySelector('#bed-chart-panel .map-key-select');
  var canvas=document.querySelector('.canvas');
  var cnt=document.querySelector('.content');
  var ftr=document.querySelector('.footer');

  if(!panel||!chart||!selector||!canvas||!cnt)return;

  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      positionHouseholdTotal();
      positionBedChart();

      var cRect=canvas.getBoundingClientRect();
      var pRect=panel.getBoundingClientRect();
      var contRect=cnt.getBoundingClientRect();
      var availableBottom=contRect.bottom-cRect.top-10;

      var availableHeight=Math.max(120,availableBottom-(pRect.top-cRect.top));
      panel.style.maxHeight=availableHeight+'px';

      var chromeHeight=panel.scrollHeight-chart.scrollHeight;
      var chartMax=Math.max(40,availableHeight-chromeHeight);
      chart.style.maxHeight=chartMax+'px';
    });
  });
}

function getCurrentMapKeyCounts(){
  var dim=mapColourField();
  var counts={},vals={};
  for(var i=0;i<visiblePropertyData.length;i++){
    var v=mapColourValueOf(visiblePropertyData[i]);
    vals[v]=1;
  }
  var cats=Object.keys(vals).sort();
  currentMapKeyCategories=cats;
  // measure value and order-line count per colour value
  var byVal={};
  for(var j=0;j<visiblePropertyData.length;j++){
    var o=visiblePropertyData[j],c=mapColourValueOf(o);
    (byVal[c]=byVal[c]||[]).push(o);
  }
  var meas={};
  cats.forEach(function(c){meas[c]=mapMeasureValue(byVal[c]||[]);});
  return {cats:cats,counts:byVal,meas:meas,dim:dim};
}

function recolourMapPoints(){
  renderMapPoints();
}

function updateBedChart(){
  positionHouseholdTotal();
  updateHouseholdTotal();
  positionBedChart();
  var chart=document.getElementById('bed-chart');chart.innerHTML='';
  var info=getCurrentMapKeyCounts();
  var dimLabel=(mapColourDims[currentLevel]||[]).filter(function(d){return d.id===info.dim;})[0];
  var heading=document.getElementById('map-key-heading');
  if(heading) heading.textContent='Map key: '+(dimLabel?dimLabel.label:info.dim);
  var mm=mapMeasures[currentMapMeasure];
  // sort colour values by the measure, largest first
  var order=info.cats.slice().sort(function(a,b){return Math.abs(info.meas[b]||0)-Math.abs(info.meas[a]||0);});
  var max=0;
  order.forEach(function(c){max=Math.max(max,Math.abs(info.meas[c]||0));});
  for(var j=0;j<order.length;j++){
    var cat=order[j],rows2=info.counts[cat]||[],mv=info.meas[cat]||0;
    var pct=max>0?Math.round((Math.abs(mv)/max)*100):0;
    var row=document.createElement('div');row.className='bar-row';
    row.style.cursor='pointer';
    row.innerHTML='<span class="bar-swatch" style="background:'+mapKeyColour(cat,mapColourValues&&mapColourValues.length?mapColourValues:info.cats)+'"></span>'+
      '<span class="bar-label" title="'+synthTip(cat+': '+mm.label+' '+mm.fmt(mv))+'">'+cat+'</span>'+
      '<div class="bar-track"><div class="bar-fill" style="width:'+pct+'%;background:'+mapKeyColour(cat,mapColourValues&&mapColourValues.length?mapColourValues:info.cats)+'"></div></div>'+
      '<span class="bar-count">'+mm.fmt(mv)+' ('+rows2.length+')</span>';
    (function(c){
      row.addEventListener('mouseenter',function(){activeMapKeyCat=c;applyHighlight();});
      row.addEventListener('mouseleave',function(){activeMapKeyCat=null;applyHighlight();});
    })(cat);
    chart.appendChild(row);
  }
  resizeMapKeyPanelAfterDataLoaded();
}
