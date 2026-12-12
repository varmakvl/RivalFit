# RivalFit Android beta vs CloudCrane v10: parity gap analysis

Bead: RivalFit-esv.1. Reviewed 2026-12-12.

- **Rule set:** [docs/cloudcrane-reference.md](cloudcrane-reference.md). Where the prototype and the reference disagree, the reference wins.
- **Prototype:** <https://rivalfit-zanv0767wx.cloudcrane.ai/> (v10). Read from the served HTML: the inline `<style>` and the app `<script>` (`home`, `compete`, `detail`, `activity`, `friends`, `profile`, `membership`, `insights`, `sheet`, `render`).
- **Android beta:** `apps/mobile/App.tsx` (`RivalFit`, `challengeCard`), `apps/mobile/src/Editor.tsx` (`Editor`), `apps/mobile/src/Insights.tsx` (`Insights`), `apps/mobile/src/storage.ts` (`load`, `commit`), `apps/mobile/src/ui.tsx` (`colors`, `ui`) and `packages/domain/src/index.ts`.

Severity scale:

- **P1:** compliance or trust (money, verification or connection claims), or a broken journey.
- **P2:** visible parity. A user comparing the two apps would notice it.
- **P3:** polish.

Gap ids (for example H-1) are used in the ranked table at the end.

## Planner pre-read items (a)-(e)

| Item | Verdict | Evidence |
|---|---|---|
| (a) No-cash-value disclosure, fair-play note and no-payment plan note are missing | **Confirmed** | Prototype `membership()`: "Compare plan limits. No subscription purchase or payment is made." and "FitCoins have no cash value. They cannot be staked for coupons, transferred, redeemed or cashed out." Prototype `home()`: "Fair play, real progress" / "Manual activity only. Demo rivals, virtual points, no real money." Android `App.tsx` `RivalFit`, Profile branch: only "Demo prices and allowances. FitCoins are cosmetic only." Android has no fair-play card and no no-payment line. See P-1, P-2 and H-1. |
| (b) Eyebrow labels and empty-state headings are missing | **Confirmed** | Prototype eyebrows: `compete()` YOUR ARENA, `activity()` YOUR EFFORT, `friends()` YOUR CREW, `profile()` YOUR JOURNEY, `detail()` CHALLENGE DETAILS, and `home()` "SHOW UP. EVERY DAY." Android titles have no eyebrows. Empty-state headings: Home "Your arena awaits" (Android has no heading), Compete "No battles yet" (Android "No challenges yet"), Activity "Nothing logged yet" as a heading with a Log button (Android shows muted text "Nothing logged yet." with no button). See H-3, C-3, C-4, A-3, A-4, F-3 and PR-4. |
| (c) Save confirmations are missing | **Confirmed** | Prototype `notify()` toasts: "Saved on this phone" after every editor submit, "Activity removed" after delete, and "Preview plan selected — no payment" after a plan tap. Android `save` / `quickSave` in `App.tsx` and `Editor.save` close the modal or re-render silently. Android shows only error alerts. See X-1. |
| (d) Prototype migrates schemaVersion 1 and keeps a backup; Android throws on any version other than 1 | **Confirmed, low current impact** | Prototype start-up: when `schemaVersion===1` it copies the raw record to `rivalfit-v1-backup` and migrates to v2 (`rules`, `participantIds`, `participants`, `dailyScores`). Android `storage.ts` `load()` throws "Saved data could not be opened." unless `version === 1` and the three arrays are present. Android has only ever written version 1, so nothing breaks today. The gap matters only when the `State` shape next changes. Android must not import CloudCrane browser storage (reference). See D-1. |
| (e) Navigation sits under the header, not at the bottom | **Confirmed** | Prototype CSS: `.tabs{position:fixed;bottom:0;…padding:…env(safe-area-inset-bottom)}`, with an icon and a label per tab. Android `App.tsx` `RivalFit` renders the tab `View` straight after the header row and before the `ScrollView`, so the tabs sit at the top and have text labels only. The reference says "bottom navigation". See V-1. |

The planner also noted that these already match: scoring rules, colors, five tabs, demo-rival manual simulated logging and the longest-streak stat. **Confirmed.** See the scoring/data and visual sections below.

