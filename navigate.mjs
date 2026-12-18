// Read-only source lookup. Parse only authored modules and tests, without running them.
import ts from "typescript";
import { readFileSync, readdirSync } from "node:fs";
const args = process.argv.slice(2);
const [mode, key] = args;
const option = (name) =>
  args.find((a) => a.startsWith(name + "="))?.slice(name.length + 1);
const file = option("--file"),
  show = args.includes("--show");
const usage =
  "npm run -s find -- symbol|action|part NAME [--file=src/name.ts] [--show]";
if (
  !["symbol", "action", "part"].includes(mode) ||
  !key ||
  args.slice(2).some((a) => a !== "--show" && !a.startsWith("--file="))
) {
  console.error(usage);
  process.exit(2);
}
const files = ["src", "tests"].flatMap((dir) =>
  readdirSync(dir)
    .sort()
    .filter((f) => /\.(ts|mjs)$/.test(f))
    .map((f) => dir + "/" + f),
);
const hits = [],
  tests = [],
  references = [];
let known = false;
for (const path of files) {
  const source = readFileSync(path, "utf8");
  if (!source.includes(key.split(".").at(-1))) continue;
  const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  const isTest = path.startsWith("tests/");
  const line = (pos) => tree.getLineAndCharacterOfPosition(pos).line + 1;
  function add(out, n, name) {
    if (file && file !== path && !isTest) return;
    const location = path + ":" + line(n.getStart(tree)) + "-" + line(n.end);
    if (
      out === references &&
      out.some((item) => item.location === location && item.name === name)
    )
      return;
    out.push({ location, name, node: n });
  }
  function visit(n, scope = "") {
    const name = n.name?.text;
    if (
      ts.isVariableDeclaration(n) ||
      ts.isFunctionDeclaration(n) ||
      ts.isClassDeclaration(n) ||
      ts.isTypeAliasDeclaration(n) ||
      ts.isInterfaceDeclaration(n) ||
      ts.isMethodDeclaration(n)
    ) {
      if (name) scope = ts.isMethodDeclaration(n) ? scope + "." + name : name;
      if (
        name &&
        !isTest &&
        mode === "symbol" &&
        (name === key || scope === key)
      )
        add(hits, n, scope);
    }
    if (
      mode === "action" &&
      !isTest &&
      ts.isIfStatement(n) &&
      ts.isBinaryExpression(n.expression) &&
      n.expression.left.getText(tree) === "op" &&
      n.expression.right.text === key
    )
      add(hits, n, scope + " action " + key);
    if (ts.isCaseClause(n) && ts.isStringLiteral(n.expression)) {
      if (
        mode === "action" &&
        n.expression.text === key &&
        !isTest &&
        n.parent.parent.expression.getText(tree) === "op"
      )
        add(hits, n, scope + " case " + key);
      scope = "case " + n.expression.text;
    }
    if (mode === "part" && !isTest) {
      if (
        ts.isPropertyAssignment(n) &&
        name === key &&
        ["catalog", "tips", "interactions", "labControls", "surfaces"].includes(
          scope,
        )
      ) {
        if (path === "src/registry.ts" && scope === "catalog") known = true;
        add(hits, n, scope + "." + key);
      }
      if (ts.isStringLiteral(n) && n.text === key && scope !== "interactions")
        add(references, n, scope || "module");
    }
    if (
      isTest &&
      ts.isCallExpression(n) &&
      n.expression.getText(tree) === "test" &&
      n.arguments.length &&
      n.getText(tree).includes(key)
    ) {
      add(tests, n, n.arguments[0].getText(tree));
      return;
    }
    ts.forEachChild(n, (child) => visit(child, scope));
  }
  visit(tree);
  if (isTest && path.endsWith(".mjs")) {
    const lines = source
      .split("\n")
      .flatMap((s, i) => (s.includes(key) ? [i + 1] : []));
    if (lines.length)
      tests.push({
        location: path + ":" + lines.slice(0, 5).join(","),
        name: "script",
      });
  }
}
if (
  (mode === "part" && !known) ||
  (!hits.length && !(mode === "part" && references.length))
) {
  console.error("No matching " + mode + " in scope: " + key);
  process.exit(1);
}
const ambiguous = mode !== "part" && hits.length > 1;
if (ambiguous)
  console.log("Multiple matches. Narrow by --file or Class.method.");
for (const hit of hits.slice(0, 20)) {
  console.log(hit.location, hit.name);
  if (show && !ambiguous) console.log(hit.node.getText());
}
if (hits.length > 20)
  console.log("+" + (hits.length - 20) + " more definitions");
for (const [label, items, limit] of [
  ["Literal references", references, 10],
  ["Related tests (text matches)", tests, 6],
]) {
  if (!items.length) continue;
  console.log(label);
  for (const item of items.slice(0, limit))
    console.log(item.location, item.name);
  if (items.length > limit)
    console.log(
      "+" +
        (items.length - limit) +
        " more." +
        (items === references ? " Narrow by --file." : ""),
    );
}
