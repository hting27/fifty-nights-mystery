// 獨立解題：只讀玩家看得到的線索文字與場景，算出答案，再與機關接受的答案比對
var bad=0,cnt={},M4=['－－－－－','·－－－－','··－－－','···－－','····－','·····','－····','－－···','－－－··','－－－－·'];
function plain(h){return h.replace(/<\/(p|li|tr|td)>|<br>/g,'\n').replace(/<[^>]+>/g,'')}
function digits(s){return (s.match(/\d/g)||[]).join('')}
function permute(a){return a.length<2?[a]:[].concat.apply([],a.map(function(x,i){return permute(a.slice(0,i).concat(a.slice(i+1))).map(function(q){return [x].concat(q)})}))}
function solveOrder(t,names,pos){var rs=t.split('\n').filter(function(x){return /。$/.test(x)}),N=names.join('|');
 var ok=permute(names).filter(function(q){var at=function(x){return q.indexOf(x)};return rs.every(function(r){var m;
  if(m=r.match(new RegExp('^('+N+')在('+N+')之前。')))return at(m[1])<at(m[2]);if(m=r.match(new RegExp('^('+N+')緊接在('+N+')之後。')))return at(m[1])==at(m[2])+1;
  if(m=r.match(new RegExp('^('+N+')與('+N+')不相鄰。')))return Math.abs(at(m[1])-at(m[2]))>1;if(m=r.match(new RegExp('^('+N+')不在('+pos.join('|')+')。')))return at(m[1])!=pos.indexOf(m[2]);return true})});return ok.length==1?ok[0]:null}
function solveChain(t,names,on){var N=names.join('|'),v={},g=20;while(g--)t.split('\n').forEach(function(r){var m;if(m=r.match(new RegExp('^('+N+')是(..)的。')))v[m[1]]=m[2]==on?1:0;
  if(m=r.match(new RegExp('^('+N+')與('+N+')(相同|相反)。'))){var s=m[3]=='相同'?0:1;if(m[1] in v)v[m[2]]=v[m[1]]^s;else if(m[2] in v)v[m[1]]=v[m[2]]^s}});return names.map(function(x){return v[x]})}
