// 03 — Filtering, drill levels, catchment and map points.
var activeMapKeyCat=null;
function applyHighlight(){
  mapPointMarkers.forEach(function(m){
    var el=m.getElement();
    if(!el)return;
    if(activeMapKeyCat===null||m._mapKeyCat===activeMapKeyCat){
      el.style.opacity='1';
    } else {
      el.style.opacity='0.18';
    }
  });
}
orderData.forEach(function(o){
  var y=+o.orderMonth.slice(0,4),m=+o.orderMonth.slice(5,7);
  o._md=(2024-y)*12+(1-m);
});
var filterGroups=[
  {key:'dateSpan',label:'Order Date Span',values:['Last 3 Months','Last 6 Months','Last 12 Months','Last 24 Months','All time']},
  {key:'category',label:'Category',values:null},
  {key:'segment',label:'Segment',values:null},
  {key:'subCategory',label:'Sub-Category',values:null}
];
filterGroups.forEach(function(g){
  if(g.key==='category')g.values=[...new Set(orderData.map(function(o){return o.category;}))].sort();
  if(g.key==='segment')g.values=[...new Set(orderData.map(function(o){return o.segment;}))].sort();
  if(g.key==='subCategory')g.values=[...new Set(orderData.map(function(o){return o.subCategory;}))].sort();
});
var activeFilters={dateSpan:new Set(['Last 24 Months']),category:new Set(),segment:new Set(),subCategory:new Set()};
var SPAN_MONTHS={'Last 3 Months':3,'Last 6 Months':6,'Last 12 Months':12,'Last 24 Months':24,'All time':8888};
function rowsMatchFilters(o){
  var spans=[...activeFilters.dateSpan];
  if(spans.length){
    var ok=spans.some(function(s){return o._md<=SPAN_MONTHS[s];});
    if(!ok)return false;
  }
  if(activeFilters.category.size&&!activeFilters.category.has(o.category))return false;
  if(activeFilters.segment.size&&!activeFilters.segment.has(o.segment))return false;
  if(activeFilters.subCategory.size&&!activeFilters.subCategory.has(o.subCategory))return false;
  return true;
}
function applyFiltersToData(){return orderData.filter(rowsMatchFilters);}

function haversineKm(lat1,lng1,lat2,lng2){
  var R=6371,dLat=(lat2-lat1)*Math.PI/180,dLng=(lng2-lng1)*Math.PI/180;
  var a=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)*Math.sin(dLng/2);
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
var KM_PER_MILE=1.60934;

