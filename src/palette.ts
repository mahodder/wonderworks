type Paint = string | CanvasGradient;
const ink = "#291f32",
  cream = "#fff5c5",
  recess = "#18263b";
const paths = new Map<string, Path2D>();
// Fixed outlines shared by every instance. Dynamic lengths use canvas primitives.
function outline(d: string) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  return path;
}
export function palette(c: CanvasRenderingContext2D, color: string) {
  c.lineJoin = "round";
  c.lineCap = "round";
  function stops(g: CanvasGradient, colors: string[]) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function shade(y: number, h: number, ...colors: string[]) {
    return stops(c.createLinearGradient(0, y, 0, y + h), colors);
  }
  function steel(y: number, h: number) {
    return shade(y, h, "#f2fffe", "#b2d1de", "#617d97", "#394361", "#8faabe");
  }
  function brass(y: number, h: number) {
    return shade(y, h, cream, "#ffd06c", "#ef952b", "#93401d", "#ffc450");
  }
  function enamel(y: number, h: number) {
    return shade(y, h, cream, color, color, "#293048");
  }
  function fill(f: Paint, l = 0, path?: Path2D) {
    c.fillStyle = f;
    if (path) c.fill(path);
    else c.fill();
    if (l) {
      c.strokeStyle = ink;
      c.lineWidth = l;
      if (path) c.stroke(path);
      else c.stroke();
    }
  }
  function shape(d: string, f: Paint, l = 0) {
    fill(f, l, outline(d));
  }
  function stroke(d: string, f: Paint, l: number) {
    c.lineWidth = l;
    c.strokeStyle = f;
    c.stroke(outline(d));
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    f: Paint,
    l = 0,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(f, l);
  }
  function dot(x: number, y: number, r: number, f: Paint, l = 0) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    fill(f, l);
  }
  function screw(x: number, y: number, r: number) {
    dot(x, y + 0.5, r + 0.6, ink);
    dot(x, y, r, brass(y - r, 2 * r), 0.8);
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    stroke("M-.47 .47L.47 -.47", ink, 0.37);
    c.restore();
  }
  function shadow() {
    c.shadowColor = "#09182980";
    c.shadowBlur = 4;
    c.shadowOffsetY = 3;
  }
  function clear() {
    c.shadowColor = "transparent";
  }

  function line(x: number, y: number, u: number, v: number, f: Paint, l = 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.lineWidth = l;
    c.strokeStyle = f;
    c.stroke();
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    f: Paint = cream,
    width = 200,
  ) {
    c.font = "900 " + size + "px Nunito,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = f;
    c.fillText(text, x, y, width);
  }
  return {
    line,
    label,
    ink,
    cream,
    recess,
    stops,
    shade,
    steel,
    brass,
    enamel,
    fill,
    shape,
    stroke,
    box,
    dot,
    screw,
    shadow,
    clear,
  };
}
