import { cylinder, pipes, reservoir } from "./water-links.ts";
import { electricLoad, manualControl, defs } from "./registry.ts";
import { local } from "./builder.ts";
import { balloonLift } from "./interactions.ts";
import type { Run } from "./physics.ts";

export type MachineHint = {
  target: number;
  title: string;
  advice: string;
  spool?: boolean;
};

function driveHint(r: Run): MachineHint | undefined {
  for (const [motor, state] of r.motors.states) {
    const ratios = state.train;
    if (!state.warning || !ratios || r.gone.has(motor)) continue;
    const train = [...ratios.keys()].filter((i) => !r.gone.has(i));
    const kind = (name: string) => train.find((i) => r.parts[i].kind === name);
    switch (state.label) {
      case "Overload": {
        const target = train.find((i) => {
          const drum = r.drums.get(i);
          return (
            drum?.status === "Overload" &&
            drum.load(r.actions.ropes, r.engine.gravity.y) > 0
          );
        });
        if (target === undefined) continue;
        const small = r.drums.get(target)!.radius <= 5;
        return {
          target,
          title: "That’s heavy!",
          advice: small
            ? "This spool is already as small as it goes. Try a lighter load."
            : "Try a smaller spool. It winds less rope per turn, so the same motor can lift more.",
          spool: !small,
        };
      }
      case "Jammed":
        return {
          target: kind("gear") ?? motor,
          title: "These parts are fighting each other!",
          advice:
            kind("gear") !== undefined
              ? "Touching gears turn opposite ways. Try moving one gear out of the loop."
              : "The belts disagree about which way to turn. Try removing one belt from the loop.",
        };
      case "Fixed":
        return {
          target:
            train.find((i) => r.bodies[i].isStatic && !r.drums.has(i)) ?? motor,
          title: "A part is pinned still",
          advice: "Reset and tap the gold pin to let this part turn.",
        };
      case "Ratchet":
        return {
          target: kind("ratchet") ?? motor,
          title: "This ratchet only turns one way",
          advice: "Try reversing the motor so it turns the other way.",
        };
      case "Locked":
        return {
          target:
            train.find(
              (i) => !r.circuit.active[i] && r.parts[i].stopMode === "lock",
            ) ?? motor,
          title: "A motor is holding the belt still",
          advice:
            "Try switching this motor on, or set it to coast when the power is off.",
        };
      case "Blocked": {
        const target = train.find(
          (i) =>
            r.drums.get(i)?.load(r.actions.ropes, r.engine.gravity.y) ===
            Infinity,
        );
        return target !== undefined
          ? {
              target,
              title: "The rope is tied to a fixed part",
              advice: "Try tying the rope to a crate that can move.",
            }
          : {
              target: motor,
              title: "Something is in the way",
              advice:
                "Check the parts this motor turns. Try leaving more room around them.",
            };
      }
      case "Stalled": {
        const direction = (i: number) =>
          Math.sign(ratios.get(i)!) * (r.parts[i].reverse ? -1 : 1);
        const opposed = train.some(
          (i) =>
            r.motors.states.has(i) &&
            r.circuit.active[i] &&
            direction(i) !== direction(motor),
        );
        return opposed
          ? {
              target: motor,
              title: "The motors are pulling against each other",
              advice: "Try reversing one motor so they work together.",
            }
          : {
              target: motor,
              title: "This motor can’t turn",
              advice: "Try taking one part off the motor. Can it turn now?",
            };
      }
    }
  }
}

function cargoHint(r: Run): MachineHint | undefined {
  const g = r.engine.gravity.y;
  if (g <= 0) return;
  for (const joint of r.actions.ropes.keys()) {
    let a = joint.bodyA!,
      b = joint.bodyB!;
    if (r.parts[b.plugin.index].kind === "balloon") [a, b] = [b, a];
    const i = a.plugin.index,
      target = b.plugin.index;
    if (
      r.parts[i].kind !== "balloon" ||
      r.parts[target].kind === "balloon" ||
      a.isStatic ||
      b.isStatic ||
      b.plugin.axle ||
      r.gone.has(i) ||
      r.gone.has(target) ||
      r.fields.weightless.has(a) ||
      r.fields.weightless.has(b) ||
      a.velocity.y < -0.1 ||
      b.position.y <= a.position.y
    )
      continue;
    const dx =
        joint.bodyA!.position.x +
        joint.pointA.x -
        joint.bodyB!.position.x -
        joint.pointB.x,
      dy =
        joint.bodyA!.position.y +
        joint.pointA.y -
        joint.bodyB!.position.y -
        joint.pointB.y;
    if (Math.hypot(dx, dy) + 1 < joint.length) continue;
    const lift = balloonLift(r.parts[i], a, g);
    if (lift > a.mass * g * 0.001 && lift < (a.mass + b.mass) * g * 0.001)
      return {
        target,
        title: "Too heavy for one balloon?",
        advice:
          "Try making the cargo lighter or the balloon bigger. Watch what happens to the rope.",
      };
  }
}