// The rows inside the current drill level's catchment, after filters.
var visiblePropertyData=[];
var currentPoints=[];
function renderH(cLat,cLng,radiusMiles){
  var rows=applyFiltersToData();
  currentLat=cLat;currentLng=cLng;
  if(currentLevel===1){
    visiblePropertyData=rows;
  }else if(currentLevel===2){
    visiblePropertyData=rows.filter(function(o){return o.state===currentCatchmentState;});
  }else if(currentLevel===3){
    visiblePropertyData=rows.filter(function(o){return o.state===currentCatchmentState&&o.city===currentCatchmentCity;});
  }else{
    var maxKm=radiusMiles*KM_PER_MILE;
    visiblePropertyData=rows.filter(function(o){
      if(o.lat===null)return false;
      return haversineKm(cLat,cLng,o.lat,o.lng)<=maxKm;
    });
  }
  computePoints();
  computeZones();
  renderMapPoints();
  updateHouseholdTotal();
  refreshVisibleOutputs();
  updateTitle();
  updateBounds();
}
function computePoints(){
  var pts=[],byUnit={};
  var field=LEVELS[currentLevel].pointField;
  visiblePropertyData.forEach(function(o){
    var k=currentLevel===2?(o.state+'|'+o.city):o[field];
    if(currentLevel===1){if(_stateGeo[k]===undefined)return;}
    if(currentLevel===2){if(_cityGeo[k]===undefined)return;}
    if(o.lat===null)return;
    (byUnit[k]=byUnit[k]||[]).push(o);
  });
  Object.keys(byUnit).forEach(function(k){
    var rows2=byUnit[k];
    var g=currentLevel===1?_stateGeo[k]:currentLevel===2?_cityGeo[k]:_postalGeo[k];
    if(!g)return;
    var label=currentLevel===1?k:currentLevel===2?rows2[0].city+', '+rows2[0].state:k;
    pts.push({id:k,label:label,cityName:rows2[0].city,stateName:rows2[0].state,lat:g[0],lng:g[1],rows:rows2});
  });
  currentPoints=pts;
}
function pointTooltip(p){
  var mm=mapMeasures[currentMapMeasure];
  var v=mm.fmt(p._val);
  var sales=0,profit=0;
  p.rows.forEach(function(o){sales+=o.sales;profit+=o.profit;});
  return synthTip('<b>'+p.label+'</b><br>'+mm.label+': '+v+'<br>Order lines: '+p.rows.length+'<br>Sales: '+fmtMoney(sales)+'<br>Profit: '+fmtMoney(profit));
}
function mapDotLabel(p){
  var mm=mapMeasures[currentMapMeasure];
  if(currentLevel===1)return p.label;
  if(currentLevel===2)return p.cityName;
  if(currentLevel===3)return p.id+' \u00b7 '+mm.fmt(p._val);
  return p.id+' \u00b7 '+p.cityName;
}
var iL=null;
var iL=null;
var mapPointMarkers=[];
var mapColourValues=[];
function dotSvg(r,col,neg){
  var d=2*r;
  if(neg){
    var w=Math.max(2,r*0.45);
    return '<svg width="'+d+'" height="'+d+'" viewBox="0 0 '+d+' '+d+'">'+
      '<line x1="'+(r-w)+'" y1="'+(r-w)+'" x2="'+(r+w)+'" y2="'+(r+w)+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>'+
      '<line x1="'+(r-w)+'" y1="'+(r+w)+'" x2="'+(r+w)+'" y2="'+(r-w)+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/></svg>';
  }
  return '<svg width="'+d+'" height="'+d+'"><circle cx="'+r+'" cy="'+r+'" r="'+(r-1)+'" fill="'+col+'" fill-opacity="0.88" stroke="#131417" stroke-opacity="0.75" stroke-width="1"/></svg>';
}
function renderMapPoints(){
  if(iL){map.removeLayer(iL);iL=null;}
  mapPointMarkers=[];
  iL=L.layerGroup();
  currentPoints.forEach(function(p){
    p._val=mapMeasureValue(p.rows);
    p._colourValue=mapColourValueOf(p.rows[0]);
  });
  var colourValues=[...new Set(visiblePropertyData.map(mapColourValueOf))].sort();
  mapColourValues=colourValues;
  var vals=currentPoints.map(function(p){return Math.abs(p._val);});
  var vmin=Math.min.apply(null,vals),vmax=Math.max.apply(null,vals);
  currentPoints.forEach(function(p){
    var t=vmax>vmin?(Math.abs(p._val)-vmin)/(vmax-vmin):0.5;
    var r=Math.round(5+15*t);
    var col=mapKeyColour(p._colourValue,colourValues);
    var neg=p._val<0;
    var pad=5,size=2*r+2*pad;
    var icon=L.divIcon({className:'map-dot-icon',html:dotSvg(r,col,neg),iconSize:[size,size],iconAnchor:[size/2,size/2]});
    var m=L.marker([p.lat,p.lng],{icon:icon,riseOnHover:true,keyboard:false});
    m._mapKeyCat=p._colourValue;
    m._dotRadius=r;
    m.bindTooltip(mapDotLabel(p),{permanent:true,direction:'bottom',offset:[0,r+pad-2],className:'map-dot-label'});
    m.on('mouseover',function(){m.setTooltipContent(pointTooltip(p));m.openTooltip();});
    m.on('mouseout',function(){m.setTooltipContent(mapDotLabel(p));});
    m.on('click',function(){drillInto(p);});
    mapPointMarkers.push(m);
    iL.addLayer(m);
  });
  iL.addTo(map);
  applyHighlight();
}
function drillInto(p){
  if(currentLevel===1){currentCatchmentState=p.id;setLevel(2);}
  else if(currentLevel===2){currentCatchmentCity=p.cityName;setLevel(3);}
  else if(currentLevel===3){currentCatchmentPostal=p.id;setCurrentLocation(p.lat,p.lng,p.id,true);setLevel(4);}
  else{setCurrentLocation(p.lat,p.lng,p.id,true);renderH(currentLat,currentLng,currentRadius);}
}
function setLevel(l){
  currentLevel=l;
  var sel=document.getElementById('drill-level-select');
  if(sel)sel.value=String(l);
  if(l===2&&!currentCatchmentState)currentCatchmentState=Object.keys(_stateGeo).sort()[0];
  if(l===3&&!currentCatchmentCity)currentCatchmentCity=firstCityOf(currentCatchmentState);
  if(l===4&&!currentCatchmentPostal){
    currentCatchmentPostal=firstPostalOf(currentCatchmentState,currentCatchmentCity);
    var g=currentCatchmentPostal?_postalGeo[currentCatchmentPostal]:null;
    if(g)setCurrentLocation(g[0],g[1],currentCatchmentPostal,false);
  }
  renderH(currentLat,currentLng,currentRadius);
  syncCatchmentInputs();
  updateRadialUi();
  if(typeof updateMapKeySelect==='function')updateMapKeySelect();
}
/* The radial controls belong to level 4 only: at the first three levels the
   radius slider is hidden and nothing on screen mentions a radius. */
