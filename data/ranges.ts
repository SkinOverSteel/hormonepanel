import { z } from 'zod'
import { MARKERS } from './glossary'

export const markerSchema = z
  .strictObject({
    id: z.string().min(1),
    name: z.string().min(1),
    unit: z.string().min(1).nullable(),
    refLow: z.number().nullable(),
    refHigh: z.number().nullable(),
    optimalLow: z.number().optional(),
    optimalHigh: z.number().optional(),
    source: z
      .object({
        label: z.string().min(1),
        url: z.url({ protocol: /^https$/ }),
        population: z.string().min(1),
      })
      .nullable(),
  })
  .refine((m) => {
    if (m.refLow === null || m.refHigh === null)
      return m.refLow === m.refHigh && m.optimalLow === undefined && m.optimalHigh === undefined
    return (
      m.source &&
      m.unit &&
      m.refLow < m.refHigh &&
      ((m.optimalLow === undefined && m.optimalHigh === undefined) ||
        (m.optimalLow !== undefined && m.optimalHigh !== undefined && m.optimalLow < m.optimalHigh))
    )
  }, 'Intervals require ordered bounds, a unit and a source with population')
export type Marker = z.infer<typeof markerSchema>

// TODO: Source lab- and population-specific intervals. The old glossary's
// illustrative typicalRange strings are deliberately excluded.
const intervals: Record<
  string,
  Pick<Marker, 'refLow' | 'refHigh' | 'source' | 'optimalLow' | 'optimalHigh'>
> = {}
export const ranges = MARKERS.map(({ id, name, units }) =>
  markerSchema.parse({
    id,
    name,
    unit: units ?? null,
    refLow: null,
    refHigh: null,
    source: null,
    ...intervals[id],
  }),
)

export function getMarker(id: string) {
  const item = ranges.find((m) => m.id === id)
  if (!item) throw Error('Unknown marker ' + id)
  return item
}