function powerHint(r: Run): MachineHint | undefined {
  for (const [i, p] of r.parts.entries()) {
    if (r.gone.has(i)) continue;
    const k = p.kind;
    if (
      k === "windturbine" &&
      !r.circuit.active[i] &&
      !r.wind.rotors.get(i)?.wind &&
      p.links?.some((l) => l.type === "wire")
    )
      return {
        target: i,
        title: "The blades need a breeze",
        advice:
          "Put the round hub inside a Wind tunnel or aim an Air jet at it. Keep the space between them clear.",
      };
    if (r.waterControls.missing.has(i))
      return {
        target: i,
        title: "Auto-fill needs a tank",
        advice:
          "Reset and run a tube or hose straight from this pump to a Water tank or Fillable pool.",
      };
    if (k === "levelsensor" && !r.waterControls.inside.has(i))
      return {
        target: i,
        title: "The marker is outside the water container",
        advice:
          "Move the centre of the sensor inside the walls of a tank or pool.",
      };
    if (
      k === "watercontact" &&
      p.links?.some((l) => l.type === "wire") &&
      !r.circuit.sources[i].length
    )
      return {
        target: i,
        title: "The pads need power",
        advice: "Connect a gold wire from a battery to this Water contact.",
      };
    if (electricLoad(k) && r.power.missingSupply(i))
      return {
        target: i,
        title: "A signal needs power too",
        advice:
          "Keep the blue signal wire. Add a gold wire from a battery to this device.",
      };
    if (k === "fuse" && r.power.blown.has(i))
      return {
        target: i,
        title: "Too much current",
        advice:
          "Try one fewer device after this fuse or add a resistor. Reset to replace the fuse.",
      };
    if (k === "battery" && !r.power.charge[i]) {
      const button = r.circuit.sources[i].find(
        (j) =>
          r.parts[j].kind === "button" &&
          r.circuit.sources[j].some((s) => r.circuit.active[s]),
      );
      if (button !== undefined)
        return {
          target: button,
          title: "Battery empty",
          advice:
            "Hold this button to recharge. Switch off devices to fill the battery faster.",
        };
      return {
        target: i,
        title: "Battery empty",
        advice:
          "Wire a spinning generator or a lit solar panel to it. You can also raise Starting charge in Properties.",
      };
    }
    if (!manualControl(k) || p.locked || p.frozen) continue;
    const outputs = p.links?.filter(
      (l) => l.type === "wire" && !r.gone.has(l.to),
    );
    if (!outputs?.length) continue;
    const name = k === "switch" ? "toggle" : "button";
    const output = outputs.find(
      (l) =>
        !manualControl(r.parts[l.to].kind) &&
        r.circuit.sources[l.to].some(
          (j) =>
            r.parts[j].kind === "battery" &&
            !r.gone.has(j) &&
            !r.parts[j].locked &&
            !r.parts[j].frozen,
        ),
    );
    if (output)
      return {
        target: i,
        title: "Power goes around the " + name,
        advice:
          "Reset and select this " +
          name +
          ". In Connect parts, route the battery through it. A direct wire keeps the " +
          defs[r.parts[output.to].kind].name.toLowerCase() +
          " on.",
      };
    if (!r.circuit.sources[i].some((j) => !r.gone.has(j)))
      return {
        target: i,
        title: "This " + name + " needs power",
        advice:
          "Reset and wire a battery to this " +
          name +
          ". Keep the wire from it to the device.",
      };
  }
}
function lampHint(r: Run): MachineHint | undefined {
  for (let i = 0; i < r.parts.length; i++) {
    if (r.parts[i].kind !== "lamp" || r.circuit.active[i] || r.gone.has(i))
      continue;
    const sources = r.circuit.sources[i].filter((j) => !r.gone.has(j));
    if (!sources.length)
      return {
        target: i,
        title: "Want this bulb to glow?",
        advice:
          "It has no wire bringing power in. Reset and connect a wire from a battery to the bulb.",
      };
    // A sensor, timer or puzzle sequence can be waiting for its cue.
    if (sources.length !== 1 || r.circuit.active[sources[0]]) continue;
    const target = sources[0];
    if (r.power.blown.has(target))
      return {
        target,
        title: "The fuse blew",
        advice:
          "Too much current stopped power reaching the bulb. Try adding a resistor before the fuse.",
      };
    if (
      r.parts[target].kind === "button" &&
      r.circuit.sources[target].some((j) => r.circuit.active[j])
    )
      return {
        target,
        title: "Want this bulb to glow?",
        advice: "Hold this button to let power reach the bulb.",
      };
    if (
      r.parts[target].kind === "switch" &&
      r.circuit.sources[target].some((j) => r.circuit.active[j])
    )
      return {
        target,
        title: "Want this bulb to glow?",
        advice:
          "Follow its wire to this toggle. Tap the toggle to send power to the bulb.",
      };
  }
}

