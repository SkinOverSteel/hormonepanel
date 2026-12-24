import { Page, PageHeader } from '../components/ui'
import { GradeBadge } from '../components/GradeBadge'
import { GRADE_META, type EvidenceGrade } from '../data/types'
import { useSeo } from '../lib/seo'

const GRADES: EvidenceGrade[] = ['A', 'B', 'C', 'D']

const FAQ = [
  {
    '@type': 'Question',
    name: 'How does hormonepanel grade evidence from A to D?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Grade A reflects consistent clinical-guideline agreement; Grade B reflects moderate evidence with caveats; Grade C reflects limited or indirect evidence; Grade D marks commonly promoted claims with weak support.',
    },
  },
  {
    '@type': 'Question',
    name: 'Do affiliate fees affect directory rankings?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'No. Affiliate status contributes zero points to the transparency score. Rankings are based strictly on verifiable criteria such as CLIA accreditation, upfront pricing, and disclosed markers.',
    },
  },
  {
    '@type': 'Question',
    name: 'Why does assay method matter for hormone tests?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'Standard immunoassays can be less accurate at low or female hormone concentrations, and direct/analog free testosterone is unreliable compared with calculated free T or equilibrium dialysis.',
    },
  },
]

export function Methodology() {
  useSeo({
    title: 'Methodology & standards',
    description:
      'How hormonepanel decides what to tell you: evidence grading rubric, comparison rules, transparency ranking, and affiliate policy.',
    path: '/methodology',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ,
    },
  })
  return (
    <Page className="max-w-none">
      <div className="mx-auto max-w-reading">
        <PageHeader
          eyebrow="Methodology & standards"
          title="How this site decides what to tell you"
          lead="The whole value of hormonepanel is that you can check our incentives and our reasoning. This page lays out the evidence grading, the comparison rules, the ranking criteria, the update cadence, and the affiliate policy."
        />

        <section className="prose-reading">
          <h2 id="grading">Evidence grading</h2>
          <p>
            Every substantive claim and every marker carries a grade. Grades describe how
            well-supported something is for a typical person — not how strongly it is marketed. They are
            deliberately coarse, because false precision would itself be misleading.
          </p>
          <div className="not-prose my-6 space-y-3">
            {GRADES.map((g) => (
              <div key={g} className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4">
                <GradeBadge grade={g} size="md" />
                <div>
                  <p className="font-serif font-semibold text-ink">{GRADE_META[g].label}</p>
                  <p className="text-sm text-ink-soft">{GRADE_META[g].blurb}</p>
                </div>
              </div>
            ))}
          </div>
          <p>
            A grade is a starting point for your own judgment, not a substitute for a clinician who
            knows your history. When evidence is genuinely mixed, we say so rather than rounding up.
          </p>

          <h2 id="completeness">Core vs. supporting markers</h2>
          <p>
            The panel completeness checker labels each marker as <strong>core</strong> or{' '}
            <strong>supporting</strong> for a given concern:
          </p>
          <ul>
            <li>
              <strong>Core</strong> — a panel aimed at this concern really should include it to answer
              the basic question (for example, SHBG and albumin alongside testosterone, so free T can be
              calculated).
            </li>
            <li>
              <strong>Supporting</strong> — reasonable and sometimes important additions, but
              context-dependent rather than mandatory.
            </li>
          </ul>
          <p>
            Markers outside both lists are flagged as "extra" — not wrong, but worth noticing when they
            pad a panel&apos;s marker count and price without addressing your concern. The checker never
            scores a specific product as good or bad; it only maps coverage.
          </p>

          <h2 id="assay" className="scroll-mt-24">Assay quality</h2>
          <p>
            Two panels can list the same marker and measure it with very different methods — and the
            method decides whether a borderline result is trustworthy. We surface this separately from
            price and ranking, using only what each seller discloses:
          </p>
          <ul>
            <li>
              <strong>Reference-grade</strong> — uses a reference method where it matters: total
              testosterone by LC-MS, free testosterone by equilibrium dialysis, or sensitive estradiol
              by LC-MS/MS.
            </li>
            <li>
              <strong>Mixed</strong> — combines a reference method with a weaker one.
            </li>
            <li>
              <strong>Standard</strong> — discloses methods, but they are standard immunoassays (or a
              calculated free T, which is appropriate when SHBG and albumin are included).
            </li>
            <li>
              <strong>Methods not disclosed</strong> — the most common case. The seller doesn&apos;t
              say how it measures, so you can&apos;t know. We show that silence rather than assume.
            </li>
          </ul>
          <p>
            The assay signal is <strong>informational only</strong> — it never changes the directory
            order. It exists so a reader can ask the one question sellers rarely volunteer: how is this
            actually measured?
          </p>

          <h2 id="comparison">Comparison tables</h2>
          <p>
            Comparison data is drawn from what each seller publishes on their own product page: markers
            listed, collection method, price, turnaround, physician review, and HSA/FSA language. We
            record a <em>last verified</em> date on every row and re-check on a schedule (below). Where a
            seller is vague — for example, whether a "free testosterone" is calculated or the less
            reliable direct assay — we say so rather than guess.
          </p>

          <h2 id="ranking">Ranking criteria (the "Find" directory)</h2>
          <p>
            The directory is ordered by a transparency score built only from things a buyer can verify
            independently. Each criterion is worth one point, for a maximum of 5. The listing shows
            both met and unmet checks.
          </p>
          <ul>
            <li>Runs in a CLIA-certified lab</li>
            <li>Regular price and required testing fees confirmed</li>
            <li>Marker list disclosed in detail</li>
            <li>Stated HSA/FSA eligibility</li>
            <li>Physician review included</li>
          </ul>
          <p>
            When two options have the same score, they are ordered alphabetically by seller, then by
            panel name.
          </p>
          <p>
            <strong>Affiliate payout contributes nothing to the ranking.</strong> A seller we earn
            nothing from can rank above one that pays us, and that is by design. Affiliate status is
            labeled on every entry so you can weigh it yourself.
          </p>

          <h2 id="updates" className="scroll-mt-24">Update cadence</h2>
          <ul>
            <li>
              <strong>Prices &amp; panel contents:</strong> re-verified on a rolling schedule and
              date-stamped per row. If a listing is stale, the date tells you.
            </li>
            <li>
              <strong>Articles:</strong> carry an "updated" date and are revised when guidance or
              consensus shifts.
            </li>
            <li>
              <strong>Corrections:</strong> we fix errors openly rather than quietly. If something here
              is wrong, that is a bug we want to hear about.
            </li>
          </ul>

          <h2 id="affiliate" className="scroll-mt-24">Affiliate policy</h2>
          <p>
            A link labeled “Affiliate link” can earn hormonepanel a referral fee when a reader makes a purchase.
          </p>
          <ul>
            <li>We sell no tests, kits, or supplements of our own.</li>
            <li>Every affiliate link is labeled as such, at the link.</li>
            <li>Rankings and recommendations use the published criteria above — never payout.</li>
            <li>An affiliate relationship never changes the price you pay.</li>
            <li>
              We include non-affiliate options when they are relevant, including ones we earn nothing
              from.
            </li>
          </ul>

          <h2 id="not">What this site is not</h2>
          <ul>
            <li>Not a seller of its own tests or supplements.</li>
            <li>Not a coupon or deal site dressed up as education.</li>
            <li>Not a source of medical advice or diagnosis.</li>
            <li>Not a ranking of providers by commission.</li>
          </ul>
          <p>
            If any page here drifts from these standards, it is a failure to fix — not a new policy.
          </p>
        </section>

        <section className="mt-10" aria-labelledby="methodology-faq">
          <h2 id="methodology-faq" className="mb-4 text-2xl font-semibold text-ink">Frequently asked questions</h2>
          <div className="space-y-3">
            {FAQ.map(({ name, acceptedAnswer }) => (
              <details key={name} className="rounded-2xl border border-line bg-card px-4">
                <summary className="min-h-11 cursor-pointer py-3 font-semibold text-brand-dark">{name}</summary>
                <p className="pb-4 text-sm leading-relaxed text-ink-soft">{acceptedAnswer.text}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </Page>
  )
}
