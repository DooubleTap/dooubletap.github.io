/* Runs in <head> before first paint. Home page is light (paper) by default;
   dark only when the visitor picked it. */
(function(){
  var d = document.documentElement, t = null;
  try{ t = localStorage.getItem('theme'); }catch(e){}
  d.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  d.className += ' js';
})();
