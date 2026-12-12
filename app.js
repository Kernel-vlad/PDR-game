var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mkR(s){var h=1779033703;for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}var a=h>>>0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sh(a,R){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pick(a,n,R){return sh(a,R).slice(0,n)}

/* ---------- знаки ---------- */
var SG=[['stop','Рух без зупинки заборонено'],['yield','Дати дорогу'],['main','Головна дорога'],['noentry','В’їзд заборонено'],['speed','Обмеження максимальної швидкості (50 км/год)'],['cross','Пішохідний перехід'],['nostop','Зупинку заборонено'],['nopark','Стоянку заборонено'],['oneway','Односторонній рух'],['kids','Діти']];
function si(t){
 var m={
 stop:'<polygon points="36,6 84,6 114,36 114,84 84,114 36,114 6,84 6,36" fill="#d62020" stroke="#fff" stroke-width="4"/><text x="60" y="70" text-anchor="middle" font-size="28" font-weight="800" fill="#fff" font-family="Arial">STOP</text>',
 yield:'<polygon points="60,112 6,12 114,12" fill="#fff" stroke="#d62020" stroke-width="12" stroke-linejoin="round"/>',
 main:'<polygon points="60,4 116,60 60,116 4,60" fill="#fff" stroke="#222" stroke-width="3"/><polygon points="60,16 104,60 60,104 16,60" fill="#ffc400"/>',
 noentry:'<circle cx="60" cy="60" r="54" fill="#d62020"/><rect x="22" y="50" width="76" height="20" fill="#fff"/>',
 speed:'<circle cx="60" cy="60" r="54" fill="#d62020"/><circle cx="60" cy="60" r="40" fill="#fff"/><text x="60" y="76" text-anchor="middle" font-size="46" font-weight="800" fill="#111" font-family="Arial">50</text>',
 cross:'<rect x="6" y="6" width="108" height="108" rx="10" fill="#1d4fb8"/><polygon points="60,18 22,94 98,94" fill="#fff"/><circle cx="60" cy="50" r="6" fill="#111"/><path d="M60 56V74M60 74L52 88M60 74L68 88M50 62L60 58L70 66" stroke="#111" stroke-width="5" fill="none"/>',
 nostop:'<circle cx="60" cy="60" r="54" fill="#d62020"/><circle cx="60" cy="60" r="44" fill="#1d4fb8"/><path d="M34 34L86 86M86 34L34 86" stroke="#d62020" stroke-width="12"/>',
 nopark:'<circle cx="60" cy="60" r="54" fill="#d62020"/><circle cx="60" cy="60" r="44" fill="#1d4fb8"/><path d="M34 86L86 34" stroke="#d62020" stroke-width="12"/>',
 oneway:'<rect x="6" y="6" width="108" height="108" rx="10" fill="#1d4fb8"/><polygon points="60,18 94,56 72,56 72,102 48,102 48,56 26,56" fill="#fff"/>',
 kids:'<polygon points="60,6 114,106 6,106" fill="#d62020"/><polygon points="60,26 96,94 24,94" fill="#fff"/><circle cx="50" cy="58" r="6" fill="#111"/><circle cx="72" cy="62" r="5" fill="#111"/><path d="M50 64V82M50 72L42 80M50 72L58 76M72 67V82M72 76L66 80M72 76L78 80" stroke="#111" stroke-width="4" fill="none"/>'};
 return m[t]||'';
}
function sign(t){return '<svg width="120" height="120" viewBox="0 0 120 120">'+si(t)+'</svg>'}

/* ---------- двовимірні перехрестя ---------- */
var MV={f:'прямо',r:'праворуч',l:'ліворуч'},COL=['#e53935','#1e88e5','#2e9e4f'],LB=['А','Б','В'];
var BP={f:[[.5,-2.4],[.5,-1],[.5,1],[.5,2.4]],r:[[.5,-2.4],[.5,-1],[.75,-.75],[1,-.5],[2.4,-.5]],l:[[.5,-2.4],[.5,-.4],[.3,.3],[-.4,.5],[-2.4,.5]]};
function rot(p,k){for(;k>0;k--)p=[p[1],-p[0]];return p}
function cr(a,b,c){return(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
function xs(p,q,r,s){return cr(p,q,r)*cr(p,q,s)<0&&cr(r,s,p)*cr(r,s,q)<0}
function conf(a,b){var A=a.path,B=b.path,e=A[A.length-1],f=B[B.length-1];if(Math.abs(e[0]-f[0])<1e-6&&Math.abs(e[1]-f[1])<1e-6)return true;for(var i=0;i<A.length-1;i++)for(var j=0;j<B.length-1;j++)if(xs(A[i],A[i+1],B[j],B[j+1]))return true;return false}
function isMain(c,road){return road=='ns'?c.side%2==0:road=='ew'?c.side%2==1:false}
// повертає причину, чому a має пропустити b, або null
function yl(a,b,road){
 if(!conf(a,b))return null;
 if(road!='eq'){var ma=isMain(a,road),mb=isMain(b,road);if(ma!=mb)return mb?'b їде по головній дорозі':null}
 if((a.side+2)%4==b.side){return a.m=='l'&&b.m!='l'?'ліворуч — поступається зустрічному, що їде прямо чи праворуч':null}
 if(b.side==(a.side+3)%4)return'перешкода праворуч';
 return null;
}
function plan(cs,road){var rem=cs.slice(),rs=[];while(rem.length){var r=rem.filter(function(a){return!rem.some(function(b){return b!==a&&yl(a,b,road)})});if(!r.length)return null;rs.push(r);rem=rem.filter(function(c){return r.indexOf(c)<0})}return rs}
function genScene(type,R){
 for(var k=0;k<500;k++){
  var n=type=='order'?3:(R()<.4?2:3),sd=pick([0,1,2,3],n,R),rd=R()<.4?'eq':(R()<.5?'ns':'ew');
  var cs=sd.map(function(s,i){var m=['f','r','l'][Math.floor(R()*3)];return{l:LB[i],side:s,m:m,col:COL[i],path:BP[m].map(function(p){return rot(p,s)})}});
  var pl=plan(cs,rd);if(!pl)continue;
  if(type=='first'&&pl[0].length!=1)continue;
  if(type=='order'&&pl.length!=n)continue;
  cs.forEach(function(c){c.r=pl.findIndex(function(r){return r.indexOf(c)>=0});c.len=0;for(var i=0;i<c.path.length-1;i++)c.len+=Math.hypot(c.path[i+1][0]-c.path[i][0],c.path[i+1][1]-c.path[i][1])});
  var why=[];cs.forEach(function(a){cs.forEach(function(b){var y=yl(a,b,rd);if(y)why.push(a.l+' пропускає '+b.l+' ('+y.replace(/^b /,b.l+' ')+')')})});
  return{cars:cs,road:rd,pl:pl,why:why};
 }
}
function posAt(c,d){var P=c.path;for(var i=0;i<P.length-1;i++){var dx=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1],L=Math.hypot(dx,dy);if(d<=L||i==P.length-2){var t=Math.min(d/L,1);return{x:P[i][0]+dx*t,y:P[i][1]+dy*t,a:Math.atan2(dx,dy)*180/Math.PI}}d-=L}}
function tf(c,d){var p=posAt(c,d);return'translate('+p.x.toFixed(3)+' '+(-p.y).toFixed(3)+') rotate('+p.a.toFixed(1)+')'}
function scene(sc){
 var o='<svg viewBox="-3 -3 6 6" style="width:100%;max-width:340px;display:block;margin:0 auto;border-radius:12px"><rect x="-3" y="-3" width="6" height="6" fill="#5fa55a"/><rect x="-1" y="-3" width="2" height="6" fill="#44474d"/><rect x="-3" y="-1" width="6" height="2" fill="#44474d"/><path d="M0 -3V-1M0 1V3M-3 0H-1M1 0H3" stroke="#fff" stroke-width=".06" stroke-dasharray=".3 .25"/>';
 for(var k=0;k<4;k++){
  o+='<g transform="rotate('+90*k+')"><rect x="0" y=".92" width="1" height=".08" fill="#fff"/>';
  if(sc.road!='eq'){var m=isMain({side:k},sc.road);o+='<g transform="translate(1.6 1.5) rotate('+(-90*k)+')"><svg x="-.28" y="-.28" width=".56" height=".56" viewBox="0 0 120 120">'+si(m?'main':'yield')+'</svg></g>'}
  o+='</g>';
 }
 sc.cars.forEach(function(c){o+='<polyline points="'+c.path.map(function(p){return p[0]+','+(-p[1])}).join(' ')+'" fill="none" stroke="'+c.col+'" stroke-width=".07" stroke-dasharray=".18 .14" opacity=".7"/>'});
 sc.cars.forEach(function(c){o+='<g id="c-'+c.l+'" transform="'+tf(c,.8)+'"><rect x="-.21" y="-.4" width=".42" height=".8" rx=".08" fill="'+c.col+'" stroke="#fff" stroke-width=".03"/><rect x="-.15" y="-.3" width=".3" height=".16" fill="#d6ecff" opacity=".85"/><text y=".24" font-size=".3" text-anchor="middle" fill="#fff" font-weight="700" font-family="Arial">'+c.l+'</text></g>'});
 return o+'</svg>';
}
var raf;
function play(sc){cancelAnimationFrame(raf);var t0=null;function step(ts){if(!t0)t0=ts;var t=(ts-t0)/1000,done=true;sc.cars.forEach(function(c){var d=.8+Math.max(0,t-c.r*1.3)*2.6;if(d<c.len)done=false;var e=$('c-'+c.l);if(e)e.setAttribute('transform',tf(c,Math.min(d,c.len)))});if(!done)raf=requestAnimationFrame(step)}raf=requestAnimationFrame(step)}
function cap(sc){return(sc.road=='eq'?'Нерегульоване перехрестя рівнозначних доріг':sc.road=='ns'?'Головна дорога — вертикальна':'Головна дорога — горизонтальна')+'. Усі авто їдуть із такою швидкістю, що встигають за правилами.'}
function legend(sc){return sc.cars.map(function(c){return'<b style="color:'+c.col+'">'+c.l+'</b> — '+MV[c.m]}).join(' · ')}

/* ---------- банк питань: [питання, правильна, хибна×3, пояснення] ---------- */
var TD=[
['З-за припаркованого авто на дорогу раптом вибігає дитина. Ваша реакція?','Екстрене гальмування, утримуючи кермо','Різко повернути на зустрічну смугу','Посигналити й їхати далі','Плавно скинути газ і спостерігати','Гальмуйте максимально, не кидайте кермо й не виїжджайте на зустрічну смугу.'],
['На слизькій дорозі авто занесло заднім мостом. Що робити?','Прибрати газ і кермувати в бік заносу','Різко втиснути гальмо','Різко додати газу','Різко вивернути кермо проти заносу','Без різких гальмувань: скиньте газ і плавно вирівняйте напрямок.'],
['Густий туман, видимість близько 30 метрів. Що правильно?','Знизити швидкість, увімкнути світло, збільшити дистанцію','Увімкнути дальнє світло й їхати як звичайно','Їхати впритул за машиною попереду','Увімкнути аварійку й обганяти повільних','Дальнє світло в тумані відбивається від завіси й засліплює вас самих.'],
['Авто «пливе» по глибокій калюжі й не слухається керма (аквапланування). Що робити?','Плавно скинути газ, не гальмувати різко, тримати кермо прямо','Різко загальмувати','Різко повернути кермо','Додати газу','Різкі дії лише посилюють втрату зчеплення. Дочекайтесь, поки шини торкнуться асфальту.'],
['На швидкості луснуло переднє колесо. Що робити?','Міцно тримати кермо, плавно скинути газ, гальмувати м’яко','Різко натиснути гальмо','Різко повернути в узбіччя','Відпустити кермо','Різке гальмування чи поворот можуть призвести до заносу чи перекидання.'],
['Під час руху відмовили гальма. Що робити?','Знижувати передачі, подати сигнал, гальмувати двигуном і ручним гальмом','Вимкнути запалювання','Різко повернути на узбіччя','Збільшити швидкість','Гальмуйте двигуном, вмикайте аварійку, ручне гальмо застосовуйте плавно.'],
['Зустрічне авто виїхало на вашу смугу. Що робити?','Знизити швидкість, подати сигнал і змістити праворуч','Різко виїхати на зустрічну смугу','Їхати далі прямо','Різко повернути ліворуч','Тримайтеся своєї смуги й зміщуйтесь праворуч — не лівіше.'],
['Низьке сонце сліпить вас. Що правильно?','Зменшити швидкість, використати козирок чи окуляри','Закрити очі й їхати за звуком','Різко гальмувати посеред дороги','Збільшити швидкість','Зменшіть швидкість і збільште дистанцію, не гальмуйте раптово.'],
['Позаду авто їде надто близько. Ваші дії?','Збільшити дистанцію до переднього, не гальмувати без потреби, дати змогу обігнати','Різко загальмувати, щоб налякати','Додати газу й не зважати','Увімкнути дальнє світло','Агресію не підсилюйте — зберігайте спокій і безпечну дистанцію.'],
['Уночі на дорозі з’явилася дика тварина. Що робити?','Знизити швидкість, плавно гальмувати, подати світловий сигнал','Різко повернути кермо','Прискоритись','Вимкнути фари','Різкий маневр небезпечніший за наїзд на тварину, плавно гальмуйте.'],
['Ви відчуваєте, що засинаєте за кермом. Що робити?','Зупинитись у безпечному місці й відпочити','Відкрити вікно й їхати далі','Збільшити гучність музики','Додати швидкості, щоб швидше доїхати','Втома небезпечна не менше за алкоголь.'],
['Позаду автомобіль зі спецсигналами та сиреною. Що робити?','Притиснутись праворуч і пропустити','Прискоритись і їхати далі','Різко зупинитись посеред смуги','Їхати по лівій смузі','Дайте дорогу, не створюючи небезпеки іншим.']
];
var TF=[
['Яка максимальна швидкість у населеному пункті?','50 км/год','60 км/год','40 км/год','70 км/год','Якщо знаками не встановлено інше.'],
['Яка максимальна швидкість легковика поза населеним пунктом?','90 км/год','100 км/год','110 км/год','80 км/год','Поза населеними пунктами — до 90 км/год.'],
['Яка максимальна швидкість легковика на автомагістралі?','130 км/год','110 км/год','120 км/год','150 км/год','На автомагістралях — до 130 км/год.'],
['Яка швидкість дозволена легковику на дорозі для автомобілів?','110 км/год','90 км/год','130 км/год','100 км/год','Дорога для автомобілів — 110 км/год.'],
['Хто в автомобілі зобов’язаний пристібатися ременем безпеки?','Водій і всі пасажири','Лише водій','Водій і пасажир спереду','Лише поза містом','Пристібатися мають усі, якщо місце обладнане ременем.'],
['Що означає жовтий мигаючий сигнал світлофора?','Рух дозволено, діють знаки пріоритету','Зупинитися негайно','Скоро зелений','Рух заборонено','Світлофор не регулює рух — їдьте обережно.'],
['Яка мінімальна залишкова глибина протектора легковика?','1,6 мм','3 мм','1 мм','0,5 мм','Менше 1,6 мм — шини вважаються зношеними.'],
['Як можна розмовляти телефоном за кермом?','Лише із hands-free','Тримаючи в руці на малій швидкості','Лише на світлофорі','Без обмежень','Тримати телефон у руці за кермом заборонено.'],
['На якій відстані від авто поза населеним пунктом ставлять знак аварійної зупинки?','Не ближче 30 м','Не ближче 5 м','Не ближче 100 м','Не ближче 1 м','У населеному пункті — не ближче 10 м.'],
['Що робить водій перед нерегульованим пішохідним переходом, де йде людина?','Зупиняється й пропускає','Сигналить і їде далі','Їде, якщо встигає','Прискорюється','Водій зобов’язаний дати дорогу пішоходам.'],
['Який сигнал світлофора забороняє рух?','Червоний','Зелений мигаючий','Жовтий мигаючий','Зелений','Червоний — зупинка перед стоп-лінією.'],
['Що означає зелений мигаючий сигнал світлофора?','Рух дозволено, але скоро буде заборона','Рух заборонено','Лише для пішоходів','Аварійний режим','Готуйтесь зупинитися: далі жовтий.'],
['Що означають червоний і жовтий сигнали разом?','Рух заборонено, скоро зелений','Рух дозволено','Світлофор несправний','Можна повертати праворуч','Стійте, поки не ввімкнеться зелений.'],
['Дітей якого віку слід перевозити в дитячому утримувальному пристрої?','До 12 років (або до 145 см зросту)','Лише до 3 років','Лише до 7 років','До 16 років','Орієнтир — вік до 12 років або зріст менше 145 см.'],
['З якого віку можна отримати посвідчення категорії B?','З 18 років','З 16 років','З 17 років','З 21 року','Категорія B — з 18 років.'],
['Сигнал регулювальника суперечить світлофору. Кого слухати?','Регулювальника','Світлофор','Знак пріоритету','Того, хто швидше їде','Сигнали регулювальника мають найвищий пріоритет.'],
['Світлофор показує зелений, а знак вимагає «Дати дорогу». Чого дотримуватись?','Сигналів світлофора','Знака','Розмітки','Вирішує водій','Світлофор має перевагу над знаками пріоритету.'],
['Коли вмикають аварійну сигналізацію?','У разі ДТП чи вимушеної зупинки','На кожному повороті','Коли поспішаєш','Під час обгону','Аварійка попереджає інших про небезпеку.'],
['Де заборонено обгін?','На пішохідному переході','На прямій пустій дорозі','На автомагістралі','На трисмуговій дорозі','Також на перехрестях і залізничних переїздах.'],
['Що означає суцільна лінія розмітки?','Перетинати заборонено','Дозволено обгін','Лише для автобусів','Лише вночі','Суцільну лінію не перетинають.'],
['На в’їзді на кільце стоїть знак «Дати дорогу». Хто має перевагу?','Той, хто вже їде по колу','Той, хто в’їжджає','Хто швидше','Хто праворуч від в’їзду','Поступіться тим, хто на колі.'],
['На нерегульованому рівнозначному перехресті поруч трамвай. Хто має перевагу?','Трамвай, незалежно від напрямку','Той, хто справа','Легковик','Хто виїхав першим','На рівнозначному перехресті трамвай має перевагу.'],
['Яка найбільша швидкість при буксируванні?','50 км/год','90 км/год','70 км/год','30 км/год','Швидкість буксирування — не більше 50 км/год.'],
['Де заборонена зупинка?','На пішохідному переході та ближче 10 м до нього','Біля тротуару на парковці','У дворі','На узбіччі в селі','Зупинка біля переходу блокує огляд пішоходам.'],
['Де заборонено розворот?','На мосту й у тунелі','У дворі','На паркінгу','На широкій вулиці з широкою смугою','Розворот заборонений на мостах, у тунелях і на переїздах.'],
['Що кажуть правила про рух заднім ходом на перехресті?','Заборонено','Дозволено завжди','Лише вдень','Лише на автомагістралі','На перехрестях їхати заднім ходом заборонено.'],
['Коли вмикати покажчик повороту?','Заздалегідь, до початку маневру','Під час маневру','Після повороту','Лише вночі','Інші водії мають встигнути зреагувати.'],
['Що обов’язково має бути в автомобілі?','Аптечка, знак аварійної зупинки, вогнегасник','Лише аптечка','Запасний акумулятор','Каністра з бензином','Це обов’язковий мінімум.'],
['Зупинкою вважається припинення руху на час до…','5 хвилин','1 хвилини','15 хвилин','30 хвилин','Довше — це вже стоянка.'],
['Коли перемикати дальнє світло на ближнє?','Коли наближається зустрічне авто','Ніколи','Лише в місті','Тільки в тунелі','Дальнє світло засліплює зустрічних водіїв.'],
['Де зупиняються перед знаком STOP?','Перед стоп-лінією','Посеред перехрестя','Після перехрестя','Де видно краще','Якщо лінії немає — перед краєм перехрещуваної дороги.']
];

function mkO(R,c,w){return sh([{t:c,c:1}].concat(w.map(function(t){return{t:t,c:0}})),R)}
function signQ(s,R){return{lv:1,sg:s[0],q:'Що означає цей знак?',o:mkO(R,s[1],pick(SG.filter(function(z){return z!=s}),3,R).map(function(z){return z[1]})),x:'Це знак «'+s[1]+'».'}}
function txtQ(d,lv,R){return{lv:lv,q:d[0],o:mkO(R,d[1],d.slice(2,5)),x:d[5]}}
function sceneQ(t,R){
 var sc=genScene(t,R),ls=sc.cars.map(function(c){return c.l}),ord=[].concat.apply([],sc.pl).map(function(c){return c.l}),q,o;
 if(t=='first'){q='Хто проїжджає перехрестя першим?';o=mkO(R,'Автомобіль '+sc.pl[0][0].l,ls.filter(function(l){return l!=sc.pl[0][0].l}).map(function(l){return'Автомобіль '+l}).concat(['Усі одночасно']).slice(0,3))}
 else{q='Який порядок проїзду перехрестя?';var cor=ord.join(' → '),ps=[];sh(ls,R).forEach(function(){});
  [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].forEach(function(p){var s=p.map(function(i){return ls[i]}).join(' → ');if(s!=cor)ps.push(s)});o=mkO(R,cor,pick(ps,3,R))}
 return{lv:2,sc:sc,q:q,o:o,x:'Порядок: '+ord.join(' → ')+'. '+sc.why.join('; ')+'.'};
}


/* ===== додаткові знаки й питання ===== */
var _si=si;si=function(t){var m={
 roundabout:'<circle cx="60" cy="60" r="54" fill="#1d4fb8"/><circle cx="60" cy="60" r="26" fill="none" stroke="#fff" stroke-width="9"/><g fill="#fff"><polygon points="60,20 74,38 46,38"/><polygon points="60,20 74,38 46,38" transform="rotate(120 60 60)"/><polygon points="60,20 74,38 46,38" transform="rotate(240 60 60)"/></g>',
 deadend:'<rect x="6" y="6" width="108" height="108" rx="10" fill="#1d4fb8"/><rect x="54" y="48" width="12" height="58" fill="#fff"/><rect x="28" y="30" width="64" height="14" fill="#d62020"/>',
 noovertake:'<circle cx="60" cy="60" r="54" fill="#d62020"/><circle cx="60" cy="60" r="42" fill="#fff"/><rect x="34" y="44" width="22" height="42" rx="6" fill="#d62020"/><rect x="64" y="44" width="22" height="42" rx="6" fill="#111"/>'};return m[t]||_si(t)};
SG.push(['roundabout','Круговий рух'],['deadend','Тупик'],['noovertake','Обгін заборонено']);
TD.push(
['Ви під’їжджаєте до залізничного переїзду, шлагбаум опущено. Що робити?','Зупинитись і чекати, поки відкриють','Об’їхати шлагбаум','Прискоритись і проскочити','Пройти пішки й залишити авто','Об’їзд опущеного шлагбаума заборонений і смертельно небезпечний.'],
['Авто знесло на повороті передньою віссю. Що робити?','Скинути газ і зменшити кут повороту керма','Різко додати газу','Різко повернути кермо сильніше','Різко загальмувати','Зменшіть швидкість і кут повороту — зчеплення повернеться.'],
['Під час обгону з-за повороту з’явилося зустрічне авто. Що робити?','Гальмувати й повернутися на свою смугу','Продовжити обгін на повній швидкості','Різко повернути ліворуч','Лише посигналити','Безпека важливіша за завершення обгону.'],
['Вночі вас засліплює зустрічний автомобіль. Що робити?','Знизити швидкість і дивитися на правий край смуги','Заплющити очі','Увімкнути дальнє світло у відповідь','Різко загальмувати','Орієнтуйтесь на правий край, не дивіться у фари.']);
TF.push(
['Яка максимальна швидкість у житловій зоні?','20 км/год','30 км/год','40 км/год','50 км/год','У житловій зоні пішоходи мають перевагу, а швидкість обмежена 20 км/год.'],
['Що означає розмітка «зебра» на дорозі?','Нерегульований пішохідний перехід','Зона паркування','Кінець дороги','Заборона зупинки','Перед нею поступіться пішоходам.'],
['Який номер єдиного екстреного виклику в Україні?','112','911','999','100','Також: 101 — рятувальники, 102 — поліція, 103 — швидка.'],
['Що означає жовтий (не мигаючий) сигнал світлофора?','Рух заборонено, крім випадків, коли зупинка неможлива без екстреного гальмування','Рух дозволено','Прискоритись','Дозволено лише праворуч','Жовтий попереджає про зміну сигналу.'],
['Коли дозволено вмикати протитуманні фари?','У тумані, снігопаді, за сильного дощу','Завжди','Лише вдень','Лише на автомагістралі','У звичайних умовах вони засліплюють інших.'],
['Хто має перевагу, якщо ви повертаєте праворуч на зелений, а пішоходи переходять дорогу?','Пішоходи','Автомобіль','Той, хто швидше','Велосипедист','Пішоходам, що переходять, треба дати дорогу.'],
['Знак «Обгін заборонено» діє…','До найближчого перехрестя або знака, що скасовує','Лише в населеному пункті','Лише вночі','5 км','Також його скасовує знак «Кінець зони».'],
['Яку дистанцію слід тримати до переднього авто?','Достатню, щоб уникнути зіткнення за різкого гальмування','Не більше 1 м','Не має значення','Скільки дозволяє затор','Дистанція залежить від швидкості та дорожніх умов.'],
['Що робити першим після ДТП?','Увімкнути аварійку, виставити знак, викликати 112','Виїхати з місця','Не втручатися й піти','Пересунути постраждалих','Спочатку безпека місця події й виклик допомоги.']);
var EM=[
['ДТП, є постраждалі. Що робити першим?','Увімкнути аварійку, виставити знак, викликати 112','Забрати постраждалих у свою машину','Поїхати далі','Знімати відео','Безпека місця події й виклик допомоги — перші кроки.'],
['Із-під капота йде дим. Що робити?','Зупинитись, вимкнути двигун, вийти, відійти, викликати 101/112','Додати газу й доїхати до СТО','Відкрити капот і гасити водою','Їхати з відкритими вікнами','Не відкривайте капот: приплив повітря розпалює вогонь.'],
['Двигун заглох на залізничному переїзді. Що робити?','Негайно вивести людей і відійти від колій','Далі заводити двигун у салоні','Чекати в салоні','Штовхати авто, поки не підʼїхав потяг','Життя важливіше за авто — швидко залиште переїзд.'],
['На трасі лежить великий предмет, оминути не вийде. Що робити?','Знизити швидкість, увімкнути аварійку, зупинитись, попередити інших','Різко змінити смугу','Проїхати зверху на швидкості','Посигналити й їхати далі','Безпечніше зупинитись і попередити водіїв.'],
['Авто потрапило у воду й починає тонути. Що робити першим?','Відчинити або розбити вікно, відстебнути ремінь і виходити','Чекати допомоги в салоні','Відчиняти двері до заповнення салону','Дзвонити й сидіти','Двері блокує тиск води — виходьте через вікно одразу.'],
['Постраждалий без свідомості, але дихає. Що робити?','Покласти в стійке бокове положення й викликати 103/112','Посадити й напоїти водою','Залишити без допомоги','Рухати головою різко','Стійке бокове положення зберігає прохідність дихальних шляхів.'],
['Сильна злива, дороги не видно. Що робити?','Знизити швидкість, увімкнути ближнє світло, збільшити дистанцію або зупинитись','Збільшити швидкість','Увімкнути дальнє світло','Їхати по краю смуги','Видимість упала — швидкість і дистанція мають це врахувати.'],
['На швидкості тріснуло лобове скло. Що робити?','Не панікувати, знизити швидкість, змістити авто на узбіччя','Різко загальмувати','Розбити скло повністю на ходу','Їхати далі на швидкості','Плавно зупиняйтесь у безпечному місці.'],
['Позаду авто зі спецсигналами та сиреною. Що робити?','Притиснутись праворуч і пропустити','Прискоритись','Різко зупинитись на смузі','Їхати по лівій смузі','Дайте дорогу, не створюючи небезпеки.'],
['Уночі на трасі зламалось авто. Що робити?','Аварійка, знак аварійної зупинки (30 м), відійти за відбійник','Залишитись у салоні без світла','Стояти на проїзній частині й махати','Вимкнути всі вогні','Знак ставлять не ближче 30 м поза населеним пунктом.']];
var EMT=['ДТП з постраждалими','пожежа в автомобілі','відмова гальм','сильна злива чи туман','поломка на трасі вночі','дикі тварини на дорозі','ожеледиця','затоплена дорога','раптове погіршення самопочуття водія','зіткнення на перехресті'];
var LS=[
['Знаки пріоритету','«Головна дорога» дає перевагу на перехресті. «Дати дорогу» зобов’язує поступитися. «STOP» вимагає обов’язкової зупинки перед стоп-лінією, навіть коли дорога вільна.','sg'],
['Рівнозначні перехрестя','Діє правило «перешкода праворуч»: поступіться тому, хто справа. Повертаючи ліворуч, пропустіть зустрічних, які їдуть прямо чи праворуч. Трамвай має перевагу на рівнозначному перехресті.','sc'],
['Головна й другорядна дороги','На другорядній поступайтесь усім, хто на головній. Серед автомобілів на головній діють ті самі правила: ліворуч — поступитися зустрічному, що їде прямо чи праворуч.','sc'],
['Швидкість','У населеному пункті — 50 км/год, поза ним — 90, на дорозі для автомобілів — 110, на автомагістралі — 130. У житловій зоні — 20.','tf'],
['Небезпечні ситуації','Не робіть різких рухів. Занос — скинути газ і кермувати в бік заносу. Аквапланування — не гальмувати різко. Туман — ближнє світло, менша швидкість, більша дистанція.','td'],
['Світлофор і регулювальник','Сигнал регулювальника сильніший за світлофор, а світлофор — за знаки пріоритету. Жовтий мигаючий означає нерегульоване перехрестя чи перехід.','tf'],
['Пішоходи й переходи','Нерегульований перехід: зупиніться й пропустіть пішохода. Зупинка на переході та ближче ніж 10 метрів до нього заборонена.','tf'],
['Екстрені ситуації','При ДТП: аварійка, знак аварійної зупинки (10 м у населеному пункті, 30 м поза ним), дзвінок 112, допомога постраждалим. Не гасіть пожежу під капотом, відкривши його.','em']];
var ST=[['Знаки: старт',[['sg',5,0]]],['Знаки: розширення',[['sg',6,1]]],['Рівнозначні перехрестя',[['sc',4,{rd:'eq',t:'first'}]]],['Головна й другорядна',[['sc',4,{rd:'main'}]]],['Небезпечні ситуації',[['td',5]]],['Знаки на слух',[['au',6]]],['Швидкість і правила',[['tf',7]]],['Світлофори й регулювальник',[['tf',5],['sc',2,{t:'order'}]]],['Екстрені ситуації (ШІ)',[['em',5]]],['Мікс: початківець',[['mix',8]]],['Складні перехрестя',[['sc',5,{t:'order'}]]],['Фінальний іспит',[['mix',12]]]];
var CATN={sg:'Знаки',sc:'Перехрестя',td:'Небезпечні ситуації',tf:'Правила',au:'Знаки на слух',em:'Екстрені ситуації'},CD={sg:100,tf:110,td:120,au:130,sc:140,em:140},MIXK=['sg','au','td','tf','sc','em'];
var REC={sg:'повтори етапи 1–2 та урок «Знаки пріоритету»',sc:'дивись анімацію проїзду після відповіді й урок про перехрестя',td:'прочитай урок «Небезпечні ситуації»: без різких рухів',tf:'пройди швидке тренування з правил',au:'тренуй знаки на слух',em:'пройди екстрені ситуації з ШІ'};
var SK=[['s0','shirt','Синя футболка',{}],['s1','shirt','Жилет регулювальника',{stage:2}],['s2','shirt','Куртка таксиста',{tasks:50}],['s3','shirt','Смокінг',{pro:1}],['h0','hat','Без капелюха',{}],['h1','hat','Кепка',{tasks:10}],['h2','hat','Шолом гонщика',{elo:200}],['h3','hat','Корона',{pro:1}],['g0','gl','Без окулярів',{}],['g1','gl','Сонцезахисні',{streak:3}],['g2','gl','Авіатори',{pro:1}],['c0','car','Червоне авто',{}],['c5','car','Зелене авто',{streak:7}],['c2','car','Синє авто',{elo:150}],['c1','car','Жовте таксі',{stage:4}],['c3','car','Неонове авто',{pro:1}],['c4','car','Золоте авто',{pro:1}]];
var CAR={c0:'#e53935',c1:'#ffc400',c2:'#1e88e5',c3:'#00e5ff',c4:'#d4af37',c5:'#2e9e4f'},LG=[[1000,'Гросмейстер'],[800,'Майстер'],[600,'Досвідчений'],[400,'Водій'],[250,'Учень'],[0,'Новачок']];
var SITE='https://idriver.ai/';

/* ===== будівник питань ===== */
function auQ(s,R){return{lv:1,audioSign:s[0],au:'Знак: '+s[1],q:'Прослухай і обери знак',o:sh([{sg:s[0],c:1,n:s[1]}].concat(pick(SG.filter(function(z){return z!=s}),3,R).map(function(z){return{sg:z[0],c:0,n:z[1]}})),R),x:'Це був знак «'+s[1]+'».'}}
function bq(k,R,o,st){var q;st=st||1;
 if(k=='sg')q=signQ(pick(o?SG:SG.slice(0,7),1,R)[0],R);else if(k=='au')q=auQ(pick(SG,1,R)[0],R);
 else if(k=='td')q=txtQ(pick(TD,1,R)[0],3,R);else if(k=='tf')q=txtQ(pick(TF,1,R)[0],4,R);
 else if(k=='em'){q=txtQ(pick(EM,1,R)[0],3,R);q.T=20}
 else{var t=(o&&o.t)||(R()<.5?'first':'order'),rd=o&&o.rd,n=0;do{q=sceneQ(t,R)}while(rd&&(rd=='eq')!=(q.sc.road=='eq')&&++n<40);
  var w=q.sc.why.join(' ');q.tag=q.sc.road!='eq'?'пріоритет головної дороги':/зустрічному/.test(w)?'поворот ліворуч':'перешкода праворуч'}
 return fx(q,k,st)}
function fx(q,k,st){q.cat=k;q.d=CD[k]+((st||1)-1)*20;if(!q.tag)q.tag=CATN[k];return q}
function key(q){return q.q+(q.sg||q.au||'')}
async function buildQs(spec,st){var qs=[],u={};
 for(var a=0;a<spec.length;a++){var s=spec[a];for(var j=0;j<s[1];j++){var k=s[0]=='mix'?pick(MIXK,1,Math.random)[0]:s[0],q=null;
  if(k=='em'&&aiOk())q=await aiQ(st);
  if(!q)for(var z=0;z<8;z++){q=bq(k,Math.random,s[2],st);if(!u[key(q)]||q.sc)break}
  u[key(q)]=1;if(st==12)q.T=20;qs.push(q)}}
 return qs}
function buildDuel(R){var qs=[];pick(SG,2,R).forEach(function(s){qs.push(fx(signQ(s,R),'sg'))});['first','order','first'].forEach(function(t){qs.push(bq('sc',R,{t:t}))});pick(TD,2,R).forEach(function(d){qs.push(fx(txtQ(d,3,R),'td'))});pick(TF,3,R).forEach(function(d){qs.push(fx(txtQ(d,4,R),'tf'))});return sh(qs,R)}

/* ===== профіль, збереження, вхід ===== */
var app=$('app'),P=null,uid=null,dbr=null,auth=null,cloud=false,svT,TAB='home',inQ=false,G,D=null,tm,left,M={},smp,emT,sel=0,SUB='skin',dm=location.hash.match(/^#duel-([A-Z0-9]{4})$/),chal=(location.hash.match(/^#vyklyk-(\d+)$/)||[null,null])[1];
window.PDR_FIREBASE_CONFIG={apiKey:'AIzaSyDQDVUZ978wnutx-u_wrP5T3bwgh2x1Y1o',authDomain:'pdr-game.firebaseapp.com',projectId:'pdr-game',appId:'1:536426561692:web:b43c35e8ff6f863abe6d59',recaptchaV3SiteKey:''};
function firebaseReady(){try{if(!firebase||!window.PDR_FIREBASE_CONFIG.apiKey||!window.PDR_FIREBASE_CONFIG.authDomain||!window.PDR_FIREBASE_CONFIG.projectId||!window.PDR_FIREBASE_CONFIG.appId)return false;var f=firebase.apps.length?firebase.app():firebase.initializeApp(window.PDR_FIREBASE_CONFIG);auth=f.auth();dbr=f.firestore();cloud=true;return true}catch(e){return false}}
function newP(user){return{nick:user.displayName||'Водій',photo:user.photoURL||'',email:user.email||'',elo:100,hist:[100],tot:0,streak:0,maxs:0,last:'',days:[],st:{},err:[],stage:1,done:{},carAt:0,eq:{shirt:'s0',hat:'h0',gl:'g0',car:'c0'},pro:0,ai:{d:'',n:0},auto:0,emAt:0,lang:'uk',voice:'uk-UA',surprise:[]}}
function save(){if(!P)return;clearTimeout(svT);svT=setTimeout(function(){try{localStorage.setItem('pdr-guest',JSON.stringify(P))}catch(e){}},300)}
function td(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function yd(){return td(new Date(Date.now()-864e5))}
function curStreak(){return(P.last==td()||P.last==yd())?P.streak:0}
function touch(){var t=td();if(P.last==t)return;P.streak=P.last==yd()?P.streak+1:1;P.last=t;P.days=P.days.concat(t).slice(-30);P.maxs=Math.max(P.maxs,P.streak)}
function tmo(p,ms){return Promise.race([p,new Promise(function(r){setTimeout(function(){r(null)},ms)})])}
function ld(t){return'<div class="card"><p>'+t+'</p></div>'}
function toast(m){var e=$('ts');e.textContent=m;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.opacity=0},2600)}
function site(){if(SITE)window.open(SITE,'_blank');else toast('Адресу сайту ЯВодій ще не додано (константа SITE)')}
function boot(){$('hd').innerHTML='';var r=null;try{r=JSON.parse(localStorage.getItem('pdr-guest')||'null')}catch(e){}P=Object.assign(newP({}),r||{});uid='guest';save();start()}
function start(){armEm();if(dm){TAB='duel';render();enterDuel(dm[1])}else render()}

/* ===== рейтинг, статистика, скіни ===== */
function elo(q,ok){var E=1/(1+Math.pow(10,(q.d-P.elo)/400)),n=Math.max(100,P.elo+24*((ok?1:0)-E));P.elo=n}
function lg(){for(var i=0;i<LG.length;i++)if(P.elo>=LG[i][0])return LG[i][1]}
function cor(q){var o=q.o.filter(function(o){return o.c})[0];return o.t||o.n}
function rec(q,ok,ch){var c=q.cat||'tf',s=P.st[c]||(P.st[c]={n:0,ok:0});s.n++;if(ok){s.ok++;P.tot++}else{P.err=P.err.concat({c:c,t:q.tag||CATN[c],q:String(q.q).slice(0,90),r:cor(q),a:ch||'—'}).slice(-40)}touch()}
function isU(s){var r=s[3];return(!r.stage||P.done[r.stage])&&(!r.tasks||P.tot>=r.tasks)&&(!r.elo||P.elo>=r.elo)&&(!r.streak||P.maxs>=r.streak)&&(!r.pro||P.pro)}
function why(s){var r=s[3];return r.pro?'Premium 💎':r.stage?'Пройди етап '+r.stage:r.tasks?r.tasks+' правильних відповідей':r.elo?'Рейтинг '+r.elo:r.streak?'Секретна умова':'Ще не відкрито'}
function unl(){return SK.filter(isU).map(function(s){return s[0]})}
function avatar(e,s){
 var c={s0:'#71866f',s1:'#d4a64c',s2:'#59605a',s3:'#4f4946'}[e.shirt]||'#71866f',id='av'+Math.random().toString(36).slice(2,8),o='<svg width="'+s+'" height="'+s+'" viewBox="0 0 100 100" role="img" aria-label="Персонаж водія"><defs><linearGradient id="'+id+'skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7d9bc"/><stop offset=".7" stop-color="#e9b995"/><stop offset="1" stop-color="#cc967b"/></linearGradient><linearGradient id="'+id+'hair" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#64452f"/><stop offset="1" stop-color="#33261f"/></linearGradient><linearGradient id="'+id+'coat" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a4b099"/><stop offset="1" stop-color="'+c+'"/></linearGradient></defs><circle cx="50" cy="50" r="49" fill="#efe3d1"/><ellipse cx="50" cy="96" rx="37" ry="29" fill="url(#'+id+'coat)"/><path d="M43 61h14v14H43z" fill="url(#'+id+'skin)"/><path d="M32 39c0-15 8-23 19-23 13 0 20 9 19 25l-2 14c-2 12-10 19-17 19S35 67 33 55z" fill="url(#'+id+'skin)"/><ellipse cx="31" cy="48" rx="3.3" ry="6" fill="#dca98b"/><ellipse cx="69" cy="48" rx="3.3" ry="6" fill="#dca98b"/><path d="M31 43c0-19 8-29 21-29 12 0 21 10 19 28l-4-7c-7 1-13-2-18-7-4 7-10 11-18 12z" fill="url(#'+id+'hair)"/><path d="M39 43q4-3 8 0M54 43q4-3 8 0" fill="none" stroke="#684a3b" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="43" cy="47" rx="1.7" ry="2.1" fill="#302923"/><ellipse cx="58" cy="47" rx="1.7" ry="2.1" fill="#302923"/><path d="M50 48l-2 8q2 2 5 0M45 61q5 3 10 0" fill="none" stroke="#ae6d5c" stroke-width="1.5" stroke-linecap="round"/><path d="M40 66q10 5 20 0" fill="none" stroke="#d4937c" stroke-width="2" opacity=".7"/>';
 if(e.shirt=='s1')o+='<path d="M35 75l-4 25m34-25 4 25" stroke="#f1d35d" stroke-width="5"/><path d="M50 75v24" stroke="#f8e7ad" stroke-width="2"/>';
 if(e.shirt=='s3')o+='<path d="M43 72l7 7 7-7 7 28H36z" fill="#f8f5ed"/><path d="M47 77h6l-3 5z" fill="#a94f43"/>';
 if(e.gl=='g1')o+='<rect x="34" y="42" width="14" height="9" rx="3" fill="#30332e" stroke="#ad9873"/><rect x="52" y="42" width="14" height="9" rx="3" fill="#30332e" stroke="#ad9873"/><path d="M48 46h4" stroke="#6a5742" stroke-width="2"/>';
 if(e.gl=='g2')o+='<ellipse cx="41" cy="47" rx="8" ry="6" fill="#b89a57" fill-opacity=".5" stroke="#9a772f" stroke-width="1.5"/><ellipse cx="59" cy="47" rx="8" ry="6" fill="#b89a57" fill-opacity=".5" stroke="#9a772f" stroke-width="1.5"/><path d="M49 46h2" stroke="#9a772f"/>';
 if(e.hat=='h1')o+='<path d="M28 37q2-22 22-22t22 22z" fill="#b84f41"/><path d="M27 35h37q9 0 11 5H29z" fill="#914538"/><circle cx="50" cy="29" r="3" fill="#e5b975"/>';
 if(e.hat=='h2')o+='<path d="M27 43q-4-28 23-31 27 3 23 31l-7 2-3-13H37l-3 13z" fill="#60798a" stroke="#405764" stroke-width="2"/><path d="M38 32h24" stroke="#d5dfdc" stroke-width="3"/>';
 if(e.hat=='h3')o+='<path d="M32 31l3-17 11 11 4-15 6 15 11-11 2 17z" fill="#d4af62" stroke="#98773c" stroke-width="2"/>';
 return o+'</svg>'}
function carSvg(c){return'<svg width="56" height="56" viewBox="0 0 56 56"><rect x="16" y="5" width="24" height="46" rx="9" fill="'+c+'"/><rect x="19" y="14" width="18" height="10" rx="3" fill="#d6ecff"/><rect x="19" y="34" width="18" height="8" rx="3" fill="#d6ecff"/></svg>'}
function aiOk(){var t=td();if(P.ai.d!=t)P.ai={d:t,n:0};return P.pro||P.ai.n<3}
function analyze(){
 var cs=Object.keys(P.st).filter(function(k){return P.st[k].n>=3}).map(function(k){return[k,P.st[k].ok/P.st[k].n]}).sort(function(a,b){return a[1]-b[1]});
 if(!cs.length)return['Пройди кілька завдань — і тут з’явиться розбір сильних і слабких тем.'];
 var L=['Найслабша тема: «'+CATN[cs[0][0]]+'» — '+Math.round(cs[0][1]*100)+'% правильних. Порада: '+REC[cs[0][0]]+'.'],s=cs[cs.length-1];
 if(cs.length>1&&s[1]>cs[0][1])L.push('Сильна сторона: «'+CATN[s[0]]+'» ('+Math.round(s[1]*100)+'%).');
 var tc={};P.err.forEach(function(e){tc[e.t]=(tc[e.t]||0)+1});var tt=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a]})[0];
 if(tt&&tc[tt]>=2)L.push('Найчастіше помиляєшся в темі «'+tt+'» ('+tc[tt]+' разів серед останніх помилок).');
 return L}

