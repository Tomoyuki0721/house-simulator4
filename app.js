const views=[{"label": "斜め正面①", "w": 1280, "h": 853, "photo": "assets/1-photo.jpg", "mask": "assets/1-mask.png", "texture": "assets/1-texture.png"}, {"label": "正面", "w": 1280, "h": 772, "photo": "assets/2-photo.jpg", "mask": "assets/2-mask.png", "texture": "assets/2-texture.png"}, {"label": "斜め正面②", "w": 1280, "h": 853, "photo": "assets/3-photo.jpg", "mask": "assets/3-mask.png", "texture": "assets/3-texture.png"}, {"label": "妻側①", "w": 1091, "h": 960, "photo": "assets/4-photo.jpg", "mask": "assets/4-mask.png", "texture": "assets/4-texture.png"}, {"label": "斜め背面①", "w": 1280, "h": 960, "photo": "assets/5-photo.jpg", "mask": "assets/5-mask.png", "texture": "assets/5-texture.png"}, {"label": "背面", "w": 1280, "h": 720, "photo": "assets/6-photo.jpg", "mask": "assets/6-mask.png", "texture": "assets/6-texture.png"}, {"label": "俯瞰・斜め背面①", "w": 1280, "h": 960, "photo": "assets/7-photo.jpg", "mask": "assets/7-mask.png", "texture": "assets/7-texture.png"}, {"label": "妻側②", "w": 1280, "h": 853, "photo": "assets/8-photo.jpg", "mask": "assets/8-mask.png", "texture": "assets/8-texture.png"}, {"label": "俯瞰・斜め背面②", "w": 1280, "h": 960, "photo": "assets/9-photo.jpg", "mask": "assets/9-mask.png", "texture": "assets/9-texture.png"}];
const roofs=[['ダークグレー',[66,69,74]],['チャコールブラウン',[75,65,61]],['ダークブラウン',[76,49,36]],['コットンホワイト',[229,228,218]],['ギングロ（銀黒）',[84,91,99]]];
const sashes=[['ダークブラウン',[70,48,34]],['ホワイト',[238,238,233]],['シルバー',[166,172,175]]];
const types=[['横はぜ葺き'],['縦はぜ葺き']];let s={view:0,roof:0,sash:0,type:0,door:0,original:false};const $=id=>document.getElementById(id),can=$('canvas'),ctx=can.getContext('2d',{willReadFrequently:true});let current=null,request=0;
function choice(id,items){$(id).replaceChildren();items.forEach((a,i)=>{const b=document.createElement('button');b.className='choice';b.setAttribute('aria-pressed',s[id]===i);if(a[1]){let sw=document.createElement('span');sw.className='swatch';sw.style.background=`rgb(${a[1]})`;b.append(sw)}b.append(document.createTextNode(a[0]));b.onclick=()=>{s[id]=i;s.original=false;refresh()};$(id).append(b)})}
views.forEach((v,i)=>{let o=document.createElement('option');o.value=i;o.textContent=`${i+1}．${v.label}`;$('view').append(o);let b=document.createElement('button');b.className='thumb';b.innerHTML=`<img src="${imageSource(v.photo)}" alt=""><span>${i+1} ${v.label}</span>`;b.onclick=()=>{s.view=i;s.original=false;refresh()};$('thumbs').append(b)});
const doorNames = ['元の玄関ドア','01 クラシック風・6分割窓','02 ビストロ風・格子窓','03 ベーカリー風・アーチ窓','04 レトロ喫茶店風・小窓3枚','05 和モダン風・左脇に明かり取り'];
const doorOverlays = [[{"x":716,"y":413,"key":"assets/entrance/1-1.png"},{"x":716,"y":413,"key":"assets/entrance/1-2.png"},{"x":716,"y":413,"key":"assets/entrance/1-3.png"},{"x":716,"y":413,"key":"assets/entrance/1-4.png"},{"x":694,"y":413,"key":"assets/entrance/1-5.png"}],[{"x":1038,"y":379,"key":"assets/entrance/2-1.png"},{"x":1038,"y":379,"key":"assets/entrance/2-2.png"},{"x":1038,"y":379,"key":"assets/entrance/2-3.png"},{"x":1038,"y":379,"key":"assets/entrance/2-4.png"},{"x":1007,"y":379,"key":"assets/entrance/2-5.png"}],[{"x":987,"y":481,"key":"assets/entrance/3-1.png"},{"x":987,"y":481,"key":"assets/entrance/3-2.png"},{"x":987,"y":481,"key":"assets/entrance/3-3.png"},{"x":987,"y":481,"key":"assets/entrance/3-4.png"},{"x":974,"y":479,"key":"assets/entrance/3-5.png"}]];
const doorImages = new Map();
function entranceImage(overlay) {
  if (!doorImages.has(overlay.key)) {
    doorImages.set(overlay.key, image(overlay.key).catch(error => {
      doorImages.delete(overlay.key);
      throw error;
    }));
  }
  return doorImages.get(overlay.key);
}
doorNames.forEach((name,index) => {
  const option = document.createElement('option');
  option.value = index;
  option.textContent = name;
  $('door').append(option);
});
$('door').onchange = event => {
  s.door = Number(event.target.value);
  s.original = false;
  refresh();
};
$('view').onchange=e=>{s.view=+e.target.value;s.original=false;refresh()};$('original').onclick=()=>{s.original=!s.original;refresh()};$('reset').onclick=()=>{s={view:0,roof:0,sash:0,type:0,door:0,original:false};refresh()};
function imageSource(src) {
  return location.protocol === 'file:' ? window.offlineImages?.[src] ?? src : src;
}

