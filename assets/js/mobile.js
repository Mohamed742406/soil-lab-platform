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
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