for(var n=1;n<=50;n++){var L=buildLevel(n),rec=CASES[n-1][7].split(' ');L.steps.forEach(function(s,i){
 var it=s.itemIds.map(function(k){return L.items[k]}),b=it.map(function(x){return plain(x.body||x.desc||'')}),t=b[0],a,m,kind=s.type,sc=L.scene,hard=n>15;
 if(['safe','chest','computer','doorpad'].indexOf(s.type)>=0){kind=rec[i].split(':')[1];
  if(kind=='books')a=t.match(/([紅藍綠黃]) → (.) → (.) → (.)/).slice(1).map(function(c){return sc.books[BOOKC.map(function(x){return x[0]}).indexOf(c)]}).join('');
  if(kind=='clock')a=('0'+(sc.clock[0]+(/午後/.test(t)?12:0))).slice(-2)+('0'+sc.clock[1]).slice(-2);
  if(kind=='uv')a=sc.uv;if(kind=='torn')a=digits(b[0])+digits(b[1]);
  if(kind=='calendar'){m=/春/.test(t)?[3,4,5]:/夏/.test(t)?[6,7,8]:/秋/.test(t)?[9,10,11]:[12,1,2];a=m.indexOf(sc.cal.m)<0?'季節錯':('0'+sc.cal.m).slice(-2)+('0'+sc.cal.d).slice(-2)}
  if(kind=='receipt'){a=0;it[0].body.replace(/<td>(\d+) 元<\/td><td>× (\d+)/g,function(_,x,y){a+=x*y});a=''+a}
  if(['mirror','heat','micro','wash'].indexOf(kind)>=0)a=digits(t).slice(0,4);
  if(kind=='equation'){m=t.match(/= (\d+)/g).map(function(x){return +x.slice(2)});var A=m[0]/2,B=m[1]-A,C=m[2]/B;a=''+A+B+C+(m[3]-C)}
  if(kind=='radio'||kind=='morse'){a=t.indexOf(sc.radio.f.toFixed(1))<0&&(b[1]||'').indexOf(sc.radio.f.toFixed(1))<0?'頻率錯':sc.radio.d;if(kind=='morse')for(m=0;m<10;m++)if(it[0].body.indexOf('<td>'+m+'</td><td>'+M4[m]+'</td>')<0)a='電碼表錯'}
  if(kind=='phone')a=digits(t)==sc.phone.t?sc.phone.d:'分機錯';
  if(kind=='letters')a=t.match(/[A-J]+/)[0].split('').map(function(c){return ' ABCDEFGHIJ'.indexOf(c)}).join('');
  if(kind=='roman'){var V={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},r=t.trim().split('');a=''+r.reduce(function(q,c,j){return q+(V[c]<(V[r[j+1]]||0)?-V[c]:V[c])},0)}
  if(kind=='grid'){var rows=it[1].body.split('<tr>').slice(2).map(function(r){return digits(r.replace(/^<td>\d<\/td>/,'').replace(/<[^>]+>/g,' '))});a=t.match(/[A-D][1-4]/g).map(function(c){return rows[c[1]-1]['ABCD'.indexOf(c[0])]}).join('')}
  if(kind=='master'){var tr=[];it[0].body.replace(/<b>(\d{4})<\/b><\/td><td>(\d) 個<\/td><td>(\d) 個/g,function(_,g,x,y){tr.push([g,+x,+y])});var c=[];for(m=0;m<1e4;m++){var d=('000'+m).slice(-4);if(new Set(d).size==4&&tr.every(function(q){var x=0,y=0;for(var j=0;j<4;j++)if(q[0][j]==d[j])x++;else if(d.indexOf(q[0][j])>=0)y++;return x==q[1]&&y==q[2]}))c.push(d)}a=c.length==1?c[0]:'多解 '+c}
 }else if(kind=='key'){a=/書桌/.test(t)?'desk':/矮櫃/.test(t)?'cabinet':'wardrobe';s={ans:s.obj}}
 else if(kind=='shelf'){m=SPEC.map(function(x){return x[0]+'書'});var u=sc.special.map(function(j){return m[j]});a=(hard?solveOrder(t,u,['第一','第二','第三','第四']):t.match(/.書(?= →|\n|$)/g)).map(function(x){return m.indexOf(x)})}
 else if(kind=='symbols'){m=hard?solveOrder(t,t.match(/只用到 (.*)，/)[1].split('、'),['第一格','第二格','第三格','第四格']):t.split('\n')[0].split('　');a=m.map(function(x){return SHAPES.indexOf(x)})}
 else if(kind=='gclock'){m=t.match(/(\d+):(\d+)/);var z=m[1]*60+ +m[2];(t.replace(/\d+:\d+/,'').match(/\d+/g)).forEach(function(x){z-=x});z=(z+720)%720;a=[Math.floor(z/60),z%60]}
 else if(kind=='piano')a=t.split('\n')[0].split('　').map(function(x){return x-(/高了一級/.test(t)?1:0)});
 else if(kind=='fuse')a=hard?solveChain(t,ROOMS,'通電'):ROOMS.map(function(r){return t.indexOf(r)>=0?1:0});
 else if(kind=='candles'){m=['第一支','第二支','第三支','第四支','第五支'];a=hard?solveChain(t,m,'點燃'):m.map(function(r){return t.indexOf(r)>=0?1:0})}
 else if(kind=='statues'){if(hard){var R=['同一個方向','右手邊的方向','相反的方向','左手邊的方向'],x=DIRS.indexOf(t.match(/獅望向(.)方/)[1]),y=(x+R.indexOf(t.match(/鷹望向獅的(.*?)。/)[1]))%4;a=[x,y,(y+R.indexOf(t.match(/鹿望向鷹的(.*?)。/)[1]))%4]}else a=BEASTS.map(function(q){return DIRS.indexOf(t.match(new RegExp(q+'望(.)'))[1])})}
 else if(kind=='valves'){m=t.match(/\d+/g).map(Number);a=hard?[(m[0]+m[2]-m[1])/2,(m[0]+m[1]-m[2])/2,(m[1]+m[2]-m[0])/2]:m.slice(0,3)}
 else if(kind=='wires'){var C=['紅線','黃線','綠線','藍線'];m=hard?solveOrder(t,C,['A孔','B孔','C孔','D孔']):t.match(/.線/g);a=C.map(function(x){return m.indexOf(x)})}
 else return; // 通風口、天平、拼圖、燈格沒有文字密碼
 cnt[kind]=(cnt[kind]||0)+1;if(JSON.stringify(a)!=JSON.stringify(s.ans)){bad++;print('第 '+n+' 關 '+kind+'：線索解出 '+JSON.stringify(a)+'，機關要求 '+JSON.stringify(s.ans))}
})}
print('已比對：'+JSON.stringify(cnt));print('線索與答案不符：'+bad);
