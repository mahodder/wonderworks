# Object library

See [How parts interact](interactions.md) for the part families, collision and power rules, worked examples and tests for future additions.

Sizes are logical units. Density, restitution and friction use Matter.js coefficients. Pinning changes whether a part moves. See physics.md for constraints, circuits and effects. Keep these keys stable for older designs.

| Group | Part | Key | Size | Fixed | Density | Bounce | Friction |
|---|---|---|---|---|---|---|---|
| Balls | Ruby marble | marble | 38 × 38 | No | 0.0026 | 0.31 | 0.03 |
| Balls | Steel ball | steel | 46 × 46 | No | 0.008 | 0.14 | 0.05 |
| Balls | Bouncy ball | rubber | 52 × 52 | No | 0.0014 | 0.95 | 0.32 |
| Balls | Basketball | basket | 64 × 64 | No | 0.0008 | 0.78 | 0.42 |
| Balls | Tennis ball | tennis | 40 × 40 | No | 0.00067 | 0.65 | 0.37 |
| Balls | Wood ball | wood | 50 × 50 | No | 0.00075 | 0.22 | 0.23 |
| Balls | Bowling ball | bowl | 60 × 60 | No | 0.004 | 0.09 | 0.16 |
| Balls | Balloon | balloon | 56 × 56 | No | 0.00008 | 0.54 | 0.12 |
| Balls | Barrel | barrel | 70 × 70 | No | 0.00145 | 0.15 | 0.27 |
| Balls | Skateboard | skate | 123 × 30 | No | 0.0006 | 0.15 | 0.015 |
| Balls | Shopping cart | cart | 108 × 78 | No | 0.001 | 0.09 | 0.025 |
| Build | Oak plank | plank | 190 × 22 | Yes | 0.0008 | 0.1 | 0.33 |
| Build | Steel beam | beam | 170 × 26 | Yes | 0.007 | 0.05 | 0.2 |
| Build | Stone block | stone | 78 × 52 | No | 0.003 | 0.01 | 0.65 |
| Build | Brick | brick | 86 × 38 | No | 0.002 | 0.03 | 0.59 |
| Build | Crate | crate | 64 × 64 | No | 0.00062 | 0.16 | 0.44 |
| Build | Domino | domino | 14 × 78 | No | 0.0014 | 0.18 | 0.24 |
| Build | Glass panel | glass | 140 × 16 | Yes | 0.0023 | 0.12 | 0.11 |
| Build | Ice slide | ice | 180 × 22 | Yes | 0.00091 | 0.03 | 0.001 |
| Build | Rubber pad | foam | 114 × 34 | Yes | 0.00125 | 0.84 | 0.8 |
| Build | Wall | wall | 26 × 160 | Yes | 0.004 | 0.06 | 0.49 |
| Build | Grip mat | grip | 152 × 20 | Yes | 0.0011 | 0 | 1 |
| Build | Curved track | curve | 220 × 70 | Yes | 0.001 | 0.08 | 0.09 |
| Build | Marble rail | rail | 210 × 18 | Yes | 0.001 | 0.03 | 0.015 |
| Build | Platform | platform | 210 × 30 | Yes | 0.0018 | 0.01 | 0.7 |
| Build | Ramp | ramp | 174 × 24 | Yes | 0.001 | 0.11 | 0.08 |
| Effects | Water | pool | 260 × 118 | Yes | 0.001 | 0 | 0 |
| Effects | Gravity zone | gravity | 170 × 146 | Yes | 0.001 | 0 | 0 |
| Effects | Slow zone | drag | 170 × 146 | Yes | 0.001 | 0 | 0 |
| Effects | Portal | portal | 86 × 86 | Yes | 0.001 | 0 | 0 |
| Effects | Wind tunnel | wind | 200 × 100 | Yes | 0.001 | 0 | 0 |
| Effects | Confetti | party | 72 × 64 | Yes | 0.002 | 0.1 | 0.3 |
| Effects | Rubber duck | duck | 62 × 54 | No | 0.00033 | 0.55 | 0.5 |
| Effects | Wind-up bot | robot | 62 × 78 | No | 0.0013 | 0.12 | 0.77 |
| Effects | Sleepy cat | cat | 84 × 58 | No | 0.0007 | 0.22 | 0.52 |
| Effects | Toy car | car | 104 × 52 | No | 0.00085 | 0.11 | 0.04 |
| Effects | Bubble | bubble | 40 × 40 | No | 0.00005 | 0.74 | 0.01 |
| Effects | Pressure gauge | gauge | 92 × 82 | Yes | 0.001 | 0.1 | 0.3 |
| Machines | Hydraulic piston | ram | 66 × 106 | Yes | 0.003 | 0.02 | 0.6 |
| Machines | Hydraulic lift | hydrolift | 174 × 76 | Yes | 0.003 | 0.02 | 0.8 |
| Effects | Air compressor | compressor | 108 × 78 | Yes | 0.002 | 0.1 | 0.4 |
| Effects | Air tank | airtank | 156 × 96 | Yes | 0.002 | 0.1 | 0.4 |
| Effects | Air valve | airvalve | 94 × 60 | Yes | 0.002 | 0.1 | 0.4 |
| Effects | Air splitter | airsplit | 78 × 76 | Yes | 0.002 | 0.1 | 0.4 |
| Effects | Air nozzle | airnozzle | 78 × 52 | Yes | 0.002 | 0.1 | 0.4 |
| Machines | Air piston | airpiston | 116 × 76 | Yes | 0.003 | 0.02 | 0.8 |
| Machines | Air motor | airmotor | 106 × 106 | No | 0.0008 | 0.06 | 0.5 |
| Effects | Inflatable balloon | inflatable | 64 × 64 | Yes | 0.0004 | 0.55 | 0.3 |
| Machines | Foam launcher | airlauncher | 76 × 84 | Yes | 0.002 | 0.1 | 0.4 |
| Effects | Air whistle | airwhistle | 84 × 76 | Yes | 0.002 | 0.1 | 0.4 |
| Power | Pressure switch | pressureswitch | 104 × 78 | Yes | 0.002 | 0.1 | 0.4 |
| Build | Parcel | parcel | 44 × 42 | No | 0.001 | 0.08 | 0.54 |
| Power | Parcel scanner | reader | 132 × 66 | Yes | 0.001 | 0.1 | 0.4 |
| Machines | Parcel diverter | diverter | 136 × 62 | Yes | 0.002 | 0.1 | 0.4 |
| Machines | Delivery bin | dispatch | 166 × 88 | Yes | 0.002 | 0.1 | 0.4 |
| Machines | Parcel feeder | feeder | 126 × 82 | Yes | 0.002 | 0.1 | 0.4 |
| Machines | Label press | stamper | 132 × 74 | Yes | 0.002 | 0.1 | 0.4 |
| Power | Batch counter | batch | 116 × 76 | Yes | 0.002 | 0.1 | 0.4 |
| Machines | Water motor | watermotor | 112 × 112 | No | 0.0008 | 0.06 | 0.5 |
| Effects | Water pump | pump | 76 × 58 | Yes | 0.002 | 0.15 | 0.2 |
| Effects | Water tank | tank | 174 × 154 | Yes | 0.001 | 0.08 | 0.4 |
| Effects | Fillable pool | basin | 296 × 132 | Yes | 0.001 | 0.08 | 0.4 |
| Effects | Drain | drain | 108 × 30 | Yes | 0.002 | 0.1 | 0.36 |
| Effects | Tipping bucket | tipper | 120 × 98 | Yes | 0.001 | 0.08 | 0.4 |
| Effects | Funnel | funnel | 112 × 72 | Yes | 0.001 | 0.08 | 0.22 |
| Effects | Elbow joint | elbow | 64 × 64 | Yes | 0.002 | 0.1 | 0.22 |
| Effects | T-junction | junction | 94 × 60 | Yes | 0.002 | 0.1 | 0.22 |
| Effects | Water tap | tap | 100 × 62 | Yes | 0.002 | 0.1 | 0.22 |
| Effects | Water nozzle | nozzle | 52 × 70 | Yes | 0.002 | 0.1 | 0.22 |
| Effects | Bucket | bucket | 108 × 96 | No | 0.001 | 0.09 | 0.45 |
| Effects | Pipe | pipe | 170 × 72 | Yes | 0.002 | 0.01 | 0.02 |
| Effects | Sticky pad | sticky | 136 × 22 | Yes | 0.0017 | 0 | 1 |
| Machines | Trampoline | spring | 128 × 32 | Yes | 0.001 | 0.98 | 0.2 |
| Machines | Conveyor | belt | 178 × 38 | Yes | 0.003 | 0 | 0.6 |
| Machines | Seesaw | pivot | 210 × 20 | No | 0.00095 | 0.14 | 0.31 |
| Machines | Small flywheel | wheel | 92 × 92 | No | 0.003 | 0.21 | 0.7 |
| Machines | Air jet | fan | 80 × 44 | Yes | 0.002 | 0.1 | 0.25 |
| Machines | Magnet | magnet | 76 × 40 | Yes | 0.005 | 0.06 | 0.35 |
| Machines | Bell | bell | 64 × 64 | Yes | 0.004 | 0.42 | 0.16 |
| Machines | Basket | bin | 130 × 84 | Yes | 0.0009 | 0.05 | 0.46 |
| Machines | Motor | motor | 82 × 82 | No | 0.003 | 0.1 | 0.84 |
| Machines | Gear | gear | 96 × 96 | No | 0.003 | 0.1 | 0.82 |
| Machines | Spinner | rotor | 190 × 24 | No | 0.002 | 0.2 | 0.65 |
| Machines | Trapdoor | gate | 146 × 18 | Yes | 0.002 | 0.05 | 0.45 |
| Machines | Elevator | lift | 140 × 26 | Yes | 0.003 | 0.02 | 0.67 |
| Machines | Piston | piston | 42 × 90 | Yes | 0.004 | 0.04 | 0.45 |
| Machines | Pulley | pulley | 70 × 70 | Yes | 0.002 | 0.15 | 0.58 |
| Machines | Claw | claw | 88 × 67 | Yes | 0.002 | 0.12 | 0.37 |
| Power | Battery | battery | 54 × 78 | Yes | 0.002 | 0.1 | 0.4 |
| Power | Toggle | switch | 82 × 48 | Yes | 0.001 | 0.15 | 0.3 |
| Power | Button | button | 60 × 42 | Yes | 0.001 | 0.15 | 0.3 |
| Power | Pressure plate | plate | 125 × 22 | Yes | 0.002 | 0.02 | 0.8 |
| Power | Program board | controller | 136 × 88 | Yes | 0.002 | 0.12 | 0.4 |
| Power | Timer | timer | 64 × 64 | Yes | 0.002 | 0.2 | 0.4 |
| Power | Water contact | watercontact | 86 × 46 | Yes | 0.001 | 0.1 | 0.3 |
| Power | Water level sensor | levelsensor | 78 × 44 | Yes | 0.001 | 0.1 | 0.3 |
| Power | Motion sensor | sensor | 74 × 42 | Yes | 0.002 | 0.1 | 0.3 |
| Power | Light bulb | lamp | 60 × 78 | Yes | 0.001 | 0.12 | 0.4 |
| Power | Speaker | speaker | 70 × 68 | Yes | 0.001 | 0.15 | 0.45 |
| Power | Counter | counter | 82 × 52 | Yes | 0.001 | 0.15 | 0.5 |
| Power | AND gate | and | 84 × 54 | Yes | 0.001 | 0.1 | 0.5 |
| Power | OR gate | or | 84 × 54 | Yes | 0.001 | 0.1 | 0.5 |
| Power | NOT gate | not | 84 × 54 | Yes | 0.001 | 0.1 | 0.5 |
| Toys | Mouse | mouse | 59 × 42 | No | 0.00044 | 0.13 | 0.31 |
| Toys | Cheese | cheese | 55 × 42 | No | 0.0009 | 0.16 | 0.37 |
| Toys | Fish | fish | 67 × 42 | No | 0.0008 | 0.3 | 0.23 |
| Toys | Model train | train | 118 × 73 | No | 0.0015 | 0.09 | 0.03 |
| Toys | Wind-up toy | toy | 65 × 66 | No | 0.00083 | 0.54 | 0.25 |
| Toys | Xylophone | keys | 142 × 45 | Yes | 0.002 | 0.34 | 0.2 |
| Toys | Paint pot | paint | 66 × 72 | Yes | 0.001 | 0.13 | 0.32 |
| Action | Scissors | scissors | 94 × 58 | Yes | 0.001 | 0.1 | 0.3 |
| Action | Cage | cage | 142 × 150 | Yes | 0.002 | 0.08 | 0.45 |
| Action | Plunger | plunger | 72 × 82 | Yes | 0.001 | 0.1 | 0.4 |
| Action | Dynamite | dynamite | 60 × 76 | Yes | 0.001 | 0.1 | 0.4 |
| Action | Remote TNT | tnt | 70 × 68 | Yes | 0.001 | 0.1 | 0.4 |
| Action | Candle | candle | 44 × 74 | Yes | 0.001 | 0.15 | 0.3 |
| Action | Star rocket | rocket | 58 × 104 | No | 0.0007 | 0.15 | 0.2 |
| Action | Toy cannon | cannon | 106 × 76 | Yes | 0.002 | 0.15 | 0.3 |
| Action | Popgun | popgun | 94 × 69 | Yes | 0.001 | 0.15 | 0.3 |
| Action | Boxing glove | glove | 96 × 66 | Yes | 0.002 | 0.2 | 0.4 |
| Action | Mixer | mixer | 128 × 28 | No | 0.001 | 0.6 | 0.22 |
| Action | Laser | laser | 78 × 48 | Yes | 0.001 | 0.1 | 0.3 |
| Action | Teapot | teapot | 102 × 76 | Yes | 0.001 | 0.2 | 0.35 |
| Power | Laser eye | receiver | 60 × 60 | Yes | 0.001 | 0.1 | 0.2 |
| Power | Relay | relay | 84 × 52 | Yes | 0.002 | 0.1 | 0.3 |
| Power | Latch | latch | 84 × 52 | Yes | 0.002 | 0.1 | 0.3 |
| Power | XOR gate | xor | 84 × 52 | Yes | 0.002 | 0.1 | 0.3 |
| Power | Generator | generator | 78 × 78 | No | 0.002 | 0.1 | 0.4 |
| Machines | Turbine | turbine | 100 × 100 | No | 0.001 | 0.14 | 0.3 |
| Machines | Ratchet | ratchet | 88 × 88 | No | 0.002 | 0.12 | 0.7 |
| Toys | Bass drum | drum | 98 × 70 | Yes | 0.002 | 0.8 | 0.2 |
| Toys | Chimes | chimes | 86 × 83 | Yes | 0.001 | 0.45 | 0.3 |
| Toys | Gong | gong | 92 × 92 | Yes | 0.003 | 0.3 | 0.4 |
| Toys | Snare drum | snare | 104 × 42 | Yes | 0.002 | 0.91 | 0.23 |
| Toys | Cymbal | cymbal | 126 × 25 | Yes | 0.001 | 0.36 | 0.07 |
| Balls | Beach ball | beach | 82 × 82 | No | 0.00017999999999999998 | 0.66 | 0.19 |
| Balls | Golf ball | golf | 29 × 29 | No | 0.00172 | 0.59 | 0.21 |
| Balls | Eight ball | poolball | 44 × 44 | No | 0.0021000000000000003 | 0.63 | 0.05 |
| Balls | Cork ball | cork | 52 × 52 | No | 0.00023 | 0.23 | 0.51 |
| Balls | Baseball | baseball | 46 × 46 | No | 0.0012 | 0.52 | 0.27 |
| Balls | Yarn ball | yarn | 50 × 50 | No | 0.00046 | 0.08 | 0.72 |
| Build | Weight | counterweight | 62 × 82 | No | 0.009000000000000001 | 0.01 | 0.46 |
| Build | Raft | raft | 172 × 26 | No | 0.00024 | 0.04 | 0.65 |
| Build | Hay bale | hay | 92 × 66 | No | 0.00035 | 0.02 | 0.9 |
| Build | Ice cube | cube | 56 × 56 | No | 0.00092 | 0.1 | 0.002 |
| Build | Mesh deck | mesh | 210 × 24 | Yes | 0.0015 | 0.09 | 0.48 |
| Power | NAND gate | nand | 90 × 54 | Yes | 0.001 | 0.1 | 0.3 |
| Power | NOR gate | nor | 90 × 54 | Yes | 0.001 | 0.1 | 0.3 |
| Power | Pulse | pulse | 90 × 54 | Yes | 0.001 | 0.1 | 0.3 |
| Power | Flip-flop | toggle | 90 × 54 | Yes | 0.001 | 0.1 | 0.3 |
| Effects | Whirlpool | vortex | 182 × 182 | Yes | 0.001 | 0 | 0 |
| Effects | Repulsor | repel | 182 × 182 | Yes | 0.001 | 0 | 0 |
| Science | Black hole | blackhole | 104 × 104 | Yes | 0.001 | 0 | 0 |
| Effects | Gravity well | orbit | 182 × 182 | Yes | 0.001 | 0 | 0 |
| Effects | Zero gravity | float | 182 × 182 | Yes | 0.001 | 0 | 0 |
| Machines | Heavy flywheel | flywheel | 114 × 114 | No | 0.006 | 0.18 | 0.62 |
| Machines | Wind turbine | windturbine | 144 × 200 | Yes | 0.0011 | 0.1 | 0.45 |
| Machines | Windmill | windmill | 120 × 120 | No | 0.0006 | 0.05 | 0.29 |
| Machines | Winch | winch | 74 × 74 | Yes | 0.002 | 0.15 | 0.4 |
| Machines | Bumper | bumper | 64 × 64 | Yes | 0.002 | 0.95 | 0.2 |
| Machines | Rocker | swing | 174 × 26 | No | 0.001 | 0.14 | 0.64 |
| Machines | Water wheel | waterwheel | 132 × 132 | No | 0.00055 | 0.06 | 0.56 |
| Science | Mirror | mirror | 124 × 20 | Yes | 0.002 | 0.26 | 0.16 |
| Science | Prism | prism | 88 × 88 | Yes | 0.002 | 0.32 | 0.15 |
| Science | Lens | lens | 34 × 142 | Yes | 0.002 | 0.21 | 0.15 |
| Science | Beam splitter | splitter | 94 × 22 | Yes | 0.002 | 0.26 | 0.16 |
| Science | Colour sensor | colorsensor | 66 × 66 | Yes | 0.002 | 0.25 | 0.18 |
| Science | Solar panel | solar | 100 × 66 | Yes | 0.002 | 0.16 | 0.22 |
| Science | White hole | whitehole | 104 × 104 | Yes | 0.001 | 0 | 0 |
| Science | Wormhole | wormhole | 96 × 96 | Yes | 0.001 | 0 | 0 |
| Science | Gravity planet | planet | 96 × 96 | Yes | 0.005 | 0.34 | 0.23 |
| Science | Force field | forcefield | 166 × 24 | Yes | 0.002 | 0.82 | 0.08 |
| Science | Concave mirror | concave | 38 × 142 | Yes | 0.002 | 0.25 | 0.15 |
| Science | Convex mirror | convex | 38 × 142 | Yes | 0.002 | 0.25 | 0.15 |
| Science | Colour filter | filter | 30 × 120 | Yes | 0.002 | 0.18 | 0.15 |
| Science | RGB combiner | combiner | 78 × 142 | Yes | 0.002 | 0.2 | 0.2 |
| Science | Diffraction grating | grating | 26 × 124 | Yes | 0.002 | 0.2 | 0.2 |
| Science | Optical fibre | fibre | 60 × 60 | Yes | 0.001 | 0.1 | 0.2 |
| Science | Light switch | photocell | 68 × 74 | Yes | 0.001 | 0.12 | 0.24 |
| Science | Glass block | glassblock | 104 × 134 | Yes | 0.0023 | 0.17 | 0.12 |
| Science | Polarising filter | polarizer | 92 × 92 | Yes | 0.002 | 0.2 | 0.18 |
| Science | Flashlight | flashlight | 102 × 58 | Yes | 0.002 | 0.1 | 0.34 |
| Power | North magnet | north | 82 × 44 | Yes | 0.005 | 0.08 | 0.35 |
| Power | South magnet | south | 82 × 44 | Yes | 0.005 | 0.08 | 0.35 |
| Power | Electromagnet | electro | 94 × 58 | Yes | 0.004 | 0.1 | 0.3 |
| Power | Rechargeable battery | cell | 84 × 68 | Yes | 0.002 | 0.14 | 0.25 |
| Power | Capacitor | capacitor | 64 × 80 | Yes | 0.002 | 0.1 | 0.22 |
| Power | Resistor | resistor | 108 × 40 | Yes | 0.001 | 0.1 | 0.2 |
| Power | Fuse | fuse | 104 × 38 | Yes | 0.001 | 0.12 | 0.22 |
| Power | Transformer | transformer | 100 × 80 | Yes | 0.004 | 0.12 | 0.33 |
| Power | Lightning generator | tesla | 82 × 120 | Yes | 0.003 | 0.11 | 0.32 |
| Power | Copper strip | copper | 136 × 24 | Yes | 0.004 | 0.16 | 0.3 |
| Power | Voltmeter | voltmeter | 100 × 84 | Yes | 0.002 | 0.12 | 0.3 |
| Power | Ammeter | ammeter | 100 × 84 | Yes | 0.002 | 0.12 | 0.3 |

