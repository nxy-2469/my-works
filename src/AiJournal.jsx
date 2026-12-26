import React,{useEffect,useRef,useState} from 'react';
import {compressImage,fonts,stickerSvgs,uid} from './data';
import {validateLayout} from '../shared/ai-contract';
import './ai-journal.css';

async function transmissionImage(src){
 const img=new Image();img.src=src;await img.decode();
 const width=img.naturalWidth,height=img.naturalHeight;
 const ratio=Math.min(1,768/Math.max(width,height));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 return {src:canvas.toDataURL('image/webp',.75),width,height,aspect:width/height};
}
export default function AiJournal({album,currentPage,Paper,onApply}){
 const [assets,setAssets]=useState(()=>{
  const list=[];const add=(src,type,label)=>{if(!list.some(a=>a.src===src&&a.type===type))list.push({assetId:uid(),src,type,label});};
  currentPage.elements.filter(e=>e.type!=='text').forEach(e=>add(e.src,e.type,'本页'));
  album.assets.forEach(src=>add(src,currentPage.elements.find(e=>e.src===src)?.type||'photo','相册素材'));
  stickerSvgs.forEach(src=>add(src,'sticker','内置装饰'));return list;
 });
 const [chosen,setChosen]=useState([]),[mode,setMode]=useState('layout'),[style,setStyle]=useState('warm'),[theme,setTheme]=useState(''),[facts,setFacts]=useState('');
 const [consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[uploading,setUploading]=useState(false),[error,setError]=useState(''),[result,setResult]=useState(null),[attempt,setAttempt]=useState(0),[uploadType,setUploadType]=useState('photo'),[aiStatus,setAiStatus]=useState('checking');
 const controller=useRef(),alive=useRef(true);
 useEffect(()=>()=>{alive.current=false;controller.current?.abort();},[]);
 useEffect(()=>{let mounted=true;(async()=>{try{const res=await fetch('/api/ai/status',{cache:'no-store'});if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw Error('status');const data=await res.json();if(typeof data.configured!=='boolean')throw Error('status');if(mounted)setAiStatus(data.configured?'configured':'unconfigured');}catch{if(mounted)setAiStatus('unknown');}})();return()=>{mounted=false;};},[]);
 const reset=()=>{setAttempt(0);setError('');setResult(null);};
 const selected=assets.filter(a=>chosen.includes(a.assetId));
 const upload=async e=>{const files=[...e.target.files];e.target.value='';if(files.length>6-chosen.length){setError('每次最多选用 6 个素材，请先取消一些选择。');return;}setUploading(true);setError('');try{const additions=[];for(const file of files)additions.push({assetId:uid(),src:await compressImage(file),type:uploadType,label:'现场上传'});if(!alive.current)return;setAssets(a=>[...a,...additions]);setChosen(a=>[...a,...additions.map(x=>x.assetId)]);reset();}catch(err){if(alive.current)setError(err.message);}finally{if(alive.current)setUploading(false);}};
 const generate=async()=>{
  if(busy||!consent||!chosen.length||attempt>=2)return;
  setBusy(true);setError('');setResult(null);setAttempt(a=>a+1);
  const abort=new AbortController();controller.current=abort;const timer=setTimeout(()=>abort.abort(),30000);
  try{
   const payload={canvas:{width:600,height:800,safeMargin:40},assets:await Promise.all(selected.map(async a=>({assetId:a.assetId,kind:a.type,...await transmissionImage(a.src)}))),mode:mode==='copy'?'layout_copy':'layout',style,notes:{title:theme,facts,mood:''},consent:true};
   if(abort.signal.aborted)throw Error('生成超过 30 秒，请重试。');
   const response=await fetch('/api/ai/layout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:abort.signal});
   if(!response.headers.get('content-type')?.includes('application/json'))throw Error('AI 代理尚未部署。静态网页不能直接生成，请配置服务端。');
   const data=await (async()=>{
    if(!response.ok){let detail='';try{detail=(await response.json()).error||'';}catch{}throw Error(detail||`生成失败（${response.status}），请稍后重试。`);}
    try{return await response.json();}catch{throw Error('AI 返回内容无法解析，请重试。');}
   })();
   const checked=validateLayout({page:data},payload);if(!checked.ok)throw Error('生成结果未通过检查：'+checked.error);
   const p={id:uid(),name:checked.value.name,background:checked.value.background,elements:checked.value.elements.map(e=>{
    if(e.type==='text'){const {font,...rest}=e;return {...rest,id:uid(),fontFamily:fonts[{serif:0,sans:1,georgia:2}[font]]};}
    const {assetId,...rest}=e;return {...rest,id:uid(),src:selected.find(a=>a.assetId===assetId).src};
   })};if(alive.current)setResult(p);
  }catch(err){if(alive.current)setError(abort.signal.aborted?'生成超过 30 秒，请重试。':err.message||'网络连接失败，请重试。');}
  finally{clearTimeout(timer);if(alive.current)setBusy(false);}
 };
 return <div className="ai-journal">
  <p className="ai-intro">使用你选中的照片和装饰排成一页。生成后先预览，不会自动覆盖当前页面。AI 是可选工具，也可以继续手工制作。</p>
  <p className={`ai-availability ${aiStatus}`} role={aiStatus==='unconfigured'?'status':undefined}>
   {aiStatus==='checking'&&'正在检查 AI 服务状态…'}
   {aiStatus==='configured'&&'AI 服务已就绪。'}
   {aiStatus==='unconfigured'&&'AI 服务暂未启用，你仍可使用手工排版。'}
   {aiStatus==='unknown'&&'暂时无法确认 AI 服务状态；可以尝试生成，未配置时会提示。'}
  </p>
  {!result&&<><fieldset disabled={busy||uploading}><legend>1 · 选择素材（{chosen.length}/6）</legend><div className="ai-assets">{assets.map((a,i)=><label key={a.assetId} className={chosen.includes(a.assetId)?'is-chosen':''}><input type="checkbox" checked={chosen.includes(a.assetId)} disabled={!chosen.includes(a.assetId)&&chosen.length>=6} onChange={e=>{setChosen(ids=>e.target.checked?[...ids,a.assetId]:ids.filter(id=>id!==a.assetId));reset();}}/><img src={a.src} alt={`素材 ${i+1}`}/><span>{a.label} · {a.type==='photo'?'照片':'装饰'}</span></label>)}</div>
  <div className="ai-upload"><select aria-label="上传素材类型" value={uploadType} onChange={e=>setUploadType(e.target.value)}><option value="photo">上传照片</option><option value="sticker">上传装饰</option></select><input aria-label="现场上传素材" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={upload}/></div><p className="tiny">现场上传暂存在面板内，应用时才保存；取消不会改动相册。</p></fieldset>
  <fieldset disabled={busy||uploading}><legend>2 · 排版与故事</legend><label>生成内容<select value={mode} onChange={e=>{setMode(e.target.value);reset();}}><option value="layout">仅排版</option><option value="copy">排版＋文案</option></select></label><label>页面风格<select value={style} onChange={e=>{setStyle(e.target.value);reset();}}><option value="warm">温暖手账</option><option value="clean">留白影集</option><option value="vintage">复古剪贴</option></select></label><label>主题（选填）<input maxLength={100} value={theme} onChange={e=>{setTheme(e.target.value);reset();}} placeholder="如：周末的一页"/></label><label>事实说明（选填）<textarea rows={3} maxLength={500} value={facts} onChange={e=>{setFacts(e.target.value);reset();}} placeholder="只写你确认发生的事。例如：今天在家煮了一碗面（仅示例，不会自动填入）。"/></label>{mode==='copy'&&!facts.trim()&&<p className="tiny">未提供事实：标题和配文将标注为示例，请在预览中核对并替换。</p>}</fieldset>
  <div className="ai-consent"><p>将发送：当前勾选的 {chosen.length} 个素材的压缩图（最长边 768px）、临时素材编号和类型、生成模式、风格、主题及事实说明。通过本站代理发送至站点配置的第三方 AI 服务；不发送相册名称、其他页面或整个素材库。</p><label><input type="checkbox" checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/>我同意将上述所选素材和信息发送给第三方 AI 服务</label><p className="tiny">仅本次面板有效；第三方的数据处理规则由服务提供方决定。请勿发送敏感资料。</p></div>
  </>}
  {busy&&<p role="status" className="ai-status">正在生成排版… 最长等待 30 秒，关闭面板可取消。</p>}
  {error&&<p role="alert" className="ai-error">{error}{attempt>=2?' 本轮已重试一次，请调整选项后再试，或关闭面板继续手动编辑。':''}</p>}
  {result?<><p className="ai-status">生成预览 · 尚未保存，请核对文案是否符合事实。</p><div className="ai-preview"><Paper page={result} scale={.48}/></div><div className="modal-actions"><button onClick={()=>{setResult(null);setAttempt(0);}}>重新生成 / 调整选择</button><button onClick={()=>onApply(result,false,selected)}>替换当前页</button><button className="primary" disabled={album.pages.length>=100} onClick={()=>onApply(result,true,selected)}>应用到新页</button></div><p className="tiny">替换或新增均可一次撤销；应用后可继续手动编辑。{album.pages.length>=100?' 相册已满 100 页。':''}</p></>:<div className="modal-actions"><button className="primary" disabled={busy||uploading||!consent||!chosen.length||attempt>=2||aiStatus==='checking'||aiStatus==='unconfigured'} onClick={generate}>{busy?'生成中…':attempt===1?'重试一次':'生成预览'}</button></div>}
 </div>;
}
