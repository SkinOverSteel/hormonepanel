import { Link } from 'react-router-dom'

/** Affiliate disclosure, shown anywhere an outbound paid link can appear. */
export function AffiliateDisclosure({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="text-xs text-ink-muted">
        Some outbound links may be affiliate links. We disclose every one and never rank by payout.{' '}
        <Link to="/methodology#affiliate" className="underline hover:text-brand-dark">
          How this works
        </Link>
      </p>
    )
  }
  return (
    <div className="rounded-lg border border-line bg-surface p-4 text-sm text-ink-soft">
      <p className="mb-1 font-medium text-ink">Affiliate disclosure</p>
      <p>
        Some links to testing services are affiliate links: if you buy after clicking, we may earn a
        referral fee at no extra cost to you. It never changes a price, a ranking, or what we write.
        Rankings are based on published transparency and accreditation criteria only.{' '}
        <Link to="/methodology#affiliate" className="underline hover:text-brand-dark">
          Read the full policy
        </Link>
        .
      </p>
    </div>
  )
}

/** Medical disclaimer. Appears site-wide in the footer and on tools/articles. */
export function MedicalDisclaimer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="text-xs text-ink-muted">
        Educational information, not medical advice. Hormone results do not diagnose a condition.
        Discuss them with a licensed clinician.
      </p>
    )
  }
  return (
    <div className="rounded-lg border border-clay-light bg-clay-wash p-4 text-sm text-clay-dark">
      <p className="mb-1 font-medium">Not medical advice</p>
      <p>
        hormonepanel is an educational resource. Nothing here diagnoses, treats, or recommends
        treatment for any condition, and a lab result alone cannot tell you whether you are healthy.
        "Full" and "comprehensive" are marketing terms, not clinical standards. Always discuss your
        results and decisions with a licensed clinician who knows your history.
      </p>
    </div>
  )
}
