'use strict';
/* PNL Wardrobe — kho trang phục và quy tắc mặc đồ theo hoạt động.
   Dữ liệu trang phục là cấu hình tĩnh trên GitHub; trạng thái đang mặc lưu trên trình duyệt theo từng nhân vật
   (khóa riêng pnl.city.wardrobe.v1.<id>), không ghi vào nhật ký ngày PNLDaily để không ảnh hưởng tiến độ cũ. */
const PNLWardrobe = (() => {
    const groups = {
        home: { name: 'Đồ mặc ở nhà', use: 'Sinh hoạt thông thường' },
        work: { name: 'Đồ đi làm', use: 'Đi làm tại Văn phòng công chứng' },
        study: { name: 'Đồ đi học', use: 'Đến Học viện Tư pháp' },
        sleep: { name: 'Đồ ngủ', use: 'Nghỉ ngơi ban đêm' }, casual: { name: 'Đi chơi', use: 'Mua ở trung tâm mua sắm' }
        // Có thể bổ sung: sport, event, uniform, season — chỉ cần thêm nhóm và bộ đồ bên dưới.
    };
    // Mỗi bộ: id (mã), name, group, own (điều kiện sở hữu), layers (tài nguyên vẽ trên mô hình nhân vật).
    // Ảnh xem trước được dựng trực tiếp từ layers bằng PNLAvatar, không cần tải tệp ảnh.
    const catalog = [
        { id: 'nha-thun-xanh', name: 'Áo thun xanh lá · quần short', group: 'home', own: 'default', layers: { top: 'tee', color: '#5aa88a', print: '#f3d77a', bottom: 'shorts', pants: '#5b6f86', shoes: '#e9e2d6' } },
        { id: 'nha-bo-cotton', name: 'Bộ cotton màu kem', group: 'home', own: 'default', layers: { top: 'tee', color: '#efe2c8', bottom: 'trousers', pants: '#d8c6a3', shoes: '#e9e2d6' } },
        { id: 'lam-vest-xanh', name: 'Vest xanh than công sở', group: 'work', own: 'default', layers: { top: 'blazer', jacket: '#2f3f63', shirt: '#f3efe6', tie: '#3b5aa0', bottom: 'trousers', bottomF: 'skirt', pants: '#2f3f63', shoes: '#2c2420', item: 'folder' } },
        { id: 'lam-vest-kem', name: 'Vest kem · sơ mi hồng', group: 'work', own: 'default', layers: { top: 'blazer', jacket: '#efe8dc', shirt: '#f2c3bd', bottom: 'trousers', bottomF: 'skirt', pants: '#34405f', shoes: '#2c2420', item: 'folder' } },
        { id: 'hoc-so-mi', name: 'Sơ mi trắng · quần âu', group: 'study', own: 'default', layers: { top: 'shirt', color: '#fbfbf7', bottom: 'trousers', pants: '#3b4766', shoes: '#3a2e28', bag: '#7a5236', item: 'book' } },
        { id: 'hoc-ao-len', name: 'Áo len xanh rêu · balo', group: 'study', own: 'default', layers: { top: 'sweater', color: '#4f7b6a', bottom: 'trousers', pants: '#58585f', shoes: '#3a2e28', bag: '#3b4a5a', item: 'book' } },
        { id: 'ngu-pijama-xanh', name: 'Pijama xanh dương', group: 'sleep', own: 'default', layers: { top: 'pajama', color: '#7ea6cf', trim: '#f6f1e4', bottom: 'trousers', pants: '#7ea6cf', shoes: '#c9d6e3' } },
        { id: 'ngu-pijama-hong', name: 'Pijama hồng phấn', group: 'sleep', own: 'default', layers: { top: 'pajama', color: '#e8aeb7', trim: '#fff6ef', bottom: 'trousers', pants: '#e8aeb7', shoes: '#f0d9dc' } }
        ,{id:'denim-jacket',name:'Áo khoác denim · jeans đen',group:'casual',own:'shop',layers:{top:'blazer',jacket:'#375d89',shirt:'#f4f4f1',bottom:'trousers',pants:'#343333',shoes:'#fff'}}
        ,{id:'sport-coral',name:'Bộ thể thao cam',group:'casual',own:'shop',layers:{top:'sweater',color:'#db7254',bottom:'trousers',pants:'#db7254',shoes:'#fff'}}
        ,{id:'smart-green',name:'Bộ xanh ngọc thanh lịch',group:'casual',own:'shop',layers:{top:'shirt',color:'#235948',bottom:'trousers',pants:'#494039',shoes:'#3c3029'}}
        ,{id:'autumn-cardigan',name:'Cardigan nâu · quần be',group:'casual',own:'shop',layers:{top:'sweater',color:'#886a53',bottom:'trousers',pants:'#c8b59b',shoes:'#594431'}}
        ,{id:'navy-suit',name:'Blazer navy · quần tây',group:'work',own:'shop',layers:{top:'blazer',jacket:'#263449',shirt:'#fff9e9',bottom:'trousers',pants:'#29292e',shoes:'#222'}}
        ,{id:'lavender-hoodie',name:'Hoodie tím · jogger trắng',group:'casual',own:'shop',layers:{top:'sweater',color:'#afa0ce',bottom:'trousers',pants:'#f9f6ee',shoes:'#c2b0d2'}}
        ,{id:'cream-skirt',name:'Sơ mi kem · chân váy navy',group:'study',own:'shop',layers:{top:'shirt',color:'#f4e7d4',bottom:'skirt',pants:'#26354c',shoes:'#111'}}
    ];
    const genderById={'denim-jacket':'m','smart-green':'f','navy-suit':'m','cream-skirt':'f'};
    catalog.forEach(o=>o.gender=genderById[o.id]||'all');
    for(const [id,name,baseId,hue] of PNLPractice.colors)catalog.push({...catalog.find(o=>o.id===baseId),id,name,baseId,hue});
    for(const [id,name,group,gender,baseId,hue] of PNLPractice.clothing)catalog.push({...catalog.find(o=>o.id===baseId),id,name,group,gender,baseId,hue,own:'shop'});
    const allowed=(o,index)=>Boolean(o)&&(!o.gender||o.gender==='all'||o.gender===(index%2===0?'f':'m'));
    const compatible=(o,index)=>allowed(o,index)?o:byId(DEFAULT);
    const indexOf=id=>{try{const p=PNLProfile.read(id.startsWith('city-preview-'));return p?.characterId===id?p.artIndex:null}catch{return null}};
    // Áo choàng tắm: trạng thái tạm sau khi tắm, không nằm trong tủ, không được chọn để ra ngoài.
    const ROBE = { id: 'ao-choang-tam', name: 'Áo choàng tắm', group: 'robe', layers: { top: 'robe', color: '#f4f1ea', trim: '#9ccfd8', bottom: 'shorts', pants: '#f4f1ea', shoes: '#f4f1ea' } };
    const DEFAULT = 'lam-vest-xanh'; // khớp trang phục của ảnh nhân vật cũ, nhân vật đã đi làm không bị chặn sau cập nhật
    const key = id => 'pnl.city.wardrobe.v1.' + id;
    const byId = id => id === ROBE.id ? ROBE : catalog.find(x => x.id === id);

    function blank() { return { version: 1, current: DEFAULT, hair: null, appearance:"auto",hairVariant:0, needChange: false, sleptOn: null, owned: catalog.filter(x => x.own === 'default').map(x => x.id) }; }

    function read(id) {
        let s = null;
        try { s = JSON.parse(PNLSync.storage.getItem(key(id)) || 'null'); } catch { }
        const b = blank();
        try{const inventory=PNLDaily.load(id).venueInventory||{};b.owned.push(...catalog.filter(o=>o.own==="shop"&&inventory[o.id]).map(o=>o.id))}catch{}
        if (!s || s.version !== 1 || !byId(s.current)) return b;
        const hair = s.hair && /^[a-z]+$/.test(s.hair.style || '') && /^#[0-9a-f]{6}$/i.test(s.hair.hair || '') ? { style: s.hair.style, hair: s.hair.hair } : null;
        return { version: 1, current: s.current, hair, hairVariant:s.hairVariant===1?1:0, appearance:["auto","office","casual"].includes(s.appearance)?s.appearance:"auto", needChange: s.needChange === true, sleptOn: typeof s.sleptOn === 'string' ? s.sleptOn : null, owned: Array.isArray(s.owned) ? [...new Set(s.owned.concat(b.owned))].filter(x => byId(x)) : b.owned };
    }
    function write(id, s) {
        try { PNLSync.storage.setItem(key(id), JSON.stringify(s)); return true; } catch { return false; }
    }
    const current = id => {const o=byId(read(id).current)||byId(DEFAULT),index=indexOf(id);return index===null?o:compatible(o,index)};
    const layers = id => (id ? current(id) : byId(DEFAULT)).layers;

    function wear(id, outfitId,index=indexOf(id)) {
        const s = read(id), o = byId(outfitId);
        if (!o || o.group === 'robe') throw Error('Trang phục không hợp lệ.');
        if(index!==null&&!allowed(o,index))throw Error('Trang phục không phù hợp với nhân vật.');
        if (!s.owned.includes(outfitId)) throw Error('Chưa sở hữu trang phục này.');
        s.current = outfitId; s.needChange = false; s.appearance="auto";
        if (!write(id, s)) throw Error('Không lưu được trang phục. Kiểm tra bộ nhớ trình duyệt.');
        return s;
    }
    function setHair(id, style, color) {
        const s = read(id);
        if (!PNLAvatar.hairStyles.some(h => h[0] === style) || !PNLAvatar.hairColors.some(h => h[0] === color)) throw Error('Kiểu tóc không hợp lệ.');
        s.hair = { style, hair: color };
        if (!write(id, s)) throw Error('Không lưu được kiểu tóc.');
        return s;
    }
    // Portrait and clothing are independent painted image layers. One shared 12-head atlas; clothes loaded on demand.
    const base='assets/pnl-city/',painted=new Set(['navy-suit','hoc-so-mi','autumn-cardigan','sport-coral','denim-jacket','lavender-hoodie','lam-vest-xanh','nha-thun-xanh','cream-skirt','smart-green']);
    function bodyId(o,index){const k=o.baseId||o.id;if(index%2===0&&k==='lam-vest-xanh')return 'smart-green';if(index%2===0&&k==='hoc-so-mi')return 'cream-skirt';if(k==='lam-vest-kem')return index%2===0?'smart-green':'navy-suit';if(k==='hoc-ao-len')return 'autumn-cardigan';if(k==='nha-bo-cotton')return 'nha-thun-xanh';if(k.startsWith('ngu-pijama'))return 'sport-coral';return k}
    const bodyPath=(id,index=1)=>base+'outfit-'+bodyId(byId(id)||byId(DEFAULT),index)+'-v5.webp';
    const headAtlas=base+'heads-v5.webp',imgCache=new Map(),spriteCache=new Map();
    function loadImage(src){if(!imgCache.has(src)){imgCache.set(src,new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>{imgCache.delete(src);reject(Error('Không tải được hình trang phục.'))};image.src=src}));}return imgCache.get(src)}
    function sprite(id,index){return base+'chibi-'+Math.max(0,Math.min(5,index|0))+'.webp'}
    function styleKey(id,index,outfit=null,hairOverride=null){const s=read(id),look=Math.max(0,Math.min(5,index|0)),o=compatible(outfit||byId(s.current),look);return [look,o.id,hairOverride===null?s.hairVariant:hairOverride===1?1:0]}
    // Match necks rather than centering two images with independent transparent padding.
    // Hue changes only clothing pixels, avoiding skin, pale fabric and alpha.
    function canvas(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
    function recolor(cv,angle,target=null,baseId=''){if(!angle&&!target)return;const ctx=cv.getContext('2d'),im=ctx.getImageData(0,0,cv.width,cv.height),a=im.data,t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
      for(let i=0;i<a.length;i+=4){const [r,g,b,alpha]=a.subarray(i,i+4),x=(i/4%cv.width)/cv.width,y=Math.floor(i/4/cv.width)/cv.height;const warm=r>g*1.09&&g>b+3&&r>125,side=x<.34||x>.66,neck=y<.095&&x>.32&&x<.68,hand=side&&y>.35&&y<.69,shorts=baseId==='nha-thun-xanh'&&((side&&y>.23&&y<.66)||y>.58&&y<.87);const skin=neck&&warm||((hand||shorts)&&warm&&(baseId!=='sport-coral'||(g>=r*.66&&b>=g*.61)));if(alpha<20||skin||y>.92||(baseId==='smart-green'&&!(g>r*1.08&&g>=b*.94))||(baseId==='nha-thun-xanh'&&!(g>=r*.91&&b<g*.86))||Math.max(r,g,b)-Math.min(r,g,b)<10)continue;
        const avg=(r+g+b)/3;if(target){const shade=(avg-145)*.72;a[i]=target[0]+shade;a[i+1]=target[1]+shade;a[i+2]=target[2]+shade;continue}const u=r-avg,v=(g-b)/Math.sqrt(3),nu=u*c-v*s,nv=u*s+v*c;a[i]=avg+nu;a[i+1]=avg-nu/2+nv*Math.sqrt(3)/2;a[i+2]=avg-nu/2-nv*Math.sqrt(3)/2}ctx.putImageData(im,0,0)}
    const tones={'ngu-pijama-xanh':[111,151,188],'ngu-pijama-hong':[218,155,170],'pn-sleep-m-navy':[52,82,125],'pn-sleep-f-rose':[198,127,153],'pn-play-m-navy':[44,78,130],'lam-vest-kem':[199,181,155],'nha-bo-cotton':[213,188,149],'hoc-ao-len':[74,104,82]};
    function headBounds(cv){const d=cv.getContext('2d').getImageData(0,0,200,200).data;let x0=200,y0=200,x1=0,y1=0,neck=0;
      for(let y=0;y<200;y++)for(let x=0;x<200;x++)if(d[(y*200+x)*4+3]>45){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x>=94&&x<=106)neck=Math.max(neck,y)}
      return {x0,y0,x1,y1,neck}}
    async function compose(id,index,outfit=null,hairOverride=null){const [look,k,h]=styleKey(id,index,outfit,hairOverride),key=look+'|'+k+'|'+h,o=byId(k),asset=bodyId(o,look);
      if(!painted.has(asset))return PNLAvatar.url(look,o.layers,'stand',null);
      if(!spriteCache.has(key)){const promise=Promise.all([loadImage(headAtlas),loadImage(bodyPath(k,look))]).then(([head,body])=>{
        const hd=canvas(200,200),hc=hd.getContext('2d');hc.drawImage(head,look*200,h*200,200,200,0,0,200,200);const b=headBounds(hd),bd=canvas(body.naturalWidth,body.naturalHeight);bd.getContext('2d').drawImage(body,0,0);recolor(bd,o.hue||0,tones[o.id]||null,asset);
        const cv=canvas(224,400),ctx=cv.getContext('2d'),bs=245/body.naturalHeight,bw=body.naturalWidth*bs,bh=body.naturalHeight*bs,hs=Math.min(175/(b.x1-b.x0+1),160/(b.neck-b.y0+1)),headY=400-bh+16-b.neck*hs;
        ctx.drawImage(bd,(224-bw)/2,400-bh,bw,bh);// The atlas includes a round neck tab below the jaw. Only the shirt supplies the neck.
        const jaw=b.neck-9;
        hc.save();hc.globalCompositeOperation='destination-out';
        hc.beginPath();hc.moveTo(79,jaw-3);hc.quadraticCurveTo(101,jaw+5,122,jaw-3);
        hc.lineTo(122,b.neck+6);hc.lineTo(79,b.neck+6);hc.closePath();hc.fill();hc.restore();
        ctx.drawImage(hd,112-100*hs,headY,200*hs,200*hs);return cv.toDataURL('image/png')}).catch(e=>{spriteCache.delete(key);throw e});if(spriteCache.size>=70)spriteCache.delete(spriteCache.keys().next().value);spriteCache.set(key,promise)}
      return spriteCache.get(key)
    }
    function renderSprite(img,id,index,outfit=null,hairOverride=null){if(!img)return;const key=styleKey(id,index,outfit,hairOverride).join('|');if(img.dataset.spriteKey===key)return;img.dataset.spriteKey=key;PNLFigure.bind(img,id,index,outfit,hairOverride);if(!img.getAttribute('src'))img.src=sprite(id,index);compose(id,index,outfit,hairOverride).then(url=>PNLFigure.still(img,url)).then(url=>{if(img.dataset.spriteKey===key)img.src=url}).catch(()=>{if(img.dataset.spriteKey===key){delete img.dataset.spriteKey;img.src=sprite(id,index)}})}
    function setHairVariant(id,variant){if(variant!==0&&variant!==1)throw Error('Kiểu tóc không hợp lệ.');const s=read(id);s.hairVariant=variant;if(!write(id,s))throw Error('Không lưu được kiểu tóc.');return s}
    function setAppearance(id,mode){return setHairVariant(id,mode==='casual'?1:0)}
    const hair = id => id ? read(id).hair : null;
    function afterBath(id) {
        const s = read(id);
        s.current = ROBE.id; s.needChange = true; s.appearance="auto";
        write(id, s); return s;
    }
    function markSleep(id, day) { const s = read(id); s.sleptOn = day; write(id, s); return s; }
    function clearSleep(id) { const s = read(id); s.sleptOn = null; write(id, s); return s; }

    // Kiểm tra điều kiện ra ngoài / vào địa điểm. Trả về chuỗi lỗi hoặc ''.
    function blockFor(id, target) {
        const s = read(id), o = byId(s.current);
        if (o.group === 'sleep') return 'Nhân vật đang mặc đồ ngủ. Hãy thay quần áo trước khi ra ngoài.';
        return '';
    }
    // Reuse the existing outfit ID, colour mapping and hair selection for all views.
    const views=['autumn-cardigan','cream-skirt','denim-jacket','hoc-so-mi','lam-vest-xanh','lavender-hoodie','navy-suit','nha-thun-xanh','smart-green','sport-coral'];
    function cell(sheet,cols,col,row){
      const w=Math.floor(sheet.width/cols),h=Math.floor(sheet.height/2);
      const c=canvas(w,h),g=c.getContext('2d');
      g.drawImage(sheet,col*w,row*h,w,h,0,0,w,h);
      const pixels=g.getImageData(0,0,w,h).data;
      let a=w,b=h,r=0,d=0;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(pixels[(j*w+i)*4+3]>125){
        a=Math.min(a,i);b=Math.min(b,j);r=Math.max(r,i);d=Math.max(d,j)
      }
      const cut=canvas(r-a+1,d-b+1);cut.getContext('2d').drawImage(c,-a,-b);return cut
    }
    async function directions(id,index,outfit=null,hair=null){
      const [look,key,h]=styleKey(id,index,outfit,hair),o=byId(key),model=bodyId(o,look),k=views.indexOf(model);
      if(k<0)return null;
      const [heads,side,rear]=await Promise.all(['hair'+h,'side','rear'].map(x=>loadImage(base+'turn-'+x+'.webp')));
      const out={};
      for(const dir of ['right','left','back']){
        const back=dir==='back',body=cell(back?rear:side,5,k%5,Math.floor(k/5)),head=cell(heads,6,look,Number(back));
        recolor(body,o.hue||0,tones[key]||null,model);
        const c=canvas(224,400),g=c.getContext('2d');
        if(dir==='left'){g.translate(224,0);g.scale(-1,1)}
        const bw=245*body.width/body.height,hh=back&&[0,4].includes(look)?180:159,hw=Math.min(177,hh*head.width/head.height);
        g.drawImage(body,(224-bw)/2,155,bw,245);
        g.drawImage(head,(224-hw)/2+(back?0:3),back?5:8,hw,hh);
        out[dir]=c
      }
      return out
    }
    return { directions,allowed,compatible,sprite,compose,renderSprite,bodyPath,headAtlas,setHairVariant,setAppearance,groups, catalog, ROBE, DEFAULT, byId, read, current, layers, hair, setHair, wear, afterBath, markSleep, clearSleep, blockFor };
})();