// One suggestion at a time. Read only the live run, including after a seek.
export function machineHint(
  r: Run,
  keepCandleLit = false,
): MachineHint | undefined {
  if (r.ticks < 30) return;
  for(const target of r.factory.late)return {target,title:"The signal ended too soon",advice:"Move this scanner closer to the arrow. The box needs to reach it while the scanner is green."};
  for(const target of r.factory.jams) return {target,title:"No room for a box",advice:"Clear a space under the feeder or slow it down with Drop interval in Properties."};
  for(const target of r.factory.rejected)return {target,title:"Wrong label",advice:"Match the shape in Parcel label or use a Label press before the bin."};
  if (r.ticks >= 120) {
    const power = powerHint(r);
    if (power) return power;
  }
  if (r.ticks >= 120 && r.air.enabled) {
    for (const target of r.air.missing) {
      if (!r.gone.has(target) && r.air.pressure(target) < 0.01)
        return {
          target,
          title: "Waiting for air",
          advice:
            r.parts[target].kind === "airtank"
              ? "Connect a compressor or raise Starting air in Properties."
              : "Choose Connections on a compressor, then Air hose and tap this part.",
        };
    }
    const target = r.parts.findIndex(
      (p, i) =>
        p.kind === "airvalve" &&
        !r.gone.has(i) &&
        !r.circuit.active[i] &&
        r.air.pressure(i) > 0.1,
    );
    if (target >= 0)
      return {
        target,
        title: "The valve is closed",
        advice: "Tap its handle during Play to let air through.",
      };
  }
  for (const [target, pressure] of r.hydraulics.pressure) {
    const p = r.parts[target];
    if (!pressure || r.gone.has(target)) continue;
    if (cylinder(p.kind) && !p.fixed)
      return {
        target,
        title: "The base is loose",
        advice: "Reset and pin the piston or lift base so its plate can move.",
      };
    if ((p.kind === "watermotor" || p.kind === "airmotor") && p.fixed)
      return {
        target,
        title: "The shaft is pinned",
        advice: "Reset and unpin the motor to let it spin.",
      };
    const s = r.hydraulics.cylinders.get(target);
    if (s?.blocked)
      return {
        target,
        title: "The plate has stopped",
        advice:
          !Number.isFinite(s.load) || s.load === 0
            ? "Reset and leave space ahead of the plate. Try a shorter Travel in Properties."
            : p.kind === "airpiston"
              ? "Increase Piston area in Advanced or try a lighter load."
              : "Raise the pump’s Pressure or increase Piston area in Advanced. Try a lighter load.",
      };
  }
  for (const target of r.plumbing.blocked)
    return {
      target,
      title: "The tap is closed",
      advice: "Tap the red handle during Play to let water through.",
    };
  for (const target of r.plumbing.uphill)
    if (!r.gone.has(target))
      return {
        target,
        title: "The outlet is too high",
        advice: r.hydraulics.pressure.has(target)
          ? "Move the pump higher or raise Pressure in the pump’s Properties. A tank needs to be above the machine."
          : "Move this outlet lower than the water feeding it. A pump can push water uphill.",
      };
  if (r.ticks >= 120) {
    for (const [target, p] of r.parts.entries())
      if (
        p.kind === "watercontact" &&
        !r.gone.has(target) &&
        !r.waterControls.wet.has(target) &&
        p.links?.some((l) => l.type === "wire")
      )
        return {
          target,
          title: "The pads are dry",
          advice:
            "Aim a pump at the drop between the pads, or move the contact below the waterline.",
        };
    for (const [target, s] of r.reservoirs.stores) {
      const p = r.parts[target];
      if (!reservoir(p.kind) || r.gone.has(target)) continue;
      if (s.received && s.released && s.amount <= 1 && r.circuit.active[target])
        return {
          target,
          title: "Water runs straight out",
          advice:
            "Tap the tank or pool to close the drain. Watch the level rise.",
        };
      if (
        s.amount &&
        !r.circuit.active[target] &&
        pipes(p).some((l) => l.type !== "overflow")
      )
        return {
          target,
          title: "The bottom drain is closed",
          advice:
            "Tap the tank or pool during Play to send water down the tube.",
        };
    }
    for (const target of r.plumbing.dry)
      if (!r.gone.has(target))
        return {
          target,
          title: "This inlet needs water",
          advice:
            "Reset, select a pump or a fitting with a free outlet, then choose Connect parts → Water tube and tap this part.",
        };
    for (const target of r.plumbing.funnels)
      if (!r.gone.has(target) && !r.plumbing.caught.has(target))
        return {
          target,
          title: "The funnel is dry",
          advice: "Try moving the wide end under a stream of falling drops.",
        };
  }
  for (const [i, board] of r.circuit.programs) {
    if (r.gone.has(i)) continue;
    if (!r.parts[i].links?.some((l) => l.type === "wire" && !r.gone.has(l.to)))
      return {
        target: i,
        title: "What should this board control?",
        advice:
          "Reset and connect a wire from the Program board to a Wind-up bot or bulb.",
      };
    if (board.current?.until === "signal") {
      const incoming = r.circuit.sources[i].filter((j) => !r.gone.has(j));
      if (!incoming.length)
        return {
          target: i,
          title: "The board needs a signal",
          advice:
            "Wire a button or sensor into the board. Connect a battery to the button first. You can also choose seconds in Program.",
        };
      if (board.elapsed > 240) {
        const button = incoming.find((j) => r.parts[j].kind === "button");
        if (button !== undefined)
          return {
            target: button,
            title: "Waiting for a tap",
            advice: r.circuit.active[button]
              ? "Let go of this button, then tap it again."
              : "Tap this button to start the next step.",
          };
        if (board.elapsed > 960) {
          const sensors = incoming.filter((j) => r.parts[j].kind === "sensor");
          const bot = r.parts[i].links?.find(
            (l) =>
              l.type === "wire" &&
              !r.gone.has(l.to) &&
              r.parts[l.to].kind === "robot",
          );
          // A missed turn can be at either end of a patrol.
          let sensor = sensors[0];
          if (bot && sensors.length > 1) {
            const { x, y } = r.parts[bot.to];
            const distance = (j: number) =>
              Math.hypot(r.parts[j].x - x, r.parts[j].y - y);
            for (const j of sensors)
              if (distance(j) < distance(sensor)) sensor = j;
          }
          if (sensor !== undefined)
            return {
              target: sensor,
              title: "Still waiting for a signal",
              advice: bot
                ? "Move this sensor closer to the bot’s path and point it at the bot. Leave room for the bot to move out of view."
                : "Point this sensor at a moving part. Let the part move out of view and come back.",
            };
        }
      }
    }
  }
  const drive = driveHint(r);
  if (drive) return drive;
  for (const target of r.actions.steamBlocks.values())
    return {
      target,
      title: "Steam stops here",
      advice: "Move this part to one side or swap it for a Mesh deck so the steam can reach higher.",
    };
  if (!keepCandleLit) {
    for (const [i, target] of r.actions.sheltered)
      if (!r.gone.has(i) && !r.gone.has(target))
        return {
          target,
          title: "This part blocks the air",
          advice:
            "Want the candle to go out? Move this part so the air jet can reach the flame.",
        };
  }
  if (r.nearMiss) {
    const { ball, bin } = r.nearMiss;
    const p = r.parts[ball],
      basket = r.parts[bin];
    if (
      !r.caught.has(ball) &&
      !r.gone.has(ball) &&
      !r.gone.has(bin) &&
      local(basket, p.x, p.y)[1] > -basket.h / 2
    )
      return {
        target: bin,
        title: "Just missed the basket!",
        advice:
          "Turn on motion trails to see the ball’s path. Try moving the basket or changing the ramp angle.",
      };
  }
  for (const ray of r.actions.rays) {
    const target = ray.target;
    if (
      r.parts[target]?.kind !== "forcefield" ||
      r.gone.has(target) ||
      !r.circuit.active[target] ||
      ray.band > 2 ||
      !r.actions.rays.some(
        (other) =>
          other.source === ray.source &&
          other.band === 3 &&
          r.parts[other.target]?.kind === "prism",
      )
    )
      continue;
    const toggle = r.circuit.sources[target].find(
      (i) => r.parts[i].kind === "switch" && r.circuit.active[i],
    );
    if (toggle !== undefined)
      return {
        target: toggle,
        title: "A colour is missing",
        advice: `The force field blocks the ${["red", "green", "blue"][ray.band]} beam. Tap this toggle to let it through.`,
      };
  }
  if (r.ticks >= 120) return cargoHint(r) ?? lampHint(r);
}
