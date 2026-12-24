import {contextFor} from './context-copy';
import type {Calendar,Format} from './catalog';
import type {Rate} from './rules';
export type Demo={id:string;key:string;brand:string;top:string;offer:string;ask:string;scope:string;mode:string;geo:string;contact:string;url:string;logo:string;colors:string[];formats:{id:string;name:string;icon:Format['icon']}[];rates:Rate[];faq:string[];calc?:string;rateNote?:string|null;reviews?:{body:string;citation:string}[];metric?:unknown};
export function records(d:Demo): Partial<Calendar>{
 const formats:Format[]=d.formats.map((g)=>({id:'activity-'+g.id,label:g.name,icon:g.icon,source:'verified',detail:g.id==='event'?'Уточнить дату и правила':g.id==='practice'?'Спросить об условиях занятия':d.mode==='school'?'Спросить о занятии':(d.mode==='ticket'||d.mode==='amenity')?'Уточнить правила посещения':'Уточнить время игры',ask:{kind:g.id==='event'?'join':'table',context:g.name,rate:g.id}}));
 const events:Calendar['events']=d.formats.some(g=>g.id==='event')?[{id:'event-join',source:'verified',title:'Турниры',desc:'Уточните дату следующей встречи, дисциплину и правила участия.',action:'Узнать об участии',kind:'join'}]:[];
 const questions:Calendar['questions']=[{id:'branch-question',source:'verified',question:d.faq[0],answer:d.faq[1]}];
 const places:Calendar['places']=[{id:'club-place',source:'verified',name:d.brand,address:d.geo,telephone:d.contact,prompt:d.ask}];
 const reviews:Calendar['reviews']=(d.reviews||[]).map((v,i)=>({id:'sourced-review-'+i,source:'verified',...v}));
 if(d.id==='1003'){
  for(const [id,label,detail] of [['pairs','Партия вдвоём','Пример партии в К8'],['start','Первый подход','Пример вопроса о правилах К8']]) formats.push({id:'demo-'+id,source:'illustrative',label,detail,icon:'chalk',ask:{kind:'table',rate:'k8'}});
 }
 const local=contextFor(d.mode);
 if(local){
    formats.forEach((f,i)=>{f.detail=d.mode==='stay'?'Условия размещения':d.mode==='partner'?'Вопрос ресторану':d.mode==='gear'?'Подбор товара':'Вопрос перед визитом';f.ask={kind:'table',context:f.label,rate:d.formats[i].id}});
    const supplements=[['preferences','Мои пожелания','chalk'],['company','Состав компании','pool'],['question','Свой вопрос','pyramid'],['details','Уточнить детали','chalk']] as const;
    for(const [id,label,icon] of supplements){ if(formats.length>=4)break;formats.push({id:'demo-'+id,source:'illustrative',label,detail:'Пример темы для вопроса',icon,ask:{kind:'table',context:label}}) }
    const nav:Calendar['menu']=[['games','Выбор'],['rates','Условия'],['tournaments','Сценарии'],['contacts','Контакты']].map(([target,label])=>({id:'section-'+target,source:'verified',target,label}));
    const scen:Calendar['events']=[{id:'scene-one',source:'illustrative',title:'Для себя',desc:'Подготовьте вопрос под свой сценарий. Это пример, а не событие у организации.',action:'Задать вопрос',kind:'host'},{id:'scene-many',source:'illustrative',title:'Для компании',desc:'Уточните, подходит ли такой формат вашей компании.',action:'Обсудить вариант',kind:'host'}];
    const qs:Calendar['questions']=[...questions,...[['Можно выбрать условия заранее?','Выбор в демонстрации помогает сформулировать вопрос, но не подтверждает доступность.'],['Для чего нужна схема?','Это только иллюстрация. Она не показывает реальную планировку, наличие стола или оборудования.'],['Как обсудить цену?','Укажите, какой вариант вас интересует. Итоговые условия подтверждает сама организация.'],['Куда уходит запрос?','Никуда. Можно отредактировать и скопировать текст, чтобы затем связаться самостоятельно.']].map(([question,answer],i)=>({id:'context-q'+i,question,answer,source:'illustrative' as const}))];
    return {formats,events:scen,questions:qs,places,reviews,rates:d.rates,menu:nav};
 }
 return {formats,events,questions,places,reviews,rates:d.rates};
}