/* ===== ШІ ===== */
async function getSample(){if(smp!==undefined)return smp;try{smp=window.PDR_AI_READY?await tmo(window.PDR_AI_READY,12000):null;return smp}catch(e){return null}}
async function aiQ(st){
 var s=await getSample();if(!s)return null;
  try{var response=await s.generateContent('Створи ОДНЕ тестове завдання з ПДР України про екстрену ситуацію на дорозі. Тема: '+pick(EMT,1,Math.random)[0]+'. Відповідай ЛИШЕ JSON без markdown: {"q":"питання до 30 слів","correct":"правильна відповідь до 12 слів","wrong":["хибна 1","хибна 2","хибна 3"],"x":"пояснення до 25 слів"}. Українською. Правильна відповідь має бути однозначною, відповідати ПДР і безпечній практиці.');var raw=response.response.text().replace(/^\s*```(?:json)?|\s*```\s*$/g,'').trim(),r=JSON.parse(raw);
  var ok=r&&typeof r.q=='string'&&typeof r.correct=='string'&&typeof r.x=='string'&&Array.isArray(r.wrong)&&r.wrong.length==3&&r.wrong.every(function(w){return typeof w=='string'&&w!=r.correct});
  if(!ok||r.q.length>260||r.correct.length>140)return null;
  P.ai.n++;save();var q={lv:3,ai:1,q:r.q,o:mkO(Math.random,r.correct,r.wrong),x:'🤖 '+r.x,T:20};return fx(q,'em',st||1)}catch(e){return null}}
