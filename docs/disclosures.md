# Disclosures and saved-data validation

## Single source of wording

All user-facing money and value wording lives in one exported `disclosures` constant in `packages/domain`. The mobile app renders those strings and the tests assert on them, so the shipped copy and the checked copy cannot drift apart. The constant covers:

- the plan-preview statement (local preview only, no purchase or payment),
- the no-cash-value statement (FitCoins and challenge points cannot be staked, wagered, used for coupons, transferred, redeemed or cashed out),
- the fair-play card (manual self-reported activity, simulated rivals, virtual points),
- the short points-value line shown in challenge scoring,
- the notice shown after choosing a preview plan.

Where it appears in the app:

- The Membership card shows the plan-preview and no-cash-value text.
- Plan rows describe FitCoins as cosmetic-only per month.
- The Home fair-play card renders in both the empty and non-empty states.
- The challenge-detail scoring line includes the points-value text.
- Choosing a plan shows a short, polite live-region notice (not a blocking dialog), and only after the save succeeds.

Do not copy the prototype's "pending legal review" sentence into the app. Do not introduce wording that suggests an offer, billing, wagering, or redemption; a blocklist test guards this.

## Saved-state validation

`parseSavedState` is the single validator for persisted state. Storage load passes the parsed JSON through it. It accepts only a version-1 record whose activities, challenges and friends are arrays, returns the same object unchanged on success, and throws otherwise. Older records without a challenge creation date remain valid; the monthly quota falls back to the start date. The AsyncStorage key and State shape are unchanged, so existing user data keeps loading. Changing the shape requires a version bump and migration.

## Tests

- Domain tests check every required phrase, the offer-term blocklist, and a version-1 fixture (custom friend, challenge without creation date, two activities), plus rejection of wrong version, null, and missing or non-array fields.
- A mobile test reads the app source as text to confirm the disclosures are wired into the UI.
- Both are part of the root `npm test`.

## Parity backlog

`docs/parity-gap-analysis.md` ranks the remaining gaps between the Android app and the prototype. The top-ranked item (disclosures and validation) is done; the next items are tracked as open work.
