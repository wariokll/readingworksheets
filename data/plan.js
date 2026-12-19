(function(R){'use strict';
const rows=[
['Знакомимся с гласными','А|О|У|Ы|И|Э','а|о|у|ы|и|э',['vowel','','','','','']],
['Читаем прямые слоги','М: прямой слог|Н|Л|Р','м|н|л|р',['cv','','','']],
['Собираем слова','Два одинаковых слога|Два разных слога|Слитно, с ударением','||',['','','']],
['Новые согласные','С и З|В и Ф|П и Б|Т и Д|К и Г|Х','сз|вф|пб|тд|кг|х',['','','','','','']],
['Закрытые слоги','Обратный слог ГС|Закрытый слог СГС|Два слога, последний закрыт','||',['vc','cvc','']],
['Согласные рядом','В начале слова|В середине слова|В конце слова','||',['initial-cluster','medial-cluster','final-cluster']],
['Мягкость согласных','Е|Ё|Ю|Я|Ь: мягкость на конце','е|ё|ю|я|ь',['soft','','iotated','','']],
['Шипящие, Ц и Й','Ж|Ш|Ч|Щ|Ц|Й|ЖИ и ШИ|ЧА и ЩА|ЧУ и ЩУ','ж|ш|ч|щ|ц|й|||',['','','','','','','orthography','','']],
['От предложения к тексту','Два слова|Три-четыре слова|Связка двух предложений|Микротекст из 3–5 предложений','|||',['','','','']],
['Читаем и пересказываем','Порядок событий|Диалог|Рассказ до 8–10 предложений|Пересказ по опорам','|||',['','','','']]
];
let known=[],types=[];
R.plan=rows.map(([title,labels,sets,typeUnits],i)=>{
 const kitId='kit-'+String(i+1).padStart(2,'0'),u=labels.split('|'),s=sets.split('|'),steps=[],batch=i<3?1:2;
 let non=0;
 function add(kind,j){
  const newLetters=kind==='new'?[...s[j]]:[],newSyllableTypes=kind==='new'&&typeUnits[j]?[typeUnits[j]]:[];
  const priorLetters=known.slice(),priorSyllableTypes=types.slice();
  known=[...new Set(known.concat(newLetters))];types=[...new Set(types.concat(newSyllableTypes))];
  const number=steps.length+1;
  steps.push({id:kitId+'-'+String(number).padStart(2,'0'),kitId,number,unit:j+1,kind,goal:u[j],newLetters,priorLetters,knownLetters:known.slice(),newSyllableTypes,priorSyllableTypes,knownSyllableTypes:types.slice()});
 }
 function ordinary(kind,j){add(kind,j);if(++non%4===0)add('control',j);}
 for(let n=0;n<u.length;n+=batch){const end=Math.min(n+batch,u.length);for(let j=n;j<end;j++)ordinary('new',j);ordinary('practice',end-1);}
 if(non%4)add('control',u.length-1);
 const count=k=>steps.filter(x=>x.kind===k).length;
 return{id:kitId,title,units:u,steps,newCount:count('new'),practiceCount:count('practice'),controlCount:count('control'),total:steps.length};
});
})(window.RW=window.RW||{});