function updateRadialUi(){
  var rc=document.querySelector('.radius-control');
  if(rc)rc.style.display=currentLevel===4?'':'none';
  var note=document.getElementById('change-location-note');
  if(note)note.textContent=currentLevel===4?'Use the radius slider to change the catchment, or click a point to recentre it':'Click a map point to drill down one level';
}
if(typeof window!=='undefined')window.updateRadialUi=updateRadialUi;
function setCurrentLocation(lat,lng,label,recentre){
  currentLat=lat;currentLng=lng;currentLocLabel=label||currentLocLabel;
  [c25,c50,c75,cMain].forEach(function(c){c.setLatLng([lat,lng]);});
  if(recentre&&currentLevel===4)updateBounds();
}
function firstCityOf(st){
  var cities=[];
  Object.keys(_cityGeo).forEach(function(k){var p=k.split('|');if(p[0]===st)cities.push(p[1]);});
  cities.sort();return cities[0]||null;
}
function firstPostalOf(st,city){
  var postals=[];
  Object.keys(_postalGeo).forEach(function(pc){
    var g=_postalGeo[pc];
    if(g[3]===st&&(!city||g[2]===city))postals.push(pc);
  });
  postals.sort();return postals[0]||null;
}
function updateHouseholdTotal(){
  var el=document.getElementById('household-total-value');
  if(el)el.textContent=visiblePropertyData.length.toLocaleString();
}
// Choosing a search result drills to the level that matches what was chosen:
// a state to its cities, a city to its postal codes, a postal code to a radius catchment.
function chooseSearchResult(mm){
  if(mm.type==='State / Province'){currentCatchmentState=mm.code;setLevel(2);}
  else if(mm.type==='City'){currentCatchmentState=mm.state;currentCatchmentCity=mm.city;setLevel(3);}
  else{currentCatchmentState=mm.state;currentCatchmentCity=mm.city;currentCatchmentPostal=mm.code;setCurrentLocation(mm.lat,mm.lng,mm.code,false);setLevel(4);}
  syncCatchmentInputs();
}
// Lat/lng mode and point clicks at level 4: a radius catchment around coordinates.
function recentre(lat,lng,label){
  if(!isFinite(lat)||!isFinite(lng))return;
  currentCatchmentPostal=null;
  currentLevel=4;
  var sel=document.getElementById('drill-level-select');
  if(sel)sel.value='4';
  setCurrentLocation(lat,lng,label,false);
  renderH(lat,lng,currentRadius);
  syncCatchmentInputs();
}
function syncCatchmentInputs(){
  var inp=document.getElementById('postcode-input');
  if(inp){
    if(currentLevel===4&&currentCatchmentPostal)inp.value=currentCatchmentPostal;
    else if(currentLevel===3)inp.value=currentCatchmentCity||'';
    else if(currentLevel===2)inp.value=currentCatchmentState||'';
    else inp.value='';
  }
  var rv=document.getElementById('radius-value');
  if(rv)rv.textContent=currentRadius+' mile radius of';
}
// Four analysis zones: radius quarters at level 4, otherwise the top three
// geographic units plus "all others".
var zoneLabels=['Zone 1','Zone 2','Zone 3','Zone 4'];
var zoneData=[];
function computeZones(){
  var z=[];
  if(currentLevel===4){
    z=[{label:'0-25% radius',rows:[]},{label:'25-50% radius',rows:[]},{label:'50-75% radius',rows:[]},{label:'75-100% radius',rows:[]}];
    var maxKm=currentRadius*KM_PER_MILE;
    visiblePropertyData.forEach(function(o){
      if(o.lat===null)return;
      var d=haversineKm(currentLat,currentLng,o.lat,o.lng)/maxKm;
      var i=d<0.25?0:d<0.5?1:d<0.75?2:3;
      z[i].rows.push(o);
    });
  }else{
    var field=LEVELS[currentLevel].pointField;
    var counts={};
    visiblePropertyData.forEach(function(o){counts[o[field]]=(counts[o[field]]||0)+1;});
    var top=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];}).slice(0,3);
    var others=visiblePropertyData.filter(function(o){return !top.includes(o[field]);});
    z=top.map(function(t){return {label:t,rows:visiblePropertyData.filter(function(o){return o[field]===t;})};});
    z.push({label:'All others',rows:others});
  }
  // Always four zones, even where the level has fewer than three geographic units.
  while(z.length<4)z.push({label:'\u2014',rows:[]});
  zoneLabels=z.map(function(x){return x.label;});
  visiblePropertyDataByZone={zone1:z[0].rows,zone2:z[1].rows,zone3:z[2].rows,zone4:z[3].rows};
  zoneData=z.map(function(x){return buildZoneAgg(x.label,x.rows);});
}
var visiblePropertyDataByZone={zone1:[],zone2:[],zone3:[],zone4:[]};