## Home

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| H-1 | "Fair play, real progress" card: "Manual activity only. Demo rivals, virtual points, no real money." | Missing. `App.tsx` · `RivalFit`, `tab === 'Home'` branch. | P1 |
| H-2 | Eyebrow "SHOW UP. EVERY DAY." above the headline. The hero says "Consistency is your superpower." | No eyebrow and no hero subtitle. Same branch. | P3 |
| H-3 | Empty state: heading "Your arena awaits", "Create a step, run or workout challenge.", **Start a challenge** button. | Card with muted "Start a step, run or workout challenge." and a **Start a challenge** button, but no heading. Same branch. | P2 |
| H-4 | Hero card uses the accent as its background. The stat cards have icons (target, flame). | Hero is dark green `ui.hero` (`#162f1a`). The stat cards have no icons. `ui.tsx` · `ui.hero`. | P3 |

Already matching: the headline "Make progress. Beat your yesterday.", "TODAY’S STEPS · SELF-REPORTED", the Log activity button, the Active challenges and Longest streak stats, and "Your challenges" with See all.

## Compete (list, challenge detail, leaderboard)

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| C-1 | Detail "Fair scoring" card: "Demo friends have simulated activity only; there is no real device verification. … Virtual commitment points have no monetary value." | One muted line: "One virtual point for each day you meet the target. Tied scores share a rank." It does not say that points have no cash value or that nothing is device-verified. `App.tsx` · `RivalFit`, `current` branch. | P1 |
| C-2 | Eyebrow "CHALLENGE DETAILS" on the detail screen. Score label "YOUR SCORE". | Neither. Same branch. | P2 |
| C-3 | List eyebrow "YOUR ARENA" and the subtitle "Win with consistency, not exhaustion." | Neither. `tab === 'Compete'` branch. | P2 |
| C-4 | Empty state "No battles yet" / "Create your first fitness challenge." with a **Start a challenge** button. | "No challenges yet" / "Choose a goal and challenge yourself or a demo rival." with no button in the card. The **New challenge** button is in the header row. Same branch. | P2 |
| C-5 | Challenge card shows the percentage next to "x/y successful days". | No percentage. `App.tsx` · `challengeCard`. | P3 |
| C-6 | Leaderboard labels rivals "Demo only". Avatars with initials. Rank shown as `i+1`, so tied players get different numbers. | Labels rivals "Simulated". No avatars. Tied players share a rank (`leaderboard` in `packages/domain/src/index.ts`). **Android follows the reference ("Ties share rank") and the prototype does not. Keep Android as is.** | — (no change) |

Already matching: Back to challenges, the "N / D" score with a progress bar and Log activity, the creation-month quota line (Android: "Free preview · n of 3 challenges created this month"), and "(you)" on the leaderboard.

## Activity

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| A-1 | Rules copy ends "Nothing is wearable verified." | The rules copy is there but has no verification disclaimer. The "Self-reported" and "(simulated)" row labels partly cover it. `App.tsx` · `RivalFit`, `tab === 'Activity'` branch. | P1 |
| A-2 | Delete has no confirmation dialog. It shows an "Activity removed" toast. | A confirmation alert ("Remove this activity?"), then a silent removal. Keep the alert, because it is safer. Only the post-action confirmation is missing (X-1). | P3 |
| A-3 | Eyebrow "YOUR EFFORT". Shows "N entries" next to Activity log. | Neither. Same branch. | P2 (eyebrow), P3 (count) |
| A-4 | Empty state: heading "Nothing logged yet", "Start with today’s activity.", **Log activity** button. | Muted "Nothing logged yet." with no button. Same branch. | P2 |

## Friends

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| F-1 | "Local simulated friends; not connected accounts." Each row says "Demo rival · no verified data". | "Use simulated rivals to try challenges and leaderboards." Each row is labelled DEMO RIVAL, but nothing says these are not connected accounts, which the reference requires explicitly. `App.tsx` · `RivalFit`, `tab === 'Friends'` branch. | P1 |
| F-2 | Initial-letter avatars. Rows are grouped in one card. | One card per friend, without avatars. Same branch. | P3 |
| F-3 | Eyebrow "YOUR CREW". | Missing. Same branch. | P2 |

