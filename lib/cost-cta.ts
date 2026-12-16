import { displayTotal } from './money'

// The quote stays in this document. No form submission, persistence or analytics.
const calculator = document.querySelector<HTMLElement>('#calculator')!
const selector = calculator.querySelector<HTMLSelectElement>('#listing')!
const base = calculator.querySelector<HTMLInputElement>('#base')!
const fees = calculator.querySelector<HTMLInputElement>('#fees')!
const help = calculator.querySelector<HTMLElement>('#quote-help')!
const output = calculator.querySelector('output')!
const instructions = help.textContent

function amount(field: HTMLInputElement) {
  const raw = field.value.trim()
  const valid = /^(?:\d{1,10}(?:\.\d{1,2})?|\.\d{1,2})$/.test(raw)
  field.setAttribute('aria-invalid', String(!valid && raw !== ''))
  return valid ? Number(raw) : null
}
function calculate() {
  output.value = displayTotal({ price: amount(base), mandatoryFees: amount(fees) })
  help.textContent = calculator.querySelector('[aria-invalid=true]')
    ? 'Use positive amounts or zero, with up to two decimal places.'
    : instructions
}
function choose() {
  calculator.querySelectorAll<HTMLElement>('[data-quote]').forEach((el) => {
    el.hidden = el.dataset.quote !== selector.value
  })
  if (selector.value === 'custom') calculate()
}
selector.addEventListener('change', choose)
base.addEventListener('input', calculate)
fees.addEventListener('input', calculate)
choose()
