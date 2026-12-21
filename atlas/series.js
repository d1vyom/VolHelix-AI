'use strict'

function parse(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/)
  const [date, ...codes] = header.split(',').map(s => s.trim().toUpperCase())
  if (date !== 'DATE' || !codes.length || codes.length > 24 ||
      codes.some(code => !/^[A-Z]{3}$/.test(code)) || new Set(codes).size !== codes.length) {
    throw Error('Start with date and 1–24 unique currency codes, such as date,USD,INR.')
  }
  if (lines.length < 2 || lines.length > 5000) throw Error('Include 2–5,000 dated rows.')
  const rows = new Map()
  lines.forEach((line, i) => {
    const [day, ...cells] = line.split(',').map(s => s.trim())
    const stamp = Date.parse(day)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(stamp) ||
        new Date(stamp).toISOString().slice(0, 10) !== day || rows.has(day)) {
      throw Error('Row ' + (i + 2) + ' needs a unique, valid YYYY-MM-DD date.')
    }
    if (cells.length !== codes.length || cells.some(s =>
      !/^\d+(\.\d+)?$/.test(s) || Number(s) < 1e-9 || Number(s) > 1e9)) {
      throw Error('Row ' + (i + 2) + ' needs one decimal rate per currency, between 0.000000001 and 1,000,000,000.')
    }
    rows.set(day, cells.map(Number))
  })
  const dates = [...rows.keys()].sort()
  const values = Object.fromEntries(codes.map((code, i) => [code, dates.map(day => rows.get(day)[i])]))
  return {dates, codes, values}
}

function summarize(values) {
  const index = values.map(v => v / values[0] * 100)
  return {index, change:index.at(-1) - 100, low:Math.min(...values), high:Math.max(...values)}
}

if (typeof module !== 'undefined') module.exports = {parse, summarize}
