# CloudCrane RivalFit reference

Product reference: [RivalFit CloudCrane prototype](https://rivalfit-zanv0767wx.cloudcrane.ai/), version 10 (reviewed 2026-12-12).

Use the prototype as the product and interaction reference for the Android beta. Preserve the behavior below unless an issue explicitly changes it.

## Screens and journeys

- **Home:** today's steps, current streak, and active challenges.
- **Compete:** create a solo challenge or challenge with a simulated demo rival; inspect standings and challenge progress.
- **Activity:** add and remove activity entries and review history.
- **Friends:** add and view clearly labeled demo rivals. These are not connected accounts.
- **Profile:** seven-day activity trends, goal completion, achievements, and Free/Plus/Elite plan previews.

## Scoring and data rules

- Activity is self-reported. Rival activity is simulated. Do not claim wearable verification or live social connections.
- Steps are cumulative daily readings; the largest reading for a user and day counts. Running distance and workout sessions sum for that day.
- A participant can earn at most one virtual point on a challenge day by meeting that day's target. Ties share rank.
- Challenge quotas count the creation month, with start date as a compatibility fallback for older records.
- Preserve existing profile, friend, challenge, and activity data when migrating saved records. Insights derive from local activity and scores.
- The app is offline-first and stores personal beta data on the device. Existing CloudCrane browser storage is not imported.

## Plans, points, and visual direction

- Plan selection is only a local preview. There is no billing or subscription entitlement.
- FitCoins and challenge points are demonstrations with no cash value. No wagering, coupons, transfers, redemption, or cash-out.
- Keep the compact, dark-first athletic layout, bottom navigation, and electric-lime accents (prototype base `#0b1015`, card `#172026`, accent `#c8fc65`).
- Maintain readable contrast, visible labels for simulated data, and clear empty states.
