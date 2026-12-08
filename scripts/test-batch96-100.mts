import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createRequire} from 'node:module';import ts from 'typescript';
import {familyIds} from '../src/data/familyIds.ts';
import {activeTools,getRelatedTools,getTryNextTools} from '../src/data/tools.ts';import {getToolSeo} from '../src/data/toolSeo.ts';import {getToolKnowledge} from '../src/data/toolKnowledge.ts';
import * as tasks from '../src/components/toolbox/tools/tasksWorkflowModel.ts';import * as elicitation from '../src/components/toolbox/tools/elicitationModel.ts';import * as oauth from '../src/components/toolbox/tools/oauthCimdModel.ts';import * as ucp from '../src/components/toolbox/tools/ucpProfileModel.ts';import * as commerce from '../src/components/toolbox/tools/commerceDecisionModel.ts';import * as local from '../src/components/toolbox/tools/localReview.ts';import * as standards from '../src/components/toolbox/tools/mcpFinalStandards.ts';
let n=0;const test=(f:()=>void)=>{f();n++;},require=createRequire(import.meta.url);
const entries=[['McpTasksWorkflowBuilder','tasksWorkflowModel',tasks,'Build task workflow','Reset workflow','mcp-tasks-workflow-builder'],['McpElicitationBuilder','elicitationModel',elicitation,'Build elicitation definition','Reset elicitation','mcp-elicitation-builder'],['McpOAuthCimdBuilder','oauthCimdModel',oauth,'Build and review OAuth metadata','Reset OAuth plan','mcp-oauth-cimd-builder-doctor'],['UcpProfileBuilder','ucpProfileModel',ucp,'Validate and build UCP profile','Reset profile','ucp-business-profile-builder'],['AgenticCommerceDecisionLab','commerceDecisionModel',commerce,'Recommend commerce stack','Reset decision','agentic-commerce-protocol-decision-lab']] as const;
function nodes(v:any):any[]{return Array.isArray(v)?v.flatMap(nodes):v&&typeof v==='object'?[v,...nodes(v.props?.children)]:[];}
for(const [component,modelName,model,action,reset,slug] of entries){
 const state:any[]=[],events:any[]=[];let cursor=0;const hooks={useState:(initial:any)=>{const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return[state[i],(v:any)=>state[i]=typeof v==='function'?v(state[i]):v];}};
 const ex:any={},context=vm.createContext({exports:ex,require:(name:string)=>name==='react'?hooks:name==='react/jsx-runtime'?require(name):name.endsWith(modelName)?model:name.endsWith('/localReview')?local:name.endsWith('/mcpFinalStandards')?standards:name.endsWith('/analytics')?{trackToolResult:(...args:any[])=>events.push(args)}:{default:()=>null}});
 vm.runInContext(ts.transpileModule(fs.readFileSync(`src/components/toolbox/tools/${component}.tsx`,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,context);
 const render=()=>{cursor=0;return ex.default({toolSlug:slug});},button=(tree:any,label:string)=>nodes(tree).find(v=>v.type==='button'&&v.props.children===label);let tree=render();button(tree,action).props.onClick();tree=render();test(()=>{assert.deepEqual(events,[[]]);assert.ok(nodes(tree).some(v=>v.props?.result&&!v.props.result.blocked));});
 const field=nodes(tree).find(v=>v.type==='input'&&v.props.type!=='checkbox'&&v.props.type!=='number'||v.type==='textarea'||v.type==='select'&&component==='AgenticCommerceDecisionLab'&&v.props.value==='chatgpt');field.props.onChange({target:{value:component==='AgenticCommerceDecisionLab'?'api':'private-input-label'}});tree=render();test(()=>{assert.ok(!nodes(tree).some(v=>v.props?.result));assert.ok(!JSON.stringify(events).includes('private-input-label'));});
 button(tree,reset).props.onClick();tree=render();button(tree,action).props.onClick();tree=render();test(()=>{assert.ok(nodes(tree).some(v=>v.props?.result&&!v.props.result.blocked));assert.equal(events.length,2);});
 for(const name of [component+'.tsx',modelName+'.ts'])test(()=>assert.ok(!/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|sendBeacon|console\.|dangerouslySetInnerHTML|\beval\s*\(|new Function/.test(fs.readFileSync('src/components/toolbox/tools/'+name,'utf8')),name));
}
test(() => {
  const milestone = { check: 17, simulate: 25, decide: 16, plan: 16, create: 26 };
  for (const [family, minimum] of Object.entries(milestone)) {
    assert.ok(activeTools.filter(tool => tool.family === family).length >= minimum, family);
  }
  for (const key of ['id', 'slug', 'name'] as const) {
    assert.equal(new Set(activeTools.map(tool => tool[key])).size, activeTools.length);
  }
});
for(const tool of activeTools)test(()=>{assert.ok(familyIds.includes(tool.family));const family={id:tool.family} as any;const seo=getToolSeo(tool,family),knowledge=getToolKnowledge(tool);for(const v of [seo.title,seo.description,seo.limitations,seo.interpretation,knowledge.what,knowledge.why,knowledge.example])assert.ok(v?.trim(),tool.slug);assert.ok(getRelatedTools(tool).length,tool.slug);assert.equal(getTryNextTools(tool).length>0,Boolean(tool.nextToolIds?.length),tool.slug);for(const id of [...tool.relatedToolIds||[],...tool.nextToolIds||[]])assert.ok(activeTools.some(t=>t.id===id),`${tool.slug} -> ${id}`);});
test(()=>{const route=fs.readFileSync('src/pages/toolbox/[slug].astro','utf8');for(const e of entries){assert.ok(route.includes(`tool.slug === '${e[5]}'`));const t=activeTools.find(t=>t.slug===e[5])!;assert.ok(t.privacySensitive);assert.ok(!getRelatedTools(t).some(r=>getTryNextTools(t).some(n=>r.id===n.id)));}});
// Execute the real hub filter script: query + family + tag, empty state and clear.
test(()=>{
 const handler=(attrs:Record<string,string>={},text='')=>({hidden:false,textContent:text,value:'',focused:false,focus(){this.focused=true;},events:{} as Record<string,()=>void>,querySelector:(selector:string)=>selector==='h3'?{textContent:attrs.title}:null,getAttribute:(k:string)=>attrs[k]??null,setAttribute:(k:string,v:string)=>{attrs[k]=v;},addEventListener(k:string,fn:()=>void){this.events[k]=fn;},classList:{toggle(){},remove(){}}});
 const cards=activeTools.map(t=>handler({title:t.name,'data-family':t.family,'data-tags':t.tags.join('|')},`${t.name} ${t.shortDescription} ${t.tags.join(' ')}`));
 const family=familyIds.filter(id=>activeTools.some(tool=>tool.family===id)).map(v=>handler({'data-family-filter':v})),tags=[handler({'data-tag-filter':'AI'})],input=handler(),count=handler(),clear=handler(),empty=handler();
 const script=fs.readFileSync('src/pages/toolbox.astro','utf8').match(/<script>([\s\S]*?)<\/script>/)![1];
 const context=vm.createContext({document:{querySelectorAll:(q:string)=>q==='[data-tool-card]'?cards:q==='[data-family-filter]'?family:tags,getElementById:(id:string)=>({'tb-search':input,'tb-visible-count':count,'tb-clear-filters':clear,'tb-no-results':empty}[id])}});
 vm.runInContext(ts.transpileModule(script,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText,context);
 input.value='  OAUTH   CIMD ';input.events.input();assert.equal(count.textContent,'1');assert.equal(cards.filter(c=>!c.hidden).length,1);
 family.find(button=>button.getAttribute('data-family-filter')==='create')!.events.click();tags[0].events.click();assert.equal(count.textContent,'1');family.find(button=>button.getAttribute('data-family-filter')==='check')!.events.click();assert.equal(count.textContent,'0');assert.equal(empty.hidden,false);
 clear.events.click();assert.equal(input.focused,true);assert.equal(input.value,'');assert.equal(count.textContent,String(activeTools.length));assert.equal(cards.filter(c=>!c.hidden).length,activeTools.length);assert.equal(clear.hidden,true);
 input.value='zzqyyxnomatch';input.events.input();assert.equal(count.textContent,'0');clear.events.click();assert.equal(count.textContent,String(activeTools.length));
});
// Generated milestone coverage complements the existing SEO/Value/domain audits.
if(process.argv.includes('--built')){
 const sitemap=fs.readFileSync('dist/sitemap-0.xml','utf8'),llms=fs.readFileSync('dist/llms.txt','utf8'),hub=fs.readFileSync('dist/toolbox/index.html','utf8');
 for(const tool of activeTools)test(()=>{const route=`/toolbox/${tool.slug}/`,html=fs.readFileSync(`dist${route}index.html`,'utf8');assert.ok(sitemap.includes(`https://khizooology.com${route}</loc>`),tool.slug);assert.ok(llms.includes(route),tool.slug);assert.ok(hub.includes(route),tool.slug);assert.ok(fs.readFileSync(`dist/toolbox/family/${tool.family}/index.html`,'utf8').includes(route),tool.slug);assert.ok(html.includes(`rel="canonical" href="https://khizooology.com${route}"`),tool.slug);assert.equal((html.match(/<h1[ >]/g)||[]).length,1,tool.slug);assert.ok(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/.test(html),tool.slug);});
}
// Exercise actual shared file exports against every generated file in the new batch.
const results=[tasks.buildTasksWorkflow(tasks.tasksPreset()),elicitation.buildElicitation(elicitation.elicitationPreset()),oauth.buildOAuth(oauth.oauthPreset()),ucp.reviewUcp(ucp.ucpPreset()),commerce.decideCommerce(commerce.commercePreset())];
let blob:Blob|undefined,filename='',copied='';const out:any={},ctx=vm.createContext({exports:out,Blob,XMLSerializer:class{},URL:{createObjectURL:(b:Blob)=>{blob=b;return'blob:local';},revokeObjectURL:()=>{}},document:{createElement:()=>({set download(s:string){filename=s;},click(){},remove(){}}),body:{appendChild(){}}},navigator:{clipboard:{writeText:async(s:string)=>{copied=s;}}},require:()=>({trackToolExport:()=>{}})});vm.runInContext(ts.transpileModule(fs.readFileSync('src/components/toolbox/shared/exportHelpers.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,ctx);
for(const result of results)for(const f of result.files){out.downloadText(f.text,f.name);assert.equal(filename,f.name);assert.equal(await blob!.text(),f.text);await out.copyText(f.text);assert.equal(copied,f.text);if(f.name.endsWith('.json'))JSON.parse(f.text);n++;}
test(()=>{const r=local.privateReview({nested:{kty:'RSA',d:'private-jwk-material'}});assert.ok(r.hidden);assert.ok(!JSON.stringify(r.value).includes('private-jwk-material'));});
test(()=>{const p=oauth.oauthPreset();p.client.jwks={keys:[{kty:'RSA',d:'private-jwk-material'}]};const r=oauth.buildOAuth(p);assert.ok(r.blocked);assert.equal(r.files.length,0);});
console.log(`PASS: ${n} batch UI/reset/event/export/privacy and full ${activeTools.length}-tool registry/discovery groups.`);
