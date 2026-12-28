/* ===== Experience immersive 2026-12-07 v3 — رحلة سينمائية بالسكرول (تجربة SOLCO) :
المحتوى 100% في HTML الخام (ق137) — الحركات تحسين فقط، الصفحة كاملة وظاهرة بلا JS ===== */
(function(){
/* ===== إصلاح « Rénover. » الذهبية (2026-12-07) — سببان مثبتان بالأدلة:
(1) على الجذر الحي، ملفا assets/vendor/gsap.min.js وScrollTrigger.min.js كيرجعو 404 (تحقق curl + مسبار LightPanda على الحي: gsap=undefined وwword=0) → init() كتوقف عند بوابة GSAP قبل التقسيم → العنوان كيبقى نصاً عادياً أبيض مستقيماً.
(2) setLang() كتبدّل innerHTML ديال الـH1 بنص القاموس الخام فكتحيّد السبانات نهائياً بعد أي تبديل لغة (مسبار LightPanda محلي: بعد setLang('fr') الـwword من 3 إلى 0).
الحل: تقسيم vanilla مستقل على GSAP كيخدم مباشرة، وكيتعاود تلقائياً عبر MutationObserver كلما تبدّل محتوى العنوان — بلا ما يتقاس نظام الترجمة. القواميس الثلاثة (FR/EN/AR) فيها نفس الشعار اللاتيني، فالكلمة الوسطى كتتلون بالذهبي المائل في اللغات الثلاث. ===== */
function splitHeroTitle(){
var title = document.querySelector('.hero-title');
if (!title || title.querySelector('.wword')) return;
var words = title.textContent.trim().split(/\s+/);
var mid = Math.floor(words.length / 2);
title.innerHTML = words.map(function(w, i){
var acc = (i === mid && /[A-Za-zÀ-ÿ]/.test(w)) ? ' accent' : '';
return '<span class="wmask"><span class="wword' + acc + '">' + w + '</span></span>';
}).join(' ');
}
window.__splitHeroTitle = splitHeroTitle;
splitHeroTitle();
var __heroTitleEl = document.querySelector('.hero-title');
if (__heroTitleEl && window.MutationObserver){
new MutationObserver(function(){ splitHeroTitle(); }).observe(__heroTitleEl, {childList:true});
}
/* ===== شبكة أمان العنوان (إصلاح 2026-12-07 — عيب « العنوان مخفي حتى تبديل اللغة »):
السبب الجذري المثبت محلياً (مسبار LightPanda بسلسلة زمنية + تجميد rAF): أنيميشن الدخول القديمة بـ.from() كانت تكتب الحالة المخفية (yPercent:115 داخل أقنعة overflow:hidden) في الـDOM لحظة إنشاء الـtimeline، والإظهار رهين وحيد بتقدّم GSAP ticker (rAF) — مع تجميد rAF بقيت الكلمة عند ty=115 من t=2501ms إلى t=12001ms بلا حراك، ولا أي مسار آخر يعيدها (تبديل اللغة كان « يصلحها » صدفة: setLang يعيد بناء السبانات بلا التحويل المضمّن).
الإصلاح: (1) العنوان ظاهر افتراضياً في CSS — لا إخفاء مسبقاً أبداً؛ (2) الحالة المخفية تُضبط بـgsap.set داخل نفس كتلة إنشاء الأنيميشن، والأنيميشن بـ.to() نحو الحالة الطبيعية؛ (3) هاد الشبكة: إلا بقات الكلمات مخفية/منزاحة بعد المهلة، كتفرض الإظهار النهائي وكتقتل توينات الدخول. ===== */
window.__heroIntroDone = false;
function heroSafety(finalCheck){
if (window.__heroIntroDone) return;
var words = document.querySelectorAll('.hero-title .wword');
if (!words.length) return;
var stuck = false;
for (var i = 0; i < words.length; i++){
var w = words[i];
var tf = getComputedStyle(w).transform;
if (!tf || tf === 'none') continue;
var m = tf.match(/matrix(?:3d)?\(([^)]+)\)/);
if (!m) continue;
var p = m[1].split(',').map(parseFloat);
var ty = (p.length === 16) ? p[13] : p[5];
/* الفحص الأول (1.2s): نفرض غير إلا كانت الكلمة مخفية كلياً (منزاحة ≥ 95% من ارتفاعها) — الأنيميشن السليمة في وسط طيرانها ما كتتقطعش.
الفحص الأخير: أي انزياح باقي > 2px والأنيميشن ما سالاتش = عالق → نفرض الإظهار. */
if (finalCheck ? (Math.abs(ty) > 2) : (Math.abs(ty) >= (w.offsetHeight || 1) * 0.95)) { stuck = true; break; }
}
if (!stuck) return;
window.__heroIntroDone = true;
var targets = '.hero-title .wword, .hero-tag, .hero-sub, .hero-btns, .hero-wa-line';
if (window.gsap){
gsap.killTweensOf(targets);
gsap.set('.hero-title .wword', {clearProps:'transform'});
gsap.set('.hero-tag, .hero-sub, .hero-btns, .hero-wa-line', {clearProps:'transform,opacity'});
}
/* كتابة مباشرة في الـDOM أيضاً: إلا كان الـticker مجمّداً، gsap.set بوحدو ما كيترندرش حتى للتيك الموالي */
document.querySelectorAll(targets).forEach(function(el){
el.style.transform = '';
el.style.opacity = '';
});
}
window.__heroSafety = heroSafety;
function armHeroSafety(){
setTimeout(function(){ heroSafety(false); }, 1200);
setTimeout(function(){ heroSafety(true); }, 3200);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armHeroSafety);
else armHeroSafety();
function init(){
if (!window.gsap) return;
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
/* --- العنوان: التقسيم كيوقع في splitHeroTitle() (برا init) باش يخدم بلا GSAP ويتعاود بعد الترجمة --- */
splitHeroTitle();
/* FOUC-safe: الحالات المخفية تُضبط بـgsap.set هنا، في نفس اللحظة وبنفس الكتلة، والأنيميشن بـ.to() نحو الحالة الطبيعية الظاهرة في CSS — بلا .from() (كانت تكتب الإخفاء في الـDOM وترهن الإظهار بالـticker وحده) */
gsap.set('.hero-media .bg', {scale:1.12, transformOrigin:'6% 10%'});
gsap.set('.hero-tag', {y:24, opacity:0});
gsap.set('.hero-title .wword', {yPercent:115});
gsap.set('.hero-sub', {y:28, opacity:0});
gsap.set('.hero-btns', {y:22, opacity:0});
gsap.set('.hero-wa-line', {opacity:0});
var tl = gsap.timeline({defaults:{ease:'power3.out'}, onComplete:function(){ window.__heroIntroDone = true; }});
tl.to('.hero-media .bg', {scale:1, duration:1.8, ease:'power2.out'}, 0)
.to('.hero-tag', {y:0, opacity:1, duration:.8}, .15)
.to('.hero-title .wword', {yPercent:0, duration:1.05, ease:'power4.out', stagger:.1}, '-=.5')
.to('.hero-sub', {y:0, opacity:1, duration:.8}, '-=.6')
.to('.hero-btns', {y:0, opacity:1, duration:.7}, '-=.55')
.to('.hero-wa-line', {opacity:1, duration:.7}, '-=.4');
/* شبكة أمان متأخرة: كتغطي init المتأخرة (load بطيئة) — إلا علقت الأنيميشن، الإظهار مضمون */
setTimeout(function(){ heroSafety(true); }, 2600);
if (!window.ScrollTrigger) return;
gsap.registerPlugin(ScrollTrigger);
var mm = gsap.matchMedia();
/* ===== المشهد 1 — الهيرو مثبّت (ديسكتوب): زوم بطيء على الصورة/الفيديو + العنوان يغادر لأعلى =====
(الزوم على الصورة والفيديو داخل .hero-media باش يتركّب بلا صراع مع بارالاكس الحاوية القديم) */
mm.add('(min-width: 861px)', function(){
var t = gsap.timeline({
scrollTrigger:{trigger:'#accueil', start:'top top', end:'+=100%', scrub:1, pin:true, anticipatePin:1}
});
t.to('.hero-media .bg, .hero-media video', {scale:1.17, transformOrigin:'6% 10%', ease:'none'}, 0)
.to('.hero-content', {yPercent:-24, opacity:0, ease:'none'}, 0)
.to('.hero-line', {opacity:0, ease:'none'}, 0);
return function(){ if (t.scrollTrigger) t.scrollTrigger.kill(); t.kill(); };
});
/* المشهد 1 — موبايل: نفس الإحساس بصيغة خفيفة (زوم + خروج، بلا تثبيت) */
mm.add('(max-width: 860px)', function(){
var a = gsap.to('.hero-media .bg, .hero-media video', {scale:1.1, transformOrigin:'6% 10%', ease:'none',
scrollTrigger:{trigger:'#accueil', start:'top top', end:'bottom top', scrub:true}});
var b = gsap.to('.hero-content', {yPercent:-10, opacity:0, ease:'none',
scrollTrigger:{trigger:'#accueil', start:'top top', end:'bottom 35%', scrub:true}});
return function(){
[a, b].forEach(function(tw){ if (tw.scrollTrigger) tw.scrollTrigger.kill(); tw.kill(); });
};
});
/* ===== المشهد 2 — الخدمات (ديسكتوب): العنوان العملاق ينساب أفقياً والبطاقات في الاتجاه المعاكس ===== */
mm.add('(min-width: 861px)', function(){
var sec = document.getElementById('services-grid');
if (!sec) return;
var tweens = [];
var h2 = sec.querySelector('h2');
var row = sec.querySelector('.sg-row');
if (h2) tweens.push(gsap.fromTo(h2, {x:56}, {x:-56, ease:'none',
scrollTrigger:{trigger:sec, start:'top bottom', end:'bottom top', scrub:1}}));
if (row) tweens.push(gsap.fromTo(row, {x:-46}, {x:46, ease:'none',
scrollTrigger:{trigger:sec, start:'top bottom', end:'bottom top', scrub:1}}));
return function(){
tweens.forEach(function(tw){ if (tw.scrollTrigger) tw.scrollTrigger.kill(); tw.kill(); });
};
});
/* دخول بطاقات الخدمات (كل الشاشات) */
gsap.from('#services-grid .sg-card', {
y:44, opacity:0, duration:.85, ease:'power3.out', stagger:.1, clearProps:'transform,opacity',
scrollTrigger:{trigger:'#services-grid', start:'top 80%'}
});
/* ===== المشهد 3 — أشكال الفيلات ===== */
gsap.from('#formes-villas .fv-head', {
y:34, opacity:0, duration:.9, ease:'power3.out',
scrollTrigger:{trigger:'#formes-villas', start:'top 82%'}
});
/* ديسكتوب: القسم مثبّت، الشريط والكلمة العملاقة ينزلقان مع سكرول الصفحة */
mm.add('(min-width: 861px)', function(){
var section = document.querySelector('#formes-villas');
var track = section && section.querySelector('.fv-track');
if (!section || !track) return;
section.classList.add('imm-pin');
var dist = function(){ return Math.max(0, track.scrollWidth - window.innerWidth); };
var t = gsap.timeline({
scrollTrigger:{
trigger: section, start:'top top',
end:function(){ return '+=' + dist(); },
scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true
}
});
t.to(track, {x:function(){ return -dist(); }, ease:'none'}, 0);
var bg = section.querySelector('.fv-bgword');
if (bg) t.fromTo(bg, {x:90}, {x:-90, ease:'none'}, 0);
return function(){
if (t.scrollTrigger) t.scrollTrigger.kill();
t.kill();
gsap.set(track, {x:0});
section.classList.remove('imm-pin');
};
});
/* موبايل: سكرول لمسي أصلي + دخول البطاقات + انسياب خفيف للكلمة العملاقة */
mm.add('(max-width: 860px)', function(){
var section = document.querySelector('#formes-villas');
var tweens = [];
tweens.push(gsap.from('#formes-villas .fv-card', {
y:38, opacity:0, duration:.8, ease:'power3.out', stagger:.1, clearProps:'transform,opacity',
scrollTrigger:{trigger:'#formes-villas', start:'top 80%'}
}));
var bg = section && section.querySelector('.fv-bgword');
if (bg) tweens.push(gsap.fromTo(bg, {x:36}, {x:-36, ease:'none',
scrollTrigger:{trigger:section, start:'top bottom', end:'bottom top', scrub:1}}));
return function(){
tweens.forEach(function(tw){ if (tw.scrollTrigger) tw.scrollTrigger.kill(); tw.kill(); });
};
});
/* ===== المشهد 4 — الفوتر: الاسم العملاق يطلع مع الوصول إليه ===== */
gsap.fromTo('.footer-big-name', {yPercent:36, opacity:0}, {
yPercent:0, opacity:1, ease:'none',
scrollTrigger:{trigger:'.footer-big-name', start:'top bottom', end:'top 58%', scrub:1}
});
if (document.fonts && document.fonts.ready) {
document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
}
}
if (document.readyState === 'complete') setTimeout(init, 300);
else window.addEventListener('load', function(){ setTimeout(init, 300); });
})();