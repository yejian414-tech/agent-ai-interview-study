# Agent 与 AI 全栈面试题库

[打开题库网站](https://yejian414-tech.github.io/agent-ai-interview-study/)

按主题练习 210 道公开面经题。每道题有 30 秒口述版、展开回答和题目来源。首轮必练覆盖项目链路、工具调用、失败处理、上下文、RAG、评测、成本和流式交付。

网站沿用 [Java + AI Agent 学习手册](https://yejian414-tech.github.io/java-ai-interview-study/) 的分类、题目列表与阅读区布局。支持全文搜索、随机自测、重点、收藏、笔记、深色模式与学习记录导入导出。学习记录保存在当前浏览器。跨设备可导出 JSON 后导入。

## 编辑题库

- `data/nowcoder-questions.md` 收录首批 160 道题和面经出处。
- `data/answers.txt` 为首批题目提供两段参考答案，依次为题号、口述版和展开回答，以 `｜` 分隔。展开回答可以有多段。
- `data/extra.txt` 为新增问题提供题目、主题、来源和两段答案。源文件首行说明字段顺序。
- `data/sources.json` 管理新增问题的面经和部分技术文档链接。
- `data/code-examples.md` 收录常见手写题的 JavaScript 和 SQL 代码示例。

题目改写自牛客候选人帖子、面经汇编与备考题整理。参考答案为本站整理。项目题的实际实现和结果应使用自己的数据。

## 构建与发布

使用 Node.js 22 或更新版本。构建无需安装依赖。

```sh
node scripts/build.mjs
```

构建校验题号、分类、答案完整性、重复题目和来源链接格式，输出 `docs/index.html`。可以用浏览器直接打开该文件，也可用静态服务器预览。GitHub Pages 从 `main` 分支的 `/docs` 发布。
