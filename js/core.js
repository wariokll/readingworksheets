(function(global){
'use strict';
const RW=global.RW=global.RW||{};
for(const key of ['kits','dictionary']) RW[key] ||= Object.create(null);
RW.plan ||= [];
RW.util={
 clone: v=>v==null?v:JSON.parse(JSON.stringify(v)),
 own:(o,k)=>!!o && Object.prototype.hasOwnProperty.call(o,k),
 el(tag,cls,txt){const n=document.createElement(tag); if(cls)n.className=cls;if(txt!=null)n.textContent=String(txt);return n},
 button(label,fn,cls){const b=this.el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b},
 id(){return 'custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)},
 list(v){return Array.isArray(v)?v:v==null?[]:[v]},
 kinds:{new:'Новый материал',practice:'Закрепление',control:'Контроль'},
 titles:{warmup:'Разминка',new:'Новый материал',columns:'Читаем по столбикам',ladder:'Лесенка',pyramid:'Пирамидка',chain:'Цепочка',game:'Игра',text:'Читаем вместе',question:'Обсудим',parentTip:'Подсказка родителю',selfAssessment:'Как получилось?',picture:'Иллюстрация'}
};
})(window);
