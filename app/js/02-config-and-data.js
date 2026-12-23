var SYNTH_NOTE='US Superstore sample data';
function synthTip(t){return t+'\n'+SYNTH_NOTE;}
var bedColours=THEMES[currentTheme].ramp;
var DATA_END_YM='2024-01';
var dimensionOptions={
  category:{label:'Category',field:'category'},
  subCategory:{label:'Sub-Category',field:'subCategory'},
  segment:{label:'Segment',field:'segment'},
  state:{label:'State / Province',field:'state'},
  city:{label:'City',field:'city'},
  orderMonth:{label:'Order Date (Year-Month)',field:'orderMonth',order:null},
  productName:{label:'Product Name',field:'productName'}
};
var currentMapKey='category';
var mapKeyOptions=dimensionOptions;
function isNoValueCategory(v){
  var s=pdVal(v).toString().trim().toLowerCase();
  return s==='—'||s==='-'||s===''||s==='null'||s==='undefined'||s==='unknown'||s==='n/a'||s==='na'||s==='no value';
}
function naturalKey(v){
  var s=pdVal(v).toString().trim();
  if(/^\d{4}-\d{2}$/.test(s)) return s;
  return null;
}
function sortMapKeyCategories(cats,opt){
  return cats.sort(function(a,b){
    var aNo=isNoValueCategory(a),bNo=isNoValueCategory(b);
    if(aNo&&bNo) return 0;
    if(aNo) return 1;
    if(bNo) return -1;
    if(opt&&opt.field==='orderMonth') return a<b?-1:a>b?1:0;
    return a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});
  });
}
function mapKeyColour(cat,cats){
  if(isNoValueCategory(cat)) return '#131417';
  var usable=cats.filter(function(c){return !isNoValueCategory(c);});
  var i=usable.indexOf(cat);
  if(i<0) return '#127f77';
  if(usable.length===1) return bedColours[bedColours.length-1];
  var idx=Math.round((i/(usable.length-1))*(bedColours.length-1));
  return bedColours[Math.max(0,Math.min(bedColours.length-1,idx))];
}
function getMapKeyCat(o){var opt=dimensionOptions[currentMapKey]||dimensionOptions.category;return pdVal(o[opt.field]);}

function pdVal(v){return v===null||v===undefined||v===''?'—':v;}
function rowToOrder(row){
  var d=row[1]||'';
  return {
    orderId:row[0],
    orderDate:d,
    orderMonth:d.slice(0,7),
    customerId:row[2],
    segment:pdVal(row[3]),
    city:pdVal(row[4]),
    state:pdVal(row[5]),
    postal:pdVal(row[6]),
    productId:row[7],
    category:pdVal(row[8]),
    subCategory:pdVal(row[9]),
    productName:pdVal(row[10]),
    sales:row[11],
    quantity:row[12],
    discount:row[13],
    profit:row[14],
    lat:null,lng:null
  };
}
var orderData=(typeof _orders!=='undefined'&&Array.isArray(_orders)?_orders:[]).map(rowToOrder);
// Attach postcode coordinates where the workbook extract has them.
var geoMatched=0;
orderData.forEach(function(o){
  var g=_postalGeo[o.postal];
  if(g){o.lat=g[0];o.lng=g[1];geoMatched++;}
});
function fmtMoney(v){return typeof v==='number'&&!isNaN(v)?'$'+Math.round(v).toLocaleString():'—';}
function fmtMoney2(v){return typeof v==='number'&&!isNaN(v)?'$'+v.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2}):'—';}

