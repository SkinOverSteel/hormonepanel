import { displayTotal } from './money'

// The quote stays in this document. No form submission, persistence or analytics.
const calculator = document.querySelector<HTMLElement>('#calculator')!
const selector = calculator.querySelector<HTMLSelectElement>('#listing')!
const base = calculator.querySelector<HTMLInputElement>('#base')!
const fees = calculator.querySelector<HTMLInputElement>('#fees')!
const help = calculator.querySelector<HTMLElement>('#quote-help')!
const output = calculator.querySelector('output')!
const unknown = calculator.querySelector<HTMLElement>('#unknown-total')!
const instructions = help.textContent

function amount(field: HTMLInputElement) {
  const raw = field.value.trim()
  const valid = /^(?:\d{1,10}(?:\.\d{1,2})?|\.\d{1,2})$/.test(raw)
  field.setAttribute('aria-invalid', String(!valid && raw !== ''))
  return valid ? Number(raw) : null
}
function calculate() {
  output.value = displayTotal({ price: amount(base), mandatoryFees: amount(fees) })
  unknown.hidden = output.value !== 'unknown'
  help.textContent = calculator.querySelector('[aria-invalid=true]')
    ? 'Use positive amounts or zero, with up to two decimal places.'
    : instructions
}
// Reuse the static listing row so the quote and the table share one seller link,
// availability badge and total. The initial card is fully rendered without JS.
const quote = calculator.querySelector<HTMLElement>('[aria-live] [data-quote]')!
const custom = calculator.querySelector<HTMLElement>('[data-quote="custom"]')!
function choose() {
  const id = selector.value
  custom.hidden = id !== 'custom'
  quote.hidden = !custom.hidden
  if (!custom.hidden) return calculate()
  const row = document.getElementById(id)!
  unknown.hidden = row.querySelector('.row-total b')!.textContent !== 'unknown'
  if (quote.dataset.quote === id) return
  const fields = selector.selectedOptions[0]!.dataset
  const source = row.querySelector<HTMLAnchorElement>('a[data-offer]')!
  const link = quote.querySelector<HTMLAnchorElement>('a[data-offer]')!
  quote.querySelector('h3')!.textContent = row.querySelector('h3')!.textContent
  quote.querySelector('.partner')!.textContent = row.querySelector('.row-name > span')!.textContent
  quote.querySelector('strong')!.textContent = row.querySelector('.row-total b')!.textContent
  quote.querySelector('.availability')!.replaceWith(row.querySelector('.availability')!.cloneNode(true))
  quote.querySelector('.disclosure')!.textContent = fields.disclosure!
  quote.querySelector('.fees')!.textContent = fields.fees!
  quote.querySelector('.quote-math')!.textContent = fields.math!
  const date = quote.querySelector('time')!
  date.dateTime = row.querySelector('time')!.dateTime
  date.textContent = fields.verified!
  link.href = source.href
  link.rel = source.rel
  link.dataset.offer = id
  link.querySelector('span')!.textContent = fields.action!
  quote.dataset.quote = id
}
selector.addEventListener('change', choose)
base.addEventListener('input', calculate)
fees.addEventListener('input', calculate)
window.addEventListener('pageshow', choose)
choose()
