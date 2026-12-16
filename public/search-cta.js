// The home discovery CTA searches its rendered links locally. Never send the query.
{
  const form = document.querySelector('#lookup')
  const input = form.querySelector('input')
  const list = form.querySelector('#matches')
  const template = list.querySelector('template')
  let links
  function showResults() {
    if (!links) {
      // Keep the local index inert until the first query.
      template.replaceWith(template.content)
      links = list.querySelectorAll('a')
    }
    const terms = input.value.trim().toLowerCase().split(/\s+/)
    let count = 0
    for (const link of links) {
      const text = (link.textContent + ' ' + link.dataset.terms).toLowerCase()
      link.hidden = !terms.every((term) => text.includes(term))
      if (!link.hidden) count++
    }
    list.querySelector('p').textContent = count
      ? count + (count === 1 ? ' match' : ' matches')
      : 'No matches. Try a marker like TSH or browse the panels below.'
    list.hidden = false
  }
  input.addEventListener('input', showResults)
  input.addEventListener('focus', () => {
    if (input.value) showResults()
  })
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    showResults()
    list.querySelector('a:not([hidden])')?.focus()
  })
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      input.focus()
      list.hidden = true
    }
    if (event.key === 'ArrowDown' && event.target === input) {
      event.preventDefault()
      showResults()
      list.querySelector('a:not([hidden])')?.focus()
    }
  })
  document.addEventListener('click', (event) => {
    if (!form.contains(event.target) || event.target.closest('a')) list.hidden = true
  })
  form.addEventListener('focusout', (event) => {
    if (!form.contains(event.relatedTarget)) list.hidden = true
  })
}
