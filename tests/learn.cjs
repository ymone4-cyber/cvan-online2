// Test simulé : cahiers, guide, progression et arrêt des textes à l'activation d'une évaluation. npm i -D jsdom && node tests/learn.cjs
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs'),errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message||e).slice(0,170)));
let activeId='',calls=0;const R=[];const ok=(n,v)=>R.push((v?'OK   ':'ÉCHEC ')+n);
JSDOM.fromFile(require('path').resolve(__dirname,'../public/index.html'),{url:'https://cvan.test/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
 w.matchMedia=()=>({matches:false,addEventListener(){}});w.HTMLCanvasElement.prototype.getContext=()=>null;w.scrollTo=()=>{};w.Element.prototype.scrollBy=function(){};w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
 w.fetch=async(u,o)=>{const b=o&&o.body?JSON.parse(o.body):{};if(b.action==='get')return new Promise(()=>{});calls++;const j=b.action==='active-public'?{id:activeId}:b.action==='ping'?{ok:true}:{value:null,rows:[],id:''};return{ok:true,status:200,json:async()=>j,text:async()=>JSON.stringify(j)}};
 w.emailjs={init(){},send:async()=>({})};w.speechSynthesis={cancel(){},speak(){},getVoices:()=>[],addEventListener(){}};w.SpeechSynthesisUtterance=function(){}}}).then(async d=>{const w=d.window,D=w.document,$=s=>D.querySelector(s),sl=ms=>new Promise(x=>setTimeout(x,ms));await sl(1200);w.eval(fs.readFileSync(require('path').resolve(__dirname,'../public/cvan-learn.js'),'utf8'));
 ok('chargement sans erreur JS (public/index.html + cvan-learn.js + polish.css)',errs.length===0);
 ok('onglets Formations et Guide présents',!!$('[data-site-view=learn]')&&!!$('[data-site-view=guide]'));
 $('[data-site-view=learn]').click();await sl(50);
 ok('vue Formations affichée, landing masquée',!$('#cvan-learn').hidden&&$('#cvan-landing').hidden&&$('#app').hidden);
 ok('Python : 3 cahiers',D.querySelectorAll('#cvan-learn-body .cv-cahier').length===3);
 const art=D.querySelector('#cvan-learn-body .cv-cahier');
 art.querySelector('input[name="python-0-0"][value="1"]').checked=true;art.querySelector('input[name="python-0-1"][value="1"]').checked=true;art.querySelector('[data-check]').click();
 ok('quiz corrigé, cahier validé, progression 33 %',/validé/.test(art.querySelector('.cv-res').textContent)&&/33 %/.test($('#cv-pct').textContent));
 ok('progression enregistrée (localStorage)',JSON.parse(w.localStorage.getItem('cvan_learn_v1'))['python-0'].ok===true);
 const sol=art.querySelector('[data-sol]');sol.click();ok('correction affichable',!sol.nextElementSibling.hidden);
 D.querySelector('[data-course=algo]').click();ok('cours Algorithmique : 3 cahiers',D.querySelectorAll('#cvan-learn-body .cv-cahier').length===3);
 $('[data-site-view=guide]').click();await sl(50);ok('Guide : 7 pages, vue Formations masquée',D.querySelectorAll('#cvan-guide-body .cv-cahier').length===7&&$('#cvan-learn').hidden&&!$('#cvan-guide').hidden);
 $('[data-site-view=evaluation]').click();await sl(50);ok('retour Évaluation : landing visible',!$('#cvan-landing').hidden&&$('#cvan-learn').hidden);
 const h0=$('header small').textContent,a0=$('.site-announcement').textContent;
 // Évaluation activée côté enseignant -> le poll des visiteurs détecte et arrête les textes
 activeId='abcdefgh12345678';D.dispatchEvent(new w.Event('visibilitychange'));await sl(300);
 ok('évaluation activée : classe exam-live posée',D.body.classList.contains('exam-live'));
 ok('en-tête et bandeau remplacés',/Évaluation en cours/i.test($('header small').textContent)&&/ÉVALUATION EN COURS/.test($('.site-announcement').textContent));
 $('[data-site-view=learn]').click();await sl(50);ok('cours suspendus pendant l’évaluation',/Cours suspendus/.test($('#cvan-learn-body').textContent));
 $('[data-site-view=guide]').click();await sl(50);ok('le guide reste accessible',D.querySelectorAll('#cvan-guide-body .cv-cahier').length===7);
 activeId='';D.dispatchEvent(new w.Event('visibilitychange'));await sl(300);
 ok('évaluation désactivée : textes d’origine restaurés',!D.body.classList.contains('exam-live')&&$('header small').textContent===h0&&$('.site-announcement').textContent===a0);
 $('[data-site-view=learn]').click();await sl(50);ok('cours de nouveau disponibles',D.querySelectorAll('#cvan-learn-body .cv-cahier').length===3);
 console.log(R.join('\n'));console.log('erreurs JS:',errs.length?errs:'aucune');process.exit(0)});
