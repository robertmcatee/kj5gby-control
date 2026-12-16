# KJ5GBY mission control

A React/Vite station display for KJ5GBY, using ff.bio EVA-UI Modern components (MIT): WebGPU bloom and film grain, animated hex field, waveform, alert flash, seven-segment countdown, meters, and status plates. No franchise artwork, logos, or assets. Press `P` to toggle post-processing; browsers without WebGPU draw the page untouched.

Live page: https://robertmcatee.net/kj5gby-control/

GitHub Pages serves only the static bundle. Each visible browser tab fetches the public, read-only `https://www.cenzontle.us/kj5gby/telemetry.json` directly every 60 seconds, pauses while hidden, refreshes on return, and backs failures off to five minutes. There is no Actions cron, GitHub polling, data commit, or repository growth; Actions runs only on push or manual deployment. No station controls or credentials are in this page. The lean station page at https://www.cenzontle.us/kj5gby/ remains the source of record.

The Pi must return a CORS header for that one public telemetry file, allowing `https://robertmcatee.net`. Temperature history and solar/propagation data are not invented here.
