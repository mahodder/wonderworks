# Dense scene performance

Run `npm run build` followed by `node tests/dense.mjs` twice with other browser tests idle. These measurements compare e29f408 with the optimized build on the same x64 Mac running Node 24.11.1 and headless Chrome 159.0.8154.108 at 1280 × 800. Each cell gives run 1 / run 2 in milliseconds. Lower is better.

| Measurement | Before median | After median | Before p95 | After p95 |
| --- | --- | --- | --- | --- |
| Sensor frame interval | 33.4 / 33.4 | 16.7 / 16.7 | 50.1 / 50.1 | 16.8 / 16.7 |
| Laser frame interval | 49.9 / 49.9 | 16.7 / 16.7 | 66.7 / 50.1 | 16.8 / 16.8 |
| Laser pointer down dispatch | 16.2 / 15.2 | 1.2 / 1.2 | 20.5 / 17.8 | 1.6 / 1.7 |
| Laser drag to next callback | 16.7 / 16.5 | 16.6 / 16.6 | 17.2 / 17.8 | 17.7 / 17.7 |
| Sensor tick | 0.47 / 0.52 | 0.30 / 0.30 | 0.92 / 0.98 | 0.56 / 0.56 |
| Laser tick | 0.07 / 0.07 | 0.07 / 0.08 | 0.15 / 0.14 | 0.14 / 0.19 |
| Chain frame interval | 16.7 / 16.7 | 16.7 / 16.7 | 16.7 / 16.8 | 16.8 / 16.7 |
| Chain tick | 1.58 / 1.43 | 1.88 / 1.66 | 2.48 / 2.13 | 3.55 / 2.31 |

The sensor board has 120 detectors and 20 marbles. The laser board has ten emitters, ten splitters, ten receivers and a falling crate. Ten chains serve as a control. Node measured 360 simulation steps after 60 warm-up steps. Chrome sampled animation callback intervals for three seconds after a half-second warm-up. The editor test sampled 60 synthetic pointer downs and 90 drag events.

Sensor intervals fell 50% and laser intervals fell 67%. Reusing artwork helps both boards while shared candidate scans also reduce sensor tick time. Laser simulation and drag timing changed little. Chain ticks were slower in both runs despite steady frame intervals. Repeat on target hardware before drawing conclusions about the chain solver or physical display rates. The separate 150-ball smoke test recorded 60.3 callbacks per second after optimization.
