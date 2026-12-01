(function(){
  function init(){
    if(document.getElementById('elkMenuBtn'))return;
    var b=document.createElement('button');b.id='elkMenuBtn';b.type='button';b.className='no-print';b.setAttribute('aria-label','القائمة');b.innerHTML='<span style="display:inline-block;width:18px;height:2px;background:#fff;box-shadow:0 6px 0 #fff,0 -6px 0 #fff;margin:6px 0"></span><span>القائمة</span>';
    var k=document.createElement('div');k.id='elkNavBack';k.className='no-print';
    document.body.appendChild(b);document.body.appendChild(k);
    function open(){document.body.classList.add('elk-nav-open')}
    function close(){document.body.classList.remove('elk-nav-open')}
    b.addEventListener('click',open);k.addEventListener('click',close);
    var sn=document.getElementById('sidebarNav');
    if(sn)sn.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.sb-item'))setTimeout(close,50)});
    function mark(){if(window.innerWidth>768)return;document.querySelectorAll('#mainContent table').forEach(function(t){var r=t.rows&&t.rows[0];var n=0;if(r)for(var i=0;i<r.cells.length;i++)n+=r.cells[i].colSpan||1;t.classList.toggle('elk-wide',n>9)})}
    var tm;function soon(){clearTimeout(tm);tm=setTimeout(mark,150)}
    var mc=document.getElementById('mainContent');if(mc)new MutationObserver(soon).observe(mc,{childList:true,subtree:true});
    mark();window.addEventListener('resize',soon);
    window.addEventListener('resize',function(){if(window.innerWidth>768)close()});
    function place(){
      if(window.innerWidth>768){b.style.top='';return}
      var bot=0,els=document.body.children;
      for(var i=0;i<els.length;i++){var e=els[i];if(e===b||e===k||e.id==='sidebarNav'||e.id==='elkStatus')continue;
        var cs=getComputedStyle(e);if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden')continue;
        var r=e.getBoundingClientRect();if(r.top<=1&&r.width>=window.innerWidth*0.85&&r.height>0&&r.height<window.innerHeight*0.4)bot=Math.max(bot,r.bottom)}
      b.style.top=(bot>0?Math.round(bot)+8:10)+'px';
    }
    place();setInterval(place,500);window.addEventListener('resize',place);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