async function aiAsk(prompt,box){
  var s=await getSample();if(!s){box.textContent='ШІ ще не налаштований для цього Firebase-проєкту.';return}
 if(!aiOk()){box.innerHTML='Безкоштовний ліміт ШІ на сьогодні вичерпано (3 запити). <a href="#" id="pl">Відкрити Premium 💎</a>';$('pl').onclick=function(e){e.preventDefault();go('pro')};return}
 box.textContent='🤖 Думаю…';
  try{var r=await s.generateContent(prompt);P.ai.n++;save();box.textContent=r.response.text()+'\n\n⚠️ ШІ може помилятися — перевіряй за текстом ПДР (zakon.rada.gov.ua).'}catch(e){box.textContent='Не вдалося отримати відповідь. Перевір Firebase AI Logic та ліміт Gemini Free Tier.'}}
function armEm(){clearTimeout(emT);emT=setTimeout(function(){if(inQ||!P||TAB=='duel'||Date.now()-P.emAt<3e5)return armEm();P.emAt=Date.now();
 $('ov').innerHTML='<div class="mod"><div class="card"><h2>🚨 Екстрена ситуація!</h2><p>На дорозі щось сталося. Встигнеш правильно зреагувати за 20 секунд?</p><button class="btn" id="oy">Прийняти виклик</button><button class="btn g" id="on">Пізніше</button></div></div>';
 $('oy').onclick=function(){$('ov').innerHTML='';startEm()};$('on').onclick=function(){$('ov').innerHTML='';armEm()}},(50+Math.random()*50)*1000)}
