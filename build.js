// 국대폰 상세요금표 데이터 빌더
// 사용: node build.js <cafe 문서 폴더(p1.json…)> <meta/cafe.json 또는 -> <페이지 입력 html 또는 -> <출력: price.json 이면 데이터만, .html 이면 페이지에 넣기>
const fs=require('fs'),path=require('path');
const [dir,metaF,pin,pout]=process.argv.slice(2);
const rd=f=>{const j=JSON.parse(fs.readFileSync(f,'utf8'));return j.data||j;};
const TR=[['아이폰','iphone'],['갤럭시','galaxy'],['프로','pro'],['맥스','max'],['에어','air'],['듀오','duo'],['울트라','ultra'],['플러스','plus'],['엣지','edge'],['와이드','wide'],['플립','flip'],['폴드','fold'],['버디','buddy'],['미니','mini'],['폴더','folder'],['키즈','kids']];
// 웹앱(price-master.html)의 cafeSlug와 같은 규칙이어야 함
function cafeSlug(model,cap){let s=String(model||'');for(const [k,v] of TR)s=s.split(k).join(' '+v+' ');
  s=s.toLowerCase().replace(/[가-힣]/g,c=>'u'+c.charCodeAt(0).toString(36)).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const c=String(cap||'').toLowerCase().replace(/gb$/,'').replace(/[^a-z0-9]+/g,'');return s+(c?'-'+c:'');}
const CORD=['SKT','KT','LGU'];
const meta=metaF&&metaF!=='-'&&fs.existsSync(metaF)?rd(metaF):{};
const nos=Array.isArray(meta.nos)?meta.nos:null;
const posts=fs.readdirSync(dir).filter(f=>/^p\d+\.json$/.test(f)).map(f=>rd(path.join(dir,f))).filter(P=>!nos||nos.includes(P.no)).sort((a,b)=>a.no-b.no);
const items=[];
for(const P of posts)for(const t of P.tables||[]){
  const slug=cafeSlug(t.model,t.capacity);let it=items.find(x=>x.slug===slug);
  if(!it){it={slug,model:t.model,cap:t.capacity||'',date:t.date||'',n:t.keepMonths||6,no:P.no,_rows:[]};items.push(it);}
  if(t.core&&!it.core)it.core=t.core;
  for(const r of t.rows||[])it._rows.push({...r,mode:r.mode||t.mode||'gong'});
}
for(const it of items){
  // 행: [car,carrier,type,mode,plan,planFee,lowFee,release,sub,principal]
  it.rows=it._rows.map(r=>[r.car,r.carrier,r.type,r.mode==='sel'?'sel':'gong',r.plan,r.planFee,r.lowFee,r.release,r.mode==='sel'?0:(r.sub||0),r.principal]);
  delete it._rows;
}
const D={at:meta.at||new Date().toISOString(),items};
const json=JSON.stringify(D).replace(/</g,'\\u003c');
if(/\.json$/i.test(pout)){fs.writeFileSync(pout,json);console.log('items',items.length,'at',D.at,'bytes',json.length);process.exit(0);}
const html=fs.readFileSync(pin,'utf8');
const re=/(<script id="D" type="application\/json">)[\s\S]*?(<\/script>)/;
if(!re.test(html)){console.error('데이터 블록을 찾지 못했어요');process.exit(1);}
fs.writeFileSync(pout,html.replace(re,(m,a,b)=>a+json+b));
console.log('items',items.length,'at',D.at,'bytes',json.length);
console.log(items.map(i=>i.slug).join(' '));
