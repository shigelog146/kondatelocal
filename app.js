import { loadRecipes } from './store.js'
const R = await loadRecipes()
const $=i=>document.getElementById(i),words=i=>$(i).value.split(/[、,，\s]+/).filter(Boolean);
const text=r=>r.name+r.ingredients.join('');
let days=[],checked=[],menu=[],hist=[];try{hist=JSON.parse(localStorage.getItem('kondate-hist'))||[]}catch(e){}
const allergens=()=>[...document.querySelectorAll('input[type=checkbox][value]:checked')].map(e=>e.value);
function pool(role){const a=allergens(),ng=words('ng');return R.filter(r=>r.role===role&&r.minutes<=+$('t').value&&!r.allergens.some(x=>a.includes(x))&&!ng.some(w=>text(r).includes(w)))}
function pick(role){const use=words('use'),g=$('g').value||(menu[0]&&menu[0].g);
 let c=pool(role).filter(r=>!menu.includes(r)&&!days.flat().includes(r));if(!c.length)c=pool(role).filter(r=>!menu.includes(r));
 const score=r=>use.filter(w=>text(r).includes(w)).length*10+(r.g===g?5:0)-(hist.includes(r.id)?3:0)-(menu.some(m=>main(m)&&main(m)===main(r))?4:0)+sceneScore(r)+Math.random()*2;
 return c.map(r=>[score(r),r]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])[0]}
const main=r=>['鶏','豚','牛','鯖','鮭','ぶり','豆腐','卵','じゃがいも','にんじん'].find(w=>r.ingredients[0].includes(w));
const plan={1:['一品','副菜'],2:['主菜','副菜','汁'],3:['主菜','副菜','副菜','汁'],4:['主菜','主菜','副菜','副菜','汁']};
function num(s){const m=s.match(/^(\d+)と(\d+)\/(\d+)$/);if(m)return +m[1]+m[2]/m[3];const[a,b]=s.split('/');return b?a/b:+a}
function fmt(v){const w=Math.floor(v+1e-6),f=v-w;const t=[[0,''],[.25,'1/4'],[1/3,'1/3'],[.5,'1/2'],[2/3,'2/3'],[.75,'3/4'],[1,'']].reduce((a,b)=>Math.abs(b[0]-f)<Math.abs(a[0]-f)?b:a);const n=w+(t[0]===1?1:0);if(!n&&!t[1])return String(Math.round(v*10)/10);return t[1]?(n?n+'と'+t[1]:t[1]):String(n)}
const scale=s=>s.replace(/\d+と\d+\/\d+|\d+\/\d+|\d+(\.\d+)?/g,x=>fmt(num(x)*$('n').value/2));
const split=s=>{const i=s.search(/大さじ|小さじ|\d|少々|ひとつまみ|適宜/);return i<0?[s,'']:[s.slice(0,i),s.slice(i)]};
const amount=s=>{const[a,b]=split(s);return a+' '+scale(b)};
const SCENES={
 kids:/カレー|ハンバーグ|唐揚げ|オムライス|ナポリタン|ミートソース|グラタン|シチュー|コロッケ|ハヤシ|ミートボール|フレンチトースト|そぼろ|照り焼き|コーン|ポテトサラダ|マカロニサラダ|大学いも|おにぎり|焼きそば|餃子|肉じゃが|ハムエッグ/,
 pro:/こだわり/,
 feast:/ステーキ|ちらし|手巻き|すき焼き|刺身|天ぷら|アクアパッツァ|ビーフシチュー|角煮|西京|金目鯛|茶碗蒸し|うずめ飯|お雑煮|栗ご飯|カルパッチョ|生ハム|いなり/,
 home:/煮物|煮しめ|きんぴら|ひじき|おから|切り干し|高野豆腐|筑前煮|里芋|けんちん|粕汁|のっぺい|豚汁|うずめ|ぜんざい|お雑煮|白和え|五目豆|ふろふき|治部煮|炊き込み|肉じゃが|味噌煮|かぼちゃ/,
 drink:/枝豆|板わさ|冷奴|焼き鳥|なめろう|酒蒸し|唐揚げ|手羽|しぐれ煮|ぽん酢|たたき|酢味噌|刺身|塩焼き|だし巻き|餃子|アヒージョ|キムチ|ナムル|無限ピーマン|土佐煮/,
 red:/ステーキ|ハーブソテー|カチャトーラ|ビーフシチュー|ローストビーフ|ボロネーゼ|ミートソース|ハンバーグ|生ハム|牛すじ|牛肉の赤ワイン煮|ラムチョップの香草焼き|合鴨ロースのバルサミコソース|鶏レバーの赤ワイン煮|きのことベーコンのバルサミコ炒め/,
 white:/カルパッチョ|アクアパッツァ|カプレーゼ|サーモン|ボンゴレ|ムニエル|ラペ|マリネ|アヒージョ|ピカタ|サルティン|ブルスケッタ|鶏むね肉の白ワインクリーム|ほたてのレモンバターソテー|あさりの白ワイン蒸し|じゃがいもとアンチョビのソテー|グレープフルーツとえびのサラダ/,
 sake:/刺身|なめろう|酒蒸し|酢味噌|板わさ|塩焼き|西京|煮付け|ぶり大根|酢の物|おひたし|白和え|冷奴|茶碗蒸し|焼き鳥|しぐれ煮|たたき|若竹|潮汁|治部煮|枝豆|湯豆腐|かぶら|なます/};
