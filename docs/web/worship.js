(function(){
  var FK='sakina_focus_v1';
  var css=document.createElement('style');
  css.textContent='body.focus *{animation:none!important;transition:none!important}'+
  'body.focus{font-size:118%}'+
  'body.focus #homeDots,body.focus #sadaqaBtn,body.focus #appVersionCard,body.focus #updateCheckBtn,body.focus #updateCheckMsg,body.focus #updNotifRow,body.focus #homeShareBtn{display:none!important}'+
  'body.focus .arabic,body.focus .zikr-text,body.focus .ayah,body.focus [class*="quran"] p,body.focus [class*="hadith"] p{font-size:1.22em!important;line-height:2.1!important}'+
  '#scModal{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;z-index:99999;padding:16px}'+
  '#scModal.on{display:flex}#scModal .scc{max-height:92vh;overflow:auto;background:#10231c;border:1px solid #D8B96C;border-radius:16px;padding:16px;width:100%;max-width:400px;color:#f3ead0;font-family:inherit;direction:rtl}'+
  '#scModal textarea,#scModal input{width:100%;box-sizing:border-box;background:#0b1913;color:#f3ead0;border:1px solid #2c4a3d;border-radius:10px;padding:10px;font:inherit;margin:6px 0}'+
  '#scModal textarea{min-height:110px}#scModal button{font:inherit;padding:10px;border-radius:10px;border:1px solid #D8B96C;background:#173a2d;color:#D8B96C;margin:4px 2px;cursor:pointer}'+
  '#scModal canvas{max-height:36vh;object-fit:contain;width:100%;border-radius:10px;display:none;margin-top:6px}';
  css.textContent+='.app.quran-mode .header{height:calc(46px + var(--sat))!important;min-height:0!important;padding-top:calc(4px + var(--sat))!important;padding-bottom:4px!important;justify-content:center!important}'+
  '.app.quran-mode .header-dedication,.app.quran-mode .header-bottom,.app.quran-mode .signature{display:none!important}'+
  '.app.quran-mode .header-top{margin:0!important}'+
  '.app.quran-mode .header .icon-btn{width:36px!important;height:36px!important}';
  document.head.appendChild(css);
  function isOn(){try{return localStorage.getItem(FK)==='1'}catch(e){return false}}
  function apply(){document.body.classList.toggle('focus',isOn());}
  function wrapLines(ctx,t,w){var out=[];t.split('\n').forEach(function(p){var words=p.split(' '),l='';words.forEach(function(x){var tt=l?l+' '+x:x;if(ctx.measureText(tt).width>w&&l){out.push(l);l=x}else l=tt});out.push(l)});return out}
  function star(c,x,y,r){c.beginPath();for(var i=0;i<16;i++){var a=Math.PI*i/8-Math.PI/2,rr=i%2?r*0.62:r;c.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}c.closePath()}
  function corner(c,x,y,sx,sy){c.save();c.translate(x,y);c.scale(sx,sy);c.strokeStyle='#D8B96C';c.lineWidth=3;c.beginPath();c.moveTo(0,90);c.lineTo(0,18);c.quadraticCurveTo(0,0,18,0);c.lineTo(90,0);c.stroke();c.lineWidth=1.5;c.beginPath();c.moveTo(16,70);c.lineTo(16,30);c.quadraticCurveTo(16,16,30,16);c.lineTo(70,16);c.stroke();c.fillStyle='#D8B96C';star(c,16,16,9);c.fill();c.restore()}
  function render(cv,text,src){
    var W=1080,H=1350,c=cv.getContext('2d');cv.width=W;cv.height=H;
    var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0e4a37');g.addColorStop(.55,'#093327');g.addColorStop(1,'#051c15');c.fillStyle=g;c.fillRect(0,0,W,H);
    var rg=c.createRadialGradient(W/2,H/2,60,W/2,H/2,H*0.7);rg.addColorStop(0,'rgba(216,185,108,0.16)');rg.addColorStop(1,'rgba(0,0,0,0.38)');c.fillStyle=rg;c.fillRect(0,0,W,H);
    c.save();c.globalAlpha=.07;c.strokeStyle='#D8B96C';c.lineWidth=1.6;for(var yy=60;yy<H;yy+=150)for(var xx=((yy/150)%2?0:75);xx<W+75;xx+=150){star(c,xx,yy,52);c.stroke()}c.restore();
    c.strokeStyle='#D8B96C';c.lineWidth=2;c.strokeRect(46,46,W-92,H-92);
    corner(c,46,46,1,1);corner(c,W-46,46,-1,1);corner(c,46,H-46,1,-1);corner(c,W-46,H-46,-1,-1);
    c.direction='rtl';c.textAlign='center';
    c.fillStyle='#D8B96C';star(c,W/2,170,26);c.fill();
    c.strokeStyle='#D8B96C';c.lineWidth=2;c.beginPath();c.moveTo(W/2-250,170);c.lineTo(W/2-48,170);c.moveTo(W/2+48,170);c.lineTo(W/2+250,170);c.stroke();
    c.fillStyle='#fbf3da';c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=10;
    var fs=84,lines,lh,top=270,bot=H-330;
    for(;fs>=34;fs-=4){c.font='700 '+fs+'px "Aref Ruqaa","Amiri",serif';lines=wrapLines(c,text,W-260);lh=fs*1.95;if(lines.length*lh<bot-top)break;}
    var y=top+((bot-top)-lines.length*lh)/2+lh*0.7;lines.forEach(function(l,i){c.fillText(l,W/2,y+i*lh)});
    c.shadowBlur=0;
    c.strokeStyle='#D8B96C';c.lineWidth=2;c.beginPath();c.moveTo(W/2-250,H-290);c.lineTo(W/2-48,H-290);c.moveTo(W/2+48,H-290);c.lineTo(W/2+250,H-290);c.stroke();c.fillStyle='#D8B96C';star(c,W/2,H-290,18);c.fill();
    if(src){c.fillStyle='#D8B96C';c.font='700 44px "Aref Ruqaa",serif';c.fillText(src,W/2,H-215)}
    c.fillStyle='rgba(251,243,218,.75)';c.font='700 38px "Aref Ruqaa",serif';c.fillText('سَكِينَة',W/2,H-125);
  }
  function renderA(cv,text,src){var p=(document.fonts&&document.fonts.load)?Promise.all([document.fonts.load('700 60px "Aref Ruqaa"'),document.fonts.load('400 60px "Aref Ruqaa"')]).catch(function(){}):Promise.resolve();return p.then(function(){render(cv,text,src)})}
  function build(){
    if(document.getElementById('scModal'))return;
    var m=document.createElement('div');m.id='scModal';
    m.innerHTML='<div class="scc"><div style="font-weight:700;margin-bottom:6px">🖼️ بطاقة مشاركة</div><textarea id="scT" placeholder="اكتب أو الصق الآية أو الذكر أو الدعاء"></textarea><input id="scS" placeholder="المصدر (اختياري) مثل: سورة البقرة"><canvas id="scC"></canvas><div style="text-align:center"><button id="scP" type="button">معاينة</button><button id="scG" type="button">مشاركة</button><button id="scX" type="button">إغلاق</button></div><div id="scM" style="font-size:12px;opacity:.8;text-align:center"></div></div>';
    document.body.appendChild(m);
    var T=m.querySelector('#scT'),S=m.querySelector('#scS'),C=m.querySelector('#scC'),M=m.querySelector('#scM');
    m.querySelector('#scX').onclick=function(){m.classList.remove('on')};
    m.querySelector('#scP').onclick=function(){if(!T.value.trim()){M.textContent='اكتب النص الأول';return}renderA(C,T.value.trim(),S.value.trim()).then(function(){C.style.display='block'})};
    m.querySelector('#scG').onclick=function(){
      if(!T.value.trim()){M.textContent='اكتب النص الأول';return}
      renderA(C,T.value.trim(),S.value.trim()).then(function(){C.style.display='block';
      var url=C.toDataURL('image/png'),b64=url.split(',')[1];
      var SA=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.ShareApp;
      if(SA&&SA.shareImage){SA.shareImage({data:b64,title:'بطاقة'}).catch(function(){M.textContent='تعذرت المشاركة'});}
      else if(navigator.share&&C.toBlob){C.toBlob(function(bl){var f=new File([bl],'card.png',{type:'image/png'});try{navigator.share({files:[f]}).catch(function(){})}catch(e){M.textContent='المشاركة مش متاحة هنا'}})}
      else M.textContent='المشاركة مش متاحة هنا';});
    };
  };
  window.openShareCard=function(){build();var m=document.getElementById('scModal'),sel=(window.getSelection&&String(window.getSelection())||'').trim();if(sel)m.querySelector('#scT').value=sel;m.classList.add('on')};

  window.openShareCardWith=function(t,src){window.openShareCard();var m=document.getElementById('scModal');m.querySelector('#scT').value=t||'';m.querySelector('#scS').value=src||'';m.querySelector('#scC').style.display='none';};
  function mk(){var b=document.createElement('button');b.type='button';b.className='ws-sh';b.textContent='🖼️';b.setAttribute('aria-label','بطاقة مشاركة');b.style.cssText='background:none;border:1px solid #D8B96C55;border-radius:10px;color:#D8B96C;padding:2px 8px;margin:4px;font-size:15px;cursor:pointer';return b}
  function decorate(){
    var tb=document.querySelector('#screenCounter .counter-top-bar');
    if(tb&&!tb.querySelector('.ws-sh')){
      var rs=document.getElementById('resetCountBtn');
      var g=document.createElement('div');g.style.cssText='display:flex;align-items:center;gap:10px';
      var sb=document.createElement('button');sb.type='button';sb.className='action-icon-btn ws-sh';sb.textContent='🖼️';sb.setAttribute('aria-label','بطاقة مشاركة');sb.style.fontSize='18px';
      sb.onclick=function(e){e.stopPropagation();var t=document.getElementById('dhikrText');window.openShareCardWith(t?t.innerText.trim():'','')};
      if(rs){tb.insertBefore(g,rs);g.appendChild(rs);g.appendChild(sb)}else tb.appendChild(sb);
    }
    var ob=document.querySelector('.dhikr-text-box .ws-sh');if(ob)ob.remove();
    document.querySelectorAll('.dhikr-item').forEach(function(it){if(it.querySelector('.ws-sh'))return;var b=mk();b.onclick=function(e){e.stopPropagation();var x=it.querySelector('.dhikr-item-text');window.openShareCardWith(x?x.innerText.trim():'','')};it.appendChild(b)});
  }
  var _t;new MutationObserver(function(){clearTimeout(_t);_t=setTimeout(decorate,150)}).observe(document.body,{childList:true,subtree:true});
  setTimeout(decorate,600);
  function init(){
    apply();
    var stc=document.querySelector('#backupModal .st-card');if(!stc||document.getElementById('wsSec'))return;
    var sec=document.createElement('div');sec.className='st-sec';sec.id='wsSec';
    sec.innerHTML='<div class="st-h">العبادة والمشاركة</div><div class="st-group"><button id="focusBtn" type="button" class="st-row"></button><button id="cardBtn" type="button" class="st-row">🖼️ إنشاء بطاقة مشاركة (آية / ذكر / دعاء)</button></div><p class="st-p">وضع العبادة بيخفي العناصر الزيادة ويكبّر الخط ويوقف الحركة، والشاشة بتفضل مضاءة وقت القراءة والتسبيح.</p>';
    var secs=stc.querySelectorAll('.st-sec');stc.insertBefore(sec,secs[1]||secs[0]);
    var us=document.createElement('div');us.className='st-sec';us.id='updSec';us.innerHTML='<div class="st-h">التحديثات</div><div class="st-group"><div class="st-row st-static"><span>🔔 إشعار عند وجود تحديث جديد</span><span style="color:#D8B96C;font-weight:700">مفعّل دايمًا ✓</span></div></div><p class="st-p">بيفحص GitHub مرة كل يوم بالخلفية (ولو مفيش نت بيعيد بعد ساعة)، ومفيش أي بيانات بتتبعت.</p><p class="st-p" id="updLast"></p>';
    stc.insertBefore(us,sec.nextSibling);try{if(window.AU2&&AU2.getLast)document.getElementById('updLast').textContent='آخر فحص: '+AU2.getLast();}catch(e){}
    var ps=document.createElement('div');ps.className='st-sec';ps.id='adjSec';
    var names=['الفجر','الظهر','العصر','المغرب','العشاء'];var cur={};try{cur=JSON.parse(localStorage.getItem('sakina_adj_v1')||'{}')}catch(e){}
    var opts='';for(var k=-15;k<=15;k++)opts+='<option value="'+k+'">'+(k>0?'+':'')+k+' د</option>';
    ps.innerHTML='<div class="st-h">ضبط مواعيد الأذان بالدقايق</div><p class="st-p">لو أذان الجامع عندك بيختلف عن التطبيق، زوّد أو قلّل دقايق لكل صلاة. التنبيه والأذان والويدجت كلهم بيمشوا على الوقت المعدّل.</p><div class="st-group">'+names.map(function(n){return '<div class="st-row st-static"><span>'+n+'</span><select data-adj="'+n+'">'+opts+'</select></div>'}).join('')+'</div>';
    stc.insertBefore(ps,sec.nextSibling);
    ps.querySelectorAll('select').forEach(function(sl){sl.value=String(Number(cur[sl.dataset.adj])||0);sl.onchange=function(){var o={};ps.querySelectorAll('select').forEach(function(x){o[x.dataset.adj]=Number(x.value)||0});try{localStorage.setItem('sakina_adj_v1',JSON.stringify(o))}catch(e){}try{window.__recalcPrayer&&window.__recalcPrayer()}catch(e){}}});
    var fb=sec.querySelector('#focusBtn');
    function draw(){fb.textContent='🕊️ وضع العبادة: '+(isOn()?'مفعّل ✓':'متوقف')}
    fb.onclick=function(){try{localStorage.setItem(FK,isOn()?'0':'1')}catch(e){}apply();draw();try{if(isOn()&&window.prefs)window.prefs.awake=true}catch(e){}};
    sec.querySelector('#cardBtn').onclick=function(){document.getElementById('backupModal').classList.remove('show');window.openShareCard()};
    draw();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(init,300)});else setTimeout(init,300);
})();