async function startEm(){setQ(1);app.innerHTML=ld('🤖 Готуємо екстрену ситуацію…');var q=aiOk()?await aiQ(1):null;if(!q)q=bq('em',Math.random,0,1);begin([q],'Екстрена ситуація',{})}

/* ===== озвучення ===== */
var CS='speechSynthesis' in window;
function say(t){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t),locale=P&&P.voice||'uk-UA';u.lang=locale;var vs=speechSynthesis.getVoices(),v=vs.filter(function(x){return x.lang.toLowerCase()==locale.toLowerCase()})[0]||vs.filter(function(x){return x.lang.toLowerCase().indexOf(locale.slice(0,2).toLowerCase())==0})[0];if(v)u.voice=v;u.rate=.92;u.pitch=.96;speechSynthesis.speak(u)}catch(e){toast('Озвучення не підтримується цим браузером')}}
function spk(q){if(q.audioSign){var names={en:{stop:'Stop',yield:'Give way',main:'Priority road',noentry:'No entry',speed:'Speed limit fifty',cross:'Pedestrian crossing',nostop:'No stopping',nopark:'No parking',oneway:'One-way traffic',kids:'Children'},pl:{stop:'Stop',yield:'Ustąp pierwszeństwa',main:'Droga z pierwszeństwem',noentry:'Zakaz wjazdu',speed:'Ograniczenie prędkości do pięćdziesięciu',cross:'Przejście dla pieszych',nostop:'Zakaz zatrzymywania',nopark:'Zakaz postoju',oneway:'Droga jednokierunkowa',kids:'Dzieci'}},z=SG.filter(function(x){return x[0]==q.audioSign})[0];return((names[(P.voice||'uk-UA').slice(0,2)]||{})[q.audioSign]||'Знак: '+z[1])}var t=q.q;if(q.sc)t+='. '+q.sc.cars.map(function(c){return'Автомобіль '+c.l+' їде '+MV[c.m]}).join('. ');if(!q.o[0].sg)t+='. Варіанти: '+q.o.map(function(o,i){return(i+1)+'. '+o.t}).join('. ');return t}

