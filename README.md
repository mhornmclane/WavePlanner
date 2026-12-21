# Ruck4HIT Pace Planner

A browser-only planner for the 71-leg, 205.72-mile 2026 course, using 51 historical team-year pace profiles from 2024–2026. All data is bundled; configurations stay in the current browser unless exported.

## Run and verify

Use Node.js 24 LTS and npm:

```sh
npm ci
npm run dev
npm test
npm run build
npm run test:browser
```

Browser tests run the production build at `/PacePlanner/` using installed Chrome. To preview that build, run `npm run preview:pages` and open `http://127.0.0.1:4173/PacePlanner/`.

## Four workspaces

**Historical data** is an independent browser for past performance. Filter by year or team and sort by overall pace. Export the filtered records or all historical records to CSV. Exports include profile ID, team, year, supplied overall pace, and every segment pace in numeric seconds/mile. Historical browsing does not change simulation selection.

**Historical replay** independently replays the 51 supplied team-year records using their unrounded per-leg paces and the fixed published baseline rules. Select one or more years (2025 by default); each year has a stable color and its own last arrival at zero. A common horizontal scale spans all selected years and exchanges. Per-year first/last arrival and spread metrics update at each step. These are recorded leg paces replayed on the bundled 2026 course and baseline, not recorded arrival timestamps. Simulation edits, invalid settings, and historical table filters never affect this replay.

In both replays, a diamond marks overlapping runners: the next runner departed before the incoming runner arrived. A circle marks no overlap, even when arrival is after the scheduled release. Start and Finish remain circles. Inspection gives the release, time late, and whether the next runner actually departed before arrival (respecting gate delays). Each team has one marker. Changing years pauses playback while retaining the exchange; leaving the section pauses and preserves playback preferences.

**Simulation** opens with the [2027 configuration](src/data/RUCK4HIT_2027_Wave_Configuration.json), using all 51 profiles and three waves that solve for release pace. The graph and replay share a field selector. Choose all years or a specific year. A team appearing in multiple years remains a separate profile for each performance. Compact wave rows sit above the full-width live chart, with a shared finish-target strip and responsive layouts for smaller screens. Select a wave's team count to view its roster and split its range. Strategy presets apply complete editable starting points: wave splits and starts, finish target, release pace, and standard race rules. They preserve the selected field, hypothetical-team paces, and staffing buffers. Optional hypothetical teams, timing rules, challenge allowances, and staffing buffers show current values in an expandable settings bar.

**Results** always reflects the current valid configuration. It includes summary metrics, team finishes, timing-rule evaluations, all 72 exchange staffing windows, and the 71 release times. Team finishes, exchange staffing, and the release timetable each export as a ZIP containing the CSV and its current configuration JSON. Extract the JSON and import it under Configuration files to reproduce the run. Returning to Simulation and editing automatically updates Results. Invalid scenario inputs suspend simulation and result exports until corrected.

Simulation replay includes a shaded 2026 baseline spread with first/last endpoint caps and arrival metrics. Each field is anchored independently at zero, comparing spread rather than clock-time shifts. The replay's baseline checkbox defaults on and is independent of the graph toggle; it retains its value when switching views during the session. The axis covers both fields across all exchanges and stays fixed when the overlay is hidden. Highlighting a team does not narrow the baseline field.

The configuration files toolbar supports named browser saves, loading, duplication, deletion, JSON export, and import. Rejected imports preserve the current working configuration. Historical filters, chart settings, and section state persist while navigating. Leaving spread replay pauses it; changing simulation data resets playback.

## Graph navigation

The course graph includes **Inspect**, **Zoom region**, and **Pan** modes. In Zoom region, drag a rectangle around the time and course area to enlarge. In Pan, drag to move around the enlarged view. Both work with a mouse or a single touch. A tiny drag does not accidentally zoom.

Use **+**, **−**, **Previous view**, or **Reset view** in the toolbar. Reset fits the full course without clearing the highlighted team. In Zoom region or Pan, the mouse wheel zooms around the pointer; trackpad pinch (Ctrl/Meta-wheel) also zooms in Inspect mode. Ordinary scrolling in Inspect mode scrolls the page. Double-click in a navigation mode zooms in; Shift-double-click zooms out.

Focus the graph for keyboard controls: +/− zoom, arrow keys pan, 0/Home fits the course, and Escape cancels an unfinished selection. Navigation is bounded to the full data extent, with up to 100× magnification. Axes and inspection coordinates update with the viewport; lines are clipped to the plot. Changing the course axis or simulation resets the view. Navigation never changes saved race settings or results.

## Finish target and release schedule

Wave 1 is always the slowest pace range, independently of its start time. Each wave has its own target final-leg finish weekday/time, release pace in min:sec/mile, and latest-start estimate beneath its start controls. Changing one wave’s release settings does not change another wave’s settings or start.

```text
latest start = target finish
             − total course distance × release pace
             − monument challenge allowance
             − lighthouse challenge allowance
```

