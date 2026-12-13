# 评测方法 / Method

A paper is a task sample, not a measure of account status, model identity or general intelligence. The answer key is public. A user can supply any label. There is no server-side attestation, leaderboard or calibration between papers.

## 协议与可复现性

- 旧版选择题使用 A、B、C 加六位数字，独立回看。固定填空版编号含 V2。P3 随机卷使用 P3 加六位数字，后接一组四位随机数、一个校验位和轮次 R1–R3。校验位只排查部分输入错误。
- 相同 P3 卷号可复现模板、数字和顺序。每类题由两个槽组成，每槽从四种模板中取一种。相邻重抽尽量避免复用上套题型，没有按难度对不同卷做等值化。
- 提示词要求不使用工具，网站无法验证实际设置。每次用新对话，固定试卷、语言、版本、工具、思考设置。复测组均值为记录中各次百分制分数的算术平均，保留一位小数。比较页按自报模型和设置汇总同卷同语言的不同作答编号。保留每组的样本数，避免只挑最高分。
- 单题 10 分。题号决定位置，等值分数和有限小数使用整数交叉相乘，数字串按原顺序精确比较，信息不足用 X。漏题、重号、零分母、两份答案不一致时停止自动判分。格式失败不会计作 0 分。
- 只在同一浏览器内做比较，最多 120 条记录。同一编号重复打开只记一次。相同编号出现不同答案时不改写历史。英文题面和中文题面使用相同参数，但分开统计。

## How to reproduce

`createAttempt(paper)` generates a fresh response identifier. Use `prompt(id,{lang,model,root})` for a prompt with no answer key. The public `items(id,lang)` function returns questions and solutions for inspection. `parseSubmission(reply)` returns one of `result`, `confirm`, `legacyLetters` or `error`. `resultOf(reply)` requires an unambiguous submission. Verify the returned ID before associating a score with your own run. `compare(records,reference)` groups by model and setting on the same language and paper. `rounds(records,selected)` restricts a retest series to one group and label.

## Regression tests

`verify-random.mjs` independently recomputes 20,000 generated answers on 2,000 papers. `verify.mjs` covers all 1,024 correctness patterns for each legacy paper. `verify-v2.mjs` checks the fixed papers and round grouping. The integration tests check 40 English template variants, parser failures, privacy of shared paper links and an illustrative B-paper change on items 4, 5 and 7. These are program checks, not user counts or measured model scores.
