# LLM Pulse

[Try the English quiz](https://gpt-pulse-check.lithekestrel10.chatgpt.site/?lang=en) · [中文](README.md) · [Method](docs/method.md)

A reproducible ten-item reasoning quiz for chat models, with a browser UI, dependency-free JavaScript library and command line. Pick a paper, send its prompt in a new chat and open the returned score link. Alternatively paste the entire reply or the backup code. ChatGPT supports a prefilled launch. Other services and local models use copy and paste.

A paper ID fixes item parameters and order. Each P3 paper draws two items from each of five categories using 40 templates. Use the same language and tool settings for comparisons. The model and mode are self-reported. A three-round series reports the mean, range and specific item changes. History compares recorded runs on the same paper and language. Scores only describe the sampled items.

## Quick start

Node.js 22+, no dependencies or API credentials.

```sh
npm test
npm start
node cli.mjs quiz P3010623 en
node cli.mjs example | node cli.mjs score
node cli.mjs score < reply.txt
node cli.mjs compare < llm-pulse-history.json
```

Open http://127.0.0.1:4173 after starting the local server. The example is a synthetic 90/100 fixture. The comparison command recomputes scores from exported answers. Pass a specific attempt ID after `compare` to select a particular paper. To deploy, run `python3 bundle.py` and serve `dist/` over HTTPS with JavaScript module MIME types.

```js
import {createAttempt, prompt, resultOf} from './dist/pulse.mjs';
const id = createAttempt('P3010623');
const text = prompt(id, {lang: 'en', root: 'https://example.org/quiz/'});
console.log(text);
export function gradeReply(reply) {
  const result = resultOf(reply);
  if (result.id !== id) throw Error('Wrong attempt');
  return result.total * 10;
}
```

The site keeps at most 120 results in browser storage. Score links contain answers in their fragments. Share the paper link to leave out answers. Do not upload full chat logs or history exports to public issues. See [Contributing](CONTRIBUTING.md) for a safe report format.

[MIT](LICENSE) © 2026 [@Super7268](https://x.com/Super7268). Independent of the model providers. Product names and trademarks belong to their respective owners.
