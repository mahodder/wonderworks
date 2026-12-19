import M from "matter-js";
import type { Part } from "./registry.ts";

export type StopCause =
  | "Jammed"
  | "Fixed"
  | "Ratchet"
  | "Blocked"
  | "Locked"
  | "Upper limit"
  | "Lower limit"
  | "Overload"
  | "Held";
type MotorState = {
  train?: ReadonlyMap<number, number>;
  label: StopCause | "Coasting" | "Braking" | "Braked" | "Stalled" | "";
  warning: boolean;
  slow: number;
  flash: number;
  threshold: number;
  cause?: StopCause;
};

// Only a Run owns these readings. Never store transient stalls in a design.
export class Motors {
  states = new Map<number, MotorState>();
  drives = new Map<number, ReadonlyMap<number, number>>();
  held = new Map<M.Body, number>();
  constructor(parts: Part[]) {
    parts.forEach((p, i) => {
      if (p.kind === "motor")
        this.states.set(i, {
          label: "",
          warning: false,
          slow: 0,
          flash: 0,
          threshold: 0,
        });
    });
  }
  // Restore the locked angle even when a crank or impact pushes on the shaft.
  holdAngles() {
    for (const [body, angle] of this.held) {
      if (body.angle !== angle) M.Body.setAngle(body, angle);
      M.Body.setAngularVelocity(body, 0);
    }
  }
  read(parts: Part[], bodies: M.Body[], on: boolean[], gone: Set<number>) {
    for (const [i, state] of this.states) {
      if (gone.has(i)) continue;
      const p = parts[i],
        b = bodies[i],
        speed = Math.abs(b.angularVelocity);
      const moving = speed > 0.0001;
      state.warning = false;
      if (!on[i]) {
        state.slow = 0;
        if (p.stopMode === "lock") state.label = "Locked";
        else if (p.stopMode === "coast") state.label = moving ? "Coasting" : "";
        else {
          state.label = moving ? "Braking" : state.flash > 0 ? "Braked" : "";
        }
        if (state.flash > 0) state.flash--;
        continue;
      }
      state.flash = 0;
      // Observe actual progress after contacts. Slow acceleration alone is
      // expected with high reflected inertia, so scale the test by available torque.
      const travel = Math.abs(b.angle - (p.a * Math.PI) / 180);
      state.slow =
        !state.cause && travel < state.threshold ? state.slow + 1 : 0;
      state.label = state.cause ?? (state.slow >= 30 ? "Stalled" : "");
      state.warning =
        !!state.label &&
        !["Upper limit", "Lower limit", "Held"].includes(state.label);
    }
  }
}
