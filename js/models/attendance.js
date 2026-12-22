export const headers=['學生/課程','授課老師','日期','星期','開始時間','結束時間','','備註'];
export function convert(sheets){
 const groups=new Map(), warnings=[]; let count=0;
 for(const {name,rows} of sheets){
  const hi=rows.findIndex(r=>r.includes('上课时间')&&r.includes('班级名称'));
  if(hi<0)throw Error(`${name}：找不到「上课时间／班级名称」欄位`);
  const h=rows[hi], col=k=>h.indexOf(k);
  for(const key of ['上课老师','课表备注'])if(col(key)<0)throw Error(`${name}：缺少 ${key}`);
  rows.slice(hi+1).forEach((r,i)=>{
   if(!r.some(v=>String(v??'').trim()))return;
   const get=k=>String(r[col(k)]??'').trim();
   const raw=get('上课时间'),m=raw.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2}).*?(\d{1,2}):(\d{2})\s*[-–~至]\s*(\d{1,2}):(\d{2})/);
   if(!m)throw Error(`${name} 第 ${hi+i+2} 列：無法辨識上課時間「${raw}」`);
   const [,y,mo,d,sh,sm,eh,em]=m,dt=new Date(Date.UTC(+y,+mo-1,+d));
   if(dt.getUTCFullYear()!==+y||dt.getUTCMonth()!==+mo-1||dt.getUTCDate()!==+d||+sh>23||+eh>23||+sm>59||+em>59)throw Error(`${name} 第 ${hi+i+2} 列：日期或時間無效`);
   let mins=(+eh*60+ +em)-(+sh*60+ +sm);if(mins<=0)throw Error(`${name} 第 ${hi+i+2} 列：結束時間須晚於開始時間`);
   const course=get('班级名称');if(!course)throw Error(`${name} 第 ${hi+i+2} 列：缺少班級名稱`);
   const student=course.split(/[-－]/)[0].trim()||course;
   const teacher=get('上课老师'),english=teacher.match(/[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/);
   const date=`${y}-${mo.padStart(2,'0')}-${d.padStart(2,'0')}`;
   const row=[student,english?english[0].trim():teacher,date,'週'+'日一二三四五六'[dt.getUTCDay()],`${sh.padStart(2,'0')}:${sm}`,`${eh.padStart(2,'0')}:${em}`,`${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}`,get('课表备注')];
   if(!groups.has(course))groups.set(course,[]);groups.get(course).push({row,mins,teacher});count++;
  });
 }
 for(const records of groups.values())records.sort((a,b)=>(a.row[2]+a.row[4]).localeCompare(b.row[2]+b.row[4]));
 const seen=new Set();for(const records of groups.values())for(const {row} of records){const key=JSON.stringify(row);if(seen.has(key))warnings.push('有相同紀錄，已保留，請確認是否重複匯入。');seen.add(key);}
 return {groups,count,warnings:[...new Set(warnings)]};
}
export function teacherList(result){
 const names=new Map();
 for(const records of result.groups.values())for(const record of records){const key=record.teacher??record.row[1];if(!names.has(key))names.set(key,{key,label:key||'未填老師'});}
 return [...names.values()].sort((a,b)=>a.label.localeCompare(b.label,'zh-Hant'));
}
export function tableLabel(n){return '表'+(['一','二','三','四','五','六','七','八','九','十'][n-1]??n);}
export function groupedRecords(result,splitTeachers=false,teacherTables=null){
 const groups=[];
 for(const records of result.groups.values()){
  if(!splitTeachers&&!teacherTables){groups.push(records);continue;}
  const teachers=new Map();
  for(const record of records){const teacher=record.teacher??record.row[1];const key=teacherTables?(teacherTables.get(teacher)??1):teacher;if(!teachers.has(key))teachers.set(key,[]);teachers.get(key).push(record);}
  groups.push(...(teacherTables?[...teachers.entries()].sort((a,b)=>a[0]-b[0]).map(([,records])=>records):teachers.values()));
 }
 return groups;
}
export function matrix(result,{includeHeaders=true,includeTotals=false,splitTeachers=false,teacherTables=null}={}){
 const blocks=groupedRecords(result,splitTeachers,teacherTables).map(records=>{const block=records.map(({row},i)=>row.map((v,j)=>j===0&&i>0?'':v));if(includeHeaders)block.unshift([...headers]);if(includeTotals){const total=records.reduce((n,r)=>n+r.mins,0);block.push(['','','','','','合計',(total/60).toFixed(2),'']);}return block;});
 return Array.from({length:Math.max(0,...blocks.map(b=>b.length))},(_,i)=>blocks.flatMap((b,j)=>[...(j?['']:[]),...(b[i]||Array(8).fill(''))]));
}
export function tsv(rows){return rows.map(r=>r.map(v=>{const s=String(v??'');return /[\t\n\r"]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;}).join('\t')).join('\n');}
