(function(R){'use strict';
const seed={ '1.1':'а','1.2':'о','1.3':'у а-у́ у-а́','1.4':'ы','1.5':'и','1.6':'э','2.1':'ма мо му мы ми','2.2':'на но ну ны ни','2.3':'ла ло лу лы ли','2.4':'ра ро ру ры ри','3.1':'ма́-ма','3.2':'ра́-ма ла́-ма лу-на́ но-ра́ ли́-ли мы́-ла','3.3':'ма́-ло ра́-но Ми́-ла Ни́-на','4.1':'са́-ни ро́-зы ли-са́ но-сы́','4.2':'ва́-за и́-ва со-ва́ со́-вы','4.3':'па́-па пу́-ма пу́-мы','4.4':'ва́-та во-да́ ды́-ни до-ма́','4.5':'но-га́ ру-ка́ ко́-сы гу́-бы','4.6':'му́-ха у́-хо','5.1':'ах ох ух он ус ум','5.2':'дом сом лук мак кот сок нос дым сыр мох рак суп бак кит','5.3':'ли-мо́н ба-на́н ди-ва́н ва-го́н бу-то́н са-ла́т','6.1':'стол слон крот кран сно-пы́ сли́-ва','6.2':'су́м-ка ла́м-па бу́л-ка по́л-ка ба́н-ка ма́р-ка','6.3':'мост куст лист торт бант хвост','7.1':'лес мел лев ме́-ра ве́-ра ле́-то де́-ти','7.2':'мёд лён нёс вёз бе-рё-за','7.3':'люк ю-ла́ са-лю́т','7.4':'я́-ма мя́-та ня́-ня ря-би́-на','7.5':'конь день тень гусь соль ноль о́-кунь и-ю́нь','8.1':'ёж лу́-жа жа-ра́','8.2':'шар шум ша́п-ка шко́-ла','8.3':'луч мяч чек грач','8.4':'лещ плащ щит','8.5':'цепь цех ли-цо́ о-ве́ц','8.6':'мой бой май за́й-ка му-зе́й','8.7':'жи-ра́ф мы́-ши е-жи́ лы́-жи ма-лы-ши́','8.8':'ча́ш-ка ро́-ща ча-сы́ ча́й-ник чай','8.9':'чу́-до щу́-ка и-щу́ чу-ло́к'};
const V='аеёиоуыэюя', C='бвгджзйклмнпрстфхцчшщ';
const media={луна:'moon',лиса:'fox',кот:'cat',дом:'house',лук:'onion',шар:'ball',ваза:'vase',стол:'table',мост:'bridge',чашка:'cup',чайник:'kettle',слон:'elephant'};
R.dictionary=R.dictionary||{};R.seedWords=[];
for(const [gate,row] of Object.entries(seed)){const [kit,unit]=gate.split('.').map(Number);for(const token of row.split(' ')){
 const pieces=token.split('-'),stress=pieces.length===1?0:pieces.findIndex(x=>/[\u0301ё]/i.test(x)),syllables=pieces.map(x=>x.replace(/\u0301/g,'')),text=syllables.join(''),t=text.toLowerCase(),letters=[...new Set(t)],category=kit===1?(pieces.length>1?'call':'vowel'):kit===2?'syllable':'word';
 const syllableTypes=syllables.map(s=>{const pat=[...s.toLowerCase()].filter(c=>c!=='ь').map(c=>V.includes(c)?'V':'C').join('');return /^C+VC+$/.test(pat)?'cvc':/^VC+$/.test(pat)?'vc':/^C+V$/.test(pat)?'cv':'vowel'});
 if(stress<0||syllables.some(s=>[...s.toLowerCase()].filter(c=>V.includes(c)).length!==1))throw Error('Проверить: '+token);
 if(kit>=6)for(const m of t.matchAll(new RegExp('['+C+']{2,}','g'))){const code=m.index===0?'initial-cluster':m.index+m[0].length===t.length?'final-cluster':'medial-cluster';if(kit>6||unit>=(code==='initial-cluster'?1:code==='medial-cluster'?2:3))syllableTypes.push(code)}
 if(t.includes('ь'))syllableTypes.push('soft');
 if(kit>=7&&(kit>7||unit>=3)&&/(?:^|[аеёиоуыэюяьъ])[еёюя]/.test(t))syllableTypes.push('iotated');
 const id='s-'+t,image=media[t]?'img/'+media[t]+'.svg':null;
 const item={id,text,syllables,stress,letters,syllableTypes:[...new Set(syllableTypes)],image,kit,unit,category};
 R.seedWords.push(item);R.dictionary[id]=item;
}}
})(window.RW=window.RW||{});
