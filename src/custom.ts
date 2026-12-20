import { defs, type Part } from "./registry.ts";
import type { Level } from "./levels.ts";
import type { Design } from "./storage.ts";
export const objectives = {
  dispatch:"Deliver a matching parcel to every delivery bin",
  bell: "Ring every bell",
  lamp: "Light all bulbs together",
  balloon: "Pop all balloons",
  glass: "Break every glass panel",
  cat: "Wake every cat",
  bucket: "Fill all buckets with water",
  bin: "Catch a ball in a basket",
};
export type Rules = {
  goal: keyof typeof objectives;
  stock: Record<string, number>;
  par: number;
  bonus: number;
};
export function rules(obj: Rules, parts: Part[]): Rules {
  const invalid = () => {
    throw Error("Invalid puzzle");
  };
  if (
    !obj ||
    typeof obj.goal !== "string" ||
    !Object.hasOwn(objectives, obj.goal) ||
    !parts.some((p) => p.kind === obj.goal) ||
    !obj.stock ||
    !Number.isInteger(obj.par) ||
    obj.par < 1 ||
    obj.par > 100 ||
    !Number.isInteger(obj.bonus) ||
    obj.bonus < 1 ||
    obj.bonus > 120
  )
    invalid();
  const stock: Rules["stock"] = {};
  for (const [k, n] of Object.entries(obj.stock)) {
    if (!Object.hasOwn(defs, k) || !Number.isInteger(n) || n < 1 || n > 100)
      invalid();
    stock[k] = n;
  }
  if (!Object.keys(stock).length) invalid();
  return { goal: obj.goal, stock, par: obj.par, bonus: obj.bonus };
}
export function custom(d: Design): Level {
  const { goal, stock, par, bonus } = rules(d.puzzle!, d.parts);
  const targets = d.parts.flatMap((p, i) => (p.kind === goal ? [i] : []));
  return {
    title: d.title,
    setup: d.parts,
    stock,
    goal: objectives[goal] + ".",
    par,
    bonus,
    win: (r) =>
      goal==="dispatch"?targets.every(i=>r.circuit.count[i]>0):goal === "bin"
        ? [...r.caught].some(
            (i) =>
              defs[r.parts[i].kind].round &&
              defs[r.parts[i].kind].group === "Balls",
          )
        : targets.every((i) =>
            goal === "bell"
              ? r.rings.has(i)
              : goal === "lamp"
                ? r.circuit.active[i]
                : goal === "cat"
                  ? r.circuit.hits.has(i)
                  : goal === "bucket"
                    ? r.machines.buckets.has(i)
                    : r.gone.has(i),
          ),
  };
}