function image(src){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=imageSource(src)})}
function pixels(img,w,h){let c=document.createElement('canvas');c.width=w;c.height=h;let x=c.getContext('2d');x.drawImage(img,0,0);return x.getImageData(0,0,w,h).data}
async function load(i){let v=views[i];let imgs=await Promise.all([image(v.photo),image(v.mask),image(v.texture)]);const base=pixels(imgs[0],v.w,v.h),mask=pixels(imgs[1],v.w,v.h);const mullions=mullionMask(i,v.w,v.h);const sashMask=tracedSashMask(i,v.w,v.h,correctedWindows[i]?null:buildSashMask(mask,base,v.w,v.h),mullions);return {i,mullions,sashMask,photo:imgs[0],base,mask,texture:pixels(imgs[2],v.w,v.h)}}
const clamp=x=>Math.min(255,Math.max(0,x));
const mullionSegments = [
  [[35,115,35,149,2],[117,107,117,175,3],[186,104,186,175,3],[444,12,444,46,2]],
  [[549,24,549,81,3],[731,15,731,121,5],[853,15,853,121,5]],
  [[1095,23,1095,49,2],[1041,127,1041,164,2],[1146,119,1146,160,3],[1264,116,1264,160,2],[1372,127,1372,201,3],[1449,139,1449,204,3]],
  [[82,391,82,450,3],[306,391,306,450,3]],
  [[921,287,921,316,2],[870,385,870,427,3],[958,392,958,427,2]],
  [],
  [[71,580,71,606,2]],
  [[693,579,693,633,4]],
  [[1423,577,1423,601,2],[1378,681,1378,714,2],[1454,659,1454,689,2]]
];

// Coordinates measured on the nine cropped reference photos.
const mullionReference = [
  [0,0,240,237,490/850], [500,0,170,335,490/850], [1000,0,125,240,490/825],
  [0,280,150,330,255/420], [500,280,135,307,490/835], [1000,280,130,271,490/710],
  [0,560,220,295,490/800], [500,560,415,230,255/375], [1000,560,138,302,490/970]
];

