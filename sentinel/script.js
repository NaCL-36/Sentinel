(function(){
 var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
 var V=$$('.view'),L=$$('#nav a'),root=document.documentElement,mq=matchMedia('(prefers-reduced-motion: reduce)');
 var savedMotion=localStorage.getItem('sentinelMotion'),motion=savedMotion===null||savedMotion==='on'?true:savedMotion==='system'?!mq.matches:false,chosen=savedMotion!==null&&savedMotion!=='system',fmt=function(n){return n.toLocaleString('en-US')};
 root.dataset.motion=motion?'on':'off';
 var TITLES={welcome:'Welcome',home:'Overview',problems:'Problems',dataset:'Dataset',live:'Live demo',pipeline:'How it works',model:'Model analysis',login:'Log in',settings:'Settings',privacy:'Privacy',help:'Help & support',admin:'Admin activity'};
 var NAMES={n:'Normal',g:'Generic',e:'Exploits',f:'Fuzzers',d:'DoS',r:'Reconnaissance',a:'Analysis',b:'Backdoor',s:'Shellcode',w:'Worms'};
 var CLASS_TO_KEY={};
 Object.keys(NAMES).forEach(function(k){CLASS_TO_KEY[NAMES[k].toLowerCase()]=k});
 var DATA=[['n',93000],['g',58871],['e',44525],['f',24246],['d',16353],['r',13987],['a',2677],['b',2329],['s',1511],['w',174]],TOT=257673;
 var AUDIT_KEY='sentinelActivityLog',previousRoute=null,auditPage=0;
 var AR={Welcome:'ترحيب',Overview:'نظرة عامة',Problems:'المشكلات',Dataset:'مجموعة البيانات','Live demo':'العرض المباشر',Model:'النموذج','How it works':'آلية العمل','Log in':'تسجيل الدخول','Admin activity':'نشاط الإدارة',Settings:'الإعدادات',Privacy:'الخصوصية','Help & support':'المساعدة والدعم','Log out':'تسجيل الخروج',
 'See the signal.':'اكتشف الإشارة.','Understand':'افهم','the threat.':'التهديد.','Explainable network security':'أمن شبكات قابل للتفسير','Meet Sentinel: a machine-learning network intrusion detection project built to classify traffic and show why a flow looks suspicious.':'تعرّف على Sentinel، مشروع لكشف التسلل إلى الشبكات باستخدام تعلّم الآلة، يصنّف حركة المرور ويوضح أسباب الاشتباه في التدفق.','Explore Sentinel':'استكشف Sentinel','Open live demo':'افتح العرض المباشر','binary accuracy':'دقة التصنيف الثنائي','traffic classes':'فئات حركة المرور','feature explanations':'تفسيرات السمات','FLOW':'تدفق','ANALYZED':'تم تحليله','MODEL':'النموذج','READY':'جاهز','EXPLAINABLE AI':'ذكاء اصطناعي قابل للتفسير','UNSW-NB15 · TUNED XGBOOST · SHAP':'UNSW-NB15 · XGBOOST مضبوط · SHAP','Scroll to explore':'مرر للاستكشاف','OBSERVE':'راقب','CLASSIFY':'صنّف','EXPLAIN':'فسّر','NETWORK SECURITY':'أمن الشبكات','SENTINEL · NETWORK INTRUSION DETECTION':'SENTINEL · كشف التسلل إلى الشبكات','Make network activity':'اجعل نشاط الشبكة','make sense.':'واضحًا.','Explore the dataset, inspect a sample flow, or see how Sentinel explains a prediction.':'استكشف مجموعة البيانات، وافحص تدفقًا تجريبيًا، أو تعرّف على كيفية تفسير Sentinel للنتيجة.','Back to welcome':'العودة إلى الترحيب','Explainable AI · UNSW-NB15':'ذكاء اصطناعي قابل للتفسير · UNSW-NB15','Research project interface':'واجهة مشروع بحثي',
 'Try the live demo':'جرّب العرض المباشر','Analyze a flow':'تحليل تدفق شبكي','Three problems every network faces':'ثلاث مشكلات تواجه كل شبكة','Common security challenges that motivate this project.':'تحديات أمنية شائعة ألهمت فكرة هذا المشروع.','Built on UNSW-NB15, a modern intrusion benchmark':'مبني على معيار UNSW-NB15 الحديث لكشف التسلل','Live detection demo':'عرض الكشف المباشر','Simulate live flows (API)':'محاكاة تدفقات مباشرة (API)','Generate one sample event':'إنشاء حدث عينة واحد','How Sentinel works':'كيف يعمل Sentinel','Run it locally':'تشغيله محليًا','Model analysis':'تحليل النموذج','Welcome back':'مرحبًا بعودتك','Continue to demo account':'متابعة إلى الحساب التجريبي','Personalize Sentinel on this device. Your preferences stay in this browser.':'خصّص Sentinel على هذا الجهاز. تُحفظ تفضيلاتك في هذا المتصفح.','Appearance':'المظهر','Language':'اللغة','Color theme':'نمط الألوان','Use system setting':'حسب إعداد الجهاز','Light':'فاتح','Dark':'داكن','Text size':'حجم النص','Default':'افتراضي','Large':'كبير','Largest':'أكبر','Increase contrast':'زيادة التباين','Accessibility & motion':'إمكانية الوصول والحركة','Enable decorative motion':'تشغيل الحركة التزيينية','Use system motion preference':'استخدام تفضيل النظام للحركة','Simulation':'المحاكاة','Generate events automatically':'إنشاء الأحداث تلقائيًا','Fast · 0.7 sec':'سريع · 0.7 ثانية','Normal · 1.4 sec':'عادي · 1.4 ثانية','Slow · 3 sec':'بطيء · 3 ثوانٍ','Visible table rows':'صفوف الجدول الظاهرة','Privacy on this device':'الخصوصية على هذا الجهاز','Sign out of demo account':'تسجيل الخروج من الحساب التجريبي','Advanced settings & tools':'إعدادات وأدوات متقدمة','Request timeout':'مهلة الطلب','Export visible events (CSV)':'تصدير الأحداث الظاهرة (CSV)','Reset simulation':'إعادة ضبط المحاكاة','Copy diagnostics':'نسخ معلومات التشخيص','Reset all settings':'إعادة ضبط كل الإعدادات','Privacy':'الخصوصية','Help & support':'المساعدة والدعم','Admin activity':'سجل نشاط الإدارة','Review activity recorded by this browser for this Sentinel site.':'راجع النشاط الذي سجله هذا المتصفح لموقع Sentinel.','Filter events':'تصفية الأحداث','All activity':'كل الأنشطة','Account':'الحساب','System':'النظام','Search log':'البحث في السجل','Search activity':'ابحث في الأنشطة','Export activity (CSV)':'تصدير السجل (CSV)','Clear activity log':'مسح سجل النشاط','Total events':'إجمالي الأحداث','Login events':'أحداث الدخول','Model requests':'طلبات النموذج',
 'Account menu':'قائمة الحساب','Navigation':'التنقل','Open navigation':'فتح التنقل','Close navigation':'إغلاق التنقل','Skip to content':'تخطي إلى المحتوى','Illustrative animation: packets approach a checkpoint; some are marked as suspicious':'رسم توضيحي لحزم بيانات تمر عبر نقطة فحص، ويُشار إلى بعضها كمشبوهة',
 'Teaching the model to recognize':'تدريب النموذج على تمييز','normal':'طبيعية','network traffic.':'حركة الشبكة',
 'Normal':'طبيعي','Generic':'عام (Generic)','Exploits':'استغلال ثغرات (Exploits)','Fuzzers':'Fuzzers','DoS':'حجب الخدمة (DoS)','Reconnaissance':'استطلاع (Reconnaissance)','Analysis':'تحليل (Analysis)','Backdoor':'باب خلفي (Backdoor)','Shellcode':'Shellcode','Worms':'ديدان الشبكة (Worms)',
 'Protocol':'البروتوكول','Service':'الخدمة','Classified as':'مصنف كـ','Predicted class:':'الفئة المتوقعة:','Confidence reported by the service:':'نسبة الثقة من النموذج:',
 'Internet':'الإنترنت','Server':'الخادم','Illustration only':'توضيح بصري','Sources & Dataset Details':'المصادر وتفاصيل مجموعة البيانات','records':'سجل',
 'Result from Sentinel API':'نتيجة واجهة Sentinel البرمجية','Analyze record':'تحليل السجل','Load Normal sample':'تعبئة عينة طبيعية','Load Attack sample':'تعبئة عينة هجوم',
 'Attack traffic detected':'تم اكتشاف حركة هجوم','Normal traffic':'حركة شبكة طبيعية','Top SHAP feature triggers':'أهم مؤشرات SHAP التفسيرية',
 'No activity matches this filter.':'لا يوجد نشاط يطابق هذه التصفية.','English':'الإنجليزية','العربية':'العربية'};
 AR['Sentinel detects suspicious network traffic and explains why each flow was flagged.']='يرصد Sentinel حركة الشبكة المشبوهة ويوضح سبب تصنيف كل تدفق.';
 function tx(s){return localStorage.getItem('sentinelLanguage')==='ar'?(AR[s]||s):s}
 function localizeText(scope){var ar=localStorage.getItem('sentinelLanguage')==='ar',w=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){if(n.__sentinelEnglish===undefined)n.__sentinelEnglish=n.nodeValue;var raw=n.__sentinelEnglish,trim=raw.trim(),translated=ar?(AR[trim]||trim):trim;if(translated!==trim||raw!==trim){var lead=raw.match(/^\s*/)[0],tail=raw.match(/\s*$/)[0];n.nodeValue=lead+translated+tail}}}
 function applyLanguage(){var ar=localStorage.getItem('sentinelLanguage')==='ar';document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';localizeText(document.body);$('#cur').textContent=tx(TITLES[cur()]);$$('[aria-label]').forEach(function(el){if(!el.dataset.labelEn)el.dataset.labelEn=el.getAttribute('aria-label');el.setAttribute('aria-label',tx(el.dataset.labelEn))});$('#auditSearch').placeholder=tx('Search activity');document.title='Sentinel | '+tx(TITLES[cur()])}
 function readAudit(){try{var a=JSON.parse(localStorage.getItem(AUDIT_KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
 function audit(category,action,details){var a=readAudit();a.push({time:new Date().toISOString(),category:category,action:action,details:details||''});if(a.length>500)a=a.slice(a.length-500);localStorage.setItem(AUDIT_KEY,JSON.stringify(a));if(typeof renderAdmin==='function'&&(location.hash==='#admin'||cur()==='admin'))renderAdmin()}
 function renderAdmin(){var body=$('#auditRows');if(!body)return;var all=readAudit(),cat=$('#auditFilter').value,q=$('#auditSearch').value.trim().toLowerCase();
  $('#auditTotal').textContent=all.length;$('#auditLogins').textContent=all.filter(function(x){return x.category==='account'&&(x.action.indexOf('login')>-1||x.action.indexOf('logout')>-1)}).length;$('#auditModels').textContent=all.filter(function(x){return x.category==='model'&&x.action==='Analysis requested'}).length;
  body.textContent='';var shown=all.slice().reverse().filter(function(x){return(cat==='all'||x.category===cat)&&(!q||(x.action+' '+x.details+' '+x.category).toLowerCase().indexOf(q)>-1)}),size=Number($('#auditPageSize').value||25),pages=Math.max(1,Math.ceil(shown.length/size));auditPage=Math.min(auditPage,pages-1);var start=auditPage*size,part=shown.slice(start,start+size);
  part.forEach(function(x){var tr=document.createElement('tr'),d=new Date(x.time),vals=[isNaN(d.getTime())?x.time:d.toLocaleString(),x.category,x.action,x.details];vals.forEach(function(v){var td=document.createElement('td');td.textContent=v;tr.appendChild(td)});body.appendChild(tr)});
  $('#auditEmpty').hidden=shown.length>0;$('#auditPageLabel').textContent=shown.length?(localStorage.getItem('sentinelLanguage')==='ar'?'من ':'')+(start+1)+'–'+Math.min(start+size,shown.length)+(localStorage.getItem('sentinelLanguage')==='ar'?' من أصل ':' / ')+shown.length:'0 / 0';$('#auditPrev').disabled=auditPage===0;$('#auditNext').disabled=auditPage>=pages-1;applyLanguage();
 }
 function cur(){var v=document.querySelector('.view.current-view');return v?v.id:'welcome'}
 function setCurrentView(id){var view=document.getElementById(id);if(!view||view.hidden)return;var old=cur();
  root.dataset.activeView=id;
  V.forEach(function(v){v.classList.toggle('current-view',v===view)});
  L.forEach(function(a){var on=a.getAttribute('href')==='#'+id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  requestAnimationFrame(function(){moveSlide($('#nav a.on'))});
  $('#cur').textContent=tx(TITLES[id]||'Welcome');document.title='Sentinel | '+tx(TITLES[id]||'Welcome');if(old!==id)play(id)
 }
 /* motion control: follows the system preference unless the user chooses */
 function paintMt(){var s=$('#state');if(s)s.textContent=tx(demoAuto?'Auto sample events enabled.':'Automatic sample generation is paused.');var mp=$('#motionPref');if(mp)mp.textContent=tx(mq.matches?'Your system requests reduced motion.':'Your system allows motion.')}
 function setMotion(on,explicit){motion=on;root.dataset.motion=motion?'on':'off';if(explicit){chosen=true;savedMotion=motion?'on':'off';localStorage.setItem('sentinelMotion',savedMotion)}paintMt();play(cur());syncRevealMotion()}
 if(mq.addEventListener)mq.addEventListener('change',function(){if(!chosen){setMotion(!mq.matches,false);if(motionToggle)motionToggle.checked=motion}});
 /* dataset donut and legend (UNSW-NB15 10 classes, 257,673 total records) */
 var rings=$('#rings'),acc=0;
 DATA.forEach(function(d){var p=d[1]/TOT*100,c=document.createElementNS('http://www.w3.org/2000/svg','circle');
  c.setAttribute('cx',60);c.setAttribute('cy',60);c.setAttribute('r',46);c.setAttribute('pathLength',100);c.style.stroke='var(--c'+d[0]+')';
  c.style.strokeDasharray='0 100';c.style.strokeDashoffset=-acc;c.dataset.p=p;acc+=p;rings.appendChild(c);
  $('#leg').insertAdjacentHTML('beforeend','<li><i style="background:var(--c'+d[0]+')"></i><span>'+NAMES[d[0]]+'</span><b>'+fmt(d[1])+' · '+p.toFixed(1)+'%</b></li>')});
 var pt;
 function play(id){
  clearTimeout(play.d);
  var ds=function(){$$('#rings circle').forEach(function(c){c.style.strokeDasharray=Math.max(c.dataset.p-.35,.25)+' 100'})};
  if(id=='dataset'){if(motion)play.d=setTimeout(ds,150);else ds()}else $$('#rings circle').forEach(function(c){c.style.strokeDasharray='0 100'});
  if(id=='home'){$$('[data-c]').forEach(function(e){var T=+e.dataset.c,dec=Number(e.dataset.dec||0),suf=e.dataset.suffix||'',t0=performance.now();
   var showVal=function(v){return(dec?v.toFixed(dec):fmt(Math.round(v)))+suf};
   if(!motion){e.textContent=showVal(T);return}
   (function f(t){var k=Math.min(1,(t-t0)/1400);e.textContent=showVal(T*(1-Math.pow(1-k,3)));if(k<1&&motion)requestAnimationFrame(f);else if(!motion)e.textContent=showVal(T)})(t0)})}
  clearInterval(pt);var s=$$('.step'),i=0;
  if(id=='pipeline'&&motion){pt=setInterval(function(){s.forEach(function(e,j){e.classList.toggle('hot',j==i)});i=(i+1)%s.length},1000)}else s.forEach(function(e){e.classList.remove('hot')});
 }
 /* Slide Tabs navigation: a shared pill follows hover, focus, and current view. */
 var nav=$('#nav'),slide=document.createElement('span');slide.className='nav-slide';slide.setAttribute('aria-hidden','true');nav.prepend(slide);
 function moveSlide(a){if(!a){slide.classList.remove('ready');return;}var nr=nav.getBoundingClientRect(),ar=a.getBoundingClientRect();slide.style.setProperty('--slide-x',(ar.left-nr.left+nav.scrollLeft)+'px');slide.style.setProperty('--slide-w',ar.width+'px');slide.classList.add('ready')}
 L.forEach(function(a){a.addEventListener('pointerenter',function(){moveSlide(a)});a.addEventListener('focus',function(){moveSlide(a)});a.addEventListener('click',function(){moveSlide(a)})});
 nav.addEventListener('pointerleave',function(){moveSlide(nav.querySelector('a.on'))});nav.addEventListener('focusout',function(){requestAnimationFrame(function(){if(!nav.contains(document.activeElement))moveSlide(nav.querySelector('a.on'))})});
 nav.addEventListener('scroll',function(){moveSlide(nav.querySelector('a.on'))},{passive:true});addEventListener('resize',function(){moveSlide(nav.querySelector('a.on'))});
 function setIsl(){var open=true;$('#island').classList.add('open');$('#tg').setAttribute('aria-expanded','true');$('#menu').inert=false}
 setIsl();var first=true;$('#tg').hidden=true;
 document.addEventListener('click',function(e){if(!$('#island').contains(e.target))setIsl()});
 /* router */
 function go(){var h=(location.hash||'#welcome').slice(1),nx=document.getElementById(h);if(h==='admin'&&!sessionStorage.getItem('sentinelDemoUser')){h='login';nx=$('#login');history.replaceState(null,'','#login')}if(!nx||!nx.classList.contains('view')||nx.hidden){nx=$('#welcome');h='welcome'}
  var changed=cur()!==h;V.forEach(function(v){v.classList.toggle('on',v===nx)});setCurrentView(h);
  setIsl(false);closeAccountMenu();if(previousRoute!==h){audit('system','Page opened',TITLES[h]);previousRoute=h}
  if(changed){var is=$('#island');is.classList.remove('ping');void is.offsetWidth;if(motion)is.classList.add('ping')}
  var top=h==='welcome'?0:Math.max(0,nx.getBoundingClientRect().top+window.scrollY-92);
  window.scrollTo({top:top,behavior:first||!motion?'auto':'smooth'});if(!first)nx.focus({preventScroll:true});first=false}
 document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a)return;var id=a.hash.slice(1),dest=document.getElementById(id);if(!dest||!dest.classList.contains('view')||dest.hidden)return;e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);go()});
 /* local demo account menu; no password is stored or sent */
 var accountMenu=$('#accountMenu'),profileButton=$('#profileButton'),loginLink=$('#loginLink');
 function closeAccountMenu(){if(!accountMenu)return;accountMenu.classList.remove('open');accountMenu.setAttribute('aria-hidden','true');accountMenu.inert=true;profileButton.setAttribute('aria-expanded','false')}
 function renderAccount(){var signed=!!sessionStorage.getItem('sentinelDemoUser'),admin=$('#admin');loginLink.hidden=signed;profileButton.hidden=!signed;$('#adminMenuLink').hidden=!signed;admin.hidden=!signed}
 profileButton.addEventListener('click',function(){var open=!accountMenu.classList.contains('open');if(open){accountMenu.classList.add('open');accountMenu.setAttribute('aria-hidden','false');accountMenu.inert=false;audit('account','Account menu opened')}else closeAccountMenu();profileButton.setAttribute('aria-expanded',String(open))});
 document.addEventListener('click',function(e){if(!$('#account').contains(e.target))closeAccountMenu()});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&accountMenu.classList.contains('open')){closeAccountMenu();profileButton.focus()}});
 $('#demoLogin').addEventListener('click',function(){sessionStorage.setItem('sentinelDemoUser','demo');audit('account','Demo login completed');$('#loginStatus').textContent=tx('Demo session started. Account authentication is not connected.');renderAccount();location.hash='#home'});
 $('#logoutButton').addEventListener('click',function(){audit('account','Demo logout');sessionStorage.removeItem('sentinelDemoUser');renderAccount();closeAccountMenu();location.hash='#home'});
 var themeSelect=$('#themeSelect'),savedTheme=localStorage.getItem('sentinelTheme')||'system',fontScale=$('#fontScale'),highContrast=$('#highContrast'),motionToggle=$('#motionToggle'),autoToggle=$('#autoDemo'),speedSelect=$('#demoSpeed'),rowsSelect=$('#rowCount'),timeoutSelect=$('#apiTimeout'),languageSelect=$('#languageSelect');
 languageSelect.value=localStorage.getItem('sentinelLanguage')||'en';applyLanguage();languageSelect.addEventListener('change',function(){localStorage.setItem('sentinelLanguage',languageSelect.value);applyLanguage();audit('settings','Language changed',languageSelect.value==='ar'?'Arabic':'English')});
 function setTheme(v){if(v==='system')root.removeAttribute('data-theme');else root.setAttribute('data-theme',v);localStorage.setItem('sentinelTheme',v)}
 themeSelect.value=savedTheme;setTheme(savedTheme);themeSelect.addEventListener('change',function(){setTheme(themeSelect.value);audit('settings','Color theme changed',themeSelect.value)});
 fontScale.value=localStorage.getItem('sentinelFontScale')||'normal';root.dataset.fontScale=fontScale.value;fontScale.addEventListener('change',function(){root.dataset.fontScale=fontScale.value;localStorage.setItem('sentinelFontScale',fontScale.value);audit('settings','Text size changed',fontScale.value)});
 highContrast.checked=localStorage.getItem('sentinelContrast')==='on';if(highContrast.checked)root.dataset.contrast='high';highContrast.addEventListener('change',function(){if(highContrast.checked)root.dataset.contrast='high';else root.removeAttribute('data-contrast');localStorage.setItem('sentinelContrast',highContrast.checked?'on':'off');audit('settings','Contrast preference changed',highContrast.checked?'High contrast':'Standard contrast')});
 motionToggle.checked=motion;motionToggle.addEventListener('change',function(){setMotion(motionToggle.checked,true);audit('settings','Motion preference changed',motion?'Enabled':'Disabled')});
 $('#systemMotion').addEventListener('click',function(){savedMotion='system';localStorage.setItem('sentinelMotion','system');chosen=false;setMotion(!mq.matches,false);motionToggle.checked=motion;paintMt();audit('settings','Motion preference reset','Following system preference')});
 var demoAuto=localStorage.getItem('sentinelAutoDemo')!=='off';autoToggle.checked=demoAuto;
 speedSelect.value=localStorage.getItem('sentinelDemoSpeed')||'1400';rowsSelect.value=localStorage.getItem('sentinelRowCount')||'7';timeoutSelect.value=localStorage.getItem('sentinelApiTimeout')||'15000';
 autoToggle.addEventListener('change',function(){demoAuto=autoToggle.checked;localStorage.setItem('sentinelAutoDemo',demoAuto?'on':'off');paintMt();audit('settings','Automatic simulation changed',demoAuto?'Enabled':'Paused')});
 speedSelect.addEventListener('change',function(){localStorage.setItem('sentinelDemoSpeed',speedSelect.value);startDemoTimer();audit('settings','Simulation interval changed',speedSelect.options[speedSelect.selectedIndex].text)});
 rowsSelect.addEventListener('change',function(){localStorage.setItem('sentinelRowCount',rowsSelect.value);trimRows();audit('settings','Visible row count changed',rowsSelect.value)});
 timeoutSelect.addEventListener('change',function(){localStorage.setItem('sentinelApiTimeout',timeoutSelect.value);audit('settings','Model request timeout changed',timeoutSelect.value+' ms')});
 $('#clearDemoSession').addEventListener('click',function(){audit('account','Demo logout','Signed out from settings');sessionStorage.removeItem('sentinelDemoUser');renderAccount();$('#settingsStatus').textContent='Demo account session signed out.'});
 $('#resetDemo').addEventListener('click',function(){recent=[];lastK='n';tb.textContent='';$('#lvl').textContent='0%';$$('.bars .v').forEach(function(e){e.textContent='0'});$$('.bars .b i').forEach(function(e){e.style.width='0%'});for(var i=0;i<6;i++)one(false);audit('simulation','Simulation reset','Generated six new UNSW-NB15 sample events');$('#settingsStatus').textContent='Simulation reset with six new sample events.'});
 $('#exportDemo').addEventListener('click',function(){var lines=[['Protocol','Service','State / Dst bytes','Src bytes','Classification','Why / SHAP triggers']];$$('#rows tr').forEach(function(r){lines.push([].slice.call(r.cells).map(function(c){return c.innerText}) )});
  var csv=lines.map(function(row){return row.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n'),url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='sentinel-unsw-nb15-events.csv';a.click();setTimeout(function(){URL.revokeObjectURL(url)},1000);audit('simulation','Simulation events exported','Visible rows saved as CSV');$('#settingsStatus').textContent='Visible simulation rows exported as CSV.'});
 $('#copyDiagnostics').addEventListener('click',function(){var CFG=window.SENTINEL_CONFIG||{},hasApi=(CFG.API_URL!==null&&CFG.API_URL!==undefined),s=['Sentinel diagnostics','Page: '+location.href.split('#')[0],'Theme: '+(localStorage.getItem('sentinelTheme')||'system'),'Reduced motion preference: '+mq.matches,'Motion enabled: '+motion,'Simulation auto-run: '+demoAuto,'Model API configured: '+hasApi,'Predict path: '+(CFG.PREDICT_PATH||'/api/predict')].join('\n');
  if(!navigator.clipboard||!navigator.clipboard.writeText){$('#settingsStatus').textContent='Clipboard access is unavailable in this browser.';return}
  navigator.clipboard.writeText(s).then(function(){audit('system','Diagnostics copied','Privacy-safe browser and configuration summary');$('#settingsStatus').textContent='Privacy-safe diagnostics copied. No inputs or credentials are included.'}).catch(function(){$('#settingsStatus').textContent='Clipboard access is unavailable in this browser.'})});
 $('#resetSettings').addEventListener('click',function(){if(!confirm('Reset Sentinel preferences on this browser?'))return;audit('settings','All local preferences reset');['sentinelTheme','sentinelFontScale','sentinelContrast','sentinelMotion','sentinelAutoDemo','sentinelDemoSpeed','sentinelRowCount','sentinelApiTimeout','sentinelLanguage'].forEach(function(k){localStorage.removeItem(k)});location.reload()});
 function trimRows(){var n=Number(localStorage.getItem('sentinelRowCount')||7);while(tb.children.length>n)tb.lastChild.remove()}
 $('#auditFilter').addEventListener('change',function(){auditPage=0;renderAdmin()});$('#auditSearch').addEventListener('input',function(){auditPage=0;renderAdmin()});$('#auditPageSize').addEventListener('change',function(){auditPage=0;renderAdmin()});
 $('#auditPrev').addEventListener('click',function(){auditPage=Math.max(0,auditPage-1);renderAdmin()});$('#auditNext').addEventListener('click',function(){auditPage++;renderAdmin()});
 $('#exportAudit').addEventListener('click',function(){var a=readAudit(),rows=[['Time (UTC)','Category','Action','Details']].concat(a.map(function(x){return[x.time,x.category,x.action,x.details]})),csv=rows.map(function(row){return row.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n'),url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='sentinel-local-activity.csv';link.click();setTimeout(function(){URL.revokeObjectURL(url)},1000);audit('system','Activity log exported','Local activity saved as CSV');$('#auditStatus').textContent='Activity log exported as CSV.'});
 $('#clearAudit').addEventListener('click',function(){if(!confirm('Clear this browser’s local activity log?'))return;localStorage.removeItem(AUDIT_KEY);audit('system','Activity log cleared','Previous local entries were removed');$('#auditStatus').textContent='Previous activity cleared. This action is recorded as the first new event.'});
 renderAccount();
 renderAdmin();
 /* Reveal the stacked sections as the visitor scrolls and sync the compact
    navigation with the section in the reading area. */
 var revealSections=V.filter(function(v){return v.id!=='welcome'});
 var revealFrame=0;
 function revealScrollSections(){
  if(!motion||revealFrame)return;
  revealFrame=requestAnimationFrame(function(){
   revealFrame=0;var edge=innerHeight*.92;
   revealSections.forEach(function(v){if(!v.classList.contains('section-entered')&&v.getBoundingClientRect().top<=edge)v.classList.add('section-entered')});
  });
 }
 function syncRevealMotion(){root.classList.toggle('section-scroll-ready',motion);if(motion)revealScrollSections();updateCardDeal()}
 addEventListener('scroll',revealScrollSections,{passive:true});addEventListener('resize',revealScrollSections,{passive:true});
 syncRevealMotion();
 var scrollFrame=0;
 function syncScrollSection(){if(scrollFrame)return;scrollFrame=requestAnimationFrame(function(){scrollFrame=0;var aim=innerHeight*.42,chosenView=null,best=Infinity;
   V.forEach(function(v){if(v.hidden)return;var r=v.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight)return;var distance=aim<r.top?r.top-aim:aim>r.bottom?aim-r.bottom:0;if(distance<best){best=distance;chosenView=v}});
   if(chosenView){setCurrentView(chosenView.id);if(location.hash!=='#'+chosenView.id)history.replaceState(null,'','#'+chosenView.id)}
  })}
 addEventListener('scroll',syncScrollSection,{passive:true});addEventListener('resize',syncScrollSection,{passive:true});
 /* Restore the original 21st.dev Card Deal motion: cards curl into view in
    sequence while the warm backlight grows with scroll progress. */
 function updateCardDeal(){
  var section=$('#home');if(!section)return;
  var rect=section.getBoundingClientRect(),range=Math.max(1,rect.height-innerHeight);
  var progress=Math.max(0,Math.min(1,-rect.top/range));
  var dealMotionOff=!motion||root.dataset.motion==='off';
  root.style.setProperty('--deal-form',progress.toFixed(3));
  var cards=$$('.deal-card');
  cards.forEach(function(card,index){var dealt=Math.max(0,Math.min(1,(progress-index*.13)/.22));card.style.setProperty('--deal-progress',dealt.toFixed(3));card.style.pointerEvents=dealMotionOff||dealt>.985?'auto':'none'});
  var welcome=$('#welcome');if(welcome){var away=Math.max(0,Math.min(1,scrollY/Math.max(1,innerHeight*.78)));root.style.setProperty('--welcome-away',away.toFixed(3))}
 }
 root.classList.add('card-deal-ready');
 addEventListener('scroll',updateCardDeal,{passive:true});addEventListener('resize',updateCardDeal);updateCardDeal();
 /* hero illustration */
 var cv=$('#gate'),x=cv&&cv.getContext('2d'),W,H,pk=[],fx=[],last=0,css=getComputedStyle(root);
 if(cv&&x){
 function rs(){var r=cv.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)}
 if(cv)addEventListener('resize',rs);
 function col(n){return css.getPropertyValue(n).trim()}
 function frame(t){requestAnimationFrame(frame);if(!cv.offsetWidth)return;if(!W||Math.abs(W-cv.getBoundingClientRect().width)>1)rs();css=getComputedStyle(root);
  x.clearRect(0,0,W,H);var gx=W/2,atk=col('--atk'),ok=col('--ok'),br=col('--br'),line=col('--line');
  x.strokeStyle=line;x.lineWidth=1;for(var i=0;i<W;i+=36){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}for(var j=0;j<H;j+=36){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
  var g=x.createLinearGradient(gx-34,0,gx+34,0);g.addColorStop(0,'transparent');g.addColorStop(.5,br+'55');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(gx-34,0,68,H);
  x.strokeStyle=br;x.lineWidth=3;x.beginPath();x.moveTo(gx,0);x.lineTo(gx,H);x.stroke();
  if(!motion){pk=[];fx=[];return}
  var sy=(t/18)%H;x.fillStyle=br+'33';x.fillRect(gx-34,sy,68,3);
  if(t-last>240){pk.push({x:-8,y:26+Math.random()*(H-52),v:1.3+Math.random()*1.5,a:Math.random()<.24});last=t}
  for(var k=pk.length-1;k>=0;k--){var p=pk[k];p.x+=p.v;
   if(p.a&&p.x>=gx-4){for(var n=0;n<12;n++)fx.push({x:gx,y:p.y,vx:(Math.random()-.8)*3.5,vy:(Math.random()-.5)*3.5,l:1});pk.splice(k,1);continue}
   if(p.x>W+8){pk.splice(k,1);continue}
   x.fillStyle=p.a?atk:ok;x.beginPath();if(p.a)x.rect(p.x-4,p.y-4,8,8);else x.arc(p.x,p.y,3.5,0,6.3);x.fill()}
  for(var q=fx.length-1;q>=0;q--){var f=fx[q];f.x+=f.vx;f.y+=f.vy;f.l-=.03;if(f.l<=0){fx.splice(q,1);continue}x.globalAlpha=f.l;x.fillStyle=atk;x.fillRect(f.x,f.y,3,3);x.globalAlpha=1}}
 requestAnimationFrame(frame);
 }
 /* UNSW-NB15 live simulation + illustrative fallback */
 var tb=$('#rows'),bars=$('#bars'),recent=[],lastK='n',demoTimer;
 function pick(a){return a[Math.floor(Math.random()*a.length)]}
 function ri(a,b){return Math.floor(a+Math.random()*(b-a))}
 function gen(){var r=Math.random(),k=r<.36?'n':r<.59?'g':r<.76?'e':r<.86?'f':r<.92?'d':r<.96?'r':r<.975?'a':r<.985?'b':r<.995?'s':'w',e;
  if(k=='n')e=[pick(['tcp','udp']),pick(['http','dns','smtp','unknown']),pick(['FIN','CON']),ri(180,3600),'Balanced byte ratio and expected TTL baseline'];
  else if(k=='g')e=['udp','dns','INT',ri(96,240),'High-rate DNS UDP burst (service_dns, INT state)'];
  else if(k=='e')e=['tcp',pick(['http','smtp','ftp']),'FIN',ri(600,2600),'Asymmetric payload and anomalous TTL difference (ttl_diff)'];
  else if(k=='f')e=['tcp',pick(['http','ftp','unknown']),pick(['FIN','RST']),ri(120,1800),'Malformed payload length variance across short flows'];
  else if(k=='d')e=[pick(['tcp','ospf']),pick(['http','unknown']),'INT',ri(0,512),'High packet rate with zero destination reply bytes'];
  else if(k=='r')e=[pick(['tcp','udp']),pick(['http','dns','unknown']),'INT',ri(48,260),'Sequential port/service probing with minimal byte transfer'];
  else if(k=='a')e=['tcp','http','FIN',ri(200,900),'Repeated HTTP header inspection with unusual TTL ratio'];
  else if(k=='b')e=['tcp',pick(['ssh','ftp','unknown']),'FIN',ri(140,850),'Persistent covert channel signature on uncommon port'];
  else if(k=='s')e=['udp','unknown','INT',ri(64,320),'Compact payload matching executable shellcode pattern'];
  else e=['tcp','http','FIN',ri(300,1400),'Self-replicating outbound HTTP connection burst'];
  return {k:k,pr:e[0],sv:e[1],fl:e[2],by:e[3],why:e[4]}}
 Object.keys(NAMES).forEach(function(k){bars.insertAdjacentHTML('beforeend','<div><span class="k"><i style="background:var(--c'+k+')"></i>'+NAMES[k]+'</span><span class="b" aria-hidden="true"><i style="background:var(--c'+k+')"></i></span><span class="v">0</span></div>')});localizeText(bars);
 function td(t,c){var d=document.createElement('td');if(c)d.className=c;d.textContent=t;return d}
 function announce(m){$('#sr').textContent=m}
 function nonNormal(){return recent.filter(function(z){return z!='n'}).length}
 function formatShap(reasons){if(!reasons||typeof reasons!=='object')return '';var keys=Object.keys(reasons);if(!keys.length)return '';return keys.map(function(k){var v=Number(reasons[k]);return k+' ('+(v>=0?'+':'')+v.toFixed(2)+')'}).join(', ')}
 function pushFlowRow(g){var tr=document.createElement('tr');tr.className='new';lastK=g.k;
  tr.appendChild(td(g.pr));tr.appendChild(td(g.sv));tr.appendChild(td(g.fl));tr.appendChild(td(fmt(g.by)));
  var t5=document.createElement('td'),sp=document.createElement('span');sp.className='tag '+g.k;sp.textContent=g.k=='n'?tx('Normal'):tx('Classified as')+' '+tx(NAMES[g.k]);t5.appendChild(sp);tr.appendChild(t5);tr.appendChild(td(g.why,'why'));
  tb.insertBefore(tr,tb.firstChild);trimRows();localizeText(tr);
  recent.push(g.k);if(recent.length>30)recent.shift();
  $('#lvl').textContent=Math.round(nonNormal()/recent.length*100)+'%';
  [].forEach.call(bars.children,function(d,i){var k=Object.keys(NAMES)[i],n=recent.filter(function(z){return z==k}).length;d.querySelector('.b i').style.width=(n/recent.length*100)+'%';d.querySelector('.v').textContent=n})}
 function one(manual){var g=gen();pushFlowRow(g);
  audit('simulation','Simulated event generated',NAMES[g.k]+(manual?' · manual sample':' · automatic sample'));
  if(manual)announce('Generated one UNSW-NB15 sample event, classified as '+NAMES[g.k]+'.')}
 $('#step').addEventListener('click',function(){one(true)});
 for(var i=0;i<6;i++)one(false);
 function startDemoTimer(){clearInterval(demoTimer);demoTimer=setInterval(function(){if(demoAuto&&cur()=='live'&&!document.hidden)one(false)},Number(localStorage.getItem('sentinelDemoSpeed')||1400))}
 startDemoTimer();
 setInterval(function(){if(demoAuto&&cur()=='live'&&!document.hidden)announce('Live view update: '+nonNormal()+' of the last '+recent.length+' events are attacks. Latest class: '+NAMES[lastK]+'.')},8000);
 /* real model analysis & live simulation: calls FastAPI backend */
 var CFG=window.SENTINEL_CONFIG||{},F=CFG.FEATURES||[],busy=false,simBusy=false,mst=$('#mstatus'),mbtn=$('#msend'),mf=$('#mfields'),simBtn=$('#simApi'),simStatus=$('#simStatus');
 var hasApiConfig=(CFG.API_URL!==null&&CFG.API_URL!==undefined);
 $('#apiState').textContent=hasApiConfig?'Configured ('+(CFG.API_URL||'same-origin')+')':'Not configured';
 function apiUrl(){return hasApiConfig?String(CFG.API_URL).replace(/\/+$/,'')+(CFG.PREDICT_PATH||'/api/predict'):''}
 function simUrl(){return hasApiConfig?String(CFG.API_URL).replace(/\/+$/,'')+(CFG.SIMULATE_PATH||'/api/simulate'):''}
 function mState(k,t){mst.className='note '+k;mst.textContent=tx(t)}
 if(simBtn){
  simBtn.addEventListener('click',function(){var u=simUrl();if(simBusy||!u)return;
   simBusy=true;simBtn.disabled=true;if(simStatus)simStatus.textContent='Streaming UNSW-NB15 flows from /api/simulate…';
   var ac=new AbortController(),to=setTimeout(function(){ac.abort()},Number(localStorage.getItem('sentinelApiTimeout')||CFG.TIMEOUT_MS||15000));
   fetch(u+'?count=10',{method:'GET',headers:{Accept:'application/json'},signal:ac.signal,credentials:'omit'})
    .then(function(res){return res.json().catch(function(){return {}}).then(function(data){if(!res.ok)throw new Error('Simulation API failed');return data})})
    .then(function(data){
     var flows=Array.isArray(data.flows)?data.flows:[];
     if(!flows.length)throw new Error('No flows returned');
     flows.forEach(function(fl){
      var pred=String(fl.prediction||fl.label||'Normal').trim();
      var k=CLASS_TO_KEY[pred.toLowerCase()]||(fl.is_attack?'e':'n');
      var shapStr=formatShap(fl.shap_reasons);
      var confTxt=(typeof fl.confidence==='number')?('Conf: '+fl.confidence.toFixed(1)+'%'):'';
      var whyParts=[];
      if(confTxt)whyParts.push(confTxt);
      if(shapStr)whyParts.push('SHAP: '+shapStr);
      else if(!fl.is_attack)whyParts.push('Normal baseline verified by Tuned XGBoost');
      pushFlowRow({k:k,pr:fl.protocol||'tcp',sv:(fl.service==='-'||!fl.service)?'unknown':fl.service,fl:fmt(Number(fl.dst_bytes||0))+' B dst',by:Number(fl.src_bytes||0),why:whyParts.join(' · ')});
     });
     if(simStatus)simStatus.textContent='Loaded '+flows.length+' live UNSW-NB15 predictions from Tuned XGBoost + SHAP.';
     audit('model','Live simulation completed',flows.length+' UNSW-NB15 flows classified via /api/simulate');
    })
    .catch(function(){if(simStatus)simStatus.textContent='Could not reach /api/simulate. Start FastAPI with uvicorn or use local sample events.';audit('model','Live simulation failed','Could not reach /api/simulate')})
    .finally(function(){clearTimeout(to);simBusy=false;simBtn.disabled=false});
  });
 }
 F.forEach(function(f,i){var id='mf'+i,l=document.createElement('label');l.htmlFor=id;l.appendChild(document.createTextNode((f.label||f.name)+(f.required?' (required)':'')));
  var el;if(f.type=='select'){el=document.createElement('select');var o0=document.createElement('option');o0.value='';o0.textContent='Select…';el.appendChild(o0);(f.options||[]).forEach(function(v){var o=document.createElement('option');o.value=v;o.textContent=v;el.appendChild(o)})}
  else{el=document.createElement('input');el.type=f.type=='number'?'number':'text';if(f.type=='number'){if(f.min!=null)el.min=f.min;if(f.max!=null)el.max=f.max;el.step=f.step!=null?f.step:'any'}}
  el.id=id;el.name=f.name;if(f.required)el.required=true;l.appendChild(el);if(f.hint){var s=document.createElement('small');s.textContent=f.hint;l.appendChild(s)}mf.appendChild(l)});
 var FALLBACK_NORMAL={proto:'udp',service:'dns',state:'CON',dur:0.0011,sbytes:146,dbytes:178,spkts:2,dpkts:2,sttl:31,dttl:29,rate:2727.3,sload:530909.1,dload:647272.7,smean:73,dmean:89,ct_state_ttl:0,ct_srv_dst:2};
 var FALLBACK_ATTACK={proto:'tcp',service:'http',state:'FIN',dur:0.51,sbytes:860,dbytes:26136,spkts:12,dpkts:26,sttl:62,dttl:252,rate:73.1,sload:12368.6,dload:394196.1,smean:72,dmean:1005,ct_state_ttl:1,ct_srv_dst:4};

 function fillAndAnalyze(sample){
  F.forEach(function(f,i){
   var el=$('#mf'+i);
   if(!el)return;
   var val=sample[f.name]!==undefined?sample[f.name]:(f.type==='select'?(f.options[0]||''):0);
   el.value=String(val);
   el.removeAttribute('aria-invalid');
  });
  if(mbtn&&!mbtn.disabled){mbtn.click()}
 }

 function loadPresetAndRun(mode,fallbackObj){
  var u=simUrl();
  if(!u){fillAndAnalyze(fallbackObj);return}
  mState('busy','Loading real '+mode+' flow & running analysis…');
  fetch(u+'?count=1&mode='+mode,{method:'GET',headers:{Accept:'application/json'},credentials:'omit'})
   .then(function(r){return r.ok?r.json():null})
   .then(function(data){
    var flow=(data&&Array.isArray(data.flows)&&data.flows[0])?data.flows[0]:null;
    if(flow&&flow.raw){fillAndAnalyze(flow.raw)}
    else{fillAndAnalyze(fallbackObj)}
   })
   .catch(function(){fillAndAnalyze(fallbackObj)});
 }

 if($('#mfillNormal'))$('#mfillNormal').addEventListener('click',function(){loadPresetAndRun('normal',FALLBACK_NORMAL)});
 if($('#mfillAttack'))$('#mfillAttack').addEventListener('click',function(){loadPresetAndRun('attack',FALLBACK_ATTACK)});
 function mReady(){var u=apiUrl(),why=[];if(!F.length)why.push('The model’s input schema has not been provided yet. Add its features to FEATURES in config.js.');if(!u)why.push('The model service is not connected yet. Set API_URL in config.js once a backend is running.');
  if(why.length){mState('warn','Analysis is disabled. '+why.join(' '));mbtn.disabled=true}else{mState('ready','Ready. Fill in the UNSW-NB15 flow fields (or load a sample) and select Analyze record.');mbtn.disabled=false}}
 function mRead(){var d={},bad=null,i;for(i=0;i<F.length;i++){var f=F[i],el=$('#mf'+i),v=el.value.trim(),ok=true;el.removeAttribute('aria-invalid');
  if(!v){if(f.required)ok=false}else if(f.type=='number'){var n=Number(v);ok=isFinite(n)&&(f.min==null||n>=f.min)&&(f.max==null||n<=f.max);if(ok)v=n}
  else if(f.type=='select'){ok=(f.options||[]).indexOf(v)>-1}
  if(!ok){el.setAttribute('aria-invalid','true');if(!bad)bad=el;continue}
  if(v!=='')d[f.name]=v}
  return bad?{bad:bad}:{data:d}}
 function mShow(p,d){
  $('#mclass').textContent=tx('Predicted class:')+' '+tx(p);
  var isAtk=typeof d.is_attack==='boolean'?d.is_attack:(p!=='Normal');
  var ma=$('#mattack');
  if(ma){ma.textContent=tx(isAtk?'Attack traffic detected':'Normal traffic');ma.style.color=isAtk?'var(--atk)':'var(--ok)';ma.style.fontWeight='700'}
  var cf=$('#mconf');cf.textContent='';
  if(CFG.SHOW_CONFIDENCE===true&&typeof d.confidence==='number'&&d.confidence>=0){
   var pct=d.confidence<=1?(d.confidence*100).toFixed(1):d.confidence.toFixed(1);
   cf.textContent=tx('Confidence reported by the service:')+' '+pct+'%.';
  }
  var ms=$('#mshap');
  if(ms){
   ms.textContent='';
   var reasons=d.shap_reasons;
   var keys=(reasons&&typeof reasons==='object')?Object.keys(reasons):[];
   if(keys.length){
    var h=document.createElement('h4');h.textContent=tx('Top SHAP feature triggers');ms.appendChild(h);
    var ul=document.createElement('ul');
    keys.forEach(function(k){var li=document.createElement('li'),val=Number(reasons[k]);li.textContent=k+': '+(val>=0?'+':'')+val.toFixed(4);ul.appendChild(li)});
    ms.appendChild(ul);ms.hidden=false;
   }else{
    var note=document.createElement('p');note.className='mute';note.textContent=isAtk?'No SHAP feature triggers returned.':'No attack triggers (classified as Normal traffic).';ms.appendChild(note);ms.hidden=false;
   }
  }
  audit('model','Analysis completed','Predicted class: '+p+(isAtk?' (Attack)':' (Normal)'));
  $('#mresult').hidden=false;mState('ok','Analysis finished. The result comes from the Sentinel model service.');
 }
 mbtn.addEventListener('click',function(){if(busy||mbtn.disabled)return;var r=mRead();
  if(r.bad){mState('input','Input error: check the highlighted fields. Required fields must be filled and values must match the allowed type and range.');r.bad.focus();return}
  busy=true;mbtn.disabled=true;mbtn.setAttribute('aria-busy','true');$('#mresult').hidden=true;mState('busy','Analyzing…');
  audit('model','Analysis requested','One UNSW-NB15 record submitted to /api/predict');
  var ac=new AbortController(),to=setTimeout(function(){ac.abort()},Number(localStorage.getItem('sentinelApiTimeout')||CFG.TIMEOUT_MS||15000));
  fetch(apiUrl(),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({features:r.data}),signal:ac.signal,credentials:'omit'})
   .then(function(res){return res.json().catch(function(){return {}}).then(function(data){if(!res.ok){var e=new Error('Model service request failed');e.status=res.status;throw e}return data})})
   .then(function(data){
    var pred=(data&&typeof data.prediction==='string'&&data.prediction.trim())?data.prediction.trim():(data&&typeof data.label==='string'&&data.label.trim())?data.label.trim():'';
    if(!pred)throw new Error('Invalid model response');
    mShow(pred,data);
   })
   .catch(function(err){var message=ac.signal.aborted?'Could not reach the model service, or it returned an error. Try again later.':err&&((err.status===400)||(err.status===422))?'The service rejected the record. Check the values and try again.':'Could not reach the model service, or it returned an error. Try again later.';mState('error',message);audit('model','Analysis failed',message)})
   .finally(function(){clearTimeout(to);busy=false;mbtn.disabled=false;mbtn.removeAttribute('aria-busy')});
 });
 /* Sync real model metrics from FastAPI (/api/metrics) into page cards & tables */
/* Sync Train Accuracy metrics from FastAPI (/api/metrics) into page cards & tables */
 (function syncLiveMetrics(){
  if(!hasApiConfig)return;
  var mUrl=String(CFG.API_URL).replace(/\/+$/,'')+(CFG.METRICS_PATH||'/api/metrics');
  fetch(mUrl,{method:'GET',headers:{Accept:'application/json'},credentials:'omit'})
   .then(function(r){return r.ok?r.json():null})
   .then(function(m){
    if(!m)return;
    var trainMultiAcc=(m.multi_class_train_acc||89.65)+'%';
    var trainBinAcc=(m.binary_train_acc||95.39)+'%';
    var wF1=(m.weighted_f1||83.34)+'%';
    var wPrec=(m.weighted_precision||85.19)+'%';
    var featCnt=m.total_features||137;

    $$('.deal-card').forEach(function(card){
     var strong=card.querySelector('strong');
     var span=card.querySelector('.deal-card-copy span');
     if(!strong)return;
     if(strong.textContent.indexOf('%')>-1){
      strong.innerHTML=(m.binary_train_acc||95.39)+'<small>%</small>';
      if(span)span.textContent='Tuned XGBoost training accuracy ('+trainMultiAcc+' multi-class across 10 categories).';
     }
     if(strong.textContent.indexOf('→')>-1){
      strong.innerHTML='42 <small>→</small> '+featCnt;
      if(span)span.textContent='Core flow attributes expanded via domain engineering & One-Hot encoding.';
     }
    });

    $$('.dataset-metrics div').forEach(function(box){
     var sm=box.querySelector('small'),b=box.querySelector('b');
     if(!sm||!b)return;
     if(sm.textContent.indexOf('BINARY ACCURACY')>-1)b.textContent=trainBinAcc;
     if(sm.textContent.indexOf('FEATURE PIPELINE')>-1)b.innerHTML='42 <i>→</i> 56 <i>→</i> '+featCnt;
    });
    var footSpan=document.querySelector('.dataset-card-foot span');
    if(footSpan)footSpan.textContent=trainMultiAcc+' multi-class train accuracy · '+wF1+' weighted F1 · '+wPrec+' precision · tuned XGBoost';

    $$('.pipe .step p').forEach(function(p){
     if(p.textContent.indexOf('Single regularized XGBoost')>-1){
      p.textContent='Single regularized XGBoost model achieving '+trainBinAcc+' binary accuracy, '+trainMultiAcc+' multi-class accuracy, and '+wF1+' weighted F1.';
     }
    });
    $$('.cmp tbody td').forEach(function(td){
     if(td.textContent.indexOf('binary accuracy')>-1){
      td.textContent=trainBinAcc+' binary accuracy · '+trainMultiAcc+' multi-class · '+wF1+' weighted F1';
     }
    });
   }).catch(function(){});
 })();
 mReady();
 paintMt();
 addEventListener('hashchange',go);
 go();
})();
