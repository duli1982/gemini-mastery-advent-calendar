import {starts} from '../content/starts'
import {adventIds} from '../content/adventIds';
import {emptyCampaign,validateCampaign} from './advent';
import {emptyLearning,validateLearning,type LearningState} from './learning';
import {emptyWorkspace,validateWorkspace,type Workspace} from './workspace';
import type { Activity, Progress } from '../types';
import { backupText, parseBackup } from './core';
export interface PromptOptions { audience:string; tone:string; format:string; outcome:string; language:string; requirements:string }
export const defaultOptions:PromptOptions = {audience:'Colleagues',tone:'Clear and professional',format:'Use the workflow output template',outcome:'',language:'English',requirements:''};
export interface SavedTemplate { id:string; activityId:string; name:string; prompt:string; options:PromptOptions; updatedAt:string; start?:string }
export const templatesKey = 'smarter-work:workspace:templates:v1';
export function buildPrompt(base:string, options:PromptOptions) {
  return base + '\n\nAdapt the deliverable\n' + Object.entries(options).filter(([,v])=>v.trim()).map(([k,v])=>`${k[0].toUpperCase()+k.slice(1)}: ${v.trim()}`).join('\n') + '\n\nIdentify missing inputs. Separate evidence from assumptions. Flag facts and calculations that I must verify before use.';
}
export function validateTemplates(data:unknown):SavedTemplate[] {
  if(!Array.isArray(data) || data.length>100) throw Error('Choose a workspace backup containing up to 100 templates.');
  const ids=new Set<string>();
  return data.map(t=>{
    if(!t || typeof t!=='object' || !/^template-[a-zA-Z0-9-]+$/.test(t.id) || ids.has(t.id) || (!/^(business|guided)-(0[1-9]|1[0-9]|2[0-4])$/.test(t.activityId) && !adventIds.includes(t.activityId)) || typeof t.name!=='string' || !t.name.trim() || t.name.length>150 || typeof t.prompt!=='string' || t.prompt.length>20000 || !t.options || typeof t.updatedAt!=='string' || !Number.isFinite(Date.parse(t.updatedAt))) throw Error('The backup contains an invalid prompt template.');
    ids.add(t.id);
    const options = Object.fromEntries(Object.keys(defaultOptions).map(k=>{ const v=t.options[k]; if(typeof v!=='string' || v.length>2000) throw Error('The backup contains invalid template options.'); return [k,v]; })) as unknown as PromptOptions;
    if(t.start!==undefined && !starts.some(s=>s.id===t.start && t.activityId==='business-'+String(s.day).padStart(2,'0'))) throw Error('Invalid template source.');
    return {id:t.id,activityId:t.activityId,...(t.start?{start:t.start}:{}),name:t.name,prompt:t.prompt,options,updatedAt:t.updatedAt};
  });
}
export function readTemplates(storage:Pick<Storage,'getItem'>) { return validateTemplates(JSON.parse(storage.getItem(templatesKey)||'[]')); }
export function writeTemplates(storage:Pick<Storage,'setItem'>, templates:SavedTemplate[]) {storage.setItem(templatesKey,JSON.stringify(validateTemplates(templates)));}
export function workspaceBackup(progress:Progress,templates:SavedTemplate[],organisation:Workspace=emptyWorkspace(),learning:LearningState=emptyLearning(),campaign2027:Progress=emptyCampaign()) {return JSON.stringify({format:'smarter-work-workspace',version:5,campaign2027:validateCampaign(campaign2027),learning:validateLearning(learning),organisation:validateWorkspace(organisation),legacy:JSON.parse(backupText(progress)),templates:validateTemplates(templates)},null,2);}
export const maxBackupBytes=10_000_000;
export function readWorkspaceBackup(text:string) {
  if(new TextEncoder().encode(text).length>maxBackupBytes) throw Error('Choose a backup of 10 MB or less.');
  const data=JSON.parse(text);
  if(data?.format==='smarter-work-workspace' && (data.version===2||data.version===3||data.version===4||data.version===5)) return {progress:parseBackup(JSON.stringify(data.legacy)),templates:validateTemplates(data.templates),organisation:data.version>=3?validateWorkspace(data.organisation):emptyWorkspace(),learning:data.version>=4?validateLearning(data.learning):emptyLearning(),campaign2027:data.version===5?validateCampaign(data.campaign2027):emptyCampaign()};
  return {progress:parseBackup(text),templates:[],organisation:emptyWorkspace(),learning:emptyLearning(),campaign2027:emptyCampaign()};
}
export function mergeTemplates(current:SavedTemplate[],incoming:SavedTemplate[]) {
  const map=new Map(current.map(t=>[t.id,t]));
  for(const t of incoming) if(!map.has(t.id) || Date.parse(t.updatedAt)>Date.parse(map.get(t.id)!.updatedAt)) map.set(t.id,t);
  return validateTemplates([...map.values()]);
}
export function templateFor(activity:Pick<Activity,'id'|'title'>, options:PromptOptions, prompt:string, name:string):SavedTemplate {
 return {id:`template-${crypto.randomUUID()}`,activityId:activity.id,name:name.trim()||activity.title,prompt,options,updatedAt:new Date().toISOString()};
}