/* settings accordion: collapsible, one open at a time */
(function(){
  var ICON={'عام':'⚙️','الصوت والتنبيهات':'🔔','العبادة والمشاركة':'🕌','ضبط مواعيد الأذان بالدقايق':'⏱️','عدم الإزعاج وقت الصلاة':'🔕','التحديثات':'🔄','بياناتك':'💾'};
  var ORDER=['عام','الصوت والتنبيهات','ضبط مواعيد الأذان بالدقايق','عدم الإزعاج وقت الصلاة','العبادة والمشاركة','التحديثات','بياناتك'];
  function acc(){
    var stc=document.querySelector('#backupModal .st-card');if(!stc)return;
    var secs=[].slice.call(stc.querySelectorAll(':scope > .st-sec'));
    secs.forEach(function(s){
      if(s.dataset.acc)return;var h=s.querySelector('.st-h');if(!h)return;
      s.dataset.acc='1';var t=h.textContent.trim();
      h.textContent=(ICON[t]||'•')+' '+t;
      h.style.cssText='cursor:pointer;font-size:14px;padding:12px 8px;display:flex;justify-content:space-between;align-items:center;margin:0';
      var ar=document.createElement('span');ar.textContent='‹';ar.style.cssText='transition:transform .2s;font-size:18px';h.appendChild(ar);
      var body=document.createElement('div');body.style.display='none';
      while(h.nextSibling)body.appendChild(h.nextSibling);
      s.appendChild(body);s.dataset.t=t;
      h.addEventListener('click',function(){
        var open=body.style.display==='none';
        stc.querySelectorAll(':scope > .st-sec').forEach(function(o){var b=o.lastChild,a=o.querySelector('.st-h span');if(b&&o.dataset.acc){b.style.display='none';if(a)a.style.transform='';}});
        if(open){body.style.display='block';ar.style.transform='rotate(-90deg)';}
      });
    });
    var anchor=stc.querySelector('.close-backup');
    ORDER.forEach(function(t){var s=stc.querySelector(':scope > .st-sec[data-t="'+t+'"]');if(s)stc.insertBefore(s,anchor);});
  }
  document.addEventListener('click',function(){setTimeout(acc,30);},true);
  setTimeout(acc,800);setTimeout(acc,2500);
})();
