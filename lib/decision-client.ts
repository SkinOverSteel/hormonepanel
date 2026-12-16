import type { Metric } from './events'

// One rolling timestamp, no session identifiers, form values or page URLs.
const activity = 'hp:activity'
function record(event: Metric) {
  if (
    navigator.doNotTrack === '1' ||
    ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
  )
    return
  let start: boolean
  try {
    const now = Date.now()
    start = event === 'page_view' && now - Number(localStorage.getItem(activity)) >= 1800000
    localStorage.setItem(activity, String(now))
  } catch {
    start = event === 'page_view'
  }
  void fetch('/api/events', {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, start }),
  }).catch(() => {})
}
const decision = document.querySelector<HTMLElement>('#decision')
if (decision) {
  record('page_view')
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      record('decision_impression')
      observer.disconnect()
    }
  })
  observer.observe(decision)
  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a') : null
    if (!a) return
    if (a.matches('.button,.secondary,[data-offer]')) record('cta_click')
    if (a.hasAttribute('data-offer')) record('outbound_click')
  })
  for (const event of ['quiz_start', 'quiz_complete', 'email_submit'] as const)
    document.addEventListener(event, () => record(event), { once: true })
  const bar = document.createElement('aside')
  bar.className = 'sticky-action'
  bar.hidden = true
  bar.setAttribute('aria-label', 'Quick action')
  const close = document.createElement('button')
  close.type = 'button'
  close.textContent = '×'
  close.setAttribute('aria-label', 'Dismiss quick action')
  const mobile = matchMedia('(max-width: 740px)')
  let dismissed = false
  function update() {
    const height = document.documentElement.scrollHeight - innerHeight
    const source = Array.from(decision!.querySelectorAll<HTMLAnchorElement>('a.button')).find(
      (a) => a.getClientRects().length,
    )
    const show = mobile.matches && !dismissed && height > 0 && scrollY >= height * 0.4 && source
    if (!show) {
      bar.hidden = true
      return
    }
    if (bar.querySelector('a')?.href !== source.href) {
      const link = source.cloneNode(true) as HTMLAnchorElement
      const note = document.createElement('small')
      note.textContent = source.rel.includes('sponsored')
        ? 'Paid link'
        : source.hasAttribute('data-offer')
          ? 'Unpaid link'
          : ''
      const badge = source.parentElement?.parentElement?.querySelector('.availability')
      if (badge && source.hasAttribute('data-offer')) {
        note.append(document.createElement('br'), badge.cloneNode(true))
      }
      bar.replaceChildren(note, link, close)
    }
    bar.hidden = false
  }
  close.onclick = () => {
    dismissed = true
    bar.remove()
  }
  document.body.append(bar)
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  window.addEventListener('pageshow', update)
  document.addEventListener('change', () => requestAnimationFrame(update))
  new ResizeObserver(update).observe(document.querySelector('main')!)
  update()
}
