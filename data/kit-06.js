(function(R){'use strict';
const level=6,kitId='kit-06',description="Удерживаем все согласные подряд в начале, середине и конце слова, читаем целиком и возвращаемся к смыслу.";
const rows=[
 [
  "Слон у стола",
  "дом кот мак сок",
  "сто сло кро кра",
  "стол слон крот кран",
  "У слона́ хо́бот.",
  "Чем слон может набирать воду?",
  "Хоботом.",
  "Кто роет подземные ходы?",
  "слон крот кран",
  "крот"
 ],
 [
  "Что несёт Мила?",
  "сто сло кро гра",
  "су́м-ка ла́м-па ба́н-ка бу́л-ка",
  "су́м-ка ла́м-па ба́н-ка по́л-ка",
  "У Ми́лы су́мка.",
  "У кого сумка?",
  "У Милы.",
  "Что зажигают вечером?",
  "су́м-ка ла́м-па бу́л-ка",
  "ла́м-па"
 ],
 [
  "Свет для Нины",
  "сло кра сто кро",
  "—",
  "по́л-ка ба́н-ка ла́м-па бу́л-ка",
  "У стола́ ла́мпа.",
  "Что стоит у стола?",
  "Лампа.",
  "Что можно съесть?",
  "бу́л-ка ба́н-ка по́л-ка",
  "бу́л-ка"
 ],
 [
  "Последние два звука",
  "слон крот сумка лампа",
  "мост куст бант лист",
  "мост куст лист бант",
  "На кусту́ лист.",
  "Что растёт на кусте?",
  "Лист.",
  "Что помогает перейти реку?",
  "бант куст мост",
  "мост"
 ],
 [
  "Проверка у моста",
  "сло кра сто кро",
  "—",
  "лист куст мост бант",
  "У моста́ куст. На кусту́ лист.",
  "Что около моста, а что на кусте?",
  "У моста куст, на кусте лист.",
  "Что растёт возле моста в этих фразах?",
  "бант лист куст",
  "куст"
 ],
 [
  "Бант для Милы",
  "стол мост куст крот",
  "—",
  "торт бант хвост лист",
  "У Ми́лы бант. У па́пы торт.",
  "Что у Милы, а что можно съесть?",
  "У Милы бант, а съесть можно торт.",
  "Что повязывают на волосы?",
  "бант торт лист",
  "бант"
 ],
 [
  "Проверка с угощением",
  "слон куст мост лист",
  "—",
  "по́л-ка ба́н-ка бу́л-ка су́м-ка",
  "У Ни́ны ба́нка. У Ми́лы бу́лка.",
  "Что у Милы, а не у Нины?",
  "Булка.",
  "Что можно положить в сумку и съесть?",
  "мост бу́л-ка лист",
  "бу́л-ка"
 ]
],
notes=["Проведите пальцем под двумя начальными согласными и ближайшей гласной. Если между согласными появляется лишняя гласная, произнесите трудное слово сами и сравните.","Прикройте вторую часть слова, затем откройте её. Помогите соединить части обратно: в слове «сумка» слышны и М, и К.","Перед концом слова не торопитесь. Предложите показать по порядку обе последние буквы и затем прочитать слово без вставного гласного."],
games={"2":["pattern","Какое начало поставить перед КА, чтобы получилась сумка?","сум пол бул","сум"],"3":["odd","Одно слово называет еду. Два других обозначают вещи.","бу́л-ка ба́н-ка по́л-ка","бу́л-ка"],"5":["pattern","Как закончить слово МОС, чтобы получилась переправа?","к т н","т"],"7":["riddle","Меня ставят у кровати. Я даю свет, хотя не солнце.","ба́н-ка ла́м-па бу́л-ка","ла́м-па"]},
dictionary=[{"id":"mid-дом","text":"дом","syllables":["дом"],"stress":0,"letters":["д","о","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-кот","text":"кот","syllables":["кот"],"stress":0,"letters":["к","о","т"],"syllableTypes":["cvc"],"image":null},{"id":"mid-мак","text":"мак","syllables":["мак"],"stress":0,"letters":["м","а","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-сок","text":"сок","syllables":["сок"],"stress":0,"letters":["с","о","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-сто","text":"сто","syllables":["сто"],"stress":0,"letters":["с","т","о"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-сло","text":"сло","syllables":["сло"],"stress":0,"letters":["с","л","о"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-кро","text":"кро","syllables":["кро"],"stress":0,"letters":["к","р","о"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-кра","text":"кра","syllables":["кра"],"stress":0,"letters":["к","р","а"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-стол","text":"стол","syllables":["стол"],"stress":0,"letters":["с","т","о","л"],"syllableTypes":["cvc","initial-cluster"],"image":null},{"id":"mid-слон","text":"слон","syllables":["слон"],"stress":0,"letters":["с","л","о","н"],"syllableTypes":["cvc","initial-cluster"],"image":null},{"id":"mid-крот","text":"крот","syllables":["крот"],"stress":0,"letters":["к","р","о","т"],"syllableTypes":["cvc","initial-cluster"],"image":null},{"id":"mid-кран","text":"кран","syllables":["кран"],"stress":0,"letters":["к","р","а","н"],"syllableTypes":["cvc","initial-cluster"],"image":null},{"id":"mid-у","text":"у","syllables":["у"],"stress":0,"letters":["у"],"syllableTypes":["vowel"],"image":null},{"id":"mid-слона","text":"слона","syllables":["сло","на"],"stress":1,"letters":["с","л","о","н","а"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-хобот","text":"хобот","syllables":["хо","бот"],"stress":0,"letters":["х","о","б","т"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-гра","text":"гра","syllables":["гра"],"stress":0,"letters":["г","р","а"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-сумка","text":"сумка","syllables":["сум","ка"],"stress":0,"letters":["с","у","м","к","а"],"syllableTypes":["cvc","cv","medial-cluster"],"image":null},{"id":"mid-лампа","text":"лампа","syllables":["лам","па"],"stress":0,"letters":["л","а","м","п"],"syllableTypes":["cvc","cv","medial-cluster"],"image":null},{"id":"mid-банка","text":"банка","syllables":["бан","ка"],"stress":0,"letters":["б","а","н","к"],"syllableTypes":["cvc","cv","medial-cluster"],"image":null},{"id":"mid-булка","text":"булка","syllables":["бул","ка"],"stress":0,"letters":["б","у","л","к","а"],"syllableTypes":["cvc","cv","medial-cluster"],"image":null},{"id":"mid-полка","text":"полка","syllables":["пол","ка"],"stress":0,"letters":["п","о","л","к","а"],"syllableTypes":["cvc","cv","medial-cluster"],"image":null},{"id":"mid-милы","text":"милы","syllables":["ми","лы"],"stress":0,"letters":["м","и","л","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-стола","text":"стола","syllables":["сто","ла"],"stress":1,"letters":["с","т","о","л","а"],"syllableTypes":["cv","initial-cluster"],"image":null},{"id":"mid-мост","text":"мост","syllables":["мост"],"stress":0,"letters":["м","о","с","т"],"syllableTypes":["cvc","final-cluster"],"image":null},{"id":"mid-куст","text":"куст","syllables":["куст"],"stress":0,"letters":["к","у","с","т"],"syllableTypes":["cvc","final-cluster"],"image":null},{"id":"mid-бант","text":"бант","syllables":["бант"],"stress":0,"letters":["б","а","н","т"],"syllableTypes":["cvc","final-cluster"],"image":null},{"id":"mid-лист","text":"лист","syllables":["лист"],"stress":0,"letters":["л","и","с","т"],"syllableTypes":["cvc","final-cluster"],"image":null},{"id":"mid-на","text":"на","syllables":["на"],"stress":0,"letters":["н","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-кусту","text":"кусту","syllables":["ку","сту"],"stress":1,"letters":["к","у","с","т"],"syllableTypes":["cv","medial-cluster"],"image":null},{"id":"mid-моста","text":"моста","syllables":["мо","ста"],"stress":1,"letters":["м","о","с","т","а"],"syllableTypes":["cv","medial-cluster"],"image":null},{"id":"mid-торт","text":"торт","syllables":["торт"],"stress":0,"letters":["т","о","р"],"syllableTypes":["cvc","final-cluster"],"image":null},{"id":"mid-хвост","text":"хвост","syllables":["хвост"],"stress":0,"letters":["х","в","о","с","т"],"syllableTypes":["cvc","initial-cluster","final-cluster"],"image":null},{"id":"mid-папы","text":"папы","syllables":["па","пы"],"stress":0,"letters":["п","а","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-нины","text":"нины","syllables":["ни","ны"],"stress":0,"letters":["н","и","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-сум","text":"сум","syllables":["сум"],"stress":0,"letters":["с","у","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-пол","text":"пол","syllables":["пол"],"stress":0,"letters":["п","о","л"],"syllableTypes":["cvc"],"image":null},{"id":"mid-бул","text":"бул","syllables":["бул"],"stress":0,"letters":["б","у","л"],"syllableTypes":["cvc"],"image":null}];
const photos={"1":["img/elephant.svg","Большое животное с хоботом","слон кран крот","слон"]};
const plain=x=>x.replace(/[-\u0301]/gu,''), list=x=>x.split(/\s+/u).filter(Boolean).map(plain);
const p=R.plan.find(k=>k.id===kitId), gs={new:'Открываем новое',practice:'Закрепляем',control:'Проверяем себя'};
if(!p||p.steps.length!==rows.length)throw Error('Неверный план для '+kitId);
R.dictionary=R.dictionary||{};R.kits=R.kits||{};
for(const rec of dictionary)R.dictionary[rec.id]=rec;
R.kits[kitId]={id:kitId,title:p.title,description,level,params:{controlEvery:5,newPerPractice:2,consolidationRatio:2,difficulty:level,minutes:8,adultPrompts:true},sheets:p.steps.map((s,i)=>{
 const [title,w,n,r,story,q,qa,clue,choices,answer]=rows[i],words=list(r),warm=list(w),adult=text=>({text,adult:true}), blocks=[];
 function block(type,content,settings={}){blocks.push({id:s.id+'-'+type,type,settings,content});}
 block('warmup',{tokens:warm,instruction:'Прочитайте слева направо, не спеша.'});
 if(s.kind==='new')block('new',{tokens:list(n),instruction:level===4?'Сравните первые звуки, затем прочитайте слитно.':level===5?'Доведите чтение до последней буквы.':level===6?'Прочитайте, не вставляя гласную между соседними согласными.':'Прочитайте и прислушайтесь к началу каждого слова или слога.'});
 const layout=s.number%3===1?'columns':s.number%3===2?'ladder':'chain';
 if(layout==='columns'){block(layout,{rows:[words.slice(0,2),words.slice(2,4)],instruction:'Прочитайте по два слова и найдите ударный гласный, если слогов несколько.'},{columns:2});}
 else if(layout==='ladder'){let sorted=words.slice().sort((a,b)=>a.length-b.length);block(layout,{rows:[sorted.slice(0,1),sorted.slice(1,2),sorted.slice(2)],instruction:'Спускайтесь по ступенькам. На последней прочитайте оба слова без остановки между слогами.'},{columns:1});}
 else block(layout,{tokens:words,instruction:'Начните слева. Коснитесь каждого слова и прочитайте его целиком.'});
 const ph=photos[s.number],g=ph?['picture-word','Какое слово подходит к рисунку?',ph[2],ph[3]]:games[s.number]||['meaning',clue,choices,answer];
 const gameType=ph?'picture-word':g[0]==='odd'?'odd-one':g[0]==='pattern'?(list(g[2]).every(t=>t.length===1)?'add-letter':'fill-syllable'):'match';
 const item={prompt:adult(g[1]),choices:list(g[2]),answer:adult(plain(g[3]))};if(ph)item.picture={src:ph[0],description:ph[1]};
 block('game',{gameType,instruction:g[0]==='pattern'?'Слушаем и достраиваем слово.':g[0]==='odd'?'Ищем лишнее.':ph?'Рассмотрите рисунок.':'Слушаем подсказку и выбираем.',items:[item]});
 block('text',{lines:[plain(story)]});
 block('question',{question:adult(q),answer:adult(qa)});
 let tip=s.kind==='control'?'Не подсказывайте при первом чтении. После ответа попросите показать в строке слово, которое его подтверждает.':notes[s.unit-1];
 block('parentTip',{text:tip,answer:adult('Игра: '+plain(g[3])+'. По тексту: '+qa)});
 block('selfAssessment',{});
 return {...s,title,goal:(s.kind==='control'?'Самостоятельно прочитать знакомый материал и найти ответ в тексте.':s.kind==='practice'?'Закрепить чтение: '+s.goal+'.':s.goal+'.'),settings:{fontSize:22},blocks};
})};
})(window.RW=window.RW||{});
