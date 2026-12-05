import { useState } from 'react'

export function GuideCitation({ url, citation }: { url: string; citation: string }) {
  const [status, setStatus] = useState('')

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(`${label} copied.`)
    } catch {
      setStatus('Clipboard unavailable. You can select and copy the text below.')
    }
  }

  return (
    <details className="mt-5 rounded-2xl border border-line bg-card px-4 py-3">
      <summary className="cursor-pointer font-medium text-brand-dark">Cite or share this guide</summary>
      <div className="mt-3">
        <p className="wrap-break-word text-sm text-ink-soft">{citation}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => copy(url, 'Link')}
            className="min-h-10 rounded-md border border-line px-3 text-sm font-medium text-brand-dark hover:bg-brand-wash">
            Copy guide link
          </button>
          <button type="button" onClick={() => copy(citation, 'Citation')}
            className="min-h-10 rounded-md border border-line px-3 text-sm font-medium text-brand-dark hover:bg-brand-wash">
            Copy citation
          </button>
        </div>
        <p role="status" className="mt-2 text-sm text-ink-muted">{status}</p>
      </div>
    </details>
  )
}