// ---- Filter panel (ported from the template, adapted to the Superstore filters) ----
function escapeHtml(v){return pdVal(v).toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function rowsMatchAllBut(o,exceptKey){
  if(exceptKey!=='dateSpan'){
    var spans=[...activeFilters.dateSpan];
    if(spans.length){
      var ok=spans.some(function(s){return o._md<=SPAN_MONTHS[s];});
      if(!ok)return false;
    }
  }
  if(exceptKey!=='category'&&activeFilters.category.size&&!activeFilters.category.has(o.category))return false;
  if(exceptKey!=='segment'&&activeFilters.segment.size&&!activeFilters.segment.has(o.segment))return false;
  if(exceptKey!=='subCategory'&&activeFilters.subCategory.size&&!activeFilters.subCategory.has(o.subCategory))return false;
  return true;
}
function getFilterValues(key){
  var g=filterGroups.find(function(x){return x.key===key;});
  if(!g)return [];
  if(key==='dateSpan')return g.values.slice();
  var seen={};
  orderData.forEach(function(o){if(rowsMatchAllBut(o,key))seen[pdVal(o[key==='category'?'category':key==='segment'?'segment':'subCategory'])]=true;});
  var vals=Object.keys(seen);
  return vals.sort(function(a,b){
    var aNo=isNoValueCategory(a),bNo=isNoValueCategory(b);
    if(aNo&&bNo)return 0;if(aNo)return 1;if(bNo)return -1;
    return a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});
  });
}
function filterButtonText(values,selected){
  if(!values.length)return 'No values available';
  if(!selected||!selected.length)return 'All';
  if(selected.length===1)return selected[0];
  return selected.length+' selected';
}
function activeFilterCount(){var n=0;for(var key in activeFilters)n+=(activeFilters[key]||[]).length;return n;}
function cleanUnavailableFilterSelections(){
  filterGroups.forEach(function(g){
    var available=getFilterValues(g.key);
    var sel=[...(activeFilters[g.key]||[])];
    activeFilters[g.key]=new Set(sel.filter(function(v){return available.indexOf(v)>=0;}));
  });
}
function renderFiltersPanel(){
  cleanUnavailableFilterSelections();
  var body=document.getElementById('filters-body');
  var summary=document.getElementById('filters-summary-text');
  if(!body)return;
  var openKey=null;
  var openDropdown=body.querySelector('.filter-dropdown.open');
  if(openDropdown)openKey=openDropdown.getAttribute('data-filter-key');
  var html='';
  filterGroups.forEach(function(g){
    var values=getFilterValues(g.key);
    var selected=[...(activeFilters[g.key]||[])];
    var openClass=openKey===g.key?' open':'';
    html+='<div class="filter-group"><div class="filter-label">'+escapeHtml(g.label)+'</div>';
    html+='<div class="filter-dropdown'+openClass+'" data-filter-key="'+escapeHtml(g.key)+'"><button type="button" class="filter-dropdown-btn"><span class="filter-dropdown-text">'+escapeHtml(filterButtonText(values,selected))+'</span><span class="filter-dropdown-chevron"></span></button>';
    html+='<div class="filter-menu"><div class="filter-menu-values">';
    if(!values.length){html+='<div class="filter-empty">No values in current context</div>';}
    else{
      var allChecked=!selected.length?' checked':'';
      html+='<label class="filter-option" title="All"><input type="checkbox" class="filter-all-checkbox" data-filter-key="'+escapeHtml(g.key)+'" value="__ALL__"'+allChecked+'><span class="filter-option-text">All</span></label>';
      values.forEach(function(v){
        var checked=selected.indexOf(v)>=0?' checked':'';
        html+='<label class="filter-option" title="'+escapeHtml(v)+'"><input type="checkbox" class="filter-checkbox" data-filter-key="'+escapeHtml(g.key)+'" value="'+escapeHtml(v)+'"'+checked+'><span class="filter-option-text">'+escapeHtml(v)+'</span></label>';
      });
    }
    html+='</div><button type="button" class="filter-apply-btn" data-filter-key="'+escapeHtml(g.key)+'"'+(!values.length?' disabled':'')+'>Apply</button></div></div></div>';
  });
  body.innerHTML=html;
  if(summary){
    var total=applyFiltersToData().length,shown=visiblePropertyData.length,count=activeFilterCount();
    summary.textContent=count?('Showing '+shown.toLocaleString()+' of '+total.toLocaleString()+' order lines with '+count+' filter'+(count===1?'':'s')+' active'):('Showing all '+total.toLocaleString()+' order lines in the current drill level');
  }
}
function initialiseFiltersPanelEvents(){
  var body=document.getElementById('filters-body');
  if(body&&!body._filtersBound){
    body.addEventListener('click',function(e){
      var btn=e.target.closest?e.target.closest('.filter-dropdown-btn'):null;
      if(btn&&body.contains(btn)){
        e.preventDefault();e.stopPropagation();
        var dd=btn.closest('.filter-dropdown');
        var isOpen=dd.classList.contains('open');
        body.querySelectorAll('.filter-dropdown.open').forEach(function(el){if(el!==dd)el.classList.remove('open');});
        dd.classList.toggle('open',!isOpen);
        return;
      }
      var apply=e.target.closest?e.target.closest('.filter-apply-btn'):null;
      if(apply&&body.contains(apply)){
        e.preventDefault();e.stopPropagation();
        var key=apply.getAttribute('data-filter-key');
        var dd=apply.closest('.filter-dropdown');
        var vals=[];
        if(dd&&!dd.querySelector('.filter-all-checkbox:checked')){
          dd.querySelectorAll('.filter-checkbox:checked').forEach(function(cb){vals.push(cb.value);});
        }
        activeFilters[key]=new Set(vals);
        if(dd)dd.classList.remove('open');
        renderH(currentLat,currentLng,currentRadius);
        return;
      }
    });
    body.addEventListener('change',function(e){
      if(e.target&&e.target.classList.contains('filter-all-checkbox')){
        var dd=e.target.closest('.filter-dropdown');
        if(e.target.checked&&dd)dd.querySelectorAll('.filter-checkbox').forEach(function(cb){cb.checked=false;});
      }
      if(e.target&&e.target.classList.contains('filter-checkbox')){
        var dd=e.target.closest('.filter-dropdown');
        if(e.target.checked&&dd){
          var all=dd.querySelector('.filter-all-checkbox');
          if(all)all.checked=false;
        }
        if(dd&&!dd.querySelector('.filter-checkbox:checked')){
          var all2=dd.querySelector('.filter-all-checkbox');
          if(all2)all2.checked=true;
        }
      }
    });
    body._filtersBound=true;
  }
  if(!document._filterOutsideClickBound){
    document.addEventListener('click',function(e){
      var body=document.getElementById('filters-body');
      if(body&&!body.contains(e.target))body.querySelectorAll('.filter-dropdown.open').forEach(function(el){el.classList.remove('open');});
    });
    document._filterOutsideClickBound=true;
  }
  var clearBtn=document.getElementById('filters-clear-btn');
  if(clearBtn&&!clearBtn._filtersBound){
    clearBtn.addEventListener('click',function(){
      for(var key in activeFilters)activeFilters[key]=new Set();
      activeFilters.dateSpan=new Set(['Last 24 Months']);
      renderH(currentLat,currentLng,currentRadius);
    });
    clearBtn._filtersBound=true;
  }
}
function refreshVisibleOutputs(){
  var sel=document.getElementById('content-select');
  if(!sel)return;
  updateHouseholdTotal();
  renderFiltersPanel();
  if(sel.value==='map-key')updateBedChart();
  if(sel.value==='map-headlines')updateHeadlines();
  if(sel.value==='dynamic-data-matrix')updateDynamicDataMatrix();
  if(sel.value==='dynamic-bar-chart')updateDynamicBarChart();
  if(sel.value==='dynamic-column-chart')updateDynamicColumnChart();
  if(sel.value==='dynamic-scatter-plot')updateDynamicScatterPlot();
  if(sel.value==='dynamic-summary-charts')updateDynamicSummaryCharts();
  if(sel.value==='filters')positionFiltersPanel();
}
