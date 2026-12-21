'use strict'
const byId = id => document.getElementById(id)
const chart = byId('chart')
const slider = byId('date')
const colors = ['#ffb436','#7bd3fa','#d6a5ff']
const names = new Intl.DisplayNames('en', {type:'currency'})
const dateFormat = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const formatDate = day => dateFormat.format(new Date(day))
const number = new Intl.NumberFormat('en-US',{maximumSignificantDigits:15})
let data, selected, windowSize, dates, lines

function loadData(csv, filename) {
  data = parse(csv)
  selected = data.codes.slice(0,2)
  windowSize = 0
  byId('search').value = ''
  byId('source').textContent = filename ? 'Local file · '+filename : 'European Central Bank · Archive'
  byId('credit').hidden = Boolean(filename)
  byId('error').textContent = ''
  renderChoices()
  render()
}

function renderChoices() {
  const choices = byId('choices')
  choices.replaceChildren()
  const query = byId('search').value.trim().toLowerCase()
  for (const code of data.codes) {
    const name = names.of(code)
    if (!(code+' '+name).toLowerCase().includes(query)) continue
    const label = document.createElement('label')
    label.className = 'choice'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = selected.includes(code)
    input.onchange = () => {
      if (input.checked && selected.length === 3 || !input.checked && selected.length === 1) {
        input.checked = !input.checked
        byId('hint').textContent = input.checked ? 'Keep at least one currency selected.' : 'Remove a currency before adding another.'
        return
      }
      selected = input.checked ? [...selected,code] : selected.filter(c => c !== code)
      byId('hint').textContent = 'Select up to three for comparison.'
      render()
    }
    const description = document.createElement('small')
    description.textContent = name
    label.append(input,code,description)
    choices.append(label)
  }
  if (!choices.children.length) choices.textContent = 'No matching currencies.'
}

function render() {
  dates = data.dates.slice(-windowSize)
  lines = selected.map(code => {
    const rates = data.values[code].slice(-windowSize)
    return {code,rates,...summarize(rates)}
  })
  byId('period').textContent = formatDate(dates[0])+' – '+formatDate(dates.at(-1))+' · '+dates.length+' observations'
  byId('count').textContent = lines.length+' / 3 selected'
  document.querySelectorAll('[data-n]').forEach(button => {
    button.setAttribute('aria-pressed',Number(button.dataset.n) === windowSize)
    button.hidden = Number(button.dataset.n) >= data.dates.length
  })
  slider.max = dates.length - 1
  slider.value = slider.max
  byId('legend').replaceChildren(...lines.map(({code,change},i) => {
    const item = document.createElement('span')
    item.style.color = colors[i]
    item.textContent = ['● ','◆ ','▲ '][i]+code+' '+(change>0?'+':'')+change.toFixed(2)+'%'
    return item
  }))
  byId('head').innerHTML = '<tr><th>Date</th>'+selected.map(code => '<th>'+code+'</th>').join('')+'</tr>'
  byId('body').innerHTML = dates.map((day,i) => '<tr><td>'+day+'</td>'+
    lines.map(line => '<td>'+number.format(line.rates[i])+'</td>').join('')+'</tr>').join('')
  draw()
}

function draw() {
  const width = chart.clientWidth, height = chart.clientHeight
  if (!width || !lines) return
  const x = i => 10+i*(width-88)/(dates.length-1)
  const min = Math.min(...lines.map(line => Math.min(...line.index)))
  const max = Math.max(...lines.map(line => Math.max(...line.index)))
  const padding = (max-min)*0.1 || 1
  const y = v => 16+(max+padding-v)*(height-50)/(max-min+2*padding)
  const pos = Number(slider.value)
  const parts = []
  for (let i=0;i<=4;i++) {
    const v = max+padding-(max-min+2*padding)*i/4
    const label = Math.abs(v)>9999 ? v.toExponential(1) : v.toFixed(2)
    parts.push(`<path d="M10 ${y(v)}H${width-70}" stroke="#33363f"/><text x="${width-3}" y="${y(v)+4}" text-anchor="end">${label}</text>`)
  }
  parts.push(`<path d="M10 ${y(100)}H${width-70}" stroke="#858995" stroke-dasharray="3 5"/>`)
  for (let i=0;i<dates.length;i+=Math.max(1,Math.ceil(dates.length/(width<480?3:6)))) {
    parts.push(`<text x="${x(i)}" y="${height-6}">${formatDate(dates[i]).slice(0,-5)}</text>`)
  }
  parts.push(`<path d="M${x(pos)} 10V${height-30}" stroke="#878c99"/>`)
  lines.forEach((line,i) => {
    const points = line.index.map((v,j) => x(j)+','+y(v)).join(' ')
    parts.push(`<polyline fill="none" points="${points}" stroke="${colors[i]}" stroke-width="2.5" stroke-linejoin="round" stroke-dasharray="${['none','8 3','2 3'][i]}"/><circle cx="${x(pos)}" cy="${y(line.index[pos])}" r="5" fill="${colors[i]}" stroke="#181a20" stroke-width="2"/>`)
  })
  chart.innerHTML = '<g font-family="Consolas,monospace" font-size="12" fill="#adb3bf">'+parts.join('')+'</g>'
  byId('day').textContent = formatDate(dates[pos])
  slider.setAttribute('aria-valuetext',formatDate(dates[pos]))
  byId('reading').textContent = lines.map(line => line.code+' '+number.format(line.rates[pos])+' / EUR').join('   ·   ')
  byId('body').querySelector('.current')?.classList.remove('current')
  byId('body').rows[pos].classList.add('current')
}

chart.onclick = event => {
  slider.value = Math.round((event.clientX-chart.getBoundingClientRect().left-10)/(chart.clientWidth-88)*(dates.length-1))
  draw()
}
slider.oninput = draw
byId('search').oninput = renderChoices
document.querySelectorAll('[data-n]').forEach(button => button.onclick = () => {
  windowSize = Number(button.dataset.n)
  render()
})
byId('import').onclick = () => byId('file').click()
byId('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    if (file.size > 1000000) throw Error('Choose a file under 1 MB.')
    loadData(await file.text(),file.name)
  } catch (err) {
    byId('error').textContent = err.message
  }
}
byId('reset').onclick = () => loadData(snapshot)
byId('export').onclick = () => {
  const decimal = new Intl.NumberFormat('en-US', {useGrouping:false, maximumSignificantDigits:17})
  const rows = dates.map((date,i) => [date,...lines.map(line => decimal.format(line.rates[i]))])
  const csv = [['date',...selected],...rows].map(row => row.join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
  link.download = 'volhelix-'+dates.at(-1)+'.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}
loadData(snapshot)
new ResizeObserver(draw).observe(chart)
