(function(R){'use strict';
const level=5,kitId='kit-05',description="От обратного слога «ус» к словам «дом» и «лимон»: учимся дочитывать до последней согласной.";
const rows=[
 [
  "Сначала гласная",
  "са ми ро ну",
  "ам ом ус он",
  "ах ох ух он ус ум",
  "Он у и́вы.",
  "Где он находится?",
  "У ивы.",
  "Найди слово, которое начинается с У и оканчивается на С.",
  "он ус ум",
  "ус"
 ],
 [
  "Дом и сом",
  "ам ом ус он",
  "дом сом сок мак",
  "дом сом сок мак",
  "У до́ма кот.",
  "Кто возле дома?",
  "Кот.",
  "Какое слово называет рыбу?",
  "кот сом рак",
  "сом"
 ],
 [
  "Нос да нос",
  "ам ом ак ок",
  "—",
  "сом нос дым кот",
  "У до́ма кот. У ко́та нос.",
  "Кто у дома?",
  "Кот.",
  "Что поднимается от костра?",
  "нос дым сом",
  "дым"
 ],
 [
  "Тут или там?",
  "мак дом ус сом",
  "ли-мо́н ба-на́н ди-ва́н ва-го́н",
  "са-ла́т бу-то́н ли-мо́н ба-на́н",
  "Тут кот. Там дива́н.",
  "Кто тут и что там?",
  "Тут кот, там диван.",
  "Что раскрывается и становится цветком?",
  "са-ла́т бу-то́н ба-на́н",
  "бу-то́н"
 ],
 [
  "Проверка в саду",
  "дом сок мак ом",
  "—",
  "ли-мо́н ди-ва́н бу-то́н са-ла́т",
  "У до́ма мак. У ма́ка буто́н.",
  "У какого цветка ещё не раскрылся бутон?",
  "У мака.",
  "Что годится для чаепития?",
  "ди-ва́н бу-то́н ли-мо́н",
  "ли-мо́н"
 ],
 [
  "Плоды рядом",
  "ос ак кот сок",
  "—",
  "ва-го́н ба-на́н ли-мо́н са-ла́т",
  "Тут бана́н и лимо́н.",
  "Какие два плода названы?",
  "Банан и лимон.",
  "Найди кислый плод.",
  "бу-то́н ли-мо́н ба-на́н",
  "ли-мо́н"
 ],
 [
  "Проверка для кота",
  "дом ус мак кот",
  "—",
  "ба-на́н ва-го́н ди-ва́н ли-мо́н",
  "Тут кот и дива́н. У до́ма ваго́н.",
  "Что стоит у дома?",
  "Вагон.",
  "На чём может удобно лежать кот?",
  "ли-мо́н ба-на́н ди-ва́н",
  "ди-ва́н"
 ]
],
notes=["Проведите пальцем от гласной к конечной согласной. Сравните «ус» и «су»: буквы те же, но направление чтения меняет результат.","Попросите ненадолго задержаться на последней согласной. После неё не должно появляться дополнительное «ы» или «э».","Прочитайте открытый первый слог и доведите второй до последней согласной. После этого дайте слову прозвучать целиком, не по отдельным буквам."],
games={"2":["pattern","Какой звук в конце превращает СО в название рыбы?","к м р","м"],"5":["odd","Два слова называют растения или их части. Найди мебель.","мак ди-ва́н бу-то́н","ди-ва́н"],"6":["pattern","Найди окончание для ЛИ, чтобы получилось название кислого плода.","мон ман мун","мон"]},
dictionary=[{"id":"mid-са","text":"са","syllables":["са"],"stress":0,"letters":["с","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-ми","text":"ми","syllables":["ми"],"stress":0,"letters":["м","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-ро","text":"ро","syllables":["ро"],"stress":0,"letters":["р","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-ну","text":"ну","syllables":["ну"],"stress":0,"letters":["н","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-ам","text":"ам","syllables":["ам"],"stress":0,"letters":["а","м"],"syllableTypes":["vc"],"image":null},{"id":"mid-ом","text":"ом","syllables":["ом"],"stress":0,"letters":["о","м"],"syllableTypes":["vc"],"image":null},{"id":"mid-ус","text":"ус","syllables":["ус"],"stress":0,"letters":["у","с"],"syllableTypes":["vc"],"image":null},{"id":"mid-он","text":"он","syllables":["он"],"stress":0,"letters":["о","н"],"syllableTypes":["vc"],"image":null},{"id":"mid-ах","text":"ах","syllables":["ах"],"stress":0,"letters":["а","х"],"syllableTypes":["vc"],"image":null},{"id":"mid-ох","text":"ох","syllables":["ох"],"stress":0,"letters":["о","х"],"syllableTypes":["vc"],"image":null},{"id":"mid-ух","text":"ух","syllables":["ух"],"stress":0,"letters":["у","х"],"syllableTypes":["vc"],"image":null},{"id":"mid-ум","text":"ум","syllables":["ум"],"stress":0,"letters":["у","м"],"syllableTypes":["vc"],"image":null},{"id":"mid-у","text":"у","syllables":["у"],"stress":0,"letters":["у"],"syllableTypes":["vowel"],"image":null},{"id":"mid-ивы","text":"ивы","syllables":["и","вы"],"stress":0,"letters":["и","в","ы"],"syllableTypes":["vowel","cv"],"image":null},{"id":"mid-дом","text":"дом","syllables":["дом"],"stress":0,"letters":["д","о","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-сом","text":"сом","syllables":["сом"],"stress":0,"letters":["с","о","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-сок","text":"сок","syllables":["сок"],"stress":0,"letters":["с","о","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-мак","text":"мак","syllables":["мак"],"stress":0,"letters":["м","а","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-дома","text":"дома","syllables":["до","ма"],"stress":0,"letters":["д","о","м","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-кот","text":"кот","syllables":["кот"],"stress":0,"letters":["к","о","т"],"syllableTypes":["cvc"],"image":null},{"id":"mid-рак","text":"рак","syllables":["рак"],"stress":0,"letters":["р","а","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-ак","text":"ак","syllables":["ак"],"stress":0,"letters":["а","к"],"syllableTypes":["vc"],"image":null},{"id":"mid-ок","text":"ок","syllables":["ок"],"stress":0,"letters":["о","к"],"syllableTypes":["vc"],"image":null},{"id":"mid-нос","text":"нос","syllables":["нос"],"stress":0,"letters":["н","о","с"],"syllableTypes":["cvc"],"image":null},{"id":"mid-дым","text":"дым","syllables":["дым"],"stress":0,"letters":["д","ы","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-кота","text":"кота","syllables":["ко","та"],"stress":0,"letters":["к","о","т","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-лимон","text":"лимон","syllables":["ли","мон"],"stress":1,"letters":["л","и","м","о","н"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-банан","text":"банан","syllables":["ба","нан"],"stress":1,"letters":["б","а","н"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-диван","text":"диван","syllables":["ди","ван"],"stress":1,"letters":["д","и","в","а","н"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-вагон","text":"вагон","syllables":["ва","гон"],"stress":1,"letters":["в","а","г","о","н"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-салат","text":"салат","syllables":["са","лат"],"stress":1,"letters":["с","а","л","т"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-бутон","text":"бутон","syllables":["бу","тон"],"stress":1,"letters":["б","у","т","о","н"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-тут","text":"тут","syllables":["тут"],"stress":0,"letters":["т","у"],"syllableTypes":["cvc"],"image":null},{"id":"mid-там","text":"там","syllables":["там"],"stress":0,"letters":["т","а","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-мака","text":"мака","syllables":["ма","ка"],"stress":0,"letters":["м","а","к"],"syllableTypes":["cv"],"image":null},{"id":"mid-ос","text":"ос","syllables":["ос"],"stress":0,"letters":["о","с"],"syllableTypes":["vc"],"image":null},{"id":"mid-и","text":"и","syllables":["и"],"stress":0,"letters":["и"],"syllableTypes":["vowel"],"image":null},{"id":"mid-мон","text":"мон","syllables":["мон"],"stress":0,"letters":["м","о","н"],"syllableTypes":["cvc"],"image":null},{"id":"mid-ман","text":"ман","syllables":["ман"],"stress":0,"letters":["м","а","н"],"syllableTypes":["cvc"],"image":null},{"id":"mid-мун","text":"мун","syllables":["мун"],"stress":0,"letters":["м","у","н"],"syllableTypes":["cvc"],"image":null}];
const photos={"3":["img/cat.svg","Животное с усами, треугольными ушками и длинным хвостом","кот нос сом","кот"]};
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
