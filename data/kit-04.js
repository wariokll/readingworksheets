(function(R){'use strict';
const level=4,kitId='kit-04',description="Читаем открытые слоги с десятью парными по звонкости согласными и буквой Х; собираем короткие слова и разбираем их смысл.";
const rows=[
 [
  "Сани и розы",
  "ма но лу ра",
  "са за со зо",
  "са́-ни ро́-зы ли-са́ но-сы́",
  "У Ли́ны ро́зы.",
  "Что у Лины?",
  "Розы.",
  "На чём можно съехать с горки?",
  "са́-ни ро́-зы но-сы́",
  "са́-ни"
 ],
 [
  "Кто у ивы?",
  "са за со ро",
  "ва фа во фо",
  "и́-ва ва́-за со-ва́ фа́-ра",
  "У и́вы сова́.",
  "Кто сидит возле дерева?",
  "Сова.",
  "Что освещает дорогу?",
  "ва́-за фа́-ра со-ва́",
  "фа́-ра"
 ],
 [
  "Для цветов",
  "ро за со ва",
  "—",
  "ва́-за ро́-зы фа́-ра са́-ни",
  "У Ми́лы ва́за. У Ли́ны ро́зы.",
  "У кого цветы, а у кого сосуд для них?",
  "Цветы у Лины, ваза у Милы.",
  "Куда можно поставить розы?",
  "са́-ни фа́-ра ва́-за",
  "ва́-за"
 ],
 [
  "Бусы для мамы",
  "ва фа со за",
  "па ба пу бу",
  "па́-па бу́-сы пу́-ма бо-бы́",
  "У ма́мы бу́сы.",
  "Что носит мама?",
  "Бусы.",
  "Кто из них зверь?",
  "пу́-ма па́-па ма́-ма",
  "пу́-ма"
 ],
 [
  "Проверка у ивы",
  "са фа бу па",
  "—",
  "бу́-сы фа́-ра со-ва́ ва́-за",
  "У и́вы сова́. У ма́мы бу́сы.",
  "Кто у дерева, а что у мамы?",
  "У дерева сова, у мамы бусы.",
  "Найди птицу.",
  "со-ва́ пу́-ма ли-са́",
  "со-ва́"
 ],
 [
  "Вода и вата",
  "па бу ва со",
  "та да ту ду",
  "ва́-та во-да́ ды́-ни но́-ты",
  "У па́пы вода́.",
  "У кого вода?",
  "У папы.",
  "Что можно налить?",
  "ды́-ни во-да́ ва́-та",
  "во-да́"
 ],
 [
  "Что у музыканта?",
  "ту да бо фа",
  "—",
  "но́-ты ды́-ни бу́-сы ва́-та",
  "У Ли́ны но́ты. У Ми́лы ды́ни.",
  "Что у Лины для музыки?",
  "Ноты.",
  "Что пригодится музыканту?",
  "ва́-та бу́-сы но́-ты",
  "но́-ты"
 ],
 [
  "Косы Нины",
  "до та са по",
  "ка га ку гу",
  "ру-ка́ но-га́ ко́-сы гу́-бы",
  "У Ни́ны ко́сы.",
  "Как Нина убрала волосы?",
  "Заплела косы.",
  "Чем можно держать бусы?",
  "но-га́ ру-ка́ гу́-бы",
  "ру-ка́"
 ],
 [
  "Муха и ухо",
  "ка га да во",
  "ха хо ху хи",
  "му́-ха у́-хо су́-хо му́-хи",
  "У му́хи но́ги.",
  "У кого есть ноги в этой фразе?",
  "У мухи.",
  "Чем можно услышать жужжание?",
  "у́-хо но-га́ ру-ка́",
  "у́-хо"
 ],
 [
  "Проверка на полянке",
  "ху ку го са",
  "—",
  "му́-ха бу́-сы ру-ка́ ва́-за",
  "У и́вы му́ха. У и́вы сова́.",
  "Кто возле одного дерева?",
  "Муха и сова.",
  "У кого есть перья?",
  "со-ва́ ли-са́ му́-ха",
  "со-ва́"
 ],
 [
  "Лица и звуки",
  "хи га фа та",
  "—",
  "у́-хо гу́-бы но-сы́ но́-ты",
  "У Ни́ны бу́сы. У Ни́ны ко́сы.",
  "Найди в двух фразах имя девочки.",
  "Нина.",
  "Чем слышат музыку?",
  "гу́-бы у́-хо но-сы́",
  "у́-хо"
 ],
 [
  "Проверка на слух",
  "ва га фа ха",
  "—",
  "но́-ты ва́-за ды́-ни со-ва́",
  "У па́пы вода́. У Ми́лы ва́за.",
  "У кого можно попросить воду для цветов?",
  "У папы.",
  "Что пригодится для цветов?",
  "бу́-сы но́-ты ва́-за",
  "ва́-за"
 ]
],
notes=["Произнесите С и З без добавочного «э». Положите ладонь на горло и сравните, на каком звуке чувствуется дрожание.","Произнесите В и Ф перед одной и той же гласной. Помогите не менять форму губ, когда включается или выключается голос.","Сомкните губы перед П или Б, а затем переходите сразу к гласному. Если звучит «пэ-а», повторите слог медленно, но слитно.","Покажите на одну и ту же гласную после Т и Д. Поменяйте только первую букву и попросите снова прочитать, а не угадать по памяти.","Сравните КА и ГА перед одинаковой гласной. В словах с этими буквами не добавляйте отдельный звук между согласным и гласным.","На Х достаточно короткого мягкого выдоха, без названия буквы. После первого чтения предложите повторить слово разговорным голосом."],
games={"3":["pattern","Слово РОЗЫ потеряло начало. Какой слог поставить перед ЗЫ?","ва ро са","ро"],"5":["riddle","Я летаю ночью, у меня есть перья. Кто я?","со-ва́ ли-са́ пу́-ма","со-ва́"],"8":["pattern","Сложи слово РУКА: какой слог поставить после РУ?","га ка ко","ка"],"11":["odd","Два слова называют части лица. Какое слово про музыку?","гу́-бы но-сы́ но́-ты","но́-ты"]},
dictionary=[{"id":"mid-ма","text":"ма","syllables":["ма"],"stress":0,"letters":["м","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-но","text":"но","syllables":["но"],"stress":0,"letters":["н","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-лу","text":"лу","syllables":["лу"],"stress":0,"letters":["л","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-ра","text":"ра","syllables":["ра"],"stress":0,"letters":["р","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-са","text":"са","syllables":["са"],"stress":0,"letters":["с","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-за","text":"за","syllables":["за"],"stress":0,"letters":["з","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-со","text":"со","syllables":["со"],"stress":0,"letters":["с","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-зо","text":"зо","syllables":["зо"],"stress":0,"letters":["з","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-сани","text":"сани","syllables":["са","ни"],"stress":0,"letters":["с","а","н","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-розы","text":"розы","syllables":["ро","зы"],"stress":0,"letters":["р","о","з","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-лиса","text":"лиса","syllables":["ли","са"],"stress":1,"letters":["л","и","с","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-носы","text":"носы","syllables":["но","сы"],"stress":1,"letters":["н","о","с","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-у","text":"у","syllables":["у"],"stress":0,"letters":["у"],"syllableTypes":["vowel"],"image":null},{"id":"mid-лины","text":"лины","syllables":["ли","ны"],"stress":0,"letters":["л","и","н","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-ро","text":"ро","syllables":["ро"],"stress":0,"letters":["р","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-ва","text":"ва","syllables":["ва"],"stress":0,"letters":["в","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-фа","text":"фа","syllables":["фа"],"stress":0,"letters":["ф","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-во","text":"во","syllables":["во"],"stress":0,"letters":["в","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-фо","text":"фо","syllables":["фо"],"stress":0,"letters":["ф","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-ива","text":"ива","syllables":["и","ва"],"stress":0,"letters":["и","в","а"],"syllableTypes":["vowel","cv"],"image":null},{"id":"mid-ваза","text":"ваза","syllables":["ва","за"],"stress":0,"letters":["в","а","з"],"syllableTypes":["cv"],"image":null},{"id":"mid-сова","text":"сова","syllables":["со","ва"],"stress":1,"letters":["с","о","в","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-фара","text":"фара","syllables":["фа","ра"],"stress":0,"letters":["ф","а","р"],"syllableTypes":["cv"],"image":null},{"id":"mid-ивы","text":"ивы","syllables":["и","вы"],"stress":0,"letters":["и","в","ы"],"syllableTypes":["vowel","cv"],"image":null},{"id":"mid-милы","text":"милы","syllables":["ми","лы"],"stress":0,"letters":["м","и","л","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-па","text":"па","syllables":["па"],"stress":0,"letters":["п","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-ба","text":"ба","syllables":["ба"],"stress":0,"letters":["б","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-пу","text":"пу","syllables":["пу"],"stress":0,"letters":["п","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-бу","text":"бу","syllables":["бу"],"stress":0,"letters":["б","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-папа","text":"папа","syllables":["па","па"],"stress":0,"letters":["п","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-бусы","text":"бусы","syllables":["бу","сы"],"stress":0,"letters":["б","у","с","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-пума","text":"пума","syllables":["пу","ма"],"stress":0,"letters":["п","у","м","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-бобы","text":"бобы","syllables":["бо","бы"],"stress":1,"letters":["б","о","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-мамы","text":"мамы","syllables":["ма","мы"],"stress":0,"letters":["м","а","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-мама","text":"мама","syllables":["ма","ма"],"stress":0,"letters":["м","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-та","text":"та","syllables":["та"],"stress":0,"letters":["т","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-да","text":"да","syllables":["да"],"stress":0,"letters":["д","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-ту","text":"ту","syllables":["ту"],"stress":0,"letters":["т","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-ду","text":"ду","syllables":["ду"],"stress":0,"letters":["д","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-вата","text":"вата","syllables":["ва","та"],"stress":0,"letters":["в","а","т"],"syllableTypes":["cv"],"image":null},{"id":"mid-вода","text":"вода","syllables":["во","да"],"stress":1,"letters":["в","о","д","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-дыни","text":"дыни","syllables":["ды","ни"],"stress":0,"letters":["д","ы","н","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-ноты","text":"ноты","syllables":["но","ты"],"stress":0,"letters":["н","о","т","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-папы","text":"папы","syllables":["па","пы"],"stress":0,"letters":["п","а","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-бо","text":"бо","syllables":["бо"],"stress":0,"letters":["б","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-до","text":"до","syllables":["до"],"stress":0,"letters":["д","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-по","text":"по","syllables":["по"],"stress":0,"letters":["п","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-ка","text":"ка","syllables":["ка"],"stress":0,"letters":["к","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-га","text":"га","syllables":["га"],"stress":0,"letters":["г","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-ку","text":"ку","syllables":["ку"],"stress":0,"letters":["к","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-гу","text":"гу","syllables":["гу"],"stress":0,"letters":["г","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-рука","text":"рука","syllables":["ру","ка"],"stress":1,"letters":["р","у","к","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-нога","text":"нога","syllables":["но","га"],"stress":1,"letters":["н","о","г","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-косы","text":"косы","syllables":["ко","сы"],"stress":0,"letters":["к","о","с","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-губы","text":"губы","syllables":["гу","бы"],"stress":0,"letters":["г","у","б","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-нины","text":"нины","syllables":["ни","ны"],"stress":0,"letters":["н","и","ы"],"syllableTypes":["cv"],"image":null},{"id":"mid-ха","text":"ха","syllables":["ха"],"stress":0,"letters":["х","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-хо","text":"хо","syllables":["хо"],"stress":0,"letters":["х","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-ху","text":"ху","syllables":["ху"],"stress":0,"letters":["х","у"],"syllableTypes":["cv"],"image":null},{"id":"mid-хи","text":"хи","syllables":["хи"],"stress":0,"letters":["х","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-муха","text":"муха","syllables":["му","ха"],"stress":0,"letters":["м","у","х","а"],"syllableTypes":["cv"],"image":null},{"id":"mid-ухо","text":"ухо","syllables":["у","хо"],"stress":0,"letters":["у","х","о"],"syllableTypes":["vowel","cv"],"image":null},{"id":"mid-сухо","text":"сухо","syllables":["су","хо"],"stress":0,"letters":["с","у","х","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-мухи","text":"мухи","syllables":["му","хи"],"stress":0,"letters":["м","у","х","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-ноги","text":"ноги","syllables":["но","ги"],"stress":0,"letters":["н","о","г","и"],"syllableTypes":["cv"],"image":null},{"id":"mid-го","text":"го","syllables":["го"],"stress":0,"letters":["г","о"],"syllableTypes":["cv"],"image":null},{"id":"mid-ко","text":"ко","syllables":["ко"],"stress":0,"letters":["к","о"],"syllableTypes":["cv"],"image":null}];
const photos={"12":["img/vase.svg","Сосуд с узким горлышком для цветов","бу́-сы ва́-за са́-ни","ва́-за"]};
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
