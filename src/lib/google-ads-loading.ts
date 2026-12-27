/** Keep event collection synchronous; defer only Google's external execution. */
export const GOOGLE_ADS_BOOTSTRAP = `
(function(){
  if(window.__certidaoAdsScheduled) return;
  window.__certidaoAdsScheduled = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
  window.gtag('js', new Date());
  window.gtag('config', 'AW-18411209847');
  function loadTag(){
    if(document.getElementById('certidao-google-ads')) return;
    var tag = document.createElement('script');
    tag.id = 'certidao-google-ads';
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=AW-18411209847';
    document.head.appendChild(tag);
  }
  function afterLoad(){
    window.setTimeout(function(){
      if('requestIdleCallback' in window){
        window.requestIdleCallback(loadTag, {timeout: 2000});
      }else{
        window.setTimeout(loadTag, 0);
      }
    }, 1200);
  }
  if(document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, {once: true});
})();`;