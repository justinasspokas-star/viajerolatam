/* ViajeroLatam — medicion diferenciada de interes por vuelos.
   No atribuye reservas dentro del iframe externo: estas se miden en el afiliado.
   Solo envia GA4 cuando existe consentimiento de analytics. */
(function(){
  'use strict';
  if(window.vlFlightTrackingInstalled)return;
  window.vlFlightTrackingInstalled=true;
  var CONSENT_KEY='vl_cookie_consent_v1';
  var homeTab=document.getElementById('vl-home-tab-flights');
  var homeMount=document.getElementById('vl-home-flight-mount');
  var blogSection=document.getElementById('buscar-vuelos');
  var blogMount=document.getElementById('vl-flight-mount');
  var mount=homeMount||blogMount;
  if(!mount)return;
  var placement=homeMount?'home':'blog';
  var widgetReady=false,sectionViewed=false;

  function analyticsAllowed(){
    try{
      var c=JSON.parse(localStorage.getItem(CONSENT_KEY)||'null');
      return Boolean(c&&c.analytics===true&&(!c.expiresAt||c.expiresAt>Date.now()));
    }catch(error){return false;}
  }
  function track(name,params){
    if(!analyticsAllowed()||typeof window.gtag!=='function')return;
    var eventParams={
      event_category:'flight_affiliate',
      affiliate_partner:'kiwi_travelpayouts',
      widget_placement:placement,
      source_path:location.pathname,
      transport_type:'beacon'
    };
    Object.keys(params||{}).forEach(function(key){eventParams[key]=params[key];});
    try{window.gtag('event',name,eventParams);}catch(error){}
  }
  function isWidgetVisible(){
    if(mount.querySelector('iframe'))return true;
    return Array.prototype.some.call(mount.children,function(el){
      return el.tagName!=='SCRIPT'&&el.getBoundingClientRect().height>20;
    });
  }
  function checkReady(){
    if(widgetReady||!isWidgetVisible())return;
    widgetReady=true;
    track('flight_widget_displayed');
  }
  if(homeTab){
    homeTab.addEventListener('click',function(){track('flight_search_open');});
  }
  var target=blogSection||homeMount;
  if(target&&typeof IntersectionObserver==='function'){
    var observer=new IntersectionObserver(function(entries){
      if(!sectionViewed&&entries.some(function(e){return e.isIntersecting;})){
        sectionViewed=true;
        track('flight_widget_section_view');
        observer.disconnect();
      }
    },{threshold:0.1});
    observer.observe(target);
  }
  if(typeof MutationObserver==='function'){
    var mutationObserver=new MutationObserver(checkReady);
    mutationObserver.observe(mount,{childList:true,subtree:true});
  }
  checkReady();
  document.addEventListener('click',function(event){
    var link=event.target&&event.target.closest?event.target.closest('a[href]'):null;
    if(!link)return;
    try{
      var url=new URL(link.href,location.href);
      var host=url.hostname.toLowerCase();
      var isPartner=/(^|\.)(tpembd\.com|tp\.media|tp\.click|travelpayouts\.com|kiwi\.com|aviasales\.com)$/.test(host);
      if(!isPartner)return;
      track('flight_partner_outbound_click',{
        destination_host:host,
        outbound_link_text:String(link.textContent||'').trim().slice(0,100)
      });
    }catch(error){}
  },true);
})();