This is guidance only: it never changes any wave start and has no Apply action. The guidance rounds down to a minute so it does not suggest starting later than the exact calculation. A selected start later than that wave’s estimate produces a warning for that wave.

Each wave’s release times are generated forward from its calculated start, using its constant pace and allowances before legs 36 and 54. The calculation includes travel along the final leg: its release plus its duration at the release pace equals the target finish. Adjusting challenges changes the latest start while preserving the target.

The target is a planning reference, not a guarantee for historical profiles: their final-leg paces can differ from the release pace, and gate openings can delay departures. The chart marks every wave target and release timetable in the wave color; identical guides are grouped and labeled with all matching wave names. Highlighting a wave or team emphasizes its guides. The release timetable has a column per wave. Results and CSV exports compare each team with its own wave target; the summary shows a target range when targets differ. Replay uses each team’s own outbound release. Gate openings later than applicable planned releases are flagged separately. Final-leg arrival and all outstanding runners off course remain distinct metrics because released legs can overlap.

Default release pace is 10:25/mile. The initial target is the published final-leg release plus that leg's duration at 10:25/mile. The published timetable is retained solely for the 2026 comparison; there are no alternate release editor modes.

## Live wave solver

Each wave has a **Solve for: None · Start · Finish · Pace** radio group. Selecting a variable calculates it immediately and makes its field read-only. Editing either remaining input updates the calculated value and simulation together. Challenge allowance changes update every active solver. The equation is:

`finish = start + course distance × release pace + monument allowance + lighthouse allowance`

This links the release timetable’s planning values, not modeled historical team finishes. Timestamp fields display the nearest minute, including calculated timestamps. Rounding across midnight updates the displayed weekday. Calculated paces can show fractional seconds; underlying solver values retain full precision. Editable paces have +5/−5 second-per-mile buttons, including wave boundaries and hypothetical team paces. Steps respect valid ranges and adjacent boundaries; calculated paces remain read-only. None restores manual editing and keeps the calculated values. Invalid or out-of-range solutions display a wave-specific explanation and block simulation and exports until corrected; solutions are never clamped.

Solver selections persist in saves and JSON. Loading recalculates the selected variable from its other inputs. A split copies the source solver mode and resolves the new wave using its resulting start and settings. Removing a wave preserves the receiving wave’s mode. All seven presets default to solving for Finish, calculated immediately from each wave’s start, release pace, and challenge allowances. Migrated configurations default to None.

## Wave and timing rules

Waves are stored in ascending pace order and displayed slowest first. Shared boundaries leave no gaps; an exact-boundary profile belongs to the slower wave. The first split moves teams strictly faster than the entered pace into a new wave, retaining teams at or slower than the pace in the original Wave 1 with its existing start. Later splits add a slower pace range; removing a wave merges its interval into its adjacent faster range, or the slower neighbor when removing the fastest. A split copies the source wave’s release settings into an independent new wave; removing a wave retains the receiving wave’s release settings. Invalid boundary edits retain the last applied assignment until corrected or canceled with Escape.

Wave 1 uses release times throughout the course. Every other wave uses the fast-wave activation policy, regardless of weekday or time:

- By default, run sequentially through exchange 35, then activate releases once each team physically reaches that exchange.
- A different activation exchange can be selected from 0 (start) through 70.
- Disabling fast-wave releases makes those waves sequential for the entire course.

For each leg, departure is never before the team's start, a preceding leg's departure, or its required activation arrival. Enabled gate openings can delay departure further. A time release can bypass some or all challenge waiting. Moving time always remains distance multiplied by the profile's pace for the relevant historical bin.

Timing rules support arrival deadlines, exchange-clearance deadlines, and departure openings. Deadlines report violations without stopping runners. Openings hold outgoing runners. Defaults remain monument clearance by Friday 7:00 PM and the JBCC gate opening Saturday 6:00 AM. The 2027 configuration allows 20 minutes at the monument and 15 minutes at the lighthouse, with staffing buffers of 30 minutes before and 10 minutes after. The 2026 baseline and strategy presets use 16 and 21 minutes for the challenges.

Optional hypothetical fastest/slowest profiles retain flat or individual-bin pace editing. They follow the same assignments and race rules as historical profiles, survive simulation year changes, and appear in results and exports. Their initial paces extend the historical extremes by 30 seconds/mile; both are initially disabled.

## Time, coverage, and comparison

Friday is event Day 1, with 2027 wave starts at Thursday 11:00 PM, Friday 12:30 AM, and Friday 2:00 AM. Inputs and output use weekdays and clock times. The weekday picker covers Thursday through Wednesday around the event, without additional-week options. Internally, times remain seconds relative to Friday midnight, independent of calendar dates, timezones, or daylight-saving changes. The chart's elapsed-hour origin stays Friday 1:00 AM.

