import test from "node:test";
import assert from "node:assert/strict";
import {comparisons,report} from "./matchups";
import type {PresidentialPoll} from "../../data/presidential2028";
function poll(a:string,b:string,day:string):PresidentialPoll {
  const text={en:"National",es:"Nacional",ru:"Национальный"};
  return {id:a+b+day,pollster:"Test",startDate:"2026-12-01",endDate:"2026-12-"+day,sampleSize:1394,sourceUrl:"https://example.com",kind:"matchup",population:"registered",scope:text,question:text,results:[{candidate:a,percent:40},{candidate:b,percent:38},{candidate:"Undecided",percent:22}]};
}
const current=poll("A","B","21"),prior=poll("B","A","07"),other=poll("A","C","15");
test("same pair in either order wins over more recent rival",()=>{
 assert.deepEqual(comparisons(current,[current,other,prior,poll("A","B","22")]),[prior]);
 assert.deepEqual(comparisons(current,[other,poll("A","C","08")]),[other]);
 assert.deepEqual(comparisons(current,[poll("C","D","18")]),[]);
});
test("all editions retain poll figures and comparison",()=>{
 for(const lang of ["en","es","ru"] as const) {
 const article=report(current,[other],lang,"Note");
 for(const value of ["40%","38%","22%","C 38%","Note"]) assert.ok(article.body.includes(value));
 }
});
