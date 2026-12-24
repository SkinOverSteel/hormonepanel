import { recommend, type Answers, type Candidate } from './quiz'

const box = document.querySelector<HTMLElement>('#questions')!
const candidates: Candidate[] = JSON.parse(box.dataset.options!)
const form = box.querySelector('form')!
const questions = Array.from(form.querySelectorAll('select'))
const email = form.querySelector<HTMLInputElement>('#email')!
const travel = form.querySelector<HTMLInputElement>('#travel')!
const answers = () => questions.map((q) => q.value) as Answers
function updateTravel() {
  const state = questions[4]!.value
  const options = candidates.filter((p) => p.travel?.includes(state))
  travel.parentElement!.hidden = !recommend(options, answers(), true)
  travel.checked = false
}
questions.forEach((question) => question.addEventListener('change', updateTravel))
const back = form.querySelector<HTMLButtonElement>('#back')!
const next = form.querySelector<HTMLButtonElement>('[type=submit]')!
const error = form.querySelector<HTMLElement>('[role=alert]')!
const none = form.querySelector<HTMLElement>('#none')!
const unpriced = form.querySelector<HTMLElement>('#unpriced')!
const start = () => document.dispatchEvent(new Event('quiz_start'))
document.querySelector('.quiz-start')!.addEventListener('click', start)
questions[0]!.addEventListener('change', start)
let step = 0
let result: string | undefined
function render(focus = true) {
  const done = step === questions.length
  result = done ? recommend(candidates, answers(), travel.checked) : undefined
  questions.forEach((q, i) => {
    q.disabled = i !== step
    q.parentElement!.hidden = q.disabled
  })
  const duplicate = questions[1]!.querySelector<HTMLOptionElement>('option[hidden]')
  if (duplicate) duplicate.hidden = false
  const option = Array.from(questions[1]!.options).find((o) => o.value === questions[0]!.value)
  if (option && option.value) {
    option.hidden = true
    if (option.selected) questions[1]!.value = ''
  }
  email.disabled = !result
  email.parentElement!.hidden = !result
  none.hidden = !done || !!result
  unpriced.hidden = candidates.find((p) => p.id === result)?.priced !== false
  back.hidden = !step
  next.hidden = !none.hidden
  next.textContent = done ? 'Open my panel →' : step === 4 ? 'Find my match →' : 'Next →'
  error.textContent = ''
  form.querySelector('#progress')!.textContent = done
    ? '5 of 5 complete'
    : 'Question ' + (step + 1) + ' of 5'
  if (focus) {
    box.scrollIntoView({ block: 'start' })
    ;(questions[step] ?? (result ? email : none)).focus({ preventScroll: true })
  }
}
back.onclick = () => {
  if (step && !back.disabled) {
    step--
    render()
  }
}
form.onsubmit = async (event) => {
  event.preventDefault()
  if (next.disabled) return
  if (step < 5) {
    step++
    if (step === 5) document.dispatchEvent(new Event('quiz_complete'))
    render()
    return
  }
  if (!result) return
  const target = box.querySelector<HTMLAnchorElement>('[data-result="' + result + '"]')!
  back.disabled = next.disabled = email.disabled = true
  next.textContent = 'Opening…'
  error.textContent = ''
  try {
    const response = await fetch('/api/quiz-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value.trim() }),
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(10000),
    })
    if (response.status === 400) {
      error.textContent = 'Check the address, including the domain ending.'
      return
    }
    if (response.status !== 204) throw Error()
    document.dispatchEvent(new Event('email_submit'))
    email.value = ''
    location.assign(target.href)
  } catch {
    error.textContent = 'We couldn’t confirm your email. Try again or browse all panels below.'
  } finally {
    back.disabled = next.disabled = email.disabled = false
    next.textContent = 'Open my panel →'
  }
}
render(false)