const sceneScore=r=>{const s=$('scene').value;if(!s)return 0;if(s==='kids'&&/豆板醤|コチュジャン|唐辛子|キムチ|わさび|辛子|カレーペースト|酒粕/.test(r.ingredients.join('')))return -30;return SCENES[s].test(r.name)?12:0};
const isDrink=()=>['drink','red','white','sake'].includes($('scene').value);
const hasRice=m=>m.some(r=>r.ingredients.some(s=>s.startsWith('ご飯')));
const needRice=m=>!isDrink()&&+$('type').value>1&&!hasRice(m);
function makeDay(){menu=[];for(const role of plan[$('type').value]){const r=pick(role);if(r)menu.push(r)}return menu}
function save(){try{localStorage.setItem('kondate-plan',JSON.stringify({ids:days.map(d=>d.map(r=>r.id)),n:$('n').value,type:$('type').value,ng:$('ng').value,scene:$('scene').value,al:allergens(),checked}));localStorage.setItem('kondate-hist',JSON.stringify(days.flat().map(r=>r.id).slice(0,20)))}catch(e){}}
function make(){days=[];checked=[];for(let i=0;i<+$('days').value;i++)days.push(makeDay());save();show()}
function redo(d){const old=days[d];days[d]=[];const all=days.flat().concat(old);days[d]=all.slice(-old.length);const m=makeDay();days[d]=m;checked=[];save();show()}
function swap(d,i){const old=days[d][i];let c=pool(old.role).filter(r=>!days.flat().includes(r));if(!c.length)c=pool(old.role).filter(r=>!days[d].includes(r));if(!c.length){alert_('この条件では、ほかに替えられる料理がありません。');return}days[d][i]=c[Math.floor(Math.random()*c.length)];checked=[];save();show()}
const alert_=t=>{const a=$('al');if(a)a.textContent=t};
function shopping(){const m=new Map();const add=(k,v)=>m.set(k,[...(m.get(k)||[]),v]);
 days.forEach(d=>{d.forEach(r=>r.ingredients.forEach(s=>{const[a,b]=split(s);if(!/^(水|湯)/.test(a))add(a.replace('(ゆで用)',''),b)}));if(needRice(d))add('ご飯','300g')});
 const total=list=>{const sum={},other=[];list.forEach(b=>{const x=b.match(/^(大さじ|小さじ)?(\d+と\d+\/\d+|\d+\/\d+|[\d.]+)(g|ml|個|本|枚|切れ|玉|かけ|丁)?$/);if(x){const k=(x[1]||'')+'|'+(x[3]||'');sum[k]=(sum[k]||0)+num(x[2])}else other.push(scale(b))});
  return Object.entries(sum).map(([k,v])=>{const[p,u]=k.split('|');return p+fmt(v*$('n').value/2)+u}).concat([...new Set(other)]).join(' + ')};
 const season=/塩|醤油|みりん|酒|砂糖|味噌|油|酢|こしょう|だし|素|コンソメ|ケチャップ|ソース|マヨ|醤|ジャン|ナンプラー|カレー粉|粉|ごま|唐辛子/;
 const items=f=>'<ul>'+[...m].filter(([k])=>season.test(k)===f).map(([k,v])=>`<li><label><input type="checkbox" data-k="${k}" ${checked.includes(k)?'checked':''}> ${k} ${total(v)}</label></li>`).join('')+'</ul>';
 return `<h2>買い物リスト(${days.length}日分)</h2><p class="note">生鮮品は日持ちを見て、後の日の肉や魚は冷凍してください。</p>${items(false)}<details><summary>調味料(家にあるか確認)</summary>${items(true)}</details>`}