Water tube, flexible hose, overflow tube, wire, rope, chain, spring, hinge, rod and drive belt are connections between parts. Select the first part and press the cable icon. To remove a connection, open the same menu at its source.

Find ranks exact display names first and also searches everyday phrases, groups and internal keys. Connection searches offer instructions. Favorites appear in their own group and near the front of All. Captured motion is optional on movable parts. For parts saved from a paused copy, Properties offers Start at rest to clear that motion.

A load on the moving plunger cap holds its output high. Plunger also accepts and sends power. The other Action parts accept wires. Unwired scissors, cage, boxing glove, popgun and cannon accept taps. Remote TNT fires by default. Wire a switch to make it wait for power or a nearby confetti burst. Water on the top of a countdown toy stops it until Reset. The mixer accepts Power and Reverse, the teapot accepts Power, Dynamite accepts Delay, and Cage has Start open. Use Flip for a bottom hatch. Balloon appears under both Balls and Action with the original key.

Aim pump droplets off-center on the Water wheel and connect a drive belt from the wheel to a generator. Motors, spinners and mixers expose torque and acceleration. Winches take a belt from a motor. Adjust spool diameter and minimum and maximum rope lengths in Properties. Motors also offer Brake, Coast and Lock under Power off. Rigid rods offer three motor sockets and a signed crank percentage in source Properties. Drive belts offer Open, Crossed and Direct modes there. A claw has adjustable Grip strength. New trampolines are passive unless Powered trampoline is checked. Missing powered in older saves keeps the original boost. Moving round parts support rolling drag. Spring damping, flexible rope and socket positions are set on the source. A pulley may also connect to a second pulley.