## Profile

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| P-1 | Membership: "Demo only" pill and "Compare plan limits. No subscription purchase or payment is made." | "Demo prices and allowances." There is no no-payment statement. `App.tsx` · `RivalFit`, `tab === 'Profile'` branch, Membership preview card. | P1 |
| P-2 | "FitCoins have no cash value. They cannot be staked for coupons, transferred, redeemed or cashed out." Plan rows say "cosmetic-only FitCoins/month". | "FitCoins are cosmetic only." Plan rows say "N FitCoins" (`plans` in `packages/domain/src/index.ts`, rendered in the same card). | P1 |
| P-3 | "Saved on this phone" card: "Offline-first storage … Existing challenge and activity records preserved. No real payments or live friends." | One muted line: "Saved on this phone" (or "Saved to the local beta server" when `connected` in `storage.ts`). There is no "no real payments or live friends" statement. | P2 (H-1 and P-1/P-2 cover the trust content) |
| P-4 | Eyebrow "YOUR JOURNEY". Avatar and "Local athlete". Challenges and Activity logs shown as stat tiles. | No eyebrow or avatar. The counts are one muted line. Same branch. | P2 (eyebrow), P3 (tiles/avatar) |
| P-5 | Insights: weekday-initial bar labels, two stats (Goal completion %, Successful challenge-days), achievements labelled "Unlocked"/"Locked" with icons. | Day-of-month labels, one stat with a caption, achievements labelled "Earned"/"Locked". `Insights.tsx` · `Insights`. | P3 |
| P-6 | Plan tap shows "Preview plan selected — no payment". | Silent. `App.tsx` · `quickSave({ kind: 'plan' })`. Covered by X-1. | P2 |

The prototype also says "Winner coupons and live billing are disabled pending legal review." **Do not copy that sentence.** It suggests coupons or billing might arrive later, which the reference forbids (no billing, no coupons).

## Editors (create, log, friend, profile)

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| E-1 | Create editor note: "No money · All activity self-reported". | Missing. `Editor.tsx` · `Editor`, `kind === 'create'`. | P1 (folded into row 2 below) |
| E-2 | The log editor labels its options "My activity (self-reported)" and "<name> (simulated)". | "Me · self-reported" and "<name> · demo". Same component. | P3 |
| E-3 | Friend editor title "New demo friend". | "Add demo friend" (`titles` in `Editor.tsx`). | P3 |
| E-4 | Native date pickers (`type="date"`, max today) and a goal select whose labels include units. | Free-text YYYY-MM-DD and chip choices. Validation is equivalent (`validDay`, `apply` in the domain). | P3 |
| X-1 | Success toasts: "Saved on this phone" (any editor), "Activity removed", "Preview plan selected — no payment". | No success feedback. `App.tsx` · `save`, `quickSave`. `Editor.tsx` · `save` calls `onClose()`. | P2 |

## Scoring and data rules

| Rule (reference) | Android (file · symbol) | Status |
|---|---|---|
| Steps: the largest reading per user and day counts | `amount` uses `Math.max` for steps (`packages/domain/src/index.ts`). Tested in `scoring.test.ts`. | Match |
| Running distance and workout sessions sum per day | `amount` sums other metrics. Tested. | Match |
| At most one virtual point per challenge day | `score` adds one point per qualifying day. Tested. | Match |
| Ties share rank | `leaderboard` ranks by the first index with equal points. Tested. The prototype detail screen does **not** do this (C-6). | Match (Android is correct) |
| Quota counts the creation month, with startDate fallback | `monthlyUsed` uses `createdAt ?? startDate`. `apply('create')` sets `createdAt`. Tested. | Match |
| Simulated rivals, manual logging | `apply('log')` accepts any known friend id. The Activity list labels "(simulated)". | Match |
| Preserve data when migrating; no CloudCrane storage import | `storage.ts` · `load`: version-1 only, with no migration path (D-1). Android uses its own key `rivalfit-native-v1` and does not read `rivalfit-v1` (correct per the reference). | D-1 below |
| Offline-first, data on device | Local AsyncStorage by default. Optional `EXPO_PUBLIC_API_URL` beta server (`storage.ts` · `request`). This is an existing beta option, not a parity item, so no change is recommended. | Match by default |

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| D-1 | Version-aware load: migrates v1 to v2 and keeps a one-time raw backup (`rivalfit-v1-backup`). | `storage.ts` · `load` checks `version === 1` inline and throws otherwise. There is no migration hook and no backup. Nothing is lost today: the App shows the error with Retry and never writes over the record. A future shape change would need a migration step. RivalFit-esv.2.1 already moves this check into a pure exported `parseSavedState` in `packages/domain`. That function is the natural place for a later `version` 1→2 migration. | P3 now (P1 as soon as `State` changes) |

