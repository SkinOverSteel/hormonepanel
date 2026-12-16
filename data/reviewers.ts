import { z } from 'zod'

export const reviewerSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1),
  credentials: z.string().trim().min(1),
})
export type Reviewer = z.infer<typeof reviewerSchema>
// TODO: Add the actual clinical reviewer and verified credentials.
export const reviewers = z.array(reviewerSchema).parse([])