The existing skate, cart, car and train keys use individual vehicle artwork. The skateboard has a curved maple edge, coloured deck and two visible polyurethane wheels. The train carries a linked wheel rod. Robot and wind-up toy artwork uses the existing robot and toy keys. The keys part plays seven pitches from C to B. Mirror it to reverse their order. Try the drum, bell and chimes together in Boardwalk rally.

## How to use the guides

Choose Info under a part in Find. Try the working examples from Crate, Pressure plate, Light bulb, Battery, Water pump, Water tank, Laser or Prism. Use Step for one instant, Pause to inspect and Reset to return to the start. With reduced motion on, start each change yourself. Open Build it step by step to try the experiment on your board. The plate’s blue signal and battery’s gold power wire both end at the bulb. On a tank, the drain releases water from below and overflow carries excess water away near the top.

Follow the arrows in a wiring example from left to right. For Battery → Toggle → Light bulb, run one wire from the battery to the toggle. Run another from the toggle to the bulb. Open Advanced for more experiments and controls.

Read about opens a related guide. Back returns to the same place. Place picks one part in Find. Preview full example shows the starting setup, including the battery, closed drain or white laser. Check the dashed outlines before adding it. If space is tight, move parts or start on a clear board. Use normal gravity for the falling crate. To keep a part you already placed, select its name and look for Try with. Small flywheel keeps the wheel key and Heavy flywheel keeps flywheel. Existing projects need no migration.

