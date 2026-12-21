const test = require('node:test')
const assert = require('node:assert/strict')
const { parse, summarize } = require('./series.js')

test('aligns published dates without filling a weekend', () => {
  const data = parse('date,USD,JPY\r\n2026-10-05,1.25,120\r\n2026-10-02,1,150\r\n')
  assert.deepEqual(data.dates, ['2026-10-02','2026-10-05'])
  assert.deepEqual(summarize(data.values.USD), {index:[100,125], change:25, low:1, high:1.25})
  assert.equal(summarize(data.values.JPY).index[1], 80)
})
test('preserves precision and constant series', () => {
  const data = parse('date,INR\n2024-02-29,0.0000123\n2024-03-01,0.0000123')
  assert.equal(summarize(data.values.INR).low, 0.0000123)
  assert.equal(summarize(data.values.INR).change, 0)
})
test('rejects invalid dates, duplicates, gaps in rows and unsafe values', () => {
  for (const row of ['2026-02-29,2','2026-01-01,2','2026-01-02,','2026-01-02,0',
    '2026-01-02,Infinity','2026-01-02,=2','2026-01-02,1,3','2026-01-02,-1']) {
    assert.throws(() => parse('date,USD\n2026-01-01,1\n'+row))
  }
  assert.throws(() => parse('date,USD,USD\n2026-01-01,2,2\n2026-01-02,2,2'))
})