// Drill levels, as in the Tableau workbook.
var LEVELS={
  1:{label:'Country by State / Province',dimLabel:'State / Province',pointField:'state'},
  2:{label:'State / Province by City',dimLabel:'City',pointField:'city'},
  3:{label:'City by Postal Code',dimLabel:'Postal Code',pointField:'postal'},
  4:{label:'Postal Code Radius',dimLabel:'Postal Code',pointField:'postal'}
};
var levelInstructions={
  1:'Click a state / province point to drill into its cities.',
  2:'Click a city point to drill into its postal codes.',
  3:'Click a postal code point to set a radius catchment around it.',
  4:'Use the radius slider to change the catchment, or click a point to recentre it.'
};
function currentLevelRows(){
  var rows=orderData;
  if(currentLevel===2&&currentCatchmentState) rows=rows.filter(function(o){return o.state===currentCatchmentState;});
  if(currentLevel===3&&currentCatchmentCity) rows=rows.filter(function(o){return o.state===currentCatchmentState&&o.city===currentCatchmentCity;});
  return rows;
}
function levelDescription(){
  var n=currentPoints?currentPoints.length:0;
  if(currentLevel===1){
    return {main:'The whole country, by <span style="color:'+ACC()+'">State / Province</span>',
      sub:'<span style="color:'+ACC()+'">'+n+'</span> states / provinces with order lines · '+levelInstructions[1]};
  }
  if(currentLevel===2){
    return {main:'Cities within the State / Province of <span style="color:'+ACC()+'">'+currentCatchmentState+'</span>',
      sub:'<span style="color:'+ACC()+'">'+n+'</span> cities · '+levelInstructions[2]};
  }
  if(currentLevel===3){
    return {main:'Postal codes within the city of <span style="color:'+ACC()+'">'+currentCatchmentCity+'</span>, '+currentCatchmentState,
      sub:'<span style="color:'+ACC()+'">'+n+'</span> postal codes · '+levelInstructions[3]};
  }
  return {main:currentRadius+' mile radius of <span style="color:'+ACC()+'">'+currentLocLabel+'</span>',
    sub:'Using a Latitude of <span style="color:'+ACC()+'">'+currentLat.toFixed(5)+'</span> and a Longitude of <span style="color:'+ACC()+'">'+currentLng.toFixed(5)+'</span> · '+levelInstructions[4]};
}

// Search index for the catchment panel: states, cities and postal codes.
var searchIndex=[];
Object.keys(_stateGeo).forEach(function(s){searchIndex.push({type:'State / Province',code:s,area:'State / Province',lat:_stateGeo[s][0],lng:_stateGeo[s][1]});});
Object.keys(_cityGeo).forEach(function(k){
  var p=k.split('|');
  searchIndex.push({type:'City',code:p[1],area:p[1]+', '+p[0],lat:_cityGeo[k][0],lng:_cityGeo[k][1],state:p[0],city:p[1]});
});
Object.keys(_postalGeo).forEach(function(pc){
  var g=_postalGeo[pc];
  searchIndex.push({type:'Postal Code',code:pc,area:pc+' — '+g[2]+', '+g[3],lat:g[0],lng:g[1],state:g[3],city:g[2]});
});

// --- Map measure and map point colour (from the Tableau workbook) ---
// Select Primary Display Measure: sizes the map dots; shape shows the sign.
var mapMeasures={
  1:{label:'Discount',fmt:function(v){return (v<0?'-':'')+'$'+Math.abs(Math.round(v)).toLocaleString();}},
  2:{label:'Profit',fmt:function(v){return (v<0?'-':'')+'$'+Math.abs(Math.round(v)).toLocaleString();}},
  3:{label:'Quantity',fmt:function(v){return Math.round(v).toLocaleString();}},
  4:{label:'Sales Value',fmt:function(v){return (v<0?'-':'')+'$'+Math.abs(Math.round(v)).toLocaleString();}},
  5:{label:'Avg. Sales Value',fmt:function(v){return '$'+v.toFixed(2);}},
  6:{label:'Number of Products',fmt:function(v){return Math.round(v).toLocaleString();}},
  7:{label:'Number of Customers',fmt:function(v){return Math.round(v).toLocaleString();}},
  8:{label:'Number of Orders',fmt:function(v){return Math.round(v).toLocaleString();}}
};
var currentMapMeasure=4;
function mapMeasureValue(rows){
  var s=0,q=0,d=0,p=0,prods={},custs={},ords={};
  rows.forEach(function(o){
    s+=o.sales;q+=o.quantity;d+=o.discount;p+=o.profit;
    prods[o.productId]=1;custs[o.customerId]=1;ords[o.orderId]=1;
  });
  switch(currentMapMeasure){
    case 1:return d;
    case 2:return p;
    case 3:return q;
    case 5:return q>0?s/q:0;
    case 6:return Object.keys(prods).length;
    case 7:return Object.keys(custs).length;
    case 8:return Object.keys(ords).length;
    default:return s;
  }
}
// Select Map Point Colour: the geographic dimension that colours the dots, per level.
var mapColourDims={
  1:[{id:'country',label:'Country / Region'},{id:'state',label:'State / Province'}],
  2:[{id:'state',label:'State / Province'},{id:'city',label:'City'}],
  3:[{id:'city',label:'City'},{id:'postal',label:'Postal Code'}],
  4:[{id:'city',label:'City'},{id:'postal',label:'Postal Code'}]
};
var currentMapColourDim={1:'state',2:'city',3:'postal',4:'postal'};
function mapColourField(){
  return currentMapColourDim[currentLevel]||'state';
}
function mapColourValueOf(o){
  var f=mapColourField();
  return f==='country'?o.country:f==='state'?o.state:f==='city'?o.city:o.postal;
}