Black hole is a Science part. Its power input follows the same rule as Wind tunnel. An unwired hole starts immediately. A wired one needs an active signal. Strength scales the pull and Diameter determines the radius shown during placement and selection. Gravity well remains available for attraction without removal. Try Cosmic cleanup to see the difference.

Unpin a black hole to move it with wind or a rope. For a switchable beam blocker, line up the core between a Laser and Laser eye. Inside the dotted reach, a beam aimed past the core bends toward it. Raise Strength for a tighter bend. A direct hit stops at an unpaired core. A paired hit emerges along the matching white hole’s arrow. Switch the hole off to illuminate the eye.

## Science controls

Mirror and Beam splitter start at 45°. Prism Strength scales bending. White splits into three rays. Choose Invert prism on an equally strong second prism and aim all three directly into it to restore white. Single colours stay single. Lens Strength controls focus and Spread rays reverses the bend. Laser defaults to white and also offers red, green and blue. Colour sensor accepts a selected primary or white and Solar panel accepts every beam. Both send power by wire.

White hole uses Channel, rotation, horizontal mirroring and Strength. Wormhole uses Channel and accepts power. Two active wormholes on the same channel pass beams in their incoming direction. Gravity planet supports Strength, Start in orbit and wire control. Force field accepts power and uses Bounce for impacts. The default channel for all transport parts is 1. Select a part and open its guide for two illustrated experiments.