## Visual direction

| Item | Prototype | Android (`apps/mobile/src/ui.tsx` · `colors`, `ui`) | Status |
|---|---|---|---|
| Background | `#0b1015` | `colors.bg = '#0b1015'` | Match |
| Card | `#172026` | `colors.card = '#172026'` | Match |
| Accent | `#c8fc65` | `colors.lime = '#c8fc65'` | Match |
| Text / muted / line | `#f3f8f4` / `#a4b4b4` / `#334247` | `#f2f6f2` / `#aebfb7` / `#304139` | Close enough (P3 at most) |
| Contrast | — | Muted on card 8.6:1, muted on bg 9.95:1, lime on card 13.8:1, dark-on-lime button 16:1, error `#ffac9e` on bg 10.6:1. Everything passes WCAG AA, and AAA for body text. | Match |
| Touch targets / inputs | 48px buttons, 16px inputs | `ui.button` minHeight 44, `ui.input` minHeight 48, tabs minHeight 52 | Match |
| Navigation | Fixed **bottom** tab bar, icon and label, safe-area padding | Tab row **under the header at the top**, text only. `App.tsx` · `RivalFit` (tab `View` before the `ScrollView`). | **V-1, P2** |
| Simulated-data labels | "Demo", "Simulated", "Self-reported" | "DEMO RIVAL", "(demo)", "Simulated", "Self-reported" | Match |

| Id | Prototype | Android (file · symbol) | Severity |
|---|---|---|---|
| V-1 | Bottom navigation, as the reference requires: "Keep the … bottom navigation". | Top tab row. `App.tsx` · `RivalFit`. Fix: render the tab `View` after the `ScrollView`, with a bottom safe-area inset. | P2 |
| V-2 | Header shows an avatar initial and a small version tag. | Header shows the display name as text. | P3 |

## Ranked gap table

Ranking order: P1 trust/compliance first, ordered by how directly the gap affects the reference's money and value rules. Then P2 items that change a visible journey. Then the remaining P2 copy, then P3. Nothing below recommends billing, wagering, coupons, redemption, cash-out, live social connections, wearable verification or importing CloudCrane storage.

| Rank | Gap ids | Improvement | Severity | Android location |
|---|---|---|---|---|
| **1** | P-1, P-2, H-1, C-1 (value sentence only), X-1 (plan toast only) | **Money and value disclosures.** No-payment plan note, no-cash-value FitCoins/points wording, the Home fair-play card, and a virtual-points-have-no-cash-value line on challenge detail. | P1 | `App.tsx` · `RivalFit` (Home, Profile and detail branches, plan `quickSave`). Optionally `packages/domain/src/index.ts` for shared copy. |
| 2 | A-1, F-1, C-1 (verification sentence), E-1 | Verification and connection disclosures: "Nothing is wearable verified", "not connected accounts", "no real device verification", and the create-editor note "No money · All activity self-reported". | P1 | `App.tsx` · `RivalFit` (Activity, Friends and detail branches). `Editor.tsx` · `Editor`. |
| 3 | V-1 | Move the tab bar to the bottom of the screen, with a safe-area inset. | P2 | `App.tsx` · `RivalFit` |
| 4 | X-1 (remaining), A-2 | Success confirmations: "Saved on this phone" after an editor save and "Activity removed" after a delete. Keep the existing remove-confirmation alert. | P2 | `App.tsx` · `save`, `quickSave`. `Editor.tsx` · `save`. |
| 5 | H-3, C-4, A-4 | Empty states with headings and actions: "Your arena awaits", "No battles yet", "Nothing logged yet", each with its start or log button. | P2 | `App.tsx` · `RivalFit` |
| 6 | C-2, C-3, A-3, F-3, P-4 | Eyebrow labels: YOUR ARENA, YOUR EFFORT, YOUR CREW, YOUR JOURNEY, CHALLENGE DETAILS (in `ui.label` style). | P2 | `App.tsx` · `RivalFit` |
| 7 | P-3 | Profile storage card wording ("Offline-first storage … No real payments or live friends"). | P2 | `App.tsx` · `RivalFit` (Profile) |
| 8 | D-1 | Version-aware `parseSavedState` with a migration hook and a pre-migration backup, to use when `State` next changes. The validator itself is already delivered by RivalFit-esv.2.1's testability refactor. | P3 | `storage.ts` · `load`. `packages/domain` |
| 9 | H-2, H-4, C-5, A-3 (count), F-2, P-4 (tiles), P-5, E-2, E-3, E-4, V-2 | Polish: subtitles, hero styling, card percentage, avatars, insight labels, editor wording, native pickers, header avatar. | P3 | Various (see sections) |
| — | C-6 | No change. Android's shared tie rank follows the reference, and the prototype deviates. | — | `packages/domain` · `leaderboard` |

