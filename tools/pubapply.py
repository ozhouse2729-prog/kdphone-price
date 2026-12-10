# 웹앱 「공개 페이지 갱신」 결과 PNG(pub/latest)를 풀어 store.json · tv-sudo.json · price.json 작성
# 사용: python3 tools/pubapply.py <png> <저장소 폴더>   → 없는 이미지 id는 MISSING_IMG 줄로 출력, 기준 시각은 pub_at.txt
import sys,json,gzip,os
from PIL import Image
png,R=sys.argv[1],sys.argv[2]
b=Image.open(png).convert('RGB').tobytes();n=int.from_bytes(b[:4],'big');o=json.loads(gzip.decompress(b[4:4+n]))
assert o.get('v')==2,'v2 형식이 아님'
w=lambda f,d:open(os.path.join(R,f),'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c') if f=='price.json' else json.dumps(d,ensure_ascii=False,separators=(',',':')))
w('store.json',o['store']);w('tv-sudo.json',o['tv']);w('price.json',o['price'])
# 카페알뜰요금표(유심) — 국대폰 사이트(kdpmarket.com)가 usim.json 을 읽음. 예전 이미지(usim 없음)면 그대로 둠
if o.get('usim') and o['usim'].get('tables'):w('usim.json',o['usim'])
open(os.path.join(R,'pub_at.txt'),'w').write(o['at'])
print('at',o['at'],'store panels',len(o['store']['panels']),'tv slides',len(o['tv']['slides']),'price items',len(o['price']['items']))
for i in o.get('imgs',[]):
    if not os.path.exists(os.path.join(R,'img',i+'.png')):print('MISSING_IMG',i)
