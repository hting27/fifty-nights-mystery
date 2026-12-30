var fail=0,dump=[];
for(var n=1;n<=50;n++){var L=buildLevel(n),er=L.bad.slice();
 if((L.uniq||[]).some(function(x){return !x}))er.push('not unique');
 var types=CASES[n-1][7].split(' ');if(new Set(types.map(function(x){return x.split(':')[0]})).size<types.length&&types.filter(function(x){return x[0]!='k'}).length!=new Set(types.map(function(x){return x.split(':')[0]}).filter(function(x){return x!='key'})).size)er.push('dup lock');
 // 重疊檢查
 var os=Object.values(L.objs).filter(function(o){return !o.on});os.forEach(function(o){if(o.x==null||isNaN(o.x))er.push('unplaced '+o.id)});
 var bx=function(o){var e=TYPES[o.type],s=Math.abs(Math.sin(o.r))>.5,w=e.w,d=e.d||.12;return s?[o.x-d/2,o.x+d/2,o.z-w/2,o.z+w/2]:[o.x-w/2,o.x+w/2,o.z-d/2,o.z+d/2]};
 var lay=function(o){return TYPES[o.type].m=='wall'?(o.type=='door'?2:1):(TYPES[o.type].h>1.05?2:0)};
 for(var i=0;i<os.length;i++)for(var j=i+1;j<os.length;j++){var a=bx(os[i]),b=bx(os[j]),la=lay(os[i]),lb=lay(os[j]);if(la!=2&&lb!=2&&la!=lb)continue;if(a[0]<b[1]-.01&&b[0]<a[1]-.01&&a[2]<b[3]-.01&&b[2]<a[3]-.01)er.push('overlap '+os[i].id+'/'+os[j].id)}
 // 從頭破關（只用已取得的線索）
 var round=0,openAll=function(){Object.values(L.spots).forEach(function(s){if(!s.open&&(s.step==null||L.steps[s.step].solved)&&s.obj!='shelf')L.toggle(s.id)});Object.values(L.items).forEach(function(i){if(L.spots[i.at])L.take(i.id)})};
 var order=[];
 while(round++<12&&!L.exit){openAll();
  L.steps.filter(function(s){return !s.solved}).forEach(function(s){if(!s.itemIds.every(function(k){var a=L.items[k].at;return a=='inv'||a=='gone'}))return;
   s.itemIds.forEach(function(k){var it=L.items[k];if(it.hid&&!it.rev){if(it.hid=='micro')L.combine(s.itemIds[1],k);else{var o={mirror:'mirror',heat:'lamp',wash:'sink'}[it.hid];if(!L.objs[o])er.push('missing '+o);L.use(k,o,{on:1})}if(!it.rev)er.push('unrevealed '+it.name)}
    if(it.half&&it.at=='inv')L.combine(k,it.pair);if(it.tool=='battery')L.combine(k,s.itemIds[0]);if(['key','driver'].indexOf(it.tool)>=0||(s.need&&it.tool==s.need))L.use(k,s.obj,{})});
   if(!s.solved){if(s.type=='slide'){var g=L.slide.slice();L.slideSol.forEach(function(m){var e=g.indexOf(8);if([1,3].indexOf(Math.abs(m-e))<0)er.push('bad mv');g[e]=g[m];g[m]=8});L.enter('slide',g)}
    else if(s.type=='lights'){var q=L.lights.slice();L.lightsSol.forEach(function(i){lightsPress(q,i)});L.enter('lights',q)}else L.enter(s.type,s.ans)}
   if(s.solved)order.push(s.i);else er.push('unsolved '+s.type)});
  if(L.items.exit&&L.items.exit.at=='inv')L.use('exit','door',{})}
 openAll();if(!L.exit)er.push('no exit');if(L.evFound()<3)er.push('evidence');
 if(order.join()!=L.steps.map(function(s){return s.i}).join())er.push('sequence break '+order);
 if(er.length){fail++;print(n,er.join(' | '))}
 if(typeof DUMP!='undefined')print('--'+n+' '+L.steps.map(function(s){return s.type+' '+JSON.stringify(s.ans)+' '+s.items.map(function(i){return i.name+':'+(i.body||i.desc).replace(/<[^>]+>/g,' ')}).join('；')}).join('\n   '));
}
print('失敗關卡：'+fail);