function mullionMask(view, width, height) {
  const result = new Uint8Array(width * height);
  const [left, top, cropX, cropY, scale] = mullionReference[view];
  const segments = mullionSegments[view].map(([x1,y1,x2,y2,halfWidth]) => [
    cropX + (x1 - left) / scale, cropY + (y1 - top) / scale,
    cropX + (x2 - left) / scale, cropY + (y2 - top) / scale, halfWidth / scale
  ]);
  if (view === 3) segments.push([470,290,470,347,3.5]);
  for (const [x1,y1,x2,y2,radius] of segments) {
    const minY = Math.max(0, Math.floor(y1));
    const maxY = Math.min(height - 1, Math.ceil(y2));
    for (let y = minY; y <= maxY; y++) {
      const center = x1 + (x2 - x1) * (y - y1) / (y2 - y1);
      const minX = Math.max(0, Math.floor(center - radius));
      const maxX = Math.min(width - 1, Math.ceil(center + radius));
      for (let x = minX; x <= maxX; x++) {
        const opacity = Math.max(0, Math.min(1, radius - Math.abs(x - center)));
        const i = y * width + x;
        result[i] = Math.max(result[i], Math.round(255 * opacity));
      }
    }
  }
  return result;
}

// Each outline follows the photographed frame. Inset dimensions are measured
// on the reference crop, with separate widths where perspective changes them.
const correctedWindows = {
  4: [
    [[510,411,541,410,541,432,510,432],3,3],
    [[546,380,584,377,584,396,546,397],3,3],
    [[587,411,601,410,601,431,587,431],2,3],
    [[649,372,696,369,697,391,649,392],3,3],
    [[903,281,938,286,939,323,903,319],3,3],
    [[843,380,900,383,901,431,843,430],3,4],
    [[937,386,983,389,984,432,937,431],3,3]
  ],
  6: [
    [[52,567,90,576,92,614,52,605],3,4],
    [[31,613,49,618,49,640,31,635],2,3],
    [[11,669,46,679,46,713,11,701],3,4],
    [[71,690,92,697,93,717,71,710],2,3],
    [[110,702,123,707,123,746,110,740],2,3],
    [[216,747,273,733,274,763,216,776],4,4],
    [[281,691,342,677,342,702,281,713],3,4],
    [[345,719,365,715,365,741,345,745],3,3],
    [[432,659,481,651,481,672,432,681],3,4]
  ],
  8: [
    [[1010,633,1044,639,1044,660,1010,653],3,3],
    [[1049,612,1090,620,1090,639,1049,631],3,3],
    [[1094,654,1109,657,1109,676,1094,673],2,3],
    [[1159,636,1208,647,1208,665,1159,655],3,3],
    [[1407,576,1437,570,1438,600,1407,608],3,3],
    [[1452,610,1463,607,1463,625,1452,627],2,2],
    [[1355,685,1402,670,1403,706,1355,726],3,4],
    [[1435,660,1474,646,1474,682,1435,699],3,4]
  ]
};
const rearDoors = {
  4: [[607,385,626,384,626,455,607,457],[611,391,622,390,622,450,611,451]],
  5: [[1273,310,1316,310,1316,426,1273,426],[1281,318,1309,318,1309,418,1281,418]],
  6: [[373,682,401,677,402,762,373,769],[379,688,396,684,396,756,379,762]],
  8: [[1115,636,1135,641,1135,706,1115,701],[1120,642,1131,645,1131,700,1120,697]]
};
const correctedBars = {
  4: [[920,287,922,317,1.45],[871,385,870,427,1.8],[959,392,959,428,1.5]],
  6: [[70,574,71,608,1.3]],
  8: [[1421,576,1422,603,1.2],[1377,682,1378,714,1.55],[1453,657,1454,690,1.5]]
};