/* ===== навігація ===== */
var TABS=[['home','🏠','Головна'],['map','🗺️','Мапа'],['duel','⚔️','Дуель'],['learn','📚','Навчання'],['me','👤','Профіль']];
var UI_EN=[['Привіт,','Hello,'],['Продовжити подорож','Continue journey'],['Швидке тренування','Quick practice'],['Знаки на слух','Signs by sound'],['Екстрена ситуація','Road emergency'],['Дізнатися більше','Learn more'],['Статистика','Statistics'],['Налаштування','Settings'],['Головні убори','Headwear'],['Одягнено','Equipped'],['Одягнути','Equip'],['Мова інтерфейсу','Interface language'],['Мова озвучення','Voice language'],['Скинути прогрес','Reset progress'],['Автоозвучення питань','Read questions aloud'],['Розумний аналіз помилок','Smart mistake analysis'],['Рейтинг (ELO)','Rating (ELO)'],['Теми','Topics'],['Останні помилки','Recent mistakes'],['Етап','Stage'],['Почати етап','Start stage'],['Їхати далі','Continue'],['Спробувати ще раз','Try again'],['Ще тренування','Practice again'],['Кинь виклик другу','Challenge a friend'],['Перейти на сайт ЯВодій','Visit ЯВодій website'],['Прослухай і обери знак','Listen and choose the sign'],['Слухати','Listen'],['Далі','Next'],['Результат','Results'],['Рейтинг','Rating'],['Навчання','Learn'],['Профіль','Profile'],['Головна','Home'],['Мапа','Map'],['Дуель','Duel'],['Грати','Play'],['Образ','Character'],['Авто','Car'],['Окуляри','Glasses'],['Одяг','Clothes'],['Готово!','Complete!'],['На головну','Home'],['балів','points'],['правильних','correct'],['Завантаження…','Loading…'],['Запитати','Ask'],['Прослухати','Play audio'],['Тренувати тему','Practice topic'],['Преміум','Premium'],['Увімк.','On'],['вимк.','off']],
 UI_PL=[['Привіт,','Cześć,'],['Продовжити подорож','Kontynuuj podróż'],['Швидке тренування','Szybki trening'],['Знаки на слух','Znaki ze słuchu'],['Екстрена ситуація','Sytuacja awaryjna'],['Дізнатися більше','Dowiedz się więcej'],['Статистика','Statystyki'],['Налаштування','Ustawienia'],['Головні убори','Nakrycia głowy'],['Одягнено','Założono'],['Одягнути','Załóż'],['Мова інтерфейсу','Język interfejsu'],['Мова озвучення','Język lektora'],['Скинути прогрес','Zresetuj postęp'],['Автоозвучення питань','Czytaj pytania na głos'],['Розумний аналіз помилок','Analiza błędów'],['Рейтинг (ELO)','Ranking (ELO)'],['Теми','Tematy'],['Останні помилки','Ostatnie błędy'],['Етап','Etap'],['Почати етап','Rozpocznij etap'],['Їхати далі','Jedź dalej'],['Спробувати ще раз','Spróbuj ponownie'],['Ще тренування','Ćwicz ponownie'],['Кинь виклик другу','Rzuć wyzwanie'],['Перейти на сайт ЯВодій','Odwiedź stronę ЯВодій'],['Прослухай і обери знак','Posłuchaj i wybierz znak'],['Слухати','Słuchaj'],['Далі','Dalej'],['Результат','Wynik'],['Рейтинг','Ranking'],['Навчання','Nauka'],['Профіль','Profil'],['Головна','Start'],['Мапа','Mapa'],['Дуель','Pojedynek'],['Грати','Graj'],['Образ','Postać'],['Авто','Samochód'],['Окуляри','Okulary'],['Одяг','Ubrania'],['Готово!','Gotowe!'],['На головну','Strona główna'],['балів','punktów'],['правильних','poprawnych'],['Завантаження…','Ładowanie…'],['Запитати','Zapytaj'],['Прослухати','Odtwórz audio'],['Тренувати тему','Ćwicz temat'],['Преміум','Premium'],['Увімк.','Wł.'],['вимк.','wył.']];
function localizeUI(){if(!P||P.lang=='uk'){document.documentElement.lang='uk';return}var a=P.lang=='pl'?UI_PL:UI_EN;document.documentElement.lang=P.lang;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){var t=n.nodeValue;for(var i=0;i<a.length;i++)t=t.split(a[i][0]).join(a[i][1]);if(t!=n.nodeValue)n.nodeValue=t}}
new MutationObserver(function(){localizeUI()}).observe(app,{childList:true,subtree:true,characterData:true});
function setQ(v){inQ=!!v;$('nav').style.display=v?'none':'flex'}
function hdr(){$('hd').innerHTML='<span>🏆 '+Math.round(P.elo)+'</span><span>'+(P.pro?'💎':'')+'</span><button class="av" id="hav" aria-label="Профіль">'+avatar(P.eq,34)+'</button>';$('hav').onclick=function(){go('me')}}
function nav(){$('nav').innerHTML=TABS.map(function(t){return'<button data-t="'+t[0]+'" class="'+(TAB==t[0]?'on':'')+'"><span>'+t[1]+'</span>'+t[2]+'</button>'}).join('')}
$('nav').onclick=function(e){var b=e.target.closest('button');if(b)go(b.dataset.t)};
function render(){app.onclick=null;setQ(0);hdr();nav();({home:viewHome,map:viewMap,duel:viewDuel,learn:viewLearn,me:viewMe,pro:viewPro})[TAB]();localizeUI()}
function go(t){TAB=t;stop3d();cancelAnimationFrame(raf);try{speechSynthesis.cancel()}catch(e){}clearInterval(tm);if(t!='duel')D=null;render()}
function begin(qs,title,meta){if(!qs.length)return toast('Не вдалося підготувати завдання');G={qs:qs,i:0,score:0,ok:0,title:title,meta:meta||{},e0:P.elo,u0:unl()};ask()}
async function runSpec(spec,title,st,meta){setQ(1);app.innerHTML=ld('🤖 Готуємо завдання…');begin(await buildQs(spec,st),title,meta)}

