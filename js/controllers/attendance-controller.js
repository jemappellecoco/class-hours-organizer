import {convert,matrix,tsv,groupedRecords} from '../models/attendance.js';
import {readFiles} from '../services/excel-reader.js';
import {copyText} from '../services/clipboard.js';
import {render,status} from '../views/attendance-view.js';
const files=document.querySelector('#files'),copy=document.querySelector('#copy'),headers=document.querySelector('#headers'),totals=document.querySelector('#totals'),teachers=document.querySelector('#teachers');let result=null,version=0;
function output(){return matrix(result,{includeHeaders:headers.checked,includeTotals:totals.checked,splitTeachers:teachers.checked});}
function refresh(){document.querySelector('#fallback').hidden=true;if(result){render(output(),headers.checked);status(`已整理 ${result.count} 筆紀錄，共 ${groupedRecords(result,teachers.checked).length} 組。\n${result.warnings.join('\n')}`);}}
files.addEventListener('change',async()=>{const current=++version,selected=[...files.files];result=null;copy.disabled=true;render([],false);document.querySelector('#fallback').hidden=true;if(!selected.length){status('尚未選擇檔案');return;}status('正在整理…');try{const sheets=await readFiles(selected);if(current!==version)return;result=convert(sheets);if(!result.count)throw Error('檔案沒有可整理的課程紀錄');refresh();copy.disabled=false;}catch(error){if(current!==version)return;result=null;status('無法整理：'+error.message);}});
headers.addEventListener('change',refresh);totals.addEventListener('change',refresh);teachers.addEventListener('change',refresh);
copy.addEventListener('click',async()=>{if(!result)return;const text=tsv(output());try{await copyText(text);status('已複製！到 Google 試算表選取起始儲存格，按 Ctrl + Shift + V。');}catch{const box=document.querySelector('#text');box.value=text;document.querySelector('#fallback').hidden=false;document.querySelector('#fallback').open=true;box.focus();box.select();status('瀏覽器未允許自動複製，請在下方按 Ctrl + C。');}});
