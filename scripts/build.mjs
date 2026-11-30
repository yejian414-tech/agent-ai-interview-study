import { readFile, writeFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

const read = async (path) => (await readFile(new URL(`../${path}`, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
const [seed, answers, extra, sourcesText, examplesText, interviewsText, template, styles, script] = await Promise.all([
  read('data/nowcoder-questions.md'), read('data/answers.txt'), read('data/extra.txt'),
  read('data/sources.json'), read('data/code-examples.md'), read('data/interviews.md'),
  read('src/reader-template.html'), read('src/reader.css'), read('src/reader.js'),
]);
const sourceUrls = new Map([...seed.matchAll(/^\[([as]\d+)\]: (https:\/\/\S+?)\s*$/gm)].map((match) => match.slice(1)));
const additionalSources = JSON.parse(sourcesText);
const references = {
  12: 'tech-spring', 15: 'tech-langgraph', 18: 'tech-spring', 19: 'tech-spring', 20: 'tech-mcp', 21: 'tech-mcp',
  29: 'tech-langgraph', 53: 'tech-pgvector', 69: 'tech-otel', 83: 'tech-owasp', 88: 'tech-sse', 90: 'tech-sse',
};
const groups = [
  ['project', '项目实战', [['walkthrough', '链路与分工', 1, 6], ['tradeoffs', '选型与复盘', 7, 10]]],
  ['orchestration', 'Agent 编排', [['loop', '循环与工作流', 11, 15], ['multi', '多 Agent 协作', 16, 17]]],
  ['tools', '工具调用与运行时', [['tool-call', 'Function Calling 与 MCP', 18, 26], ['runtime', '执行、恢复与 Harness', 27, 35]]],
  ['context', '上下文与记忆', [['memory', '状态与记忆', 36, 43], ['intent', '意图识别', 44, 45]]],
  ['rag', 'RAG 与检索', [['index', '入库与切分', 46, 49], ['retrieval', '检索与重排', 50, 54], ['rag-ops', '知识库与证据', 55, 60]]],
  ['evals', '评测、成本和模型', [['eval', '样本与指标', 61, 68], ['observability', '观测与资源预算', 69, 75]]],
  ['systems', '系统设计与安全', [['reliability', '并发、异步与一致性', 76, 82], ['security', '权限、审批与边界', 83, 87]]],
  ['fullstack', 'AI 全栈与前端', [['stream', '流式输出与交互', 88, 92], ['web', '浏览器和 Web', 93, 96], ['delivery', '上传、鉴权与交付', 97, 102]]],
  ['backend', '后端与中间件', [['language', '语言、并发与框架', 103, 115], ['storage', 'SQL、缓存与消息', 116, 127]]],
  ['coding', '手写代码与算法', [['concurrency', '并发与缓存', 128, 133], ['algorithm', '数据结构与算法', 134, 150]]],
  ['ai-coding', 'AI Coding 与综合面试', [['development', '开发流程与代码评审', 151, 157], ['general', '技术广度与求职', 158, 160]]],
].map(([id, name, topics]) => ({ id, name, topics: topics.map(([topicId, topicName, first, last]) => ({
  id: topicId, name: topicName, ids: Array.from({ length: last - first + 1 }, (_, index) => first + index),
})) }));
const topicIndex = new Map(groups.flatMap((group) => group.topics.map((topic) => [topic.id, { group, topic }])));
const seedTopicByNumber = new Map([...topicIndex.values()].flatMap((entry) => entry.topic.ids.map((number) => [number, entry])));
const rows = (value) => value.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
const answerRows = rows(answers).map((row) => row.split('｜'));
const answersByNumber = new Map(answerRows.map(([number, ...parts]) => [Number(number), parts]));
assert.equal(answersByNumber.size, answerRows.length, 'Duplicate answers');
const start = [2, 3, 18, 25, 36, 46, 63, 74, 5, 7, 88, 103];
const core = new Set([11, 12, 13, 16, 19, 20, 27, 29, 38, 44, 47, 50, 52, 55, 56, 61, 65, 67, 69, 70, 77, 90, 93, 97, 99, 116, 117, 119, 130, 133, 153]);
const qid = (number) => `Q${String(number).padStart(3, '0')}`;

function question(number, title, entry, sources, answerParts) {
  assert.ok(entry && title && sources.length, `Incomplete metadata for Q${number}`);
  assert.ok(answerParts?.length >= 2 && answerParts.every((part) => part.trim().length >= 12), `Missing or short answer for Q${number}`);
  assert.ok(sources.every(({ url }) => URL.canParse(url) && new URL(url).protocol === 'https:'), `Invalid source for Q${number}`);
  return {
    id: qid(number), number, title, group_id: entry.group.id, group: entry.group.name,
    topic_id: entry.topic.id, topic: entry.topic.name,
    learning_priority: start.includes(number) ? '首轮必练' : core.has(number) ? '核心' : '拓展',
    sources: [...new Map(sources.map((source) => [source.url, source])).values()],
    short_answer: answerParts[0], explanation: answerParts.slice(1),
  };
}

const questions = [...seed.matchAll(/^- \*\*(\d+)\*\* (.+?)【(.+?)】\s*$/gm)].map(([, rawNumber, title, citations]) => {
  const number = Number(rawNumber);
  const sources = [...citations.matchAll(/\[([^\]]+)\]\[([as]\d+)\]/g)].map(([, label, key]) => ({ label, url: sourceUrls.get(key) }));
  if (references[number]) sources.push(additionalSources[references[number]]);
  return question(number, title.trim(), seedTopicByNumber.get(number), sources, answersByNumber.get(number));
});
assert.equal(questions.length, 160);
assert.equal(answersByNumber.size, questions.length);

for (const row of rows(extra)) {
  const [numberText, topicId, sourceIds, title, ...answerParts] = row.split('｜');
  const number = Number(numberText);
  const entry = topicIndex.get(topicId);
  const sources = sourceIds.split(',').map((id) => {
    assert.ok(additionalSources[id], `Unknown source ${id}`);
    return additionalSources[id];
  });
  questions.push(question(number, title, entry, sources, answerParts));
  entry.topic.ids.push(number);
}
assert.deepEqual(questions.map((item) => item.number), questions.map((_, index) => index + 1));
for (const [, id, language, code] of examplesText.matchAll(/^## (Q\d+)\r?\n\r?\n```(js|sql)\r?\n([\s\S]+?)^```\s*$/gm)) {
  const item = questions[Number(id.slice(1)) - 1];
  assert.ok(item?.group_id === 'coding' && !item.example, `Unexpected example for ${id}`);
  item.example = { language: { js: 'JavaScript', sql: 'SQL' }[language], code: code.trimEnd() };
}
assert.equal(questions.filter((item) => item.example).length, [...examplesText.matchAll(/^## Q\d+$/gm)].length);
assert.equal(new Set(questions.map((item) => item.title)).size, questions.length);
assert.equal(new Set(questions.map((item) => item.short_answer)).size, questions.length);
for (const group of groups) group.count = group.topics.reduce((count, topic) => count + topic.ids.length, 0);
for (const item of questions) {
  const items = topicIndex.get(item.topic_id).topic.ids;
  const position = items.indexOf(item.number);
  item.related_question_ids = [items[position - 1], items[position + 1], items[position + 2], items[position - 2]]
    .filter(Number.isInteger).slice(0, 3).map(qid);
}
assert.equal(groups.reduce((count, group) => count + group.count, 0), questions.length);
const questionIds = new Set(questions.map((item) => item.id));
const interviews = [];
const interviewSources = new Set();
for (const line of interviewsText.split('\n').map((row) => row.trim()).filter(Boolean)) {
  if (line.startsWith('# ')) continue;
  if (line.startsWith('## ')) {
    const [key, company, title, note] = line.slice(3).split('｜');
    const keys = key.split(',');
    const sources = keys.map((id) => {
      const url = sourceUrls.get(id) || additionalSources[id]?.url;
      assert.ok(url && /(?:^|\.)nowcoder\.com$/.test(new URL(url).hostname), `Invalid interview source ${id}`);
      assert.ok(!interviewSources.has(id), `Interview source reused: ${id}`);
      interviewSources.add(id);
      return { id, url };
    });
    assert.ok(company && title, `Incomplete interview ${key}`);
    interviews.push({ id: keys[0], company, title, note, sources, rounds: [] });
  } else {
    const interview = interviews.at(-1);
    assert.ok(interview, `Interview heading is missing for ${line}`);
    if (line.startsWith('### ')) {
      const [title, key] = line.slice(4).split('｜');
      const source = key ? interview.sources.find((item) => item.id === key) : interview.sources[0];
      assert.ok(title && source, `Invalid round in ${interview.id}`);
      interview.rounds.push({ title, source: source.url, questions: [] });
    } else {
      const round = interview.rounds.at(-1);
      const [raw, text, ...unexpected] = line.split('｜');
      const id = raw === '-' ? null : qid(Number(raw));
      assert.ok(round && text && !unexpected.length && (!id || questionIds.has(id)), `Invalid question in ${interview.id}: ${line}`);
      assert.ok(!round.questions.some((item) => item.text === text), `Repeated question in ${interview.id}: ${text}`);
      round.questions.push({ id, text });
    }
  }
}
assert.ok(interviews.length && interviews.every((item) => item.rounds.length && item.rounds.every((round) => round.questions.length)));
const uniqueNowcoderSources = new Set(questions.flatMap((item) => item.sources.map(({ url }) => url))
  .filter((url) => /(?:^|\.)nowcoder\.com$/.test(new URL(url).hostname)));
const data = JSON.stringify({ groups, questions, interviews, start: start.map(qid), documentKey: 'agent-ai-interview-v1' }).replaceAll('<', '\\u003c');
const output = template.replace('__STUDY_DATA__', () => data)
  .replace('__STUDY_STYLES__', () => styles).replace('__STUDY_SCRIPT__', () => script);
assert.ok(!output.includes('__STUDY_') && !output.includes('file:///'));
await writeFile(new URL('../docs/index.html', import.meta.url), output, 'utf8');
console.log(`${questions.length} 道题，${groups.length} 类，${uniqueNowcoderSources.size} 个牛客来源`);
console.log(`${interviews.length} 篇面经，${interviews.reduce((sum, item) => sum + item.rounds.length, 0)} 个面试轮次`);
