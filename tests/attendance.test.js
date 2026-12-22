import {test} from 'node:test';import assert from 'node:assert/strict';import {convert,matrix,tsv,teacherList,groupedRecords} from '../js/models/attendance.js';
const h=['班级名称','上课老师','上课时间','课表备注'];
test('sort, duration, teacher, notes and side-by-side layout',()=>{const r=convert([{name:'test',rows:[h,['Bella-英文','徐 Ana','2026-06-05 星期五 18:30-19:30','改課'],['Bella-英文','Sherry','2026-06-02 星期二 17:00-18:30',''],['Lucas-英文','Coco','2026-06-04 星期四 20:00-21:00','']]}]);assert.equal(r.count,3);const rows=matrix(r);assert.equal(rows[1][2],'2026-06-02');assert.equal(rows[1][6],'1:30');assert.equal(rows[1][9],'Lucas');assert.equal(rows[2][1],'Ana');assert.equal(rows[2][7],'改課');assert.equal(rows[2][0],'');assert.equal(matrix(r,{includeHeaders:false})[0][0],'Bella');assert.equal(matrix(r,{includeTotals:true})[3][6],'2.50');});
test('invalid rows are blocked',()=>{assert.throws(()=>convert([{name:'bad',rows:[h,['Bella','Ana','2026-02-30 18:00-19:00','']]}]),/日期/);assert.throws(()=>convert([{name:'bad',rows:[h,['Bella','Ana','unknown','']]}]),/無法辨識/);});
test('duplicates retained, quoted clipboard cells',()=>{const row=['Bella','Ana','2026-06-05 18:00-19:00',''];const r=convert([{name:'a',rows:[h,row,row]}]);assert.equal(r.count,2);assert.equal(r.warnings.length,1);assert.equal(tsv([['a\nb','x']]),'"a\nb"\tx');});

test('teacher toggle splits within course, keeps chronology and independent totals',()=>{
 const r=convert([{name:'test',rows:[h,['Bella-英文','徐 Ana','2026-06-05 18:00-19:00',''],['Bella-英文','Sherry','2026-06-02 17:00-18:30',''],['Bella-英文','徐 Ana','2026-06-01 18:00-19:00',''],['Lucas-英文','徐 Ana','2026-06-03 18:00-19:00','']]}]);
 const normal=matrix(r);assert.equal(normal[0].length,17);
 const split=matrix(r,{splitTeachers:true,includeTotals:true});assert.equal(split[0].length,26);assert.equal(split[1][1],'Ana');assert.equal(split[2][2],'2026-06-05');assert.equal(split[3][6],'2.00');assert.equal(split[1][10],'Sherry');assert.equal(split[2][15],'1.50');assert.equal(split[1][18],'Lucas');
 assert.deepEqual(matrix(r),normal);
});

test('custom teacher tables merge selected teachers, order tables and preserve all records',()=>{
 const r=convert([{name:'test',rows:[h,['Bella-英文','徐 Ana','2026-06-05 18:00-19:00',''],['Bella-英文','Sherry','2026-06-02 17:00-18:30',''],['Bella-英文','Tommy','2026-06-03 18:00-19:00',''],['Lucas-英文','徐 Ana','2026-06-04 18:00-19:00','']]}]);
 assert.equal(teacherList(r).length,3);
 const assignment=new Map([['徐 Ana',2],['Sherry',1],['Tommy',1]]);
 const groups=groupedRecords(r,false,assignment);assert.equal(groups.length,3);assert.equal(groups.flat().length,4);assert.deepEqual(groups[0].map(r=>r.row[1]),['Sherry','Tommy']);
 const rows=matrix(r,{teacherTables:assignment,includeTotals:true});assert.equal(rows[0].length,26);assert.equal(rows[3][6],'2.50');assert.equal(rows[1][10],'Ana');
 assignment.set('徐 Ana',1);assert.equal(groupedRecords(r,false,assignment).length,2);assert.equal(groupedRecords(r,true).length,4);assert.equal(groupedRecords(r).length,2);
});
test('teachers with same English display name keep independent assignments',()=>{const r=convert([{name:'test',rows:[h,['A','甲 Ana','2026-06-01 18:00-19:00',''],['A','乙 Ana','2026-06-02 18:00-19:00','']]}]);assert.equal(teacherList(r).length,2);assert.equal(groupedRecords(r,false,new Map([['甲 Ana',1],['乙 Ana',2]])).length,2);});
