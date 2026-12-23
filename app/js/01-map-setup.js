// Colour themes: the accent ramp used across the app. US default: teal.
var THEMES={
  teal:{accent:'#10c5b8',dark:'#127f77',ramp:['#10c5b8','#1ba99e','#1f8982','#206a65','#18524e','#0f3c39']},
  blue:{accent:'#2e8fd6',dark:'#1c5f92',ramp:['#2e8fd6','#2879b4','#226394','#1c4d74','#163a57','#102840']},
  orange:{accent:'#e88a2d',dark:'#a35f12',ramp:['#e88a2d','#cf7822','#b2631a','#924f13','#733c0e','#552b0a']},
  red:{accent:'#dd4f42',dark:'#992f26',ramp:['#dd4f42','#c43e33','#a63027','#86241d','#681a14','#4c110e']}
};
var currentTheme='teal';
function ACC(){return THEMES[currentTheme].accent;}
function ACCD(){return THEMES[currentTheme].dark;}
function applyTheme(t){
  if(!THEMES[t])return;
  currentTheme=t;bedColours=THEMES[t].ramp;
  var st=document.documentElement.style;
  st.setProperty('--accent',THEMES[t].accent);st.setProperty('--accent-dark',THEMES[t].dark);
  [c25,c50,c75,cMain].forEach(function(c){c.setStyle({color:THEMES[t].dark,fillColor:THEMES[t].dark});});
  if(typeof renderMapPoints==='function')renderMapPoints();
  if(typeof refreshVisibleOutputs==='function')refreshVisibleOutputs();
  if(typeof updateTitle==='function')updateTitle();
}
var map=L.map('map',{center:[38.5,-96.5],zoom:4,zoomControl:false});
// Map controls (+ / - / home) live in the bottom bar next to the Fieldwerk badge.
(function(){
  var zi=document.getElementById('map-zoom-in'),zo=document.getElementById('map-zoom-out'),hm=document.getElementById('map-home');
  if(zi)zi.onclick=function(e){e.preventDefault();map.zoomIn();};
  if(zo)zo.onclick=function(e){e.preventDefault();map.zoomOut();};
  if(hm)hm.onclick=function(e){e.preventDefault();fitMapToCatchment();};
})();
// Basemap: state and province boundaries shipped with the app (data/basemap.js).
// No tile server at all, so nothing external can block or rate-limit the map.
map.createPane('basemapPane');map.getPane('basemapPane').style.zIndex=350;
var lightMapLayer=L.geoJSON(_basemapGeo,{interactive:false,pane:'basemapPane',style:{fillColor:'#f4f6f5',fillOpacity:1,color:'#b9c4c2',weight:1,opacity:1},attribution:'Boundaries: U.S. Census Bureau and Natural Earth (public domain)'});
var darkMapLayer=L.geoJSON(_basemapGeo,{interactive:false,pane:'basemapPane',style:{fillColor:'#1a2327',fillOpacity:1,color:'#33424a',weight:1,opacity:1},attribution:'Boundaries: U.S. Census Bureau and Natural Earth (public domain)'});
lightMapLayer.addTo(map);

