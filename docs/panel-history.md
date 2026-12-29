# Comparison and marker atlas

The Vite site serves /compare, /markers and 15 marker pages. The reviewed export remains staged separately. Retain the marker routes and the Vite assets during a staged switch. Test incoming comparison URLs against the active comparison page before switching /compare to the Next version. That static directory does not implement the four-panel workspace.

## Recording a price check

1. Inspect the exact product, location restrictions, selected variant, regular price, collection fee and provider charge. Keep the seller link in data/listings.ts. Keep the existing ID only when it is the same product. Use a new ID for a replacement.
2. Confirm the fee independently. An unverified fee has a null amount and date. A confirmed zero needs a dated note that identifies the evidence for inclusion. Do not backfill old fees from current policies.
3. Update the listing and append a row to data/priceHistory.ts. The price date and fee date can differ. An unchanged list price at a later verification is a valid observation. The chart displays discrete checks. It makes no assumption about prices between checks.
4. Review availability in data/availability.ts and method details in data/listings.ts. Mark a discontinuation only after checking seller evidence. HTTP errors or a missing phrase alone cannot establish that a product was withdrawn.
5. Run pnpm check:drift --strict, inspect flagged records and run pnpm test. The scanner uses exact variant checks where available and screening signals elsewhere. A text match can refer to another product. Never advance dates automatically.

The November baseline uses eight identical product IDs and seller URLs with numeric prices from PR #14. Prior unknown list prices are omitted. The December catalog includes one additional staged Ulta listing outside the 15 public panels.

## Checking the experience

Use a narrow screen, select four products and scroll within the comparison table. Verify that a marker in two of four columns is neither unique nor shared by all. Copy the selection and confirm only panel IDs and the comparison anchor remain. Try Hawaii with travel disabled, then enabled. Labcorp collection restrictions permit travel while Quest residence exclusions remain in force.

The atlas links to seller records via the comparison cards. A glossary entry without an atlas profile keeps its original guide fragment. Before release, check the educational text and sources, and run the usual readiness and rollback checks. No publication approvals are recorded here.