/* ===== екрани ===== */
function viewHome(){
 app.innerHTML='<div class="card hero" style="display:flex;gap:16px;align-items:center">'+avatar(P.eq,72)+'<div><h2 style="margin:0">Привіт, '+esc(P.nick)+'!</h2><p style="margin:2px 0">'+lg()+' · рейтинг '+Math.round(P.elo)+'</p></div></div>'+
 (chal!==null?'<div class="pill">Тобі кинули виклик! Результат друга: <b>'+chal+'</b> балів. Пройди швидке тренування й порівняй.</div>':'')+
 '<div class="card"><h2>Грати</h2><button class="btn" data-a="map">🗺️ Продовжити подорож (етап '+P.stage+')</button><button class="btn b" data-a="quick">⚡ Швидке тренування (10 питань)</button><button class="btn g" data-a="au">🎧 Знаки на слух</button><button class="btn g" data-a="em">🚨 Екстрена ситуація (ШІ)</button></div>'+
 (P.pro?'':'<div class="card"><h2>💎 Premium</h2><p>Безліміт ШІ-завдань, розумний ШІ-аналіз помилок і ексклюзивні скіни.</p><button class="btn g" data-a="pro">Дізнатися більше</button></div>')+
 '<button class="btn g" data-a="site">🌐 Перейти на сайт ЯВодій</button>';
 app.onclick=function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;if(a=='map'||a=='pro')go(a);else if(a=='site')site();else if(a=='em')startEm();else if(a=='au')runSpec([['au',5]],'Знаки на слух',1);else runSpec([['mix',10]],'Швидке тренування',1,{quick:1})}
}
function viewPro(){
 app.innerHTML='<div class="card"><h1>💎 Premium</h1><p>• Більше ШІ-завдань про екстрені ситуації<br>• Детальний ШІ-аналіз помилок<br>• Ексклюзивні скіни персонажа й авто</p><p><b>План:</b> 99 ₴/міс — попередня ціна.</p><div class="pill">Підписка стане доступною після підключення платіжного сервісу. Зараз оплата не списується.</div><button class="btn" disabled>Оплата незабаром</button><button class="btn g" id="bk">Назад</button></div>';
 $('bk').onclick=function(){go('home')}}
function viewLearn(){
 app.innerHTML='<div class="card"><h2>📚 Онлайн-навчання</h2><p>Короткі уроки з озвученням і тренуванням теми.</p>'+LS.map(function(l,i){return'<details class="ls"><summary>'+l[0]+'</summary><p style="color:var(--tx)">'+l[1]+'</p>'+(CS?'<button class="btn g" data-sp="'+i+'">🔊 Прослухати</button>':'')+'<button class="btn b" data-tr="'+l[2]+'">Тренувати тему</button></details>'}).join('')+'</div><div class="card"><h2>🤖 ШІ-інструктор</h2><p>Постав питання з ПДР — отримаєш пояснення. '+(P.pro?'Безліміт.':'Безкоштовно: 3 запити на день.')+'</p><textarea id="tq" rows="3" maxlength="300" placeholder="Наприклад: хто має перевагу при повороті ліворуч?"></textarea><button class="btn" id="ta">Запитати</button><pre id="tr"></pre></div>';
 $('ta').onclick=function(){var q=$('tq').value.trim();if(q)aiAsk('Ти — інструктор з правил дорожнього руху України. Відповідай українською, до 120 слів, за чинними ПДР; якщо не впевнений — скажи про це. Питання учня: '+q,$('tr'))};
 app.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.sp)say(LS[b.dataset.sp][0]+'. '+LS[b.dataset.sp][1]);else if(b.dataset.tr)runSpec([[b.dataset.tr,6,1]],'Тренування',1)}}
function viewMe(){
 var lk=P.eq;
 app.innerHTML='<div class="card" style="text-align:center">'+avatar(P.eq,110)+'<h2 style="margin:8px 0 0">'+esc(P.nick)+(P.pro?' 💎':'')+'</h2><p>'+lg()+' · рейтинг '+Math.round(P.elo)+' · правильних '+P.tot+'</p></div><div class="tabs"><button data-s="skin" class="'+(SUB=='skin'?'on':'')+'">Образ</button><button data-s="stat" class="'+(SUB=='stat'?'on':'')+'">Статистика</button><button data-s="set" class="'+(SUB=='set'?'on':'')+'">Налаштування</button></div><div id="sb"></div>';
 var b=$('sb');
 if(SUB=='skin'){b.innerHTML=[['shirt','Одяг'],['hat','Головні убори'],['gl','Окуляри'],['car','Авто']].map(function(g){return'<div class="card"><h2>'+g[1]+'</h2><div class="tiles">'+SK.filter(function(s){return s[1]==g[0]}).map(function(s){var u=isU(s),on=P.eq[s[1]]==s[0],e=Object.assign({},P.eq);e[s[1]]=s[0];return'<button class="tile'+(on?' on':'')+(u?'':' lk')+'" data-id="'+s[0]+'">'+(g[0]=='car'?carSvg(CAR[s[0]]):avatar(e,56))+'<b>'+s[2]+'</b><small>'+(on?'✅ Одягнено':u?'Одягнути':'🔒 '+why(s))+'</small></button>'}).join('')+'</div></div>'}).join('')}
 if(SUB=='stat'){
  var h=P.hist,mn=Math.min.apply(0,h),mx=Math.max.apply(0,h),r=mx-mn||1,pts=h.map(function(v,i){return(i/Math.max(h.length-1,1)*280+10).toFixed(1)+','+(70-(v-mn)/r*60).toFixed(1)}).join(' ');
  b.innerHTML='<div class="card"><h2>Рейтинг (ELO)</h2><svg viewBox="0 0 300 80" style="width:100%"><polyline points="'+pts+'" fill="none" stroke="var(--ac2)" stroke-width="3"/></svg><p>Старт — 100. Рейтинг росте за правильні відповіді, а за складні питання даються більші бали.</p></div><div class="card"><h2>Теми</h2>'+Object.keys(CATN).map(function(k){var s=P.st[k]||{n:0,ok:0},p=s.n?Math.round(s.ok/s.n*100):0;return'<p style="margin:8px 0 2px;color:var(--tx)">'+CATN[k]+' — '+(s.n?p+'% ('+s.ok+'/'+s.n+')':'ще немає даних')+'</p><div class="mb"><i style="width:'+p+'%"></i></div>'}).join('')+'</div><div class="card"><h2>🧠 Розумний аналіз помилок</h2>'+analyze().map(function(l){return'<p style="color:var(--tx)">• '+esc(l)+'</p>'}).join('')+'<button class="btn b" id="aa">🤖 Розбір від ШІ'+(P.pro?'':' (Premium)')+'</button><pre id="ar"></pre>'+(P.err.length?'<h2 style="margin-top:14px">Останні помилки</h2>'+P.err.slice(-4).reverse().map(function(e){return'<p>❌ '+esc(e.q)+'<br>✅ '+esc(e.r)+'</p>'}).join(''):'')+'</div>';
  $('aa').onclick=function(){if(!P.pro){go('pro');return}aiAsk('Ти — інструктор з ПДР України. Проаналізуй статистику учня й дай 4–5 коротких пунктів плану тренувань українською (до 150 слів). Дані (JSON): '+JSON.stringify({elo:Math.round(P.elo),теми:P.st,помилки:P.err.slice(-15).map(function(e){return{тема:e.t,питання:e.q,правильно:e.r,обрано:e.a}})}),$('ar'))}}
 if(SUB=='set'){
  b.innerHTML='<div class="card"><h2>Налаштування</h2><label class="setting-label">Мова інтерфейсу<select id="lang"><option value="uk">Українська</option><option value="en">English</option><option value="pl">Polski</option></select></label><label class="setting-label">Мова озвучення<select id="voice"><option value="uk-UA">Українська</option><option value="en-US">English</option><option value="pl-PL">Polski</option></select></label><button class="btn g" id="au">🔊 Автоозвучення питань: '+(P.auto?'увімк.':'вимк.')+'</button><button class="btn g" id="pr">💎 Premium: '+(P.pro?'активний':'не активний')+'</button><button class="btn g" id="st">🌐 Сайт ЯВодій</button><div class="pill">👤 Гостьовий режим · прогрес зберігається в цьому браузері</div><button class="btn g" id="lo">Скинути прогрес</button></div>';
  $('lang').value=P.lang||'uk';$('voice').value=P.voice||'uk-UA';$('lang').onchange=function(){P.lang=this.value;save();viewMe();localizeUI()};$('voice').onchange=function(){P.voice=this.value;save()};$('au').onclick=function(){P.auto=P.auto?0:1;save();viewMe()};$('pr').onclick=function(){go('pro')};$('st').onclick=site;
  $('lo').onclick=function(){if(!confirm('Скинути весь прогрес у цьому браузері?'))return;try{localStorage.removeItem('pdr-guest')}catch(e){}P=newP({});uid='guest';save();go('home')};
 }
 app.onclick=function(e){var s=e.target.closest('[data-s]');if(s){SUB=s.dataset.s;viewMe();return}var t=e.target.closest('.tile');if(!t)return;var k=SK.filter(function(x){return x[0]==t.dataset.id})[0];if(!isU(k)){if(k[3].pro)go('pro');else toast('🔒 '+why(k));return}P.eq[k[1]]=k[0];save();hdr();viewMe()}}