### Row 1: why it comes first

The reference's hardest product rules are about money. Plan selection must be "only a local preview" with "no billing or subscription entitlement". FitCoins and challenge points must be "demonstrations with no cash value. No wagering, coupons, transfers, redemption, or cash-out." Android shows rupee prices (`₹149/mo`, `₹299/mo`) and FitCoin allowances. The only qualifier is "Demo prices and allowances. FitCoins are cosmetic only." That line does not say no payment is taken. It does not say coins and points have no cash value. It does not rule out staking, coupons, transfers, redemption or cash-out. A beta tester could reasonably read the plan buttons as a purchase flow or the points as redeemable. That is a trust and compliance risk, not a cosmetic difference. The fix is copy-only, local to `App.tsx`, and touches no saved data, network, dependency or permission. It is the cheapest P1 item and the one with the highest risk. Row 2 (the verification and connection wording) is also P1, but the existing "Self-reported", "Simulated" and "DEMO RIVAL" labels already partly cover it. The money wording has no partial cover.

### Row 1 acceptance criteria (for RivalFit-esv.2.1 / RivalFit-esv.2.2)

1. **Plan no-payment note.** The Profile "Membership preview" card shows text containing "No subscription purchase or payment is made", placed before the plan rows. The card heading or a label also marks the plans as a preview or demo (for example "Demo only").
2. **FitCoins/points no-cash-value note.** The Membership preview card shows text stating that FitCoins and challenge points have no cash value and cannot be staked, wagered, used for coupons, transferred, redeemed or cashed out. The text names each of staked or wagered, coupons, transferred, redeemed and cashed out. It replaces "FitCoins are cosmetic only." That old string no longer appears in `apps/mobile`.
3. **Plan row wording.** Each plan row describes coins as cosmetic-only (for example "150 cosmetic-only FitCoins/month"). The rupee prices remain labelled as part of the preview (they are inside the card from criterion 1).
4. **Home fair-play card.** The Home tab, in both the empty and non-empty challenge states, shows a card headed "Fair play, real progress" with text stating: manual (self-reported) activity only, demo rivals, virtual points, no real money.
5. **Challenge-detail value line.** The challenge detail scoring note keeps "One virtual point for each day you meet the target. Tied scores share a rank." and adds that virtual points have no cash value.
6. **Plan selection confirmation.** Tapping a not-selected plan's "Preview …" button and saving successfully gives visible feedback that the plan preview was selected and that no payment was made, for example a transient "Preview plan selected — no payment" message. On Android use `ToastAndroid` or an in-app status `Text` with `accessibilityLiveRegion="polite"`. Do not use a blocking dialog. No new dependency.
7. **No forbidden claims.** No new text offers or implies billing, purchase, coupons, prizes, wagering, redemption, transfer or cash-out. Do not reuse the prototype's "disabled pending legal review" sentence.
8. **Style and data are unchanged.** Use the existing `Card`, `ui.heading`/`ui.muted`/`ui.label` and `colors`. Change no palette value. The AsyncStorage key `rivalfit-native-v1` and the version-1 `State` shape stay unchanged. Existing saved data loads unchanged.
9. **Testability.** Put the disclosure strings in one exported constant in `packages/domain/src/index.ts` (for example `disclosures` with `planPreview`, `noCashValue`, `fairPlay`, `pointsValue`) and render them from `App.tsx`. RivalFit-esv.2.2 can then assert with `node:test` that the strings contain the required phrases (criteria 1, 2, 4, 5) and that none contains an offer-style term ("buy", "subscribe now", "redeem now", "win cash", "coupon code", "pending legal review"). It also checks that `App.tsx` no longer contains "FitCoins are cosmetic only" and does reference each `disclosures` key. RivalFit-esv.2.1 requires the `parseSavedState` refactor separately.
10. **Gates.** `npm test`, `npm run typecheck` and `npm run bundle:android` pass. There are no new network calls, dependencies or permissions.
