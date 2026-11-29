/* Conversiones editoriales de moneda; no afectan a primas ni enlaces. */
(function(){
  'use strict';
  var fx=window.VLExchangeRates;
  var nodes=document.querySelectorAll('[data-vl-fx-rate],[data-vl-fx-single],[data-vl-fx-range]');
  if(!fx||!nodes.length)return;
  function render(){
    nodes.forEach(function(node){
      var code=(node.getAttribute('data-vl-fx-code')||node.getAttribute('data-vl-fx-rate')||'').toUpperCase();
      var r=fx.rate(code);
      var fallback=Number(node.getAttribute('data-vl-fx-fallback'));
      var hasFallback=Number.isFinite(fallback)&&fallback>0;
      var usingFallback=false;
      if(r===null||!Number.isFinite(r)||r<=0){
        if(!hasFallback){node.textContent='equivalencia en '+code+' no disponible';return;}
        r=fallback;usingFallback=true;
      }
      function money(v){var step=code==='COP'?(hasFallback&&node.hasAttribute('data-vl-fx-single')?100:1000):code==='ARS'?100:1;return '$'+(Math.round(Number(v)*r/step)*step).toLocaleString(code==='ARS'?'es-AR':'es-CO');}
      if(node.hasAttribute('data-vl-fx-rate'))node.textContent='1 € ≈ $'+Math.round(r).toLocaleString(code==='ARS'?'es-AR':'es-CO')+' '+code+(usingFallback?' (referencia fija)':'');
      else if(node.hasAttribute('data-vl-fx-single'))node.textContent=money(node.getAttribute('data-vl-fx-single'))+' '+code+(usingFallback?' aprox.':'');
      else{var n=node.getAttribute('data-vl-fx-range').split(',');node.textContent=money(n[0])+'–'+money(n[1])+' '+code+' aprox.';}
      if(usingFallback)node.title='Tipo de cambio fijo orientativo de respaldo, no es una cotización en tiempo real. Precio final en la aseguradora.';
      else{var date=fx.date(code);if(date)node.title='Cambio EUR/'+code+' de referencia '+date+'. Precio final en la aseguradora.';else if(hasFallback)node.removeAttribute('title');}
    });
  }
  render();
  fx.load().then(render).catch(render);
})();