/* ===== 3D-мапа ===== */
function stop3d(){if(M.raf)cancelAnimationFrame(M.raf);try{if(M.ren){M.ren.dispose();M.ren.domElement.remove()}}catch(e){}M={}}
function lbl(n,col){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(32,32,31,0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(32,32,26,0,7);x.fill();x.fillStyle='#fff';x.font='bold 34px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(n,32,34);var s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(2.2,2.2,1);return s}
function start3d(box,from,to){
 stop3d();if(typeof THREE=='undefined'){box.innerHTML='<p style="padding:20px;color:#17202e">3D недоступне на цьому пристрої — користуйся списком етапів нижче.</p>';return}
 try{
  var N=ST.length,W=box.clientWidth||340,H=300,ren=new THREE.WebGLRenderer({antialias:true});ren.setSize(W,H);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.domElement.style.cssText='width:100%;height:100%;display:block';ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));box.appendChild(ren.domElement);
  var sc=new THREE.Scene();sc.background=new THREE.Color(0xcfe6f3);sc.fog=new THREE.Fog(0xcfe6f3,28,90);var cam=new THREE.PerspectiveCamera(58,W/H,.1,200);
  sc.add(new THREE.HemisphereLight(0xe8f4ff,0x6f8f62,.95));var dl=new THREE.DirectionalLight(0xfff3dc,.85);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);var sk=dl.shadow.camera;sk.left=-16;sk.right=16;sk.top=16;sk.bottom=-16;sk.near=1;sk.far=70;sc.add(dl,dl.target);
  var gr=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshLambertMaterial({color:0x8fb27c}));gr.receiveShadow=true;gr.rotation.x=-Math.PI/2;gr.position.set(0,-.02,-70);sc.add(gr);
  var pts=[];for(var i=0;i<N;i++)pts.push(new THREE.Vector3(Math.sin(i*1.1)*7,0,-i*12));var cv=new THREE.CatmullRomCurve3(pts);
  function rn(t){var g=cv.getTangentAt(t),l=Math.hypot(g.x,g.z)||1;return new THREE.Vector3(-g.z/l,0,g.x/l)}
  function rib(w,y,col){var v=[],ix=[],S=260;for(var j=0;j<=S;j++){var t=j/S,p=cv.getPointAt(t),n=rn(t);v.push(p.x-n.x*w,y,p.z-n.z*w,p.x+n.x*w,y,p.z+n.z*w);if(j<S){var a=j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}var ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3));ge.setIndex(ix);sc.add(new THREE.Mesh(ge,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide})))}
   rib(3.1,.02,0xb7ab93);rib(2.45,.04,0xf2f0ea);rib(2.2,.06,0x3a3c40);for(var d=0;d<N*2;d++){var mt=(d+.5)/(N*2),mp=cv.getPointAt(mt),mg=cv.getTangentAt(mt),dash=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,1.55),new THREE.MeshBasicMaterial({color:0xf1d89c}));dash.position.set(mp.x,.085,mp.z);dash.rotation.y=Math.atan2(mg.x,mg.z);sc.add(dash)}
  for(var k=0;k<N;k++){var t=k/(N-1),p=cv.getPointAt(t),n=rn(t),col=P.done[k+1]?0x2e9e4f:(k+1==P.stage?0xffc400:0x888888);
   var pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,2.8,10),new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:.25,roughness:.4}));pole.castShadow=true;pole.position.set(p.x+n.x*3.4,1.4,p.z+n.z*3.4);sc.add(pole);
   var sp=lbl(k+1,'#'+('000000'+col.toString(16)).slice(-6));sp.position.set(p.x+n.x*3.4,3.7,p.z+n.z*3.4);sc.add(sp)}
  function tree(){var g=new THREE.Group(),r=Math.random(),m=function(c){return new THREE.MeshLambertMaterial({color:c,flatShading:true})};
   var tk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,1.3,6),m(0x6b4a2b));tk.position.y=.65;g.add(tk);
   if(r<.6){for(var i=0;i<3;i++){var c=new THREE.Mesh(new THREE.ConeGeometry(1.25-i*.3,1.5,8),m(i%2?0x2f7d3c:0x3a8c48));c.position.y=1.7+i*.85;g.add(c)}}
   else{var cl=[0x5da34a,0x6fb356,0x4f9640];for(var j=0;j<4;j++){var b=new THREE.Mesh(new THREE.IcosahedronGeometry(.8+Math.random()*.35,0),m(cl[j%3]));b.position.set((Math.random()-.5)*.9,2+Math.random()*.9,(Math.random()-.5)*.9);g.add(b)}}
   var z=.8+Math.random()*.7;g.scale.set(z,z,z);g.rotation.y=Math.random()*6;g.traverse(function(o){o.castShadow=true});return g}
  for(var q=0;q<120;q++){var t2=Math.random(),pp=cv.getPointAt(t2),n2=rn(t2),sd=(Math.random()<.5?-1:1)*(5+Math.random()*16),tr=tree();tr.position.set(pp.x+n2.x*sd,0,pp.z+n2.z*sd);sc.add(tr)}
  for(var q=0;q<50;q++){var t3=Math.random(),p3=cv.getPointAt(t3),n3=rn(t3),s3=(Math.random()<.5?-1:1)*(3.8+Math.random()*6),rk=new THREE.Mesh(new THREE.DodecahedronGeometry(.25+Math.random()*.3,0),new THREE.MeshLambertMaterial({color:0x8d8f8a,flatShading:true}));rk.position.set(p3.x+n3.x*s3,.18,p3.z+n3.z*s3);rk.rotation.set(Math.random()*3,Math.random()*3,0);rk.castShadow=true;sc.add(rk)}
  var car=new THREE.Group(),cc=new THREE.MeshStandardMaterial({color:CAR[P.eq.car]||CAR.c0,roughness:.35,metalness:.25});if(P.eq.car=='c3'){cc.emissive=new THREE.Color(0x00a8c0)}
   var sh=new THREE.Shape();sh.moveTo(-1.15,.28);sh.lineTo(1.15,.28);sh.lineTo(1.2,.56);sh.quadraticCurveTo(1.18,.74,.92,.76);sh.lineTo(.5,.8);sh.lineTo(.26,1.12);sh.lineTo(-.5,1.12);sh.lineTo(-.78,.8);sh.lineTo(-1.12,.76);sh.quadraticCurveTo(-1.22,.72,-1.2,.5);sh.lineTo(-1.15,.28);
   var bd=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:3}),cc);bd.rotation.y=-Math.PI/2;bd.position.x=.45;bd.castShadow=true;car.add(bd);
   var gs=new THREE.Shape();gs.moveTo(.44,.83);gs.lineTo(.24,1.06);gs.lineTo(-.47,1.06);gs.lineTo(-.7,.83);gs.lineTo(.44,.83);
   var gl=new THREE.Mesh(new THREE.ExtrudeGeometry(gs,{depth:1.12,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0x1c2733,metalness:.5,roughness:.15}));gl.rotation.y=-Math.PI/2;gl.position.x=.56;car.add(gl);
   [[.36,.6,1.27,0xfff2c8],[-.36,.6,1.27,0xfff2c8],[.36,.6,-1.27,0xff3b30],[-.36,.6,-1.27,0xff3b30]].forEach(function(l){var li=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.06),new THREE.MeshBasicMaterial({color:l[3]}));li.position.set(l[0],l[1],l[2]);car.add(li)});
   [1.28,-1.28].forEach(function(z){var bp=new THREE.Mesh(new THREE.BoxGeometry(1.04,.1,.08),new THREE.MeshStandardMaterial({color:0x2a2b2d,roughness:.6}));bp.position.set(0,.38,z);car.add(bp)});
   var wheels=[];[[-.56,.82],[.56,.82],[-.56,-.82],[.56,-.82]].forEach(function(w){var wh=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.22,20),new THREE.MeshLambertMaterial({color:0x1f2022}));var rm=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.24,10),new THREE.MeshStandardMaterial({color:0xcfd3d6,metalness:.6,roughness:.3}));wh.add(rm);wh.castShadow=true;wh.rotation.z=Math.PI/2;wh.position.set(w[0],.3,w[1]);car.add(wh);wheels.push(wh)});sc.add(car);
   M={ren:ren,t:from/(N-1),f:from/(N-1),to:to/(N-1),t0:performance.now(),dur:2400,mv:from!=to,wheels:wheels,last:performance.now()};
  M.drive=function(i){M.f=M.t;M.to=i/(N-1);M.t0=performance.now();M.dur=Math.max(900,Math.abs(M.to-M.f)*(N-1)*700);M.mv=true};
  var cp=null;
  (function loop(now){
   if(!box.isConnected){stop3d();return}
    var dt=Math.min((now-M.last)/1000,.05);M.last=now;if(M.mv){var u=Math.min(1,(now-M.t0)/M.dur);M.t=M.f+(M.to-M.f)*(u*u*(3-2*u));if(u>=1)M.mv=false}if(M.wheels)M.wheels.forEach(function(w){w.rotation.x+=dt*5});
   var tt=Math.min(Math.max(M.t,0),1),p=cv.getPointAt(tt),g=cv.getTangentAt(tt),l=Math.hypot(g.x,g.z)||1,fx2=g.x/l,fz2=g.z/l,rx=-fz2,rz=fx2;
   car.position.set(p.x+rx*.65,0,p.z+rz*.65);car.rotation.y=Math.atan2(fx2,fz2);
   var tg=new THREE.Vector3(car.position.x-fx2*7.5,4.6,car.position.z-fz2*7.5);if(!cp){cp=tg;cam.position.copy(tg)}else cam.position.lerp(tg,.12);
   cam.lookAt(car.position.x+fx2*5,1,car.position.z+fz2*5);dl.position.set(car.position.x+10,24,car.position.z+8);dl.target.position.copy(car.position);dl.target.updateMatrixWorld();ren.render(sc,cam);M.raf=requestAnimationFrame(loop)})(performance.now());
 }catch(e){stop3d();box.innerHTML='<p style="padding:20px;color:#17202e">3D недоступне на цьому пристрої — користуйся списком етапів нижче.</p>'}
}
function viewMap(){
 sel=Math.min(sel||P.stage,P.stage);
 app.innerHTML='<div class="card"><div id="m3" style="height:300px;border-radius:12px;overflow:hidden;background:#9fd4ff"></div><div class="chips" id="cp"></div><h2 id="mt"></h2><p id="md"></p><button class="btn" id="mg">▶ Почати етап</button></div>';
 function info(){$('cp').innerHTML=ST.map(function(s,i){var n=i+1,c=P.done[n]?'✅':n>P.stage?'🔒':n;return'<button class="chip'+(n==sel?' on':'')+(n>P.stage?' lk':'')+'" data-n="'+n+'">'+c+'</button>'}).join('');var s=ST[sel-1],d=P.done[sel];$('mt').textContent='Етап '+sel+': '+s[0];$('md').textContent=(d?'Найкращий результат: '+'⭐'.repeat(d)+'. ':'')+'Потрібно ≥60% правильних відповідей'+(sel==9?'. Завдання створює ШІ.':'.')}
 info();start3d($('m3'),P.carAt||0,sel-1);P.carAt=sel-1;save();
 $('cp').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;var n=+b.dataset.n;if(n>P.stage)return toast('Спочатку пройди попередні етапи');sel=n;info();if(M.drive)M.drive(n-1);P.carAt=n-1;save()};
 $('mg').onclick=function(){runSpec(ST[sel-1][1],'Етап '+sel+': '+ST[sel-1][0],sel,{stage:sel})};
}