function tracedSashMask(view, width, height, original, bars) {
  if (!correctedWindows[view] && !rearDoors[view]) return original;
  const [left, top, cropX, cropY, scale] = mullionReference[view];
  const mask = correctedWindows[view] ? new Uint8Array(width * height) : original;
  function signedDistance(points, x, y) {
    let distance = Infinity;
    for (let i = 0; i < points.length; i += 2) {
      const next = (i+2) % points.length;
      const dx = points[next] - points[i], dy = points[next+1] - points[i+1];
      distance = Math.min(distance, (dx*(y-points[i+1])-dy*(x-points[i]))/Math.hypot(dx,dy));
    }
    return distance;
  }
  function draw(outline, glass, sides, rails) {
    const [a,b,c,d,e,f,g,h] = outline;
    const inner = glass || (sides && [a+sides,b+rails,c-sides,d+rails,e-sides,f-rails,g+sides,h-rails]);
    const xs = outline.filter((_,i) => i % 2 === 0);
    const ys = outline.filter((_,i) => i % 2 !== 0);
    const startX = Math.max(0, Math.floor(cropX+(Math.min(...xs)-left)/scale)-1);
    const endX = Math.min(width-1, Math.ceil(cropX+(Math.max(...xs)-left)/scale)+1);
    const startY = Math.max(0, Math.floor(cropY+(Math.min(...ys)-top)/scale)-1);
    const endY = Math.min(height-1, Math.ceil(cropY+(Math.max(...ys)-top)/scale)+1);
    for (let y = startY; y <= endY; y++) for (let x = startX; x <= endX; x++) {
      const u = left+(x+.5-cropX)*scale, v = top+(y+.5-cropY)*scale;
      const distance = signedDistance(outline,u,v);
      const opacity = Math.max(0,Math.min(1,.5+distance/scale,inner ? .5-signedDistance(inner,u,v)/scale : 1));
      const i = y*width+x;
      mask[i] = Math.max(mask[i],Math.round(255*opacity));
    }
  }
  for (const [outline,sides,rails] of correctedWindows[view] || []) draw(outline,null,sides,rails);
  if (rearDoors[view]) draw(...rearDoors[view]);
  if (correctedBars[view]) {
    bars.fill(0);
    for (const [x1,y1,x2,y2,r] of correctedBars[view]) {
      draw([x1-r,y1,x1+r,y1,x2+r,y2,x2-r,y2]);
    }
  }
  return mask;
}

function buildSashMask(mask, photo, width, height) {
  const size = width * height;
  const exterior = new Uint8Array(size);
  const queue = new Uint32Array(size);
  let head = 0, tail = 0;
  function add(pixel) {
    if (!exterior[pixel] && mask[pixel * 4 + 1] < 40) {
      exterior[pixel] = 1;
      queue[tail++] = pixel;
    }
  }
  for (let x = 0; x < width; x++) {
    add(x);
    add(size - width + x);
  }
  for (let y = 0; y < height; y++) {
    add(y * width);
    add(y * width + width - 1);
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    if (x > 0) add(p - 1);
    if (x < width - 1) add(p + 1);
    if (p >= width) add(p - width);
    if (p < size - width) add(p + width);
  }

  const result = new Uint8Array(size);
  for (let y = 5; y < height - 5; y++) {
    for (let x = 5; x < width - 5; x++) {
      const p = y * width + x, i = p * 4, channel = i + 1;
      const stride = width * 4;
      const coverage = mask[channel];
      const inner = Math.min(coverage, mask[channel-4], mask[channel+4],
        mask[channel-stride], mask[channel+stride]);
      if (inner >= 240) {
        result[p] = 255;
        continue;
      }
      const r = photo[i], g = photo[i+1], b = photo[i+2];
      const light = .2126 * r + .7152 * g + .0722 * b;
      const wood = Math.min(1, Math.max(0, (r-g-4)/11),
        Math.max(0, (r-b-12)/22), Math.max(0, (208-light)/34));

      // Keep a conservative edge against the wall. Extend the inner edge
      // only where an enclosed pane meets pixels of the original wood trim.
      let alpha = Math.max(inner, coverage * (.3 + .7 * wood));
      if (!exterior[p] && inner < 180 && wood > 0) {
        for (let d = 1; d <= 5; d++) {
          const near = Math.max(mask[channel - d*4], mask[channel + d*4],
            mask[channel - d*stride], mask[channel + d*stride]);
          alpha = Math.max(alpha, near * Math.sqrt(wood) * [0,1,.98,.88,.60,.30][d]);
        }
      }
      result[p] = Math.round(alpha);
    }
  }
  return result;
}

function sashLighting(photo, i, stride) {
  const light = p => .2126 * photo[p] + .7152 * photo[p+1] + .0722 * photo[p+2];
  const center = light(i);
  const x = (i % stride) / 4;
  if (i < stride || i >= photo.length - stride || x === 0 || x === stride/4 - 1)
    return center;
  // Reduce fine wood grain while keeping the contrast of frame profiles.
  const nearby = (light(i-4) + light(i+4) + light(i-stride) + light(i+stride)) / 4;
  return center * .78 + nearby * .22;
}

