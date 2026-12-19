(function(R){'use strict';
const level=7,kitId='kit-07',description="Распознаём роль Е, Ё, Ю, Я и мягкого знака; учимся различать мягкость согласной и чтение буквы в начале слова.";
const rows=[
 [
  "Лес и мел",
  "стол лук сок куст",
  "ле ме ре ве",
  "лес мел лев ле́-то",
  "У ле́са дом.",
  "Что находится у леса?",
  "Дом.",
  "Чем рисуют на доске?",
  "лес лев мел",
  "мел"
 ],
 [
  "Кто нёс мёд?",
  "лес мел лев ве",
  "лё мё нё вё",
  "мёд лён нёс вёз",
  "Па́па нёс мёд.",
  "Что нёс папа?",
  "Мёд.",
  "Что делают пчёлы?",
  "мёд лён мел",
  "мёд"
 ],
 [
  "Е и Ё рядом",
  "ме лё ре мё",
  "—",
  "ле́-то мёд лён бе-рё-за",
  "У до́ма берёза.",
  "Какое дерево растёт возле дома?",
  "Берёза.",
  "Найди название дерева.",
  "мел бе-рё-за лён",
  "бе-рё-за"
 ],
 [
  "Юла и люк",
  "лё не ве мё",
  "лю ню ю-ла́ са-лю́т",
  "люк ю-ла́ са-лю́т Лю́-ба",
  "У Лю́бы юла́.",
  "Чья это игрушка?",
  "Любы.",
  "Какое слово начинается с самой буквы Ю?",
  "са-лю́т люк ю-ла́",
  "ю-ла́"
 ],
 [
  "Проверка для Любы",
  "ме лё лю ню",
  "—",
  "люк мёд ю-ла́ са-лю́т",
  "Лю́ба несла́ юлу́.",
  "Кто нёс игрушку?",
  "Люба.",
  "Что раскручивают рукой?",
  "мёд ю-ла́ люк",
  "ю-ла́"
 ],
 [
  "Мята у ямы",
  "мё ну лю ли",
  "мя ня ря я́-ма",
  "я́-ма мя́-та ня́-ня ря-би́-на",
  "У я́мы мя́та.",
  "Какое растение возле ямы?",
  "Мята.",
  "Какое название растения начинается со слога РЯ?",
  "мя́-та я́-ма ря-би́-на",
  "ря-би́-на"
 ],
 [
  "Рябина рядом",
  "я мя ню лю",
  "—",
  "мя́-та ня́-ня я́-ма ря-би́-на",
  "У до́ма ряби́на. У я́мы мя́та.",
  "Какое растение ближе к дому?",
  "Рябина.",
  "Какое из этих слов называет человека?",
  "ня́-ня мя́-та ря-би́-на",
  "ня́-ня"
 ],
 [
  "День и тень",
  "ре мя лё лю",
  "конь соль гусь тень",
  "конь день тень гусь",
  "Конь у ряби́ны.",
  "Кто стоит возле рябины?",
  "Конь.",
  "Кто умеет гоготать?",
  "конь гусь тень",
  "гусь"
 ],
 [
  "Кто заметил тень?",
  "лю не мя лё",
  "—",
  "соль гусь о́-кунь тень",
  "Лю́ба ви́дит тень.",
  "Что заметила Люба?",
  "Тень.",
  "Кто живёт в воде и дышит жабрами?",
  "гусь конь о́-кунь",
  "о́-кунь"
 ],
 [
  "Проверка у реки",
  "мя ре лё ню",
  "—",
  "конь мёд ю-ла́ ря-би́-на",
  "У ряби́ны конь. У Лю́бы юла́.",
  "Кто возле дерева и что у девочки?",
  "Возле рябины конь, у девочки юла.",
  "Какой из этих предметов можно раскрутить?",
  "мел ю-ла́ соль",
  "ю-ла́"
 ]
],
notes=["Сопоставьте ЛА и ЛЕ, затем прочитайте «лес». Важно услышать разницу в согласном, а не вставить между Л и Е отдельный звук.","Прочитайте ЛЁ рядом с ЛО. Укажите на точки над Ё: в этих словах отдельного значка ударения над Ё не требуется.","Сначала прочитайте «люк», потом «юла». После Л буква Ю помогает услышать мягкий Л, а в начале «юла» слышится сочетание двух звуков.","Сравните начало слов «яма» и «мята». Пусть ребёнок покажет, где Я стоит первой, а где помогает прочесть предыдущую согласную мягко.","В конце «конь» нельзя отдельно озвучивать последнюю букву. После чтения попросите найти букву, которая помогает смягчить Н."],
games={"2":["pattern","Какую букву поставить после М, перед Д, чтобы получился мёд?","у е ё","ё"],"3":["odd","Два слова называют растения. Какое слово не про растение?","лён бе-рё-за мел","мел"],"5":["riddle","Я раскручусь и долго верчусь на месте. Кто я?","мёд ю-ла́ люк","ю-ла́"],"7":["odd","Два слова называют растения, одно — человека. Найди человека.","ня́-ня мя́-та ря-би́-на","ня́-ня"],"9":["pattern","Какую букву добавить после СОЛ, чтобы назвать приправу?","л ь а","ь"]},
dictionary=[{"id":"mid-стол","text":"стол","syllables":["стол"],"stress":0,"letters":["с","т","о","л"],"syllableTypes":["cvc","initial-cluster"],"image":null},{"id":"mid-лук","text":"лук","syllables":["лук"],"stress":0,"letters":["л","у","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-сок","text":"сок","syllables":["сок"],"stress":0,"letters":["с","о","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-куст","text":"куст","syllables":["куст"],"stress":0,"letters":["к","у","с","т"],"syllableTypes":["cvc","final-cluster"],"image":null},{"id":"mid-ле","text":"ле","syllables":["ле"],"stress":0,"letters":["л","е"],"syllableTypes":["cv"],"image":null},{"id":"mid-ме","text":"ме","syllables":["ме"],"stress":0,"letters":["м","е"],"syllableTypes":["cv"],"image":null},{"id":"mid-ре","text":"ре","syllables":["ре"],"stress":0,"letters":["р","е"],"syllableTypes":["cv"],"image":null},{"id":"mid-ве","text":"ве","syllables":["ве"],"stress":0,"letters":["в","е"],"syllableTypes":["cv"],"image":null},{"id":"mid-лес","text":"лес","syllables":["лес"],"stress":0,"letters":["л","е","с"],"syllableTypes":["cvc"],"image":null},{"id":"mid-мел","text":"мел","syllables":["мел"],"stress":0,"letters":["м","е","л"],"syllableTypes":["cvc"],"image":null},{"id":"mid-лев","text":"лев","syllables":["лев"],"stress":0,"letters":["л","е","в"],"syllableTypes":["cvc"],"image":null},{"id":"mid-лето","text":"лето","syllables":["ле","то"],"stress":0,"letters":["л","е","т","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-у","text":"у","syllables":["у"],"stress":0,"letters":["у"],"syllableTypes":["vowel"],"image":null},{"id":"mid-леса","text":"леса","syllables":["ле","са"],"stress":0,"letters":["л","е","с","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-дом","text":"дом","syllables":["дом"],"stress":0,"letters":["д","о","м"],"syllableTypes":["cvc"],"image":null},{"id":"mid-лё","text":"лё","syllables":["лё"],"stress":0,"letters":["л","ё"],"syllableTypes":["cv"],"image":null},{"id":"mid-мё","text":"мё","syllables":["мё"],"stress":0,"letters":["м","ё"],"syllableTypes":["cv"],"image":null},{"id":"mid-нё","text":"нё","syllables":["нё"],"stress":0,"letters":["н","ё"],"syllableTypes":["cv"],"image":null},{"id":"mid-вё","text":"вё","syllables":["вё"],"stress":0,"letters":["в","ё"],"syllableTypes":["cv"],"image":null},{"id":"mid-мёд","text":"мёд","syllables":["мёд"],"stress":0,"letters":["м","ё","д"],"syllableTypes":["cvc"],"image":null},{"id":"mid-лён","text":"лён","syllables":["лён"],"stress":0,"letters":["л","ё","н"],"syllableTypes":["cvc"],"image":null},{"id":"mid-нёс","text":"нёс","syllables":["нёс"],"stress":0,"letters":["н","ё","с"],"syllableTypes":["cvc"],"image":null},{"id":"mid-вёз","text":"вёз","syllables":["вёз"],"stress":0,"letters":["в","ё","з"],"syllableTypes":["cvc"],"image":null},{"id":"mid-папа","text":"папа","syllables":["па","па"],"stress":0,"letters":["п","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-берёза","text":"берёза","syllables":["бе","рё","за"],"stress":1,"letters":["б","е","р","ё","з","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-дома","text":"дома","syllables":["до","ма"],"stress":0,"letters":["д","о","м","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-не","text":"не","syllables":["не"],"stress":0,"letters":["н","е"],"syllableTypes":["cv"],"image":null},{"id":"mid-лю","text":"лю","syllables":["лю"],"stress":0,"letters":["л","ю"],"syllableTypes":["cv"],"image":null},{"id":"mid-ню","text":"ню","syllables":["ню"],"stress":0,"letters":["н","ю"],"syllableTypes":["cv"],"image":null},{"id":"mid-юла","text":"юла","syllables":["ю","ла"],"stress":1,"letters":["ю","л","а"],"syllableTypes":["vowel","cv","iotated"],"image":null},{"id":"mid-салют","text":"салют","syllables":["са","лют"],"stress":1,"letters":["с","а","л","ю","т"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-люк","text":"люк","syllables":["люк"],"stress":0,"letters":["л","ю","к"],"syllableTypes":["cvc"],"image":null},{"id":"mid-люба","text":"люба","syllables":["лю","ба"],"stress":0,"letters":["л","ю","б","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-любы","text":"любы","syllables":["лю","бы"],"stress":0,"letters":["л","ю","б","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-несла","text":"несла","syllables":["не","сла"],"stress":1,"letters":["н","е","с","л","а"],"syllableTypes":["cv","medial-cluster"],"image":null},{"id":"mid-юлу","text":"юлу","syllables":["ю","лу"],"stress":1,"letters":["ю","л","у"],"syllableTypes":["vowel","cv","iotated"],"image":null},{"id":"mid-ну","text":"ну","syllables":["ну"],"stress":0,"letters":["н","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-ли","text":"ли","syllables":["ли"],"stress":0,"letters":["л","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-мя","text":"мя","syllables":["мя"],"stress":0,"letters":["м","я"],"syllableTypes":["cv"],"image":null},{"id":"mid-ня","text":"ня","syllables":["ня"],"stress":0,"letters":["н","я"],"syllableTypes":["cv"],"image":null},{"id":"mid-ря","text":"ря","syllables":["ря"],"stress":0,"letters":["р","я"],"syllableTypes":["cv"],"image":null},{"id":"mid-яма","text":"яма","syllables":["я","ма"],"stress":0,"letters":["я","м","а"],"syllableTypes":["vowel","cv","iotated"],"image":null},{"id":"mid-мята","text":"мята","syllables":["мя","та"],"stress":0,"letters":["м","я","т","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-няня","text":"няня","syllables":["ня","ня"],"stress":0,"letters":["н","я"],"syllableTypes":["cv"],"image":null},{"id":"mid-рябина","text":"рябина","syllables":["ря","би","на"],"stress":1,"letters":["р","я","б","и","н","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-ямы","text":"ямы","syllables":["я","мы"],"stress":0,"letters":["я","м","ы"],"syllableTypes":["vowel","cv","iotated"],"image":null},{"id":"mid-я","text":"я","syllables":["я"],"stress":0,"letters":["я"],"syllableTypes":["vowel","iotated"],"image":null},{"id":"mid-конь","text":"конь","syllables":["конь"],"stress":0,"letters":["к","о","н","ь"],"syllableTypes":["cvc","soft"],"image":null},{"id":"mid-соль","text":"соль","syllables":["соль"],"stress":0,"letters":["с","о","л","ь"],"syllableTypes":["cvc","soft"],"image":null},{"id":"mid-гусь","text":"гусь","syllables":["гусь"],"stress":0,"letters":["г","у","с","ь"],"syllableTypes":["cvc","soft"],"image":null},{"id":"mid-тень","text":"тень","syllables":["тень"],"stress":0,"letters":["т","е","н","ь"],"syllableTypes":["cvc","soft"],"image":null},{"id":"mid-день","text":"день","syllables":["день"],"stress":0,"letters":["д","е","н","ь"],"syllableTypes":["cvc","soft"],"image":null},{"id":"mid-рябины","text":"рябины","syllables":["ря","би","ны"],"stress":1,"letters":["р","я","б","и","н","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-окунь","text":"окунь","syllables":["о","кунь"],"stress":0,"letters":["о","к","у","н","ь"],"syllableTypes":["vowel","cvc","soft"],"image":null},{"id":"mid-видит","text":"видит","syllables":["ви","дит"],"stress":0,"letters":["в","и","д","т"],"syllableTypes":["cv","cvc"],"image":null},{"id":"mid-е","text":"е","syllables":["е"],"stress":0,"letters":["е"],"syllableTypes":["vowel","iotated"],"image":null},{"id":"mid-ё","text":"ё","syllables":["ё"],"stress":0,"letters":["ё"],"syllableTypes":["vowel","iotated"],"image":null},{"id":"mid-а","text":"а","syllables":["а"],"stress":0,"letters":["а"],"syllableTypes":["vowel"],"image":null}];
const photos={};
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
