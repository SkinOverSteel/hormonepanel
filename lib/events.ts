export const events = [
  'page_view',
  'decision_impression',
  'cta_click',
  'quiz_start',
  'quiz_complete',
  'email_submit',
  'outbound_click',
] as const
export type Metric = (typeof events)[number]
