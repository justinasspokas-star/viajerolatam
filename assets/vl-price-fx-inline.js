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
      var fallbackDate=node.getAttribute('data-vl-fx-fallback-date')||'';
      var fallbackTs=/^\d{4}-\d{2}-\d{2}$/.test(fallbackDate)?Date.parse(fallbackDate+'T00:00:00Z'):NaN;
      var fallbackAge=Date.now()-fallbackTs;
      var hasFallback=Number.isFinite(fallback)&&fallback>0&&Number.isFinite(fallbackTs)&&fallbackAge>=-86400000&&fallbackAge<=30*86400000;
      var usingFallback=false;
      if(r===null||!Number.isFinite(r)||r<=0){
        if(!hasFallback){node.textContent=node.hasAttribute('data-vl-fx-rate')?'consultar tipo de cambio EUR/'+code:'consulta el cambio actualizado para convertir de EUR a '+code;node.title='Sin una tasa reciente verificada: no mostramos equivalencias desactualizadas.';return;}
        r=fallback;usingFallback=true;
      }
      function money(v){var step=code==='COP'?(hasFallback&&node.hasAttribute('data-vl-fx-single')?100:1000):code==='ARS'?100:1;return '$'+(Math.round(Number(v)*r/step)*step).toLocaleString(code==='ARS'?'es-AR':'es-CO');}
      if(node.hasAttribute('data-vl-fx-rate'))node.textContent='1 € ≈ $'+Math.round(r).toLocaleString(code==='ARS'?'es-AR':'es-CO')+' '+code+(usingFallback?' (referencia fija)':'');
      else if(node.hasAttribute('data-vl-fx-single'))node.textContent=money(node.getAttribute('data-vl-fx-single'))+' '+code+(usingFallback?' aprox.':'');
      else{var n=node.getAttribute('data-vl-fx-range').split(',');node.textContent=money(n[0])+'–'+money(n[1])+' '+code+' aprox.';}
      if(usingFallback)node.title='Referencia EUR/'+code+' del '+fallbackDate+' (máximo 30 días). No es un cambio en tiempo real ni un precio de aseguradora.';
      else{var date=fx.date(code);if(date)node.title='Cambio EUR/'+code+' de referencia '+date+'. Precio final en la aseguradora.';else if(hasFallback)node.removeAttribute('title');}
    });
  }
  render();
  fx.load().then(render).catch(render);
})();
