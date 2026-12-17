import {escapeHTML as e} from './core.js';

export const lenses=Object.fromEntries(`attention|我盯着任务目标|我以为自己能全看见|没回应就是没兴趣|也许还没注意到我|换一个寻找目标，漏掉的东西会变吗？
memory|细节清楚就是亲眼所见|我可能把猜测补进去了|我也记得亮光|星星可能是后来听说的|两人讨论前各自留下了什么记录？
metacognition|读得熟就能折|我只是记得外形|他只差一点熟练度|独立画步骤才看得出缺口|不看说明，能复现哪一步？
sleep|多读一小时更稳|我担心没复习完|他需要更多材料|先留出明天核对的机会|第二天能独立回忆出什么？
stress|所有事都得我来做|我还没分清轻重|要我立刻替他做完|也许他需要先排顺序|哪件事可以协商延期？
brain|一个按钮就够了|我想知道哪些能力配合|可以只找一个关键点|不同任务需要不同配合|只看到一种活动能推断完整任务吗？
emotions|心跳快预示失败|我也许很在意这次演讲|他一定只是在害怕|兴奋或运动也可能让心跳变快|除了心跳，还有哪些线索？
reappraisal|这次努力全白费了|我不知道该怎样改计划|先承认失望再保住画|计划改变就得取消全部活动|场地变了，哪些准备还能用？
habits|我缺的是自制力|环境里可能有触发线索|先换一套学习方法|先观察每次开始前桌上有什么|移走触发物之后还会发生吗？
personality|安静的人更想做幕后|我可能还没问过他的意愿|我想讲自己擅长的部分|我最好接受别人替我选的角色|换成喜欢的题目，表现会变吗？
comparison|我的能力一定不够|我只看到了别人的成品|他需要一个排名|他或许想知道别人怎么修改|把两人的草稿放在一起又怎样？
attachment|想家就不能参加|想尝试也想保留联系|他想放弃这次活动|有联系计划也许就能出发|怎样约定求助渠道又保留自主尝试？
attribution|我怀疑他没把展览放在心上|我着急，但还不知道原因|这次迟到说明他一向如此|可能有现场看不到的阻碍|校门临时关闭会怎样改变判断？
conformity|我的眼睛一定错了|我担心自己跟大家不同|她已经改变了判断|她可能只是不想公开反对|先匿名写答案，再测量，会有什么不同？
listening|我想先说说失落|我想马上找解决办法|现在就给建议最有用|我还需要问他想怎么聊|对方有没有明确请求建议？
framing|九成听起来很可靠|我还没看清完整概率|一成损失让我不愿意尝试|我需要把两种说法放在一起|结果和概率一样，改变的是什么？
sunk-cost|已经做了三天，必须继续|我舍不得之前的努力|剩余时间才是接下来能决定的|再多花一天就不会亏|只看明天，哪种方案更合适？
retrieval|读得顺就是记住了|还得离开书试一次|我想看她能独立讲出多少|再读一遍就能验证是否记住|合上书后，哪一环最先卡住？
help-seeking|我想找人一起想办法|我还在担心说不清楚|先听他愿意和谁说|我应该替他决定所有事情|有什么支持是对方现在愿意接受的？
boundaries|我希望对方全接手|我只是急需一点支援|拒绝全部才算有边界|我能先说清可用的时间|能帮十分钟和接下整件事有什么区别？
support|我要一直陪着才算朋友|我想帮忙也担心自己撑不住|我得替双方排好计划|先问对方需要什么支持|哪里需要邀请可信赖的大人一起帮忙？
correlation|冰淇淋销量让人去树下|两件事也许有共同原因|先把天气也记录下来|两条曲线一起升就够了|在相近气温下，这个关系还在吗？
sampling|二十人足够代表全班|我可能只问到了同一类人|我想知道哪些人没被问到|多在原地问几个人就行|换个地点会不会听到别的意见？
replication|笔带来了好成绩|也许刚好遇到熟题|再试一次就能定论|先让两次题目难度接近|重复之前要先固定哪些条件？
knowledge-curse|这一步谁都会|我默认她和我知道得一样多|我要知道机器人掌握了什么|我只需照着按钮名称理解|缺少训练地图的人能看到什么？
confirmation-bias|偶数能过说明规律是偶数|还有其他解释能符合样例|我想找一个能区分解释的测试|再给三个偶数就能确定|哪组数符合一种规则却不符合另一种？
test-validity|读数稳定就量对了|我还没确认它量的是什么|我想先分清时间和距离|多测几次就能得到距离|相同距离换个速度会怎样？
gratitude|今天没有值得记录的事|我想先把烦恼说出来|应该让她马上开心|可以先让她写下真实感受|同一天能否同时有难过和感激？`.split('\n').map(line=>{
 const [key,...v]=line.split('|');return [key,v];
}));
const state=new Map();
export function scene(l){
 const opts=lenses[l.id];if(!opts)return '';
 const [first]=l.panels,second=l.panels.find(p=>p.speaker!==first.speaker);
 const record=state.get(l.id)??[];
 const choose=(side,speaker)=>`<div class="lens-person">
 <b>${side?'听到这句话 · ':'说出这句话 · '}${e(speaker)}</b>
 ${record[side]===undefined?`<p>${side?'如果是我听到，我可能会怎样想？':'我当时可能是怎么想的？'}</p>
 ${[0,1].map(k=>`<button data-lens="${k}">${e(opts[side*2+k])}</button>`).join('')}`:
 `<p>${e(opts[side*2+record[side]])}</p>`}
 </div>`;
 return `<section id="two-sides" class="lens" aria-label="同一句话，两种视角">
 <div class="lens-tag">换位阅读　·　${Math.min(record.length+1,3)} / 3</div>
 <h2 tabindex="-1">${['先站在说话的人这边','换个位置听同一句话','哪条线索改变了判断？','带着新问题再读一次'][record.length]}</h2>
 <blockquote>“${e(first.dialogue)}” <small>—— ${e(first.speaker)} · 原漫画第 1 格</small></blockquote>
 <div class="lens-grid">${choose(0,first.speaker)}
 ${record.length?choose(1,second.speaker):'<p class="lens-wait">先选择一种可能，再代入另一方。</p>'}</div>
 ${record.length>=2?`<div class="lens-proof">
 <b>翻到后面 · 原故事里的线索</b>
 ${[1,2,3].map(i=>`<button data-lens="${i}" ${record.length===3?'disabled':''} class="${record[2]===i?'lens-key':''}">第 ${i+1} 格　${e(l.panels[i].speaker)}　“${e(l.panels[i].dialogue)}”</button>`).join('')}
 <button data-lens="0" ${record.length===3?'disabled':''} class="${record[2]===0?'lens-key':''}">目前仍不足以改变我的判断</button>
 ${record.length===3?`<div role="status"><strong>${record[2]?'你选了第 '+(record[2]+1)+' 格。':'你保留了原判断。'}${e(opts[4])}</strong>
 <p>${e(l.takeaway)}</p><a href="#comic-start" data-scroll="comic-start">回到原漫画查证 ↓</a></div>`:''}</div>`:''}
 <p class="lens-tip">选项是假设，带引号的对白来自原漫画。练习只在本次页面中保留，不给人物打分。</p>
 ${record.length?`<button data-lens="back">改上一步</button> <button data-lens="clear">重新换位</button>`:''}
 </section>`;
}
export function changeScene(l,action){
 const record=state.get(l.id)??[];
 if(action==='back')record.pop();
 else if(action==='clear')record.length=0;
 else if(record.length<3&&Number.isInteger(+action)&&+action>=0&&+action<=(record.length===2?3:1))record.push(+action);
 state.set(l.id,record);
 return scene(l);
}