// Detail layers: county boundaries and populated places (data/counties.js, data/places.js).
// They appear as the map zooms in, so state, city and postal views have visible texture.
map.createPane('detailPane');map.getPane('detailPane').style.zIndex=355;
var detailRenderer=L.canvas({pane:'detailPane'});
function countyStyle(dark){return {interactive:false,pane:'detailPane',renderer:detailRenderer,style:{fill:false,color:dark?'#2c3b42':'#c5cfcc',weight:0.7,opacity:1}};}
var lightCountyLayer=L.geoJSON(_countyGeo,countyStyle(false));
var darkCountyLayer=L.geoJSON(_countyGeo,countyStyle(true));
function placeLayer(dark){
  return L.geoJSON(_placeGeo,{interactive:false,pane:'detailPane',pointToLayer:function(f,ll){
    return L.circleMarker(ll,{radius:2.5,color:dark?'#51656b':'#8fa09b',weight:1,fillColor:dark?'#7d9298':'#6b7a77',fillOpacity:0.9}).bindTooltip(f.properties.name,{permanent:true,direction:'top',offset:[0,-5],className:'map-place-label'});
  }});
}
function lakeLayer(dark){return L.geoJSON(_lakeGeo,{interactive:false,pane:'detailPane',renderer:detailRenderer,style:{fillColor:dark?'#152227':'#dbe5e2',fillOpacity:1,color:dark?'#2c3b42':'#b9c4c2',weight:0.8}});}
function riverLayer(dark){return L.geoJSON(_riverGeo,{interactive:false,pane:'detailPane',renderer:detailRenderer,style:{color:dark?'#22333a':'#c2d1cd',weight:1.2,opacity:0.9}});}
function urbanLayer(dark){return L.geoJSON(_urbanGeo,{interactive:false,pane:'detailPane',renderer:detailRenderer,style:{fillColor:dark?'#1f2c31':'#e9eeec',fillOpacity:0.85,color:dark?'#2a383e':'#ccd5d2',weight:0.5}});}
var lightLakeLayer=lakeLayer(false),darkLakeLayer=lakeLayer(true);
var lightRiverLayer=riverLayer(false),darkRiverLayer=riverLayer(true);
var lightUrbanLayer=urbanLayer(false),darkUrbanLayer=urbanLayer(true);
function minorLayer(dark){
  return L.geoJSON(_placeMinorGeo,{interactive:false,pane:'detailPane',renderer:detailRenderer,pointToLayer:function(f,ll){
    return L.circleMarker(ll,{radius:1.8,color:dark?'#4a5c62':'#9aaba6',weight:1,fillColor:dark?'#6b8085':'#7d8f8b',fillOpacity:0.85});
  }});
}
var lightPlaceLayer=placeLayer(false),darkPlaceLayer=placeLayer(true);
var lightMinorLayer=minorLayer(false),darkMinorLayer=minorLayer(true);
function updateDetailLayers(){
  var dark=document.getElementById('map').classList.contains('map-dark');
  var cl=dark?darkCountyLayer:lightCountyLayer,pl=dark?darkPlaceLayer:lightPlaceLayer;
  var ml=dark?darkMinorLayer:lightMinorLayer;
  var kl=dark?darkLakeLayer:lightLakeLayer,rl=dark?darkRiverLayer:lightRiverLayer,ul=dark?darkUrbanLayer:lightUrbanLayer;
  [lightCountyLayer,darkCountyLayer,lightPlaceLayer,darkPlaceLayer,lightMinorLayer,darkMinorLayer,lightLakeLayer,darkLakeLayer,lightRiverLayer,darkRiverLayer,lightUrbanLayer,darkUrbanLayer].forEach(function(l){if(l&&map.hasLayer(l))map.removeLayer(l);});
  if(map.getZoom()>=4)cl.addTo(map);
  if(map.getZoom()>=4)kl.addTo(map);
  if(map.getZoom()>=5){pl.addTo(map);rl.addTo(map);}
  if(map.getZoom()>=7){ml.addTo(map);ul.addTo(map);}
}
map.on('zoomend',updateDetailLayers);
function applyMapTheme(useDark){
  var mapEl=document.getElementById('map');
  if(mapEl)mapEl.classList.toggle('map-dark',useDark);
  if(useDark){
    if(map.hasLayer(lightMapLayer)) map.removeLayer(lightMapLayer);
    if(!map.hasLayer(darkMapLayer)) darkMapLayer.addTo(map);
  } else {
    if(map.hasLayer(darkMapLayer)) map.removeLayer(darkMapLayer);
    if(!map.hasLayer(lightMapLayer)) lightMapLayer.addTo(map);
  }
  if(typeof updateDetailLayers==='function')updateDetailLayers();
}

var currentLevel=1,currentCatchmentState=null,currentCatchmentCity=null,currentCatchmentPostal=null;
var currentRadius=250,currentLat=38.5,currentLng=-96.5,currentLocLabel='the United States',milesToMeters=1609.34;
var c25=L.circle([currentLat,currentLng],{radius:currentRadius*milesToMeters*0.25,color:ACCD(),weight:1,opacity:0.6,fillColor:ACCD(),fillOpacity:0.05}),
    c50=L.circle([currentLat,currentLng],{radius:currentRadius*milesToMeters*0.50,color:ACCD(),weight:1,opacity:0.6,fillColor:ACCD(),fillOpacity:0.05}),
    c75=L.circle([currentLat,currentLng],{radius:currentRadius*milesToMeters*0.75,color:ACCD(),weight:1,opacity:0.6,fillColor:ACCD(),fillOpacity:0.05}),
    cMain=L.circle([currentLat,currentLng],{radius:currentRadius*milesToMeters,color:ACCD(),weight:1,opacity:0.6,fillColor:ACCD(),fillOpacity:0.05});
function setCatchmentCirclesVisible(v){
  [c25,c50,c75,cMain].forEach(function(c){if(v){if(!map.hasLayer(c))c.addTo(map);}else if(map.hasLayer(c))map.removeLayer(c);});
}
function updateBounds(){
  if(currentLevel===4){
    if(!map.hasLayer(cMain))cMain.addTo(map);
    var b=cMain.getBounds().pad(0.1);map.setMaxBounds(b);map.fitBounds(cMain.getBounds());
  }else{
    map.setMaxBounds(null);
    var pts=currentPoints||[];
    if(pts.length){
      var b2=L.latLngBounds(pts.map(function(p){return [p.lat,p.lng];}));
      if(b2.getNorth()===b2.getSouth()&&b2.getEast()===b2.getWest()){
        var d=currentLevel===2?1.5:currentLevel===3?0.08:0.03,c0=b2.getCenter();
        b2=L.latLngBounds([[c0.lat-d,c0.lng-d],[c0.lat+d,c0.lng+d]]);
      }
      map.fitBounds(b2.pad(0.15));
    }
    else map.setView([38.5,-96.5],4);
  }
}
function fitMapToCatchment(){updateBounds();}
var locMode='postcode';
function updateTitle(){
  if(typeof levelDescription!=='function')return;
  var main=document.getElementById('title-main'),sub=document.getElementById('title-sub');
  var desc=levelDescription();
  main.innerHTML=desc.main;
  if(desc.sub){sub.innerHTML=desc.sub;sub.style.display='';}else{sub.style.display='none';}
}
map.on('moveend',updateTitle);updateTitle();

function isInSea(){return false;}
