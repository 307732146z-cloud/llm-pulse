"""Build a repeatable public archive from a closed list of project files."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
root = Path(__file__).resolve().parent
files = """README.md README.en.md LICENSE CHANGELOG.md CONTRIBUTING.md package.json
cli.mjs serve.mjs art.mjs cover.mjs verify.mjs verify-v2.mjs verify-random.mjs
bundle.py tests/pulse.test.mjs tests/cli.test.mjs docs/method.md examples/b-retest.json
.gitignore .github/ISSUE_TEMPLATE/bug.md
.github/ISSUE_TEMPLATE/question.md .github/workflows/test.yml
dist/app.mjs dist/assessment.mjs dist/english.mjs dist/pulse.mjs dist/quiz.mjs dist/papers.mjs
dist/style.css dist/index.html dist/bot-blink.png dist/bot-smile.png dist/bot.png dist/cloud.png dist/cloud2.png
dist/cover.png dist/heart.png dist/meadow-small.png dist/meadow.png dist/question.png dist/star.png""".split()
out = root / 'dist/llm-pulse-source.zip'
with ZipFile(out, 'w') as z:
    for file in sorted(files):
        path = root / file
        assert path.is_file() and not path.is_symlink()
        entry = ZipInfo('llm-pulse/' + file, (2026, 12, 14, 0, 0, 0))
        entry.external_attr = (0o100755 if file == 'cli.mjs' else 0o100644) << 16
        z.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
with ZipFile(out) as z:
    assert z.testzip() is None
print('Bundled',len(files),'files')
