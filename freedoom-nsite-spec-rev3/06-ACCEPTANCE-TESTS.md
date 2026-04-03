# Acceptance Tests

## Gate T acceptance

Gate T passes only if these are all true:

- [ ] A written final decision exists
- [ ] One engine is selected
- [ ] One touch path is selected
- [ ] One adapter interface exists in code
- [ ] Freedoom boots in the selected path
- [ ] BYO IWAD works in the selected path
- [ ] PWAD loading works in the selected path
- [ ] Mobile viability was tested, not assumed
- [ ] JS-visible integration hooks were proven or a patch plan was written

## v0.1 acceptance

## A. Boot and play
- [ ] App opens in a browser without login
- [ ] Bundled Freedoom launches
- [ ] User can start gameplay
- [ ] User can return to shell/menu
- [ ] Reload does not corrupt the app

## B. Desktop controls
- [ ] Keyboard works
- [ ] Mouse works if the chosen engine supports it
- [ ] Desktop can load local IWAD
- [ ] Desktop can load multiple PWADs in order

## C. Mobile controls
- [ ] Game is playable on mobile
- [ ] Essential actions are reachable via touch
- [ ] Menu access is possible without a keyboard
- [ ] Safe-area/notch issues do not block play

## D. WAD management
- [ ] Active IWAD is visible in UI
- [ ] Active PWAD order is visible in UI
- [ ] Changing PWAD order changes stack identity deterministically
- [ ] Local files are never auto-uploaded

## E. Login
- [ ] App works logged out
- [ ] NIP-07 login path works when available
- [ ] NIP-46/Nostr Connect path works when available
- [ ] Publish actions are disabled when not logged in
- [ ] Login errors are surfaced clearly

## F. Score publishing
- [ ] A logged-in user can publish a score
- [ ] Published event validates against schema
- [ ] Board identity is deterministic
- [ ] Same board queried later shows the score event

## G. Leaderboards
- [ ] Top 10 is rendered
- [ ] Ranking is deterministic
- [ ] One player's duplicate entries are deduped per board
- [ ] Boards change when IWAD/PWAD/map/mode changes

## H. Curated mod page
- [ ] Curated entries render
- [ ] Each entry shows compatibility information
- [ ] A compatible mod can be loaded into the WAD stack
- [ ] Incompatible/unknown compatibility is labeled clearly

## I. Deployment
- [ ] Production build is static
- [ ] Build can be served locally
- [ ] Build can be deployed using `nsyte`
- [ ] Deep links do not break unexpectedly if routing is used

## Browser/device matrix

### Minimum desktop manual checks
- [ ] Chrome desktop
- [ ] Firefox desktop
- [ ] Safari desktop (if available to the team)

### Minimum mobile manual checks
- [ ] iPhone Safari
- [ ] Android Chrome

## v0.2 acceptance
- [ ] speedrun event schema exists
- [ ] replay/demo hash exists
- [ ] speedrun boards are distinct from score boards
- [ ] mod-release event schema exists
- [ ] signed mod releases can be discovered and rendered

## v0.3 acceptance
- [ ] daily seed event schema exists
- [ ] weekly seed event schema exists
- [ ] seeded board identity is deterministic
- [ ] same seed yields same challenge identity

## v0.4 acceptance
Not active yet.
