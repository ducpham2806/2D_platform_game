"""Build an offline review page beside the archived temporal QA evidence.
Usage: python3 build-review.py render-report.json temporal-report.json output.html
"""
from pathlib import Path
import json
import os
import sys

render_path, analysis_path, target = map(lambda p: Path(p).resolve(), sys.argv[1:4])
render = json.loads(render_path.read_text())
analysis = json.loads(analysis_path.read_text())
videos = []
for item in render['videos']:
    name = Path(item['path']).name
    clip = 'Pose_Check' if name.startswith('pose-') else 'Jump'
    videos.append({'clip': clip, 'src': os.path.relpath(render_path.parent / name, target.parent),
                   'segments': item['segments'], 'fps': render['fps'], 'sha256': item['sha256']})
peaks = []
for name, detail in analysis['clips'].items():
    bone = 'Shin.L' if name == 'Pose_Check' else 'Shin.R'
    peaks.append({'clip': name, 'source': detail['sampled']['source']['joints'][bone]['speedDegS'],
                  'candidate': detail['sampled']['candidate']['joints'][bone]['speedDegS']})
data = json.dumps({'videos': videos, 'peaks': peaks}, ensure_ascii=False).replace('</', '<\\/')
html = '''<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,"><title>Kai / Unit-K · Kiểm nhịp chuyển động</title>
<style>
:root{color-scheme:dark;font-family:system-ui,sans-serif;background:#0b171e;color:#e7ebe6;line-height:1.5}
*{box-sizing:border-box}body{margin:0}main{max-width:1120px;margin:auto;padding:32px 24px 56px}
a{color:#8fe6e9}header{margin-bottom:28px}.eyebrow{color:#91b8bb;letter-spacing:.08em;font-size:.8rem;text-transform:uppercase}
h1{font-size:clamp(1.8rem,4vw,2.7rem);margin:.4em 0}h2{font-size:1.25rem;margin:0}p{max-width:85ch}
.badge{display:inline-block;background:#d3a65e;color:#172229;padding:4px 10px;border-radius:3px;font-size:.8rem;font-weight:700}
.note{border-left:3px solid #d3a65e;background:#182831;padding:16px 20px;margin:24px 0}.muted{color:#adc2c8}
.cards{display:grid;gap:28px}article{background:#10222b;border:1px solid #31505d;padding:18px;border-radius:8px}
.card-head{display:flex;gap:12px;justify-content:space-between;align-items:center;margin-bottom:12px}.status{color:#9dbcc3;font-size:.85rem}
video{display:block;width:100%;aspect-ratio:16/9;background:#07111c;border-radius:4px}.segments{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
button{font:inherit;color:#dce9e9;background:#1b3440;border:1px solid #4b6874;padding:7px 11px;border-radius:4px;cursor:pointer}
button[aria-pressed=true]{background:#b9eeee;color:#10252e;border-color:#b9eeee}button:focus-visible,a:focus-visible{outline:3px solid #efc071;outline-offset:3px}
.now{min-height:1.5em;color:#b4d9dc;margin:6px 0}table{border-collapse:collapse;width:100%;margin:18px 0}caption{text-align:left;font-weight:700;margin:8px 0}th,td{text-align:left;padding:10px;border-bottom:1px solid #35505d}th{color:#b4d9dc}
figure{margin:24px 0}figure img{display:block;width:100%;border-radius:4px}figcaption{color:#b1c8cc;font-size:.9rem;margin-top:10px}footer{margin-top:28px;font-size:.9rem}
@media(max-width:600px){main{padding:22px 14px}article{padding:12px}.card-head{display:block}.status{display:block;margin-top:6px}button{font-size:.85rem}td,th{padding:8px 5px;font-size:.88rem}}
</style></head><body><main>
<header><div class="eyebrow">Cyber Vanguard · Asset review · ST-22-48</div><h1>Kai / Unit-K<br>Kiểm nhịp chuyển động</h1><span class="badge">BẢN NHÁP · NGUỒN PHỤC HỒI</span>
<p class="muted">Trái: clip nguồn. Phải: bản sao IK chỉnh chân. Cùng camera và mặt phẳng Y=0; chưa áp chuyển động world của game.</p></header>
<div class="note"><strong>Cần chỉnh nhịp trước khi dùng trong game.</strong><br>Hai cặp chân đã đạt kiểm độ cao hữu hạn, nhưng bản sửa có thay đổi vận tốc lớn tại một số key. Video và số đo dưới đây phục vụ duyệt tiếp; chưa nghiệm thu animation, gameplay hoặc G1.</div>
<section class="cards" id="cards" aria-label="Video so sánh"></section>
<table><caption>Đỉnh vận tốc quay ống chân · mẫu 1.920 Hz</caption><thead><tr><th>Clip</th><th>Nguồn (°/s)</th><th>Bản sao IK (°/s)</th></tr></thead><tbody id="peaks"></tbody></table>
<p class="muted">Vận tốc lớn hơn chưa tự nó quyết định chất lượng mỹ thuật. Reviewer cũng đo thay đổi vector vận tốc hai phía của key và tìm thấy các góc gãy lớn hơn nguồn. Xem số liệu đầy đủ trong <a href="independent/temporal-report.json">báo cáo độc lập</a>.</p>
<figure><img src="velocity-diagnostic.png" alt="Đồ thị so sánh vận tốc quay ống chân và vận tốc dọc của ankle ở nguồn và bản sao IK"><figcaption>Mẫu hữu hạn trong asset-space. Biểu đồ không chứng minh tiếp xúc sàn hoặc cực trị liên tục; nguồn LINEAR cũng có góc gãy vận tốc.</figcaption></figure>
<footer><a href="README.md">Bằng chứng và cách tái lập</a> · <a href="independent/review.md">Kết luận reviewer</a><p>Chưa có đúng Fall/Land/Shoot. Model runtime và các GLB nguồn giữ nguyên. Tripo chưa có provider khả dụng; không phát sinh generation hoặc mua gói.</p></footer>
</main><script>
const data=__DATA__;
const viewNames={'three-quarter':'3/4','side':'Ngang','rear':'Sau'};
for(const item of data.videos){
 const card=document.createElement('article');const head=document.createElement('div');head.className='card-head';
 const title=document.createElement('h2');title.textContent=item.clip;head.append(title);
 const status=document.createElement('span');status.className='status';status.textContent='60 fps · so sánh nhiều góc';head.append(status);card.append(head);
 const video=document.createElement('video');video.controls=true;video.preload='metadata';video.playsInline=true;video.setAttribute('aria-label','Video so sánh '+item.clip);video.src=item.src;card.append(video);
 const controls=document.createElement('div');controls.className='segments';controls.setAttribute('aria-label','Chọn góc và tốc độ '+item.clip);
 const now=document.createElement('p');now.className='now';now.setAttribute('aria-live','off');
 const buttons=item.segments.map(segment=>{const b=document.createElement('button');b.type='button';b.textContent=(viewNames[segment.view]||segment.view)+' · '+segment.rate+'×';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{video.pause();video.currentTime=segment.startVideoTime+.25/item.fps;update();});controls.append(b);return b;});
 const update=()=>{const frame=Math.min(Math.floor(video.currentTime*item.fps+1e-3),item.segments.at(-1).endFrameExclusive-1);const index=item.segments.findIndex(s=>frame>=s.startFrame&&frame<s.endFrameExclusive);const s=item.segments[index]||item.segments.at(-1);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));if(s)now.textContent=(viewNames[s.view]||s.view)+' · '+s.rate+'× thời gian clip · '+video.currentTime.toFixed(2)+' s trong tệp';};
 video.addEventListener('timeupdate',update);video.addEventListener('seeked',update);video.addEventListener('loadeddata',update);update();video.addEventListener('error',()=>{now.textContent='Không tải được video. Giữ thư mục media cạnh trang review.';});
 card.append(controls,now);const small=document.createElement('p');small.className='muted';small.textContent='Mỗi góc có 1× và 0,25×; giữ tư thế cuối trong 0,25 s rồi chuyển cảnh. Tệp không lặp tự động.';card.append(small);document.querySelector('#cards').append(card);
}
for(const row of data.peaks){const tr=document.createElement('tr');for(const value of [row.clip,row.source.toFixed(2),row.candidate.toFixed(2)]){const td=document.createElement('td');td.textContent=value;tr.append(td);}document.querySelector('#peaks').append(tr);}
</script></body></html>'''
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(html.replace('__DATA__', data))
print(target)