/* ===== вікторина ===== */
function ask(){
 var q=G.qs[G.i],T=G.duel?12:(q.T||0),done=false,ic=q.o[0].sg;setQ(1);
 var vis=q.sg?'<div class="sign">'+sign(q.sg)+'</div>':q.au?'<div class="sign" style="flex-direction:column;align-items:center"><button class="btn b" id="sp" style="width:auto;padding:16px 28px;font-size:20px">🔊 Слухати</button>'+(CS?'':'<p>Озвучення недоступне: «'+esc(q.au)+'»</p>')+'</div>':q.sc?'<div id="sv">'+scene(q.sc)+'</div><div class="lg">'+legend(q.sc)+'</div><p class="lg">'+cap(q.sc)+'</p>':'';
 app.innerHTML='<div class="top"><span>'+esc(G.duel?'Дуель · '+(G.i+1)+'/'+G.qs.length:G.title+' · '+(G.i+1)+'/'+G.qs.length)+'</span><span id="vs">Бали: '+G.score+(T?' · ⏱ <b id="tm">'+T+'</b>':'')+'</span><button class="x" id="qx" aria-label="Вийти">✕</button></div><div class="bar"><i style="width:'+(G.i/G.qs.length*100)+'%"></i></div><div class="card">'+vis+(q.ai?'<p class="lg">🤖 Завдання згенеровано ШІ — ШІ може помилятися, звіряйся з текстом ПДР</p>':'')+'<div style="display:flex;gap:8px;align-items:flex-start;justify-content:space-between"><h2>'+esc(q.q)+'</h2>'+((!q.au&&CS)?'<button class="spk" id="sp" aria-label="Озвучити">🔊</button>':'')+'</div><div id="os" class="'+(ic?'ig':'')+'"></div><div class="fb" id="fb"></div></div>';
 var box=$('os');
 $('qx').onclick=function(){clearInterval(tm);try{speechSynthesis.cancel()}catch(e){}if(G.duel&&D){D.r.presence({dn:1});D=null;location.hash='';dm=null}go(G.duel?'home':TAB)};
 if($('sp'))$('sp').onclick=function(){say(spk(q))};
 if(CS&&(P.auto||q.au))setTimeout(function(){if(!done)say(spk(q))},300);
 function fin(pick){
  if(done)return;done=true;clearInterval(tm);try{speechSynthesis.cancel()}catch(e){}var gain=0,b=box.children,ok=pick>=0&&!!q.o[pick].c;
  q.o.forEach(function(o,k){b[k].disabled=true;if(o.c)b[k].className=(ic?'opt ok':'opt ok');else if(k===pick)b[k].className='opt no'});
  if(ok){gain=10+(T?Math.round(left/T*5):0);G.score+=gain;G.ok++}
  rec(q,ok,pick>=0?(q.o[pick].t||q.o[pick].n):'');if(!G.duel)elo(q,ok);
  var msg=(pick<0?'⌛ Час вийшов. ':ok?'✅ +'+gain+' балів. ':'❌ Неправильно. ')+esc(q.x);
  if(G.duel){$('fb').innerHTML=msg+'<p>Чекаємо суперника…</p>';G.wait=1;var idx=G.i;D.r.presence({ans:G.i+1,sc:G.score});vsR(oppP());nextT();setTimeout(function(){if(G&&G.wait&&G.i==idx&&!G.adv){G.adv=1;adv()}},15000);return}
  $('fb').innerHTML=msg+(q.sc?'<button class="btn g" id="rp">▶ Показати проїзд</button>':'')+'<button class="btn b" id="nx">'+(G.i==G.qs.length-1?'Результат':'Далі')+'</button>';
  if(q.sc){play(q.sc);$('rp').onclick=function(){play(q.sc)}}
  $('nx').onclick=function(){cancelAnimationFrame(raf);G.i++;if(G.i>=G.qs.length)finish();else ask()};
 }
 q.o.forEach(function(o,k){var b=document.createElement('button');b.className='opt';if(ic)b.innerHTML=sign(o.sg).replace(/width="120" height="120"/,'width="84" height="84"');else b.textContent=o.t;b.onclick=function(){fin(k)};box.appendChild(b)});
 if(T){left=T;tm=setInterval(function(){left--;var e=$('tm');if(e)e.textContent=left;if(left<=0)fin(-1)},1000)}
}
function finish(){
 var n=G.qs.length,pc=G.ok/n,m=G.meta||{},st=0;
 if(m.stage){st=pc>=1?3:pc>=.8?2:pc>=.6?1:0;if(st){P.done[m.stage]=Math.max(P.done[m.stage]||0,st);if(m.stage==P.stage&&P.stage<ST.length)P.stage++}}
 P.hist=P.hist.concat(Math.round(P.elo)).slice(-60);save();
 var nu=SK.filter(function(s){return isU(s)&&G.u0.indexOf(s[0])<0}),dl=Math.round(P.elo-G.e0),link=location.href.split('#')[0]+'#vyklyk-'+G.score;
  var milestones=[3,7,14,30],surprise=milestones.filter(function(x){return P.streak==x&&(P.surprise||[]).indexOf(x)<0&&Math.random()<.72})[0];if(surprise){P.surprise=(P.surprise||[]).concat(surprise);save()}
  app.innerHTML='<div class="card res">'+(m.stage?'<div style="font-size:44px">'+(st?'⭐'.repeat(st):'🔁')+'</div><h2>'+(st?'Етап '+m.stage+' пройдено!':'Етап не пройдено')+'</h2>':'<div style="font-size:44px">🏁</div><h2>Готово!</h2>')+'<div class="big">'+G.score+'</div><p>балів · правильних '+G.ok+' з '+n+'</p><p>Рейтинг: <b>'+Math.round(P.elo)+'</b> ('+(dl>=0?'+':'')+dl+')</p>'+(chal!==null&&m.quick?'<p><b>'+(G.score>chal?'Ти переміг(ла) друга! 🎉':G.score<chal?'Друг випередив тебе ('+chal+')':'Нічия з другом!')+'</b></p>':'')+'</div>'+
 (nu.length?'<div class="card"><h2>🎁 Нові скіни!</h2><p>'+nu.map(function(s){return esc(s[2])}).join(', ')+'</p><button class="btn g" id="sk">Одягнути в профілі</button></div>':'')+
  (m.stage&&st?'<button class="btn" id="nx">🚗 Їхати далі</button>':m.stage?'<button class="btn" id="nx">Спробувати ще раз</button>':m.quick?'<button class="btn" id="nx">Ще тренування</button>':'<button class="btn" id="nx">Головна</button>')+(m.quick?'<button class="btn b" id="ch">⚔️ Кинь виклик другу</button><div id="lk"></div>':'')+(m.stage?'<button class="btn g" id="hm">Головна</button>':'');
 $('nx').onclick=function(){if(m.stage&&st){sel=0;go('map')}else if(m.stage)runSpec(ST[m.stage-1][1],'Етап '+m.stage+': '+ST[m.stage-1][0],m.stage,m);else if(m.quick)runSpec([['mix',10]],'Швидке тренування',1,{quick:1});else go('home')};if($('hm'))$('hm').onclick=function(){go('home')};
  if(surprise)setTimeout(function(){$('ov').innerHTML='<div class="mod"><div class="card surprise"><div style="font-size:42px">🔥</div><p class="eyebrow">НЕСПОДІВАНКА</p><h2>Ти вже '+surprise+' дні поспіль за кермом навчання!</h2><p>Твоя звичка стає міцнішою. Забирай цей вогник і продовжуй у власному темпі.</p><button class="btn" id="surprise-close">Чудово</button></div></div>';var c=$('surprise-close');if(c)c.onclick=function(){$('ov').innerHTML=''}},650)
 if($('sk'))$('sk').onclick=function(){SUB='skin';go('me')};
 if($('ch'))$('ch').onclick=function(){var txt='Я набрав(ла) '+G.score+' балів у ПДР-батлі! Зможеш краще?',sw=function(){$('lk').innerHTML='<input readonly value="'+link+'" onfocus="this.select()"><p>Скопіюй посилання й надішли другу.</p>'};try{if(navigator.share){navigator.share({title:'ПДР-батл',text:txt,url:link}).catch(sw);return}}catch(e){}try{navigator.clipboard.writeText(txt+' '+link).then(function(){$('lk').innerHTML='<p>✅ Посилання скопійовано!</p>'},sw)}catch(e){sw()}};
}

/* ===== дуель у реальному часі (room: presence) ===== */
function mkCode(){var c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<4;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
function viewDuel(){
 app.innerHTML='<div class="card"><h1>⚔️ Виклик другу</h1><p>Пройди коротке тренування, надішли результат і порівняй бали. Особистий рейтинг ELO зростає під час тренувань.</p><button class="btn" id="challenge-practice">⚡ Почати тренування</button><div class="pill">Дуель у реальному часі з кімнатами ще не під’єднана.</div></div>';
 $('challenge-practice').onclick=function(){runSpec([['mix',10]],'Швидке тренування',1,{quick:1})};
}
async function enterDuel(code){
 setQ(1);app.innerHTML='<div class="card"><h2>Ця кімната не під’єднана</h2><p>Запусти тренування й поділися результатом з другом.</p><button class="btn" id="bk">До виклику друга</button></div>';$('bk').onclick=function(){dm=null;go('duel')};return;
 var jr=r;try{if(r.join)jr=await r.join('duel'+code.toLowerCase())||r}catch(e){}
 D={r:jr,code:code,ph:'lobby'};G=null;jr.presence({nk:P.nick,el:Math.round(P.elo),rd:0,ans:0,sc:0,dn:0});jr.onPeers(onP);
 var link=location.href.split('#')[0]+'#duel-'+code;
 app.innerHTML='<div class="card"><h2>Кімната '+code+'</h2><div id="lb"></div><p>Надішли посилання другу:</p><input readonly value="'+link+'" onfocus="this.select()"><button class="btn" id="rd">Я готовий</button><button class="btn g" id="bk">Вийти</button></div>';
 $('rd').onclick=function(){$('rd').disabled=true;D.me=1;jr.presence({rd:1});onP()};$('bk').onclick=function(){D=null;location.hash='';dm=null;go('home')};lobbyR(null);
}
function oppP(){if(!D)return null;var a=D.r.peers().filter(function(p){return!p.isMe&&p.kind=='viewer'&&p.presence&&p.presence.nk});return a.length?a[0].presence:null}
function onP(){if(!D)return;var o=oppP();if(D.ph=='lobby')lobbyR(o);else if(D.ph=='play'){vsR(o);nextT()}else endR(o)}
function lobbyR(o){var e=$('lb');if(!e)return;e.innerHTML='<div class="pl"><span>'+esc(P.nick)+' (ти)</span><span>'+(D.me?'✅ готовий':'…')+'</span></div><div class="pl"><span>'+(o?esc(String(o.nk).slice(0,14)):'Очікуємо друга…')+'</span><span>'+(o?(o.rd?'✅ готовий':'…'):'')+'</span></div>';if(D.me&&o&&o.rd)startD()}
function startD(){if(D.ph!='lobby')return;D.ph='play';var n=3;app.innerHTML='<div class="card" style="text-align:center"><p>Старт через</p><div class="big" id="cd">3</div></div>';
 var t=setInterval(function(){n--;if(n>0){$('cd').textContent=n;return}clearInterval(t);var qs=buildDuel(mkR(D.code));G={qs:qs,i:0,score:0,ok:0,duel:1,title:'Дуель',meta:{},e0:P.elo,u0:unl()};ask()},1000)}
function vsR(o){var e=$('vs');if(e&&G&&o)e.innerHTML='Ти '+G.score+' · '+esc(String(o.nk).slice(0,14))+' '+(+o.sc||0)}
function nextT(){if(!G||!G.wait||G.adv)return;var o=oppP();if(!o||(+o.ans||0)>=G.i+1||o.dn){G.adv=1;setTimeout(adv,1400)}}
function adv(){if(!G||!D)return;G.i++;G.wait=0;G.adv=0;if(G.i>=G.qs.length){D.ph='end';D.r.presence({dn:1,sc:G.score,ans:G.qs.length});endR(oppP());return}ask()}
function endR(o){
 var os=o?(+o.sc||0):0,fin=o&&o.dn,me=G.score,t=!fin?'Суперник ще грає…':me>os?'Ти переміг(ла)! 🏆':me<os?'Переміг суперник. Реванш?':'Нічия!';
 if(fin&&D.d==null){var oe=+o.el||100,S=me>os?1:me<os?0:.5,E=1/(1+Math.pow(10,(oe-P.elo)/400));D.d=Math.round(Math.max(100,P.elo+32*(S-E))-P.elo);P.elo=Math.max(100,P.elo+32*(S-E));P.hist=P.hist.concat(Math.round(P.elo)).slice(-60);save();hdr()}
 app.innerHTML='<div class="card res"><p>Дуель · кімната '+D.code+'</p><div class="big">'+me+'</div><p>твій рахунок · правильних '+G.ok+' з '+G.qs.length+'</p><h2>'+t+'</h2><p>'+(o?esc(String(o.nk).slice(0,14)):'Суперник')+': <b>'+os+'</b></p>'+(D.d!=null?'<p>Рейтинг: '+Math.round(P.elo)+' ('+(D.d>=0?'+':'')+D.d+')</p>':'')+'</div><button class="btn b" id="nw">Нова дуель</button><button class="btn g" id="hm">На головну</button>';
 $('nw').onclick=function(){D=null;location.hash='';dm=null;go('duel')};$('hm').onclick=function(){D=null;location.hash='';dm=null;go('home')};
}
boot();
