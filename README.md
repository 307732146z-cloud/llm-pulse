# LLM Pulse · GPT 体检站

[![自动化测试](https://github.com/307732146z-cloud/llm-pulse/actions/workflows/test.yml/badge.svg)](https://github.com/307732146z-cloud/llm-pulse/actions/workflows/test.yml)

[打开在线版](https://gpt-pulse-check.lithekestrel10.chatgpt.site/) · [English guide](README.en.md) · [评测方法](docs/method.md) · [贡献指南](CONTRIBUTING.md) · [反馈问题](https://github.com/307732146z-cloud/llm-pulse/issues/new/choose)

![像素机器人与十题挑战](dist/cover.png)

给不同的 AI 做同一张十题小卷，看看具体哪几题答得不一样。每份随机卷可通过编号重现。出题、校验、计分、比较都在浏览器本地完成。也可以把同一个评分模块用在自己的 Node.js 项目中。

## 手机上怎么用

1. 直接点「免费测试」打开 ChatGPT，或者选择 Claude、Gemini、DeepSeek、Qwen、其他模型，复制题目到你自己的新对话。模型服务可能消耗你的额度。
2. 发送后点回答里的「查看成绩」。链接打不开时回到本站，粘贴备用码或完整回复。
3. 「同卷复测」保留原题和顺序。「换个模型测同一卷」保留语言和试卷。版本或思考模式可选填。只统计本浏览器中同一份试卷的结果，标签由使用者标注。
4. 点记录查看历史走势，或导出 JSON。把试卷链接发给朋友时不含答案。成绩链接则含有答题码。

**固定示例** · [随机卷 010623](https://gpt-pulse-check.lithekestrel10.chatgpt.site/?paper=P3010623&lang=zh) · [经典 B 卷](https://gpt-pulse-check.lithekestrel10.chatgpt.site/?classic=B&lang=zh)

## 本地运行

需要 Node.js 22 或更新版本，无需安装第三方依赖，也无需 API Key。

```sh
npm test
node cli.mjs quiz P3010623 zh
node cli.mjs example | node cli.mjs score
node cli.mjs score < reply.txt
node cli.mjs compare < llm-pulse-history.json
npm start
# http://127.0.0.1:4173
```

示例命令用合成数据让第 4 题出错，输出 90 分。不要把示例统计为模型实测结果。命令行出题后，把模型的完整回复保存成 UTF-8 文本供 `score` 使用。`compare` 默认采用导出数据的首条填空题记录所在试卷，也可以指定该文件中的作答 ID。

## 复现一次分数变化

用 [B 卷的两份模拟答案](examples/b-retest.json) 可以直接检查同卷复测的计算过程，无需连接任何模型。

    node cli.mjs compare < examples/b-retest.json

第一轮 70 分，第二轮 100 分，平均 85 分。第 4、5、7 题各答对一次，其余各答对两次。这个例子演示如何定位具体变化，无法说明某个模型为何失分。

## 复用出题和判分

```js
import {createAttempt, prompt, resultOf} from './dist/pulse.mjs';

const id = createAttempt('P3010623');
console.log(prompt(id, {lang: 'zh', root: 'https://example.org/quiz/'}));

// 拿到模型回复后调用。缺题等情况会抛错，调用者应提示核对原回复。
export function scoreReply(reply) {
  const result = resultOf(reply);
  if (result.id !== id) throw Error('Wrong attempt');
  return result.total * 10;
}
```

`items(id, lang)` 包含答案及解析，给待测模型的输入只用 `prompt`。`parseSubmission` 可用于自行处理旧版和需要核对的答题码。接口和测试细节见[方法说明](docs/method.md)。

## 部署和隐私

用 Python 3 运行 `python3 bundle.py` 生成站内下载包，再把 `dist/` 放到任意支持 HTTPS 和 JS 模块的静态站点。网页根据当前部署路径生成回跳地址。原始像素图和分享封面已随包提供，可选运行 `node art.mjs` 和 `node cover.mjs` 重新绘制，后者需要 Inkscape 及中文字体。自建站请相应替换 Open Graph 封面地址。

本站没有后台账户、分析脚本或模型代理。最近 120 条成绩及自填标签保存在当前浏览器，其他设备不会自动同步。短期保留本机作答编号以匹配标签。导出数据有答案和时间，请勿直接公开。试题和答案都是开放的，仅供小样本观察，无法识别账号后台状态或实际路由。

[MIT](LICENSE) © 2026 [@Super7268](https://x.com/Super7268) · 独立项目，与各模型服务商无隶属关系。品牌及标识权利归各自所有者。
