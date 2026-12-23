// package.json forces css-what 8.1.0 and parse5 8.1.1 under cheerio 1.2.0, which asks for older majors,
// to take their advisory fixes. The Actor never parses HTML, but apify loads cheerio, so this keeps the
// forced versions working. The domutils review in SECURITY.md is read again by REVIEW_BY.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const cheerio = createRequire(require.resolve('@crawlee/utils'))('cheerio');
const REVIEW_BY = '2027-01-05';

test('cheerio parses and selects on the forced css-what and parse5', () => {
  const $ = cheerio.load('<ul><li class="a">1</li><li data-x="a b">2</li></ul><p>Hi <b>there</b></p>');
  assert.equal($('li.a').text(), '1');
  assert.equal($('[data-x="a b"]').length, 1);
  assert.equal($('li:not(.a)').length, 1);
  assert.equal($('li:nth-child(2n)').text(), '2');
  assert.equal($('p:has(b) b').text(), 'there');
  assert.equal($.html('li.a'), '<li class="a">1</li>');
  assert.equal(cheerio.load('<p>&amp;&lt;</p>')('p').text(), '&<');
  assert.equal(cheerio.load('<r><i a="1">z</i></r>', { xml: true })('r i[a=1]').text(), 'z');
});

test('the domutils review in SECURITY.md is current', () => {
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(today <= REVIEW_BY, `The domutils review in SECURITY.md was due by ${REVIEW_BY}. Read it again and move the date.`);
});
