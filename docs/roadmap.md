# WonderWorks roadmap

**Phase 10C is playable — Can you wake Milo and keep the candle lit?**

WonderWorks has 159 parts, 70 puzzles, 26 editable examples, seven Invention Challenges and ten workshops. Keep Creative Workshop open for free play and every tool available to gifted builders aged 8–14.

## Next playtest

Ask a child to find **Milo’s wake-up call** and run the machine. Can they change the result on purpose? The example now appears first. The question stays visible while the editor is idle. A hint is available in the list and in How to play.

1. **Watch the first run.** The bell wakes Milo and starts the jet. The lamp lights and the flame goes out about 0.7 seconds after Play. See which event the child notices first. Try it muted and on a phone.
2. **Ask for a prediction.** What will happen if they change one thing? Let them find Reset and try their idea without coaching.
3. **Compare the second run.** Can they explain the result or find another solution? If the action is too quick, try 0.25×. If aiming is hard, fix selection or portrait framing at fixed touch scale before adding more prompts.

**Two solutions verified in the simulation.** After Reset, drag the air jet up until it blows above the flame, or place a Wall between the jet and the candle. In both cases Milo still wakes and bats the yarn. Reset keeps the edit. Undo reverses it.

## What follows

Use observations from Milo to choose the next change. These are proposals in priority order.

| Priority | Experiment | What to look for |
| --- | --- | --- |
| 1. Help a stuck builder | In **Construction crane**, set the crate’s Weight to 4× under Advanced and play. When the winch shows Overload, suggest “Try a smaller spool.” Reset and reduce Spool diameter from 50 to 20 to lift the crate. | Can a player recover without a guide? Tie sound and visual cues to the actual motor state. Keep the cause visible when muted or using reduced motion. |
| 2. Invite another solution | “Can a falling crate put out a candle without touching it?” Wire a plunger to an air jet or a water pump. In **Back to white**, try turning off the lamp by moving just one prism. | Can a player invent a different solution or reuse the idea in a blank workshop? Use the [part audit](interaction-audit.md) to investigate missing reactions. |
| 3. Help players keep discoveries | Try saving a useful assembly and reusing it in a new machine. Test the existing part guides, component shelf and local sharing first. | If children struggle to find an idea again, try a small Discovery Book with a replayable experiment. |

## What shipped and what can wait

The [feature inventory](features.md) covers the game through 10C. Revisit the ideas on the right when a play session or a specific machine shows a need.

| Area | Already in the game | Later ideas |
| --- | --- | --- |
| Discovery | 10A simplified Properties. 10B added Milo’s responses to music and yarn, magnetic pull on the bot and jets that blow out candles. 10C features Milo’s experiment with an optional hint. | More interactive lessons, character reactions, breakable crates and linked bursts |
| [Physics and motors](interactions.md) | Settling trampolines, plungers that respond to weight, flexible links, gear snapping, crank pins, belt ratios, motor stops and a working crane | Belt-driven fans, conveyors and pumps, wheel suspension, rope wrapping, pulley networks, continuous water and measured tension |
| Art and sound | Animated parts, shadows, water, workshop atmosphere, editor feedback, material sounds, stereo and adaptive music | Compare lighting, impacts and connection motion on complete machines. Keep effects that clarify what happened. |
| Science | Optics, power and 20 lab puzzles in 9A, 9B and 9F | Beam markings that work without colour, stored power comparisons, space experiments and measuring instruments |
| Engineering | Profile recovery, source lookup, separate graph and gallery code, and [faster sensor, laser and chain scenes](history/dense-performance.md) | Extreme-speed collisions, faster seeking, paused circuit state, longer local history, clip support, puzzle validation and further separation of menu and input code |

## Checks and handoff

Real-device play remains open. Check portrait and landscape on iPhone, iPad and Android, installed offline reload, speakers and headphones, keyboard and screen reader use, and sustained play with dense machines. Record the device, task, observed difficulty and next change. Desktop browser timings and automated puzzle solutions cannot answer how children play.

Use this page for priorities. When a change ships, move it into [features](features.md), update the relevant guide and leave one next experiment here. Use the [task index](tasks.md) for source and tests, [contributing](contributing.md) for commands and [QA](../QA.md) for release checks. Preserve local saves, stable IDs, replay, the standalone file and the installable offline build.