const recipe=r=>`<details><summary>${r.name}(${r.minutes}分)の作り方</summary><p class="note">${r.tested?"試作済みです。":"試作前の下書きです。"}アレルゲン:${r.allergens.join('、')||'卵・乳・小麦の拾い出しなし'}</p><ul>${r.ingredients.map(s=>`<li>${amount(s)}</li>`).join('')}</ul><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol><p>コツ:${r.tips}</p></details>`;
function show(){const o=$('out');if(!days.some(d=>d.length)){o.innerHTML='<p class="warn">条件に合う料理がありません。条件をゆるめてください。</p>';return}
 const size=plan[$('type').value].length;
 o.innerHTML=`<p class="warn" id="al"></p>${days.some(d=>d.length<size)?'<p class="warn">条件に合う料理が足りず、品数が少ない日があります。</p>':''}${allergens().length?'<p class="warn">市販の調味料や加工品、キムチは、商品の表示を必ず確認してください。</p>':''}
 <p class="note">分量の欄は${$('n').value}人分。手順内の分量は2人分です。肉は中心部75℃で1分以上加熱します。</p>
 ${days.map((m,d)=>`<section class="day"><h2>${d+1}日目 <button data-r="${d}">この日を選び直す</button></h2><div class="zen">${m.map((r,i)=>`<div class="d"><small>${r.g}・${r.role}</small><b>${r.name}</b><button data-s="${d},${i}">ほかの料理にする</button></div>`).join('')}${needRice(m)?'<div class="d"><small>主食</small><b>ご飯</b></div>':''}</div>${m.map(recipe).join('')}</section>`).join('')}${shopping()}`;
 o.querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>swap(...e.dataset.s.split(',').map(Number)));
 o.querySelectorAll('[data-r]').forEach(e=>e.onclick=()=>redo(+e.dataset.r));
 o.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>{checked=e.checked?[...checked,e.dataset.k]:checked.filter(k=>k!==e.dataset.k);save()})}
$('go').onclick=make;
$('n').onchange=()=>{if(days.length){save();show()}};
const reset=()=>{days=[];$('out').innerHTML='<p class="note">条件が変わりました。もう一度「献立を提案する」を押してください。</p>'};
['type','ng','scene'].forEach(i=>$(i).onchange=reset);document.querySelectorAll('input[type=checkbox][value]').forEach(e=>e.onchange=reset);
try{const p=JSON.parse(localStorage.getItem('kondate-plan'));if(p){$('n').value=p.n;$('type').value=p.type;$('ng').value=p.ng;$('scene').value=p.scene||'';if($('scene').selectedIndex<0)$('scene').value='';document.querySelectorAll('input[type=checkbox][value]').forEach(e=>e.checked=p.al.includes(e.value));days=p.ids.map(d=>d.map(id=>R.find(r=>r.id===id)).filter(Boolean));$('days').value=days.length;checked=p.checked;show()}}catch(e){}
