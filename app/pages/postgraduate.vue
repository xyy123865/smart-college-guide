<script setup lang="ts">
import { Calculator, FileDown, Plus, Trash2 } from '@lucide/vue'
type Option = { label: string, score: number }
type Key = 'research' | 'competition' | 'honor' | 'social' | 'additional'
type Row = { option: string, weight: number }
const options: Record<Key, Option[]> = {
  research: ['高水平论文 A+', '高水平论文 A', '高水平论文 B', '高水平论文 C', '其他北大核心期刊', '发明专利', '实用新型专利', '国家级创训项目结题优秀', '国家级创训项目结题合格', '省级创训项目结题优秀', '省级创训项目结题合格', '校级项目优秀', '校级项目合格'].map((label, i) => ({ label, score: [25, 15, 10, 8, 4, 10, 3, 8, 5, 6, 3, 3, 1][i]! })),
  competition: ['特级竞赛·特等奖', '特级竞赛·一等奖', '特级竞赛·二等奖', '特级竞赛·三等奖', '一级竞赛专项赛·特等奖', '一级竞赛专项赛·一等奖', '一级竞赛专项赛·二等奖', '一级竞赛专项赛·三等奖', '一级竞赛其他项目·特等奖', '一级竞赛其他项目·一等奖', '一级竞赛其他项目·二等奖', '一级竞赛其他项目·三等奖', '二级竞赛·特等奖', '二级竞赛·一等奖', '二级竞赛·二等奖', '二级竞赛·三等奖', '三级竞赛·特等奖', '三级竞赛·一等奖', '三级竞赛·二等奖', '三级竞赛·三等奖'].map((label, i) => ({ label, score: [35, 30, 25, 20, 30, 25, 20, 16, 28, 22, 18, 15, 25, 18, 12, 8, 15, 8, 5, 2][i]! })),
  honor: [{ label: '国家级荣誉称号', score: 15 }, { label: '省级荣誉称号', score: 10 }, { label: '校（市）级荣誉称号', score: 5 }],
  social: [{ label: '校级学生组织主席团', score: 18 }, { label: '校级部门正部长', score: 12 }, { label: '校级部门副部长', score: 8 }, { label: '院级学生组织主席团', score: 15 }, { label: '院级部门正部长', score: 12 }, { label: '院级部门副部长', score: 10 }, { label: '班长/团支书/学习委员', score: 10 }, { label: '其他班委', score: 5 }, { label: '文明宿舍宿舍长', score: 1 }, { label: '无偿献血', score: 2 }, { label: '国际组织实习', score: 4 }, { label: '参军入伍服兵役', score: 10 }],
  additional: [{ label: '中国国际大学生创新大赛金奖', score: 20 }, { label: '中国国际大学生创新大赛银奖', score: 10 }, { label: '挑战杯特等奖/一等奖', score: 20 }, { label: '挑战杯二等奖', score: 10 }, { label: '全国职业规划大赛金奖', score: 20 }, { label: '全国职业规划大赛银奖', score: 10 }, { label: '全国职业规划大赛铜奖', score: 5 }]
}
const caps: Record<Key, number> = { research: 25, competition: 35, honor: 15, social: 20, additional: Infinity }
const labels: Record<Key, string> = { research: '科学研究', competition: '学科竞赛', honor: '荣誉称号', social: '社会工作 / 志愿服务', additional: '附加分项' }
const rows = reactive<Record<Key, Row[]>>({ research: [], competition: [], honor: [], social: [], additional: [] })
const gpa = ref<number | null>(null); const english = ref(0); const computer = ref(0)
const scoreFor = (key: Key) => Math.min(caps[key], rows[key]!.reduce((sum, row) => sum + (options[key].find(item => item.label === row.option)?.score ?? 0) * Math.max(0, row.weight), 0))
const languageScore = computed(() => Math.min(5, Math.max(0, english.value) + Math.max(0, computer.value)))
const comprehensiveScore = computed(() => Math.min(100, (Object.keys(labels) as Key[]).reduce((sum, key) => sum + scoreFor(key), 0) + languageScore.value))
const finalScore = computed(() => Math.min(100, Math.max(0, gpa.value ?? 0) * 20 * 0.7 + comprehensiveScore.value * 0.3))
function addRow(key: Key) { rows[key]!.push({ option: options[key]![0]!.label, weight: 1 }) }
function removeRow(key: Key, index: number) { rows[key]!.splice(index, 1) }
</script>
<template>
  <div class="score-page"><PageHeading title="保研" description="智能院保研综合测评估算工具" /><main class="score-wrap page-wrap">
    <section class="score-intro score-source-card"><div><span class="score-kicker">保研情况</span><h2>智能院保研率约 18%</h2><p>三个专业之间有一点点差异，具体情况可以咨询导员。一旦挂科就会失去保研资格，所以千万不要挂科！！！</p><span class="score-kicker">计算公式</span><p>最终成绩 = 绩点 × 20 × 70% + 综合测评 × 30%。绩点满绩为 5，综合测评满分 100。</p></div><a class="score-document-link score-document-prominent" href="/postgraduate/综合测评赋分细则-2026.pdf" target="_blank" rel="noreferrer"><FileDown :size="20" />打开综测赋分细则 PDF</a></section>
    <section class="score-card score-gpa-card"><header><div><h2>第一步：输入绩点</h2><span>满绩 5.0，占最终成绩 70%</span></div><strong>{{ ((gpa ?? 0) * 20 * 0.7).toFixed(2) }}</strong></header><label>平均绩点<input v-model.number="gpa" type="number" min="0" max="5" step="0.01" placeholder="例如 4.90"></label></section>
    <section v-for="(label, key) in labels" :key="key" class="score-card"><header><div><h2>{{ label }}</h2><span>{{ key === 'additional' ? '按文件中的附加分项目选择' : `满分 ${caps[key]} 分` }}</span></div><strong>{{ scoreFor(key).toFixed(2) }}</strong></header><p class="score-help">从原细则项目中选择，系统自动读取分值；赋权系数默认 1。</p><div v-for="(row, index) in rows[key]" :key="index" class="score-row"><select v-model="row.option" class="score-name"><option v-for="item in options[key]" :key="item.label" :value="item.label">{{ item.label }}（{{ item.score }}分）</option></select><label>赋权系数<input v-model.number="row.weight" type="number" min="0" step="0.1"></label><button type="button" aria-label="删除项目" @click="removeRow(key, index)"><Trash2 :size="16" /></button></div><button class="score-add" type="button" @click="addRow(key)"><Plus :size="16" />从细则添加项目</button></section>
    <section class="score-card score-simple-card"><header><div><h2>英语、计算机能力</h2><span>综合测评最多 5 分</span></div><strong>{{ languageScore.toFixed(2) }}</strong></header><div class="score-simple-grid"><label>英语六级分值<input v-model.number="english" type="number" min="0" max="3" step="0.5" placeholder="优秀 3 / 合格 2"></label><label>计算机水平分值<input v-model.number="computer" type="number" min="0" max="3" step="0.5" placeholder="四级 3 / 三级 2"></label></div></section>
    <section class="score-result"><div><Calculator :size="24" /><span>综合测评：{{ comprehensiveScore.toFixed(2) }} / 100</span></div><strong>{{ finalScore.toFixed(2) }}<small> / 100</small></strong></section>
  </main></div>
</template>
