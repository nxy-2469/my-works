import React from 'react';
import {Check,Upload,Type,BookOpen,Download,X} from 'lucide-react';
import './guide.css';

export default function GuideCard({step1Done,step2Done,step3Done,onUpload,onWriteText,onRead,onBackup,onDismiss}) {
 return <section className="guide-card" aria-label="新手引导">
  <div className="guide-head">
   <div><span className="guide-kicker">FIRST PAGE · 第一次制作</span><h3>三步完成第一张页面</h3></div>
   <button type="button" className="guide-close" aria-label="关闭引导" onClick={onDismiss}><X size={15}/></button>
  </div>
  <ol className="guide-steps">
   <li className={'guide-step '+(step1Done?'done':'')}>
    <span className="guide-num">{step1Done?<Check size={12}/>:1}</span>
    <div><b>放入照片</b><p>{step1Done?'照片已经在页面上了。':'上传照片后，点击素材盒里的照片放到这一页。'}</p>
     {!step1Done&&<button type="button" onClick={onUpload}><Upload size={11}/> 上传照片</button>}</div>
   </li>
   <li className={'guide-step '+(step2Done?'done':'')}>
    <span className="guide-num">{step2Done?<Check size={12}/>:2}</span>
    <div><b>写一句话</b><p>{step2Done?'文字已经写下，可以随时修改。':'点击按钮，选中页面上的文字直接修改。'}</p>
     {!step2Done&&<button type="button" onClick={onWriteText}><Type size={11}/> 写一句话</button>}</div>
   </li>
   <li className={'guide-step '+(step3Done?'done':'')}>
    <span className="guide-num">{step3Done?<Check size={12}/>:3}</span>
    <div><b>翻阅并备份</b><p>{step3Done?'已经翻阅过，可以下载备份留存。':'看看成品的翻阅效果，再下载备份留存。'}</p>
     <div className="guide-actions"><button type="button" onClick={onRead}><BookOpen size={11}/> {step3Done?'再翻阅':'翻阅看看'}</button><button type="button" onClick={onBackup}><Download size={11}/> 下载备份</button></div></div>
   </li>
  </ol>
  <div className="guide-foot"><span>只保存在当前浏览器；清理网站数据或更换设备前，请下载备份。建议电脑制作，手机可翻阅、导入和备份。</span><button type="button" onClick={onDismiss}>跳过引导</button></div>
 </section>;
}
