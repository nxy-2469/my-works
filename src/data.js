export const uid=()=>crypto.randomUUID();
export const clone=x=>structuredClone(x);
export const fonts=['"Noto Serif SC", "Songti SC", SimSun, serif','"Microsoft YaHei", sans-serif','Georgia, "Songti SC", serif'];
export const stickerSvgs=[
'<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><g fill="none" stroke="#66765a" stroke-width="2"><path d="M52 145Q85 85 105 19"/><path d="M75 95Q31 88 45 58Q75 62 75 95M87 67Q117 70 129 43Q100 38 87 67M96 43Q75 29 85 10Q106 18 96 43M64 119Q105 126 111 96Q78 88 64 119" fill="#9ba88a"/></g></svg>',
'<svg xmlns="http://www.w3.org/2000/svg" width="220" height="64"><path d="M4 5L215 0L207 11L218 20L209 32L220 45L210 59L0 64L8 49L0 37L9 23Z" fill="#c5b18b" fill-opacity=".64"/><path d="M10 19L205 15M12 44L206 40" stroke="#e7dac0" stroke-width="2"/></svg>',
'<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><circle cx="70" cy="70" r="58" fill="none" stroke="#a36e56" stroke-width="2"/><circle cx="70" cy="70" r="51" fill="none" stroke="#a36e56"/><path d="M40 74L60 87L101 49" fill="none" stroke="#a36e56" stroke-width="2"/><text x="70" y="38" text-anchor="middle" font-size="11" fill="#a36e56" font-family="serif">LITTLE JOYS</text><text x="70" y="110" text-anchor="middle" font-size="10" fill="#a36e56" font-family="serif">KEEP FOREVER</text></svg>'
].map(s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s));
export const text=(value,x=65,y=75,w=470,h=120,extra={})=>({id:uid(),type:'text',text:value,x,y,w,h,rotation:0,fontSize:24,fontFamily:fonts[0],color:'#3b463c',align:'left',...extra});
export const photo=(src,x=65,y=175,w=470,h=355,extra={})=>({id:uid(),type:'photo',src,x,y,w,h,rotation:0,fit:'cover',posX:50,posY:50,border:9,borderColor:'#fffdf7',opacity:1,...extra});
export const photoTemplates=[
 {id:'solo',name:'大图留白',count:1,desc:'一张大照片，配一句心情'},
 {id:'duo',name:'双图对照',count:2,desc:'两张照片，并排记住同一天'},
 {id:'trio',name:'三图故事',count:3,desc:'一张主图，两张辅图'},
 {id:'diary',name:'照片日记',count:1,desc:'一张照片，多写几句心里话'}
];
export function photoTemplatePage(kind,sources=[]){
 const tpl=photoTemplates.find(t=>t.id===kind);
 if(!tpl)throw Error('未知的页面模板');
 if(sources.length<tpl.count||sources.slice(0,tpl.count).some(s=>typeof s!=='string'||!s))throw Error('模板照片数量不足');
 const [a,b,c]=sources;
 const base={id:uid(),name:tpl.name,background:'#f6f2e8',elements:[]};
 if(kind==='solo')base.elements=[text('把这一刻，留得久一点。',60,55,480,70,{fontSize:29}),photo(a,60,150,480,440,{border:10}),text('在这里写下一句话，记下当时的心情。',60,625,480,85,{fontSize:19,color:'#817d70'})];
 if(kind==='duo')base.elements=[text('同一天的两个瞬间',60,50,480,65,{fontSize:28}),photo(a,60,140,230,320,{border:8}),photo(b,310,140,230,320,{border:8}),text('第一张 · 请替换',60,478,230,50,{fontSize:16,color:'#817d70'}),text('第二张 · 请替换',310,478,230,50,{fontSize:16,color:'#817d70'}),text('示例配文 · 请替换：写下这两张照片共同记住的事。',60,555,480,120,{fontSize:20,color:'#5f6357'})];
 if(kind==='trio')base.elements=[text('一个下午的三件小事',60,48,480,65,{fontSize:28}),photo(a,60,135,480,300,{border:9}),photo(b,60,460,230,180,{border:8}),photo(c,310,460,230,180,{border:8}),text('示例配文 · 请替换：先写主图的故事，再补上两张小图的细节。',60,665,480,95,{fontSize:19,color:'#817d70'})];
 if(kind==='diary')base.elements=[text('今天想记下的一件小事',60,50,480,65,{fontSize:28}),photo(a,60,140,480,310,{border:9}),text('示例日记 · 请替换\n\n可以从今天的一件小事写起：\n看见了什么，听见了什么，\n又想起了谁。\n\n不必写得很完整，留住当时的感受就好。',60,470,480,280,{fontSize:18,color:'#5f6357'})];
 return base;
}
export const page=(kind='blank',src)=>{
 const p={id:uid(),name:kind==='letter'?'写给未来':kind==='photo'?'一张照片':kind==='collage'?'自由拼贴':'留白的一页',background:'#f6f2e8',elements:[]};
 if(kind==='photo')p.elements=[text('平凡日子里的光',65,55,470,70,{fontSize:31}),...(src?[photo(src)]:[text('从右侧上传一张喜欢的照片',70,270,460,70,{fontSize:20,color:'#969184',align:'center'})]),text('为这一刻，留下一句话。',65,585,470,90,{fontSize:19})];
 if(kind==='letter')p.elements=[text('TO MY FUTURE SELF',65,65,470,40,{fontSize:12,color:'#a18966'}),text('写给未来的自己',65,130,470,90,{fontSize:34}),text('亲爱的未来的我：\n\n愿你依然记得，此刻心里的小小期待。\n\n在这里写下想说的话，\n等某一天，再慢慢翻开。',65,255,470,330,{fontSize:23}),text('写于 ______    开启于 ______',65,680,470,45,{fontSize:16})];
 if(kind==='collage')p.elements=[text('一些零碎，一些喜欢。',60,60,480,75,{fontSize:28}),{...photo(stickerSvgs[1],160,150,220,64),type:'sticker',border:0,fit:'contain',rotation:-7},text('上传照片，加入文字，\n把它们放在任何喜欢的位置。',80,350,440,150,{fontSize:24,align:'center'})];
 return p;
};
export async function initialAlbum(){
 const response=await fetch('/assets/dinner.jpg');if(!response.ok)throw Error('示例照片读取失败');
 const src=await compressImage(new File([await response.blob()],'dinner.jpg',{type:'image/jpeg'}));
 const cover=page();cover.name='封面';cover.background='#e9e3d5';cover.elements=[text('THE DAYS WE KEEP',65,70,470,40,{fontSize:13,align:'center',color:'#8d7b5f'}),text('把寻常，\n写成纪念。',60,145,480,175,{fontSize:48,align:'center'}),photo(src,100,345,400,270,{rotation:-3,border:12}),text('日常的切片 · 一本示例相册',65,675,470,40,{fontSize:16,align:'center'}),text('示例文案，可自由替换',65,730,470,25,{fontSize:12,align:'center',color:'#918a7b'})];
 const dinner=page('photo',src);dinner.name='一桌烟火';dinner.elements[0].text='一桌烟火，一点欢喜。';dinner.elements[2].text='让照片替我们记住，饭桌上温热的时刻。\n〔示例文案 · 请替换为你的故事〕';dinner.elements.push({...photo(stickerSvgs[1],190,150,220,64),type:'sticker',fit:'contain',border:0,rotation:3});
 const quiet=page();quiet.name='日常留白';quiet.elements=[text('03 / A QUIET MOMENT',65,75,470,35,{fontSize:12,color:'#9d8664'}),text('不必每一页，\n都填得很满。',65,230,470,150,{fontSize:38}),text('留一点空白给风，\n也给那些还没来得及说出口的话。\n\n〔示例文案，可替换〕',65,440,470,160,{fontSize:20,color:'#817d70'}),{...photo(stickerSvgs[0],375,570,130,160),type:'sticker',fit:'contain',border:0,rotation:10}];
 const letter=page('letter');letter.elements.push(text('〔示例信件 · 点击文字写下你的寄语〕',65,744,470,25,{fontSize:12,color:'#918a7b'}));
 return {id:uid(),title:'日子里的小欢喜',subtitle:'好好吃饭，慢慢生活。',style:'sage',createdAt:Date.now(),updatedAt:Date.now(),assets:[src],pages:[cover,dinner,quiet,letter]};
}
export function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('shiguang-albums',1);req.onupgradeneeded=()=>req.result.createObjectStore('library');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export async function loadLibrary(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('library');const r=tx.objectStore('library').get('albums');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close();});}
export async function saveLibrary(albums){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('library','readwrite');tx.objectStore('library').put(albums,'albums');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>reject(tx.error||Error('保存被中止'));});}
export async function compressImage(file){if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type))throw Error('请选择 JPG、PNG、WebP 或 GIF 图片');if(file.size>30*1024*1024)throw Error('单张图片请小于 30 MB');const bitmap=await createImageBitmap(file);const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL(file.type==='image/png'?'image/webp':'image/jpeg',.84);}
const imageOK=s=>typeof s==='string'&&s.length<12*1024*1024&&(stickerSvgs.includes(s)||/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(s));
export function validateImport(data){
 if(!data||data.schema!=='shiguang-album'||data.version!==1)throw Error('不是受支持的拾光相册文件');const a=data.album;
 if(!a||typeof a.title!=='string'||a.title.length>120||!['sage','linen','clay'].includes(a.style)||!Array.isArray(a.pages)||a.pages.length<1||a.pages.length>100||!Array.isArray(a.assets)||a.assets.length>300||!a.assets.every(imageOK))throw Error('相册结构或图片数据不正确');
 const str=(x,max)=>typeof x==='string'&&x.length<=max;const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;const color=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
 for(const p of a.pages){if(!str(p.name,120)||!color(p.background)||!Array.isArray(p.elements)||p.elements.length>100)throw Error('页面数据不正确');for(const e of p.elements){if(!['text','photo','sticker'].includes(e.type)||!num(e.x,-1200,1800)||!num(e.y,-1600,2400)||!num(e.w,10,1800)||!num(e.h,10,2400)||!num(e.rotation,-360,360))throw Error('元素位置或类型不正确');if(e.type==='text'){if(!str(e.text,20000)||!num(e.fontSize,8,180)||!fonts.includes(e.fontFamily)||!color(e.color)||!['left','center','right'].includes(e.align))throw Error('文字样式不正确');}else if(!imageOK(e.src)||!['cover','contain'].includes(e.fit)||!num(e.posX,0,100)||!num(e.posY,0,100)||!num(e.border,0,40)||!color(e.borderColor)||!(e.opacity===undefined||num(e.opacity,0,1)))throw Error('图片样式不正确');}}
 return {...a,id:uid(),title:a.title.slice(0,110)+' · 导入副本',subtitle:typeof a.subtitle==='string'?a.subtitle.slice(0,200):'',createdAt:Date.now(),updatedAt:Date.now(),pages:a.pages.map(p=>({...p,id:uid(),elements:p.elements.map(e=>({...e,id:uid()}))}))};
}