## Lab controls

Pair optical fibre ends on the same channel (1–8). Each consecutive pair on a channel connects in creation order. Rotate the exit to aim the outgoing beam. Adjust the splitter fraction to share light between paths. A colour filter passes its selected primary. The RGB combiner can produce yellow, cyan, magenta or white. Choose the matching colour on the receiver.

Use a voltmeter after a transformer to see the multiplier. Try a resistor upstream of a fuse to reduce the current. Reset restores a blown fuse. Touching copper strips, steel beams and steel balls carry power. Use the generator to drive a motor or charge a rechargeable battery.

Set Starting water on tanks, fillable pools and both bucket types. Tanks and fillable pools have one bottom outlet for a tube or hose and a separate Overflow tube. Tap during Play to toggle the bottom outlet. Advanced controls change drain speed and overflow side. Use Pour left on a tipping bucket to reverse its swing.

Keep these experiments in the game. Connect Battery → Water contact → Light bulb and aim a pump at the copper pads. A Water level sensor sends a signal to a bell when the water reaches the centre. Choose Signal when water is below the marker for the opposite response. A pump with a signal wire needs a power wire too. For independent Auto-fill, connect a pump directly to a tank or fillable pool. Turn on Auto-fill to see start and stop levels.

Feed the left side of a Pressure gauge and connect the right side to a hydraulic machine. Keep the piston or lift base pinned. Change Travel in Properties and Piston area under Advanced. Rotate a piston to change push direction. A Water motor takes water at the top and discharges below. Leave the shaft unpinned and connect a drive belt or a touching gear. Choose Reverse rotation in Properties to change direction.

For Air Works search pneumatic. Start at the compressor or a charged air tank. Use a splitter to supply two paths. Feed an air motor and connect a drive belt to a generator. A pressure switch sends a signal. Add battery power as well for electrical loads.

Search factory for all seven parts. Drop a parcel through a scanner and wire the scanner to a diverter. A bin sends one pulse per matching delivery. A Batch counter holds its signal once the order is complete.
