import {tableLabel} from '../models/attendance.js';
export function render(rows,includeHeaders){const host=document.querySelector('#preview');host.replaceChildren();const table=document.createElement('table');rows.forEach((row,i)=>{const tr=document.createElement('tr');row.forEach(value=>{const cell=document.createElement(i===0&&includeHeaders?'th':'td');cell.textContent=value;tr.append(cell);});table.append(tr);});host.append(table);}
export function status(message){document.querySelector('#status').textContent=message;}

export function renderTeachers(teachers,assignments,onChange){
 const host=document.querySelector('#teacher-assignments');host.replaceChildren();
 for(const teacher of teachers){
  const label=document.createElement('label');label.className='teacher-assignment';
  const name=document.createElement('span');name.textContent=teacher.label;
  const select=document.createElement('select');select.setAttribute('aria-label',`${teacher.label} 的表格`);
  for(let n=1;n<=teachers.length;n++){const option=document.createElement('option');option.value=n;option.textContent=tableLabel(n);select.append(option);}
  select.value=assignments.get(teacher.key);select.addEventListener('change',()=>onChange(teacher.key,Number(select.value)));
  label.append(name,select);host.append(label);
 }
}
export function renderTableSummary(teachers,assignments){
 const tables=new Map();for(const teacher of teachers){const n=assignments.get(teacher.key);if(!tables.has(n))tables.set(n,[]);tables.get(n).push(teacher.label);}
 document.querySelector('#table-summary').textContent=[...tables].sort((a,b)=>a[0]-b[0]).map(([n,names])=>`${tableLabel(n)}：${names.join('、')}`).join('；');
}