function sashChannel(target, channel, light) {
  // Wide surfaces take the selected finish. Recessed surfaces stay darker,
  // and bright edges retain a neutral reflection of the ambient light.
  const intensity = Math.min(1, light / 156);
  const diffuse = .12 + .88 * Math.pow(intensity, .78);
  const reflection = Math.max(0, (light - 115) / 140);
  const gloss = target[0] === 166 ? .42 : .25;
  return clamp(target[channel] * diffuse +
    (255 - target[channel] * diffuse) * reflection * gloss);
}

function sashOpacity(coverage, photo, i) {
  const r = photo[i], g = photo[i+1], b = photo[i+2];
  const light = .2126 * r + .7152 * g + .0722 * b;
  const shadow = Math.max(0, Math.min(1, (58 - light) / 38));
  const neutral = Math.max(0, 1 - (Math.max(r,g,b) - Math.min(r,g,b)) / 31);
  // Keep the dark gasket and visible hardware at the glass edge.
  return coverage * (1 - .9 * shadow * neutral);
}

async function refresh(){let token=++request;const overlay=doorOverlays[s.view]?.[s.door-1];const visible=s.view<doorOverlays.length;$('door').value=s.door;$('door').disabled=!visible;$('door-note').textContent=visible?'':'玄関ドアは正面と斜め正面で確認できます。';$('save').disabled=true;choice('roof',roofs);choice('sash',sashes);choice('type',types);$('view').value=s.view;$('original').setAttribute('aria-pressed',s.original);$('original').textContent=s.original?'変更後に戻る':'元画像と比較';Array.from($('thumbs').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===s.view));let v=views[s.view];$('heading').textContent=`${s.view+1}．${v.label}`;$('state').textContent='画像を表示しています…';try{let d=current?.i===s.view?current:await load(s.view);if(token!==request)return;current=d;const entrance=overlay&&!s.original?await entranceImage(overlay):null;if(token!==request)return;if(can.width!==v.w||can.height!==v.h){can.width=v.w;can.height=v.h}if(s.original){ctx.drawImage(d.photo,0,0);$('state').textContent='元画像（変更なし）';$('save').disabled=false;return}let out=ctx.createImageData(v.w,v.h),a=out.data,base=d.base,m=d.mask,t=d.texture,rc=roofs[s.roof][1],sc=sashes[s.sash][1];for(let i=0;i<a.length;i+=4){let roof=m[i]/255,sash=sashOpacity(Math.max(d.sashMask[i/4],d.mullions[i/4])/255,base,i),plane=m[i+2]/255,gray=t[i+2];const light=sash>.01?sashLighting(base,i,v.w*4):0;for(let k=0;k<3;k++){let old=base[i+k],z=old;if(roof>.01){let diff=plane>.5?(t[i+s.type]-128):Math.max(-30,Math.min(38,(gray-60)*.48));let col=clamp(rc[k]+diff*(s.roof===3?.75:1));z=old*(1-roof)+col*roof}if(sash>.01){const col=sashChannel(sc,k,light);z=z*(1-sash)+col*sash}a[i+k]=z}a[i+3]=255}ctx.putImageData(out,0,0);if(entrance)ctx.drawImage(entrance,overlay.x,overlay.y);$('save').disabled=false;$('state').textContent=`${types[s.type][0]} ／ ${roofs[s.roof][0]} ／ サッシ：${sashes[s.sash][0]}　（イメージ）`;}catch(e){$('state').textContent='画像の読み込みに失敗しました。ブラウザで開き直してください。'}}
$('save').onclick=()=>{let a=document.createElement('a');a.download=`住宅_${s.view+1}_${roofs[s.roof][0]}_${sashes[s.sash][0]}_${types[s.type][0]}${s.original?'_元画像':s.view<doorOverlays.length&&s.door?'_玄関'+s.door:''}.png`;a.href=can.toDataURL('image/png');a.click()};refresh();