Calculations preserve fractional seconds. Most display times round to minutes. Coverage starts round down and ends round up. Every exchange occurrence has its own window, including repeated physical locations: earliest activity minus setup buffer through latest activity plus closeout buffer. Summed coverage is exchange-hours, not volunteer headcount or volunteer-hours.

The immutable comparison uses the same selected profiles and hypothetical paces, a single Friday 1:00 AM start, exact published releases, 16/21-minute challenges, and the Saturday 6:00 AM JBCC opening. Staffing buffers apply equally to both scenarios.

The model assumes outgoing runners are available. It excludes individual runner rotations, vehicle travel, unscheduled breaks, handoff delays, extra HELOS entrants, and safety pauses. Replay compares arrival spread at each exchange rather than positions at a common clock time.

## Configuration contract

Version 8 JSON stores `fieldYear` (`"all"` or a bundled historical year), `waves[].release: { targetFinish, pace }`, `waves[].solver` (`none`, `start`, `finish`, or `pace`), selected profile IDs, automatic wave boundaries/assignments, hypothetical profiles, timing rules, challenges, and buffers. Paces are seconds/mile; times and durations are seconds. Source identifiers must match bundled data. Historical selected IDs must match the chosen field year; hypothetical inclusion is independent.

Browser storage uses `ruck4hit-scenarios-v8`. Version 7 configurations migrate with every solver set to None. Version 6 configurations first copy shared release settings into every wave, then receive the same solver default. Browser reads fall back to version 7 and then version 6 only when no newer collection exists. Saving writes the new key and retains older data, including after a failed write. Versions earlier than 6 and malformed settings are rejected. No backend or external account is required.

## Deployment

The static production output is `dist/`. Vite uses relative asset URLs, so it supports a repository subpath or domain root. Serve it over HTTP(S); opening `index.html` through `file://` is not supported.

The existing GitHub Pages workflow runs checks and publishes when changes are pushed to `main`. Local edits do not publish automatically. No server secrets or environment variables are needed.


### Strategy presets

The menu contains the original seven strategies. Each preserves its launch times and uses its reference finish target to select release paces. Finish is then calculated from the start, pace, and challenge allowances, and stays linked as inputs change. Where necessary, a wave’s release pace is reduced so its calculated latest start is at or after its scheduled launch. The adjusted pace is rounded down to a whole second per mile; already-feasible settings are retained. Preset application restores standard challenge allowances before calculating these settings.

| Preset | Starts, slowest to fastest | Reference finish | Release paces, slowest to fastest |
|---|---|---|---|
| Editable baseline | Friday 1:00 AM | Saturday 1:20 PM | 10:25 |
| Simple two waves | Friday 1:00 AM / Friday 3:00 AM | Saturday 1:20 PM | 10:25 / 9:50 |
| Efficient three waves | Friday 1:00 AM / Friday 2:30 AM / Friday 3:30 AM | Saturday 1:20 PM | 10:25 / 9:58 / 9:41 |
| Tighter group finish | Friday 1:00 AM / Friday 2:30 AM / Friday 4:00 AM | Saturday 1:20 PM | 10:25 / 9:58 / 9:32 |
| Earlier group finish | Friday 1:00 AM / Friday 2:00 AM / Friday 3:30 AM | Saturday 12:20 PM | 10:00 / 9:50 / 9:23 |
| 11 AM finish target | Friday 1:00 AM / Friday 2:00 AM / Friday 3:30 AM | Saturday 11:00 AM | 9:40 / 9:26 / 9:00 |
| Earlier launch, fewer releases | Thursday 11:00 PM / Friday 12:00 AM / Friday 2:00 AM | Saturday 1:20 PM | 11:00 / 10:42 / 10:07 |

Exact split paces belong to the slower wave. Presets restore Friday 7 PM monument clearance, Saturday 6 AM JBCC opening, 16/21-minute challenges, and faster-wave releases after arrival at exchange 35.

Release settings remain independently editable after applying a preset; custom edits can produce a latest-start warning. Loading a saved configuration preserves its stored values. These corrections change modeled results for affected presets. The exact published baseline comparison remains unchanged.

The two experimental wave-tuned variants have been removed from the menu. The earlier [tuning analysis](analysis/wave-presets/README.md) is retained as historical research, not as current preset performance.

## Release timetable warnings

The simulation and results show a separate warning for every enabled timing rule that conflicts with a wave’s nominal release timetable, independently of simulated team performance. Arrival deadlines use the previous departure plus that leg’s distance at release pace; clearance deadlines use the later of arrival and outbound release, including challenge allowances. Opening rules flag releases before opening. The start uses the configured wave launch, and the finish uses final-leg arrival.

Warnings identify wave, exchange, planned time, rule time and difference. All waves are checked, even empty waves or fast waves whose releases are disabled. These are timetable advisories: fast-wave activation and enforced gate openings can change actual team departures. The separate simulated-team summary remains authoritative for modeled team violations. Warnings do not change settings or block simulation, saving or export. Disabled rules are ignored.
