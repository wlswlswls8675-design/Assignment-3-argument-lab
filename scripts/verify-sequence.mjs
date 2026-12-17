import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const baseURL = process.env.LAB_URL || 'http://localhost:5173';
const cases = [
  { name: 'Modus Ponens', text: '비가 오면 땅이 젖는다. 비가 온다. 따라서 땅이 젖는다.', conclusion: 'Q', second: 'P', valid: true },
  { name: 'Modus Tollens', text: '비가 오면 땅이 젖는다. 땅이 젖지 않는다. 따라서 비가 오지 않는다.', conclusion: '¬P', second: '¬Q', valid: true },
  { name: 'Denying the Antecedent', text: '비가 오면 땅이 젖는다. 비가 오지 않는다. 따라서 땅이 젖지 않는다.', conclusion: '¬Q', second: '¬P', valid: false },
  { name: 'Affirming the Consequent', text: '비가 오면 땅이 젖는다. 땅이 젖는다. 따라서 비가 온다.', conclusion: 'P', second: 'Q', valid: false },
  { name: 'Modus Ponens', text: '비가 오면 땅이 젖는다. 비가 온다. 따라서 땅이 젖는다.', conclusion: 'Q', second: 'P', valid: true },
];

try {
  await page.goto(`${baseURL}/#analyzer`);
  for (const [index, item] of cases.entries()) {
    await page.getByRole('textbox', { name: '일반 문장 입력', exact: true }).fill(item.text);
    await page.getByRole('button', { name: '문장 분석하기', exact: true }).click();
    await page.getByRole('checkbox', { name: '변수의 뜻과 논리식이 원문의 의도와 일치하는지 확인했습니다.' }).check();
    await page.getByRole('button', { name: '확인한 논리식으로 분석', exact: true }).click();
    await page.getByRole('heading', { name: '확정된 논증 분석' }).waitFor();
    assert.equal(await page.getByRole('textbox', { name: 'Premise 1', exact: true }).inputValue(), 'P → Q');
    assert.equal(await page.getByRole('textbox', { name: 'Premise 2', exact: true }).inputValue(), item.second);
    assert.equal(await page.locator('#conclusion').inputValue(), item.conclusion);
    await page.getByRole('heading', { name: item.valid ? 'Your argument is valid.' : 'Your argument is invalid.' }).waitFor();
    assert.match(await page.locator('.fallacy-note').innerText(), new RegExp(item.name));
    assert.equal(await page.locator('.result-metrics>div').nth(2).locator('strong').innerText().then(text => text.trim().startsWith('2')), true);
    assert.match(await page.locator('.results-count').innerText(), /4 possibilities/);
    if (item.valid) {
      assert.equal(await page.locator('.counterexample-box').count(), 0);
      assert.equal(await page.locator('.refine-cta').count(), 0);
    } else {
      assert.equal(await page.locator('.counterexample-box').count(), 1);
      const assignments = await page.locator('.assignment-chips').innerText();
      assert.match(assignments, /P/); assert.match(assignments, /Q/);
      await page.getByRole('tab', { name: /Refine argument/ }).click();
      assert.ok(await page.locator('.suggestion-card').count() > 0);
    }
    await page.getByRole('tab', { name: 'Truth table' }).click();
    const headers = await page.locator('thead th').allInnerTexts();
    assert.ok(headers.some(header => header.includes(item.conclusion)), `Step ${index + 1}: conclusion missing from truth table`);
    const counterexampleRows = page.locator('tbody tr.counterexample-row');
    assert.equal(await counterexampleRows.count(), item.valid ? 0 : 1);
    if (!item.valid) {
      const values = await counterexampleRows.first().locator('.truth-value').allInnerTexts();
      assert.equal(values.at(-2), 'T'); // conjunction of premises
      assert.equal(values.at(-1), 'F'); // conclusion
    }
    await page.getByRole('tab', { name: 'Overview' }).click();
  }
  await page.locator('#conclusion').fill('¬Q');
  assert.equal(await page.locator('.results-count').count(), 0, 'Editing must invalidate the previous truth table and verdict');
  assert.equal(await page.getByRole('region', { name: '산문 논증 분석' }).count(), 0, 'The confirmed prose result must disappear when its argument is edited');
  await page.getByRole('button', { name: 'Analyze argument', exact: true }).click();
  await page.getByRole('heading', { name: 'Your argument is invalid.' }).waitFor();
  assert.equal(await page.locator('#conclusion').inputValue(), '¬Q');
  await page.getByRole('textbox', { name: '일반 문장 입력', exact: true }).fill('서버가 작동한다면, 웹사이트에 접속할 수 있다.\n웹사이트에 접속할 수 없다.\n따라서 서버가 작동하지 않는다.');
  await page.getByRole('button', { name: '문장 분석하기', exact: true }).click();
  assert.equal(await page.getByRole('textbox', { name: '변환된 전제 1' }).inputValue(), 'P → Q');
  assert.equal(await page.getByRole('textbox', { name: '변환된 전제 2' }).inputValue(), '¬Q');
  assert.equal(await page.getByRole('textbox', { name: '변환된 결론' }).inputValue(), '¬P');
  assert.equal(await page.getByRole('textbox', { name: 'Q의 뜻' }).inputValue(), '웹사이트에 접속할 수 있다');
  await page.getByRole('checkbox', { name: '변수의 뜻과 논리식이 원문의 의도와 일치하는지 확인했습니다.' }).check();
  await page.getByRole('button', { name: '확인한 논리식으로 분석', exact: true }).click();
  await page.getByRole('heading', { name: 'Your argument is valid.' }).waitFor();
  assert.equal(await page.locator('#conclusion').inputValue(), '¬P');
  assert.equal(await page.getByRole('textbox', { name: 'Premise 2' }).inputValue(), '¬Q');
  assert.match(await page.locator('.fallacy-note').innerText(), /Modus Tollens/);
  assert.match(await page.locator('.result-metrics').innerText(), /1 satisfying assignment/);
  assert.match(await page.locator('.results-count').innerText(), /4 possibilities/);
  assert.equal(await page.locator('.counterexample-box').count(), 0);
  await page.getByRole('textbox', { name: '일반 문장 입력', exact: true }).fill('사용이 가능하다. 따라서 사용이 불가능하다.');
  await page.getByRole('button', { name: '문장 분석하기', exact: true }).click();
  assert.equal(await page.getByRole('textbox', { name: '변환된 결론' }).inputValue(), 'Q');
  assert.equal(await page.getByText('같은 뜻일 수도 있는 문장').count(), 0);
  await page.getByRole('button', { name: '부정 관계로 확인' }).click();
  assert.equal(await page.getByRole('textbox', { name: '변환된 결론' }).inputValue(), '¬P');
  assert.deepEqual(errors, []);
  console.log('PASS sequential single-page flow: MP → MT → DA → AC → MP, then exact Korean server/website Modus Tollens; current editor, validity, pattern, table, counterexamples, refinements, invalidation after edit, and browser console agree.');
} finally { await browser.close(); }
