import { starter, type Program } from "./program.ts";
export type Part = {
  program?: Program;
  stroke?: number;
  area?: number;
  autoFill?: boolean;
  startAt?: number;
  stopAt?: number;
  initialWater?: number;
  drainRate?: number;
  initialCharge?: number;
  currentLimit?: number;
  channel?: number;
  band?: number;
  intensity?: number;
  beamWidth?: number;
  split?: number;
  polar?: number;
  powered?: boolean;
  assist?: boolean;
  motion?: import("./motion.ts").Motion;
  links?: Link[];
  group?: number;
  spool?: number;
  minRope?: number;
  maxRope?: number;
  stopMode?: "coast" | "brake" | "lock";
  torque?: number;
  accel?: number;
  rolling?: number;
  weight?: number;
  friction?: number;
  bounce?: number;
  route?: number;
  batchSize?: number;
  initialAir?: number;
  threshold?: number;
  strength?: number;
  delay?: number;
  reverse?: boolean;
  color?: string;
  mirror?: boolean;
  flip?: boolean;
  frozen?: boolean;
  open?: boolean;
  heatVent?: boolean;
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  a: number;
  fixed: boolean;
  locked?: boolean;
};
type Def = {
  name: string;
  w: number;
  h: number;
  color: string;
  density: number;
  bounce: number;
  friction: number;
  fixed: boolean;
  round: boolean;
  group: string;
};

function define(
  group: string,
  name: string,
  w: number,
  h: number,
  color: string,
  density: number,
  bounce: number,
  friction: number,
  fixed = false,
  round = false,
): Def {
  return {
    name,
    w,
    h,
    color,
    density: density * 0.001,
    bounce,
    friction,
    fixed,
    round,
    group,
  };
}
// Insertion order controls tray order only. Capabilities are keyed below.
// prettier-ignore
const catalog = {
  marble: define("Balls", "Ruby marble", 38, 38, "#f32924", 2.6, 0.31, 0.03, false, true),
  steel: define("Balls", "Steel ball", 46, 46, "#9bbad0", 8, 0.14, 0.05, false, true),
  rubber: define("Balls", "Bouncy ball", 52, 52, "#ac52ff", 1.4, 0.95, 0.32, false, true),
  basket: define("Balls", "Basketball", 64, 64, "#ff811f", 0.8, 0.78, 0.42, false, true),
  tennis: define("Balls", "Tennis ball", 40, 40, "#c5db27", 0.67, 0.65, 0.37, false, true),
  wood: define("Balls", "Wood ball", 50, 50, "#cb7833", 0.75, 0.22, 0.23, false, true),
  bowl: define("Balls", "Bowling ball", 60, 60, "#424a87", 4, 0.09, 0.16, false, true),
  balloon: define("Balls", "Balloon", 56, 56, "#fa497b", 0.08, 0.54, 0.12, false, true),
  plank: define("Build", "Oak plank", 190, 22, "#d4843d", 0.8, 0.1, 0.33, true),
  beam: define("Build", "Steel beam", 170, 26, "#889fb3", 7, 0.05, 0.2, true),
  stone: define("Build", "Stone block", 78, 52, "#909393", 3, 0.01, 0.65),
  brick: define("Build", "Brick", 86, 38, "#d15534", 2, 0.03, 0.59),
  crate: define("Build", "Crate", 64, 64, "#c27a36", 0.62, 0.16, 0.44),
  domino: define("Build", "Domino", 14, 78, "#ec4034", 1.4, 0.18, 0.24),
  glass: define("Build", "Glass panel", 140, 16, "#94e9ff", 2.3, 0.12, 0.11, true),
  ice: define("Build", "Ice slide", 180, 22, "#5ad8ff", 0.91, 0.03, 0.001, true),
  foam: define("Build", "Rubber pad", 114, 34, "#37bf83", 1.25, 0.84, 0.8, true),
  wall: define("Build", "Wall", 26, 160, "#377faf", 4, 0.06, 0.49, true),
  grip: define("Build", "Grip mat", 152, 20, "#434855", 1.1, 0, 1, true),
  spring: define("Machines", "Trampoline", 128, 32, "#fc5241", 1, 0.98, 0.2, true),
  belt: define("Machines", "Conveyor", 178, 38, "#405566", 3, 0, 0.6, true),
  pivot: define("Machines", "Seesaw", 210, 20, "#f4ad33", 0.95, 0.14, 0.31),
  wheel: define("Machines", "Small flywheel", 92, 92, "#d69032", 3, 0.21, 0.7, false, true),
  fan: define("Machines", "Air jet", 80, 44, "#19aeb7", 2, 0.1, 0.25, true),
  magnet: define("Machines", "Magnet", 76, 40, "#e13832", 5, 0.06, 0.35, true),
  bell: define("Machines", "Bell", 64, 64, "#ffb71b", 4, 0.42, 0.16, true, true),
  bin: define("Machines", "Basket", 130, 84, "#e79238", 0.9, 0.05, 0.46, true),
  motor: define("Machines", "Motor", 82, 82, "#39acaa", 3, 0.1, 0.84, false, true),
  gear: define("Machines", "Gear", 96, 96, "#e5aa49", 3, 0.1, 0.82, false, true),
  rotor: define("Machines", "Spinner", 190, 24, "#fb8138", 2, 0.2, 0.65),
  gate: define("Machines", "Trapdoor", 146, 18, "#f48c30", 2, 0.05, 0.45, true),
  lift: define("Machines", "Elevator", 140, 26, "#36a9a6", 3, 0.02, 0.67, true),
  piston: define("Machines", "Piston", 42, 90, "#c45842", 4, 0.04, 0.45, true),
  battery: define("Power", "Battery", 54, 78, "#e57836", 2, 0.1, 0.4, true),
  switch: define("Power", "Toggle", 82, 48, "#25ab83", 1, 0.15, 0.3, true),
  button: define("Power", "Button", 60, 42, "#df4d38", 1, 0.15, 0.3, true),
  plate: define("Power", "Pressure plate", 125, 22, "#dc8330", 2, 0.02, 0.8, true),
  controller: define("Power", "Program board", 136, 88, "#22ad9e", 2, 0.12, 0.4, true),
  timer: define("Power", "Timer", 64, 64, "#467abe", 2, 0.2, 0.4, true, true),
  watercontact: define("Power", "Water contact", 86, 46, "#dc853a", 1, 0.1, 0.3, true),
  levelsensor: define("Power", "Water level sensor", 78, 44, "#22b9be", 1, 0.1, 0.3, true),
  sensor: define("Power", "Motion sensor", 74, 42, "#1fa7be", 2, 0.1, 0.3, true),
  lamp: define("Power", "Light bulb", 60, 78, "#edb53e", 1, 0.12, 0.4, true),
  speaker: define("Power", "Speaker", 70, 68, "#825036", 1, 0.15, 0.45, true),
  counter: define("Power", "Counter", 82, 52, "#28766f", 1, 0.15, 0.5, true),
  and: define("Power", "AND gate", 84, 54, "#865fb3", 1, 0.1, 0.5, true),
  or: define("Power", "OR gate", 84, 54, "#865fb3", 1, 0.1, 0.5, true),
  not: define("Power", "NOT gate", 84, 54, "#865fb3", 1, 0.1, 0.5, true),
  pool: define("Effects", "Water", 260, 118, "#32cfff", 1, 0, 0, true),
  gravity: define("Effects", "Gravity zone", 170, 146, "#be81ff", 1, 0, 0, true),
  drag: define("Effects", "Slow zone", 170, 146, "#72fcb2", 1, 0, 0, true),
  portal: define("Effects", "Portal", 86, 86, "#fa6ff4", 1, 0, 0, true, true),
  wind: define("Effects", "Wind tunnel", 200, 100, "#91f7ff", 1, 0, 0, true),
  party: define("Effects", "Confetti", 72, 64, "#e3498c", 2, 0.1, 0.3, true),
  duck: define("Effects", "Rubber duck", 62, 54, "#ffce24", 0.33, 0.55, 0.5),
  robot: define("Effects", "Wind-up bot", 62, 78, "#22adac", 1.3, 0.12, 0.77),
  cat: define("Effects", "Sleepy cat", 84, 58, "#ff9338", 0.7, 0.22, 0.52),
  car: define("Effects", "Toy car", 104, 52, "#e74234", 0.85, 0.11, 0.04),
  bubble: define("Effects", "Bubble", 40, 40, "#6ee6fc", 0.05, 0.74, 0.01, false, true),
  curve: define("Build", "Curved track", 220, 70, "#e69b4a", 1, 0.08, 0.09, true),
  rail: define("Build", "Marble rail", 210, 18, "#52a8ad", 1, 0.03, 0.015, true),
  platform: define("Build", "Platform", 210, 30, "#468bbc", 1.8, 0.01, 0.7, true),
  ramp: define("Build", "Ramp", 174, 24, "#f08f35", 1, 0.11, 0.08, true),
  barrel: define("Balls", "Barrel", 70, 70, "#bc6f32", 1.45, 0.15, 0.27, false, true),
  skate: define("Balls", "Skateboard", 123, 30, "#904bc3", 0.6, 0.15, 0.015),
  cart: define("Balls", "Shopping cart", 108, 78, "#8eadbf", 1, 0.09, 0.025),
  pulley: define("Machines", "Pulley", 70, 70, "#d69032", 2, 0.15, 0.58, true, true),
  claw: define("Machines", "Claw", 88, 67, "#fb9a43", 2, 0.12, 0.37, true),
  gauge: define("Effects", "Pressure gauge", 92, 82, "#269db4", 1, 0.1, 0.3, true),
  ram: define("Machines", "Hydraulic piston", 66, 106, "#e67929", 3, 0.02, 0.6, true),
  hydrolift: define("Machines", "Hydraulic lift", 174, 76, "#27a2aa", 3, 0.02, 0.8, true),
  watermotor: define("Machines", "Water motor", 112, 112, "#2987c1", 0.8, 0.06, 0.5, false, true),
  parcel: define("Build","Parcel",44,42,"#de9241",1,.08,.54,false),
  reader: define("Power","Parcel scanner",132,66,"#1c9f9c",1,.1,.4,true),
  diverter: define("Machines","Parcel diverter",136,62,"#ee8a30",2,.1,.4,true),
  dispatch: define("Machines","Delivery bin",166,88,"#228875",2,.1,.4,true),
  feeder: define("Machines","Parcel feeder",126,82,"#18858a",2,.1,.4,true),
  stamper: define("Machines","Label press",132,74,"#d19028",2,.1,.4,true),
  batch: define("Power","Batch counter",116,76,"#247c80",2,.1,.4,true),
  compressor: define("Effects","Air compressor",108,78,"#9854ce",2,.1,.4,true),
  airtank: define("Effects","Air tank",156,96,"#8154cf",2,.1,.4,true),
  airvalve: define("Effects","Air valve",94,60,"#d65386",2,.1,.4,true),
  airsplit: define("Effects","Air splitter",78,76,"#9461cd",2,.1,.4,true),
  airnozzle: define("Effects","Air nozzle",78,52,"#9064db",2,.1,.4,true),
  airpiston: define("Machines","Air piston",116,76,"#9263ce",3,.02,.8,true),
  airmotor: define("Machines","Air motor",106,106,"#935ac5",.8,.06,.5,false,true),
  inflatable: define("Effects","Inflatable balloon",64,64,"#e44d88",.4,.55,.3,true,true),
  airlauncher: define("Machines","Foam launcher",76,84,"#c251a1",2,.1,.4,true),
  airwhistle: define("Effects","Air whistle",84,76,"#925ccf",2,.1,.4,true),
  pressureswitch: define("Power","Pressure switch",104,78,"#9352c1",2,.1,.4,true),
  pump: define("Effects", "Water pump", 76, 58, "#279ab9", 2, 0.15, 0.2, true),
  tank: define("Effects", "Water tank", 174, 154, "#269fbb", 1, 0.08, 0.4, true),
  basin: define("Effects", "Fillable pool", 296, 132, "#347dd9", 1, 0.08, 0.4, true),
  drain: define("Effects", "Drain", 108, 30, "#49899f", 2, 0.1, 0.36, true),
  tipper: define("Effects", "Tipping bucket", 120, 98, "#eb9539", 1, 0.08, 0.4, true),
  funnel: define("Effects", "Funnel", 112, 72, "#29bcb6", 1, 0.08, 0.22, true),
  elbow: define("Effects", "Elbow joint", 64, 64, "#42bada", 2, 0.1, 0.22, true),
  junction: define("Effects", "T-junction", 94, 60, "#42bada", 2, 0.1, 0.22, true),
  tap: define("Effects", "Water tap", 100, 62, "#e84f42", 2, 0.1, 0.22, true),
  nozzle: define("Effects", "Water nozzle", 52, 70, "#38a7d9", 2, 0.1, 0.22, true),
  bucket: define("Effects", "Bucket", 108, 96, "#398dc9", 1, 0.09, 0.45),
  pipe: define("Effects", "Pipe", 170, 72, "#98becd", 2, 0.01, 0.02, true),
  sticky: define("Effects", "Sticky pad", 136, 22, "#b7e65c", 1.7, 0, 1, true),
  mouse: define("Toys", "Mouse", 59, 42, "#a29cbc", 0.44, 0.13, 0.31),
  cheese: define("Toys", "Cheese", 55, 42, "#ffca40", 0.9, 0.16, 0.37),
  fish: define("Toys", "Fish", 67, 42, "#ff7725", 0.8, 0.3, 0.23),
  train: define("Toys", "Model train", 118, 73, "#30936f", 1.5, 0.09, 0.03),
  toy: define("Toys", "Wind-up toy", 65, 66, "#eb7452", 0.83, 0.54, 0.25),
  keys: define("Toys", "Xylophone", 142, 45, "#ba534b", 2, 0.34, 0.2, true),
  paint: define("Toys", "Paint pot", 66, 72, "#df4296", 1, 0.13, 0.32, true),
  scissors: define("Action", "Scissors", 94, 58, "#ed5241", 1, 0.1, 0.3, true),
  cage: define("Action", "Cage", 142, 150, "#368db3", 2, 0.08, 0.45, true),
  plunger: define("Action", "Plunger", 72, 82, "#ee6132", 1, 0.1, 0.4, true),
  dynamite: define("Action", "Dynamite", 60, 76, "#eb4338", 1, 0.1, 0.4, true),
  tnt: define("Action", "Remote TNT", 70, 68, "#dc3730", 1, 0.1, 0.4, true),
  candle: define("Action", "Candle", 44, 74, "#f7a64b", 1, 0.15, 0.3, true),
  rocket: define("Action", "Star rocket", 58, 104, "#eb4549", 0.7, 0.15, 0.2),
  cannon: define("Action", "Toy cannon", 106, 76, "#4075be", 2, 0.15, 0.3, true),
  popgun: define("Action", "Popgun", 94, 69, "#18afaa", 1, 0.15, 0.3, true),
  glove: define("Action", "Boxing glove", 96, 66, "#e83845", 2, 0.2, 0.4, true),
  mixer: define("Action", "Mixer", 128, 28, "#26afa9", 1, 0.6, 0.22),
  laser: define("Action", "Laser", 78, 48, "#b352ba", 1, 0.1, 0.3, true),
  teapot: define("Action", "Teapot", 102, 76, "#16aba7", 1, 0.2, 0.35, true),
  receiver: define("Power", "Laser eye", 60, 60, "#912fc8", 1, 0.1, 0.2, true, true),
  relay: define("Power", "Relay", 84, 52, "#4284b8", 2, 0.1, 0.3, true),
  latch: define("Power", "Latch", 84, 52, "#309d96", 2, 0.1, 0.3, true),
  xor: define("Power", "XOR gate", 84, 52, "#9951bd", 2, 0.1, 0.3, true),
  generator: define("Power", "Generator", 78, 78, "#ef9531", 2, 0.1, 0.4, false, true),
  turbine: define("Machines", "Turbine", 100, 100, "#4fc5b6", 1, 0.14, 0.3, false, true),
  ratchet: define("Machines", "Ratchet", 88, 88, "#af734d", 2, 0.12, 0.7, false, true),
  drum: define("Toys", "Bass drum", 98, 70, "#d82e4f", 2, 0.8, 0.2, true),
  chimes: define("Toys", "Chimes", 86, 83, "#57ccbd", 1, 0.45, 0.3, true),
  gong: define("Toys", "Gong", 92, 92, "#eaa12c", 3, 0.3, 0.4, true, true),
  snare: define("Toys", "Snare drum", 104, 42, "#4881cb", 2, 0.91, 0.23, true),
  cymbal: define("Toys", "Cymbal", 126, 25, "#f9c242", 1, 0.36, 0.07, true),
  beach: define("Balls", "Beach ball", 82, 82, "#fb5d57", 0.18, 0.66, 0.19, false, true),
  golf: define("Balls", "Golf ball", 29, 29, "#f1edd7", 1.72, 0.59, 0.21, false, true),
  poolball: define("Balls", "Eight ball", 44, 44, "#382c53", 2.1, 0.63, 0.05, false, true),
  cork: define("Balls", "Cork ball", 52, 52, "#c28c52", 0.23, 0.23, 0.51, false, true),
  baseball: define("Balls", "Baseball", 46, 46, "#fff3d9", 1.2, 0.52, 0.27, false, true),
  yarn: define("Balls", "Yarn ball", 50, 50, "#eb6591", 0.46, 0.08, 0.72, false, true),
  counterweight: define("Build", "Weight", 62, 82, "#465975", 9, 0.01, 0.46),
  raft: define("Build", "Raft", 172, 26, "#d99a4c", 0.24, 0.04, 0.65),
  hay: define("Build", "Hay bale", 92, 66, "#ebb63d", 0.35, 0.02, 0.9),
  cube: define("Build", "Ice cube", 56, 56, "#6ae2fb", 0.92, 0.1, 0.002),
  mesh: define("Build", "Mesh deck", 210, 24, "#6592ab", 1.5, 0.09, 0.48, true),
  nand: define("Power", "NAND gate", 90, 54, "#7754bb", 1, 0.1, 0.3, true),
  nor: define("Power", "NOR gate", 90, 54, "#7754bb", 1, 0.1, 0.3, true),
  pulse: define("Power", "Pulse", 90, 54, "#7754bb", 1, 0.1, 0.3, true),
  toggle: define("Power", "Flip-flop", 90, 54, "#7754bb", 1, 0.1, 0.3, true),
  vortex: define("Effects", "Whirlpool", 182, 182, "#70e9fc", 1, 0, 0, true),
  repel: define("Effects", "Repulsor", 182, 182, "#fba856", 1, 0, 0, true),
  orbit: define("Effects", "Gravity well", 182, 182, "#cf8aff", 1, 0, 0, true),
  float: define("Effects", "Zero gravity", 182, 182, "#9efdd2", 1, 0, 0, true),
  waterwheel: define("Machines", "Water wheel", 132, 132, "#b9602b", 0.55, 0.06, 0.56, false, true),
  flywheel: define("Machines", "Heavy flywheel", 114, 114, "#68708c", 6, 0.18, 0.62, false, true),
  windturbine: define("Machines", "Wind turbine", 144, 200, "#1bafad", 1.1, 0.1, 0.45, true),
  windmill: define("Machines", "Windmill", 120, 120, "#f85544", 0.6, 0.05, 0.29, false, true),
  winch: define("Machines", "Winch", 74, 74, "#439780", 2, 0.15, 0.4, true, true),
  bumper: define("Machines", "Bumper", 64, 64, "#ff425c", 2, 0.95, 0.2, true, true),
  swing: define("Machines", "Rocker", 174, 26, "#ca6b3d", 1, 0.14, 0.64),
  mirror: define("Science", "Mirror", 124, 20, "#4ad3ee", 2, 0.26, 0.16, true),
  prism: define("Science", "Prism", 88, 88, "#9872ed", 2, 0.32, 0.15, true),
  lens: define("Science", "Lens", 34, 142, "#50d3ee", 2, 0.21, 0.15, true),
  splitter: define("Science", "Beam splitter", 94, 22, "#30d6bb", 2, 0.26, 0.16, true),
  colorsensor: define("Science", "Colour sensor", 66, 66, "#8256ce", 2, 0.25, 0.18, true, true),
  solar: define("Science", "Solar panel", 100, 66, "#3273c7", 2, 0.16, 0.22, true),
  blackhole: define("Science", "Black hole", 104, 104, "#9951f6", 1, 0, 0, true, true),
  whitehole: define("Science", "White hole", 104, 104, "#56ddeb", 1, 0, 0, true, true),
  wormhole: define("Science", "Wormhole", 96, 96, "#21e4bc", 1, 0, 0, true, true),
  planet: define("Science", "Gravity planet", 96, 96, "#438deb", 5, 0.34, 0.23, true, true),
  forcefield: define("Science", "Force field", 166, 24, "#41ecdd", 2, 0.82, 0.08, true),
  concave: define("Science", "Concave mirror", 38, 142, "#4fa8ee", 2, 0.25, 0.15, true),
  convex: define("Science", "Convex mirror", 38, 142, "#71c5ec", 2, 0.25, 0.15, true),
  filter: define("Science", "Colour filter", 30, 120, "#ff6078", 2, 0.18, 0.15, true),
  combiner: define("Science", "RGB combiner", 78, 142, "#a785fa", 2, 0.2, 0.2, true),
  grating: define("Science", "Diffraction grating", 26, 124, "#77ddff", 2, 0.2, 0.2, true),
  fibre: define("Science", "Optical fibre", 60, 60, "#2ebead", 1, 0.1, 0.2, true, true),
  photocell: define("Science", "Light switch", 68, 74, "#fda935", 1, 0.12, 0.24, true),
  glassblock: define("Science", "Glass block", 104, 134, "#87ddff", 2.3, 0.17, 0.12, true),
  polarizer: define("Science", "Polarising filter", 92, 92, "#5295cb", 2, 0.2, 0.18, true, true),
  flashlight: define("Science", "Flashlight", 102, 58, "#ffc244", 2, 0.1, 0.34, true),
  north: define("Power", "North magnet", 82, 44, "#fc5360", 5, 0.08, 0.35, true),
  south: define("Power", "South magnet", 82, 44, "#4187ea", 5, 0.08, 0.35, true),
  electro: define("Power", "Electromagnet", 94, 58, "#cc7143", 4, 0.1, 0.3, true),
  cell: define("Power", "Rechargeable battery", 84, 68, "#30b686", 2, 0.14, 0.25, true),
  capacitor: define("Power", "Capacitor", 64, 80, "#469aca", 2, 0.1, 0.22, true),
  resistor: define("Power", "Resistor", 108, 40, "#e4b36c", 1, 0.1, 0.2, true),
  fuse: define("Power", "Fuse", 104, 38, "#e6c468", 1, 0.12, 0.22, true),
  transformer: define("Power", "Transformer", 100, 80, "#e68047", 4, 0.12, 0.33, true),
  tesla: define("Power", "Lightning generator", 82, 120, "#9079f5", 3, 0.11, 0.32, true),
  copper: define("Power", "Copper strip", 136, 24, "#d67b44", 4, 0.16, 0.3, true),
  voltmeter: define("Power", "Voltmeter", 100, 84, "#2b9f96", 2, 0.12, 0.3, true),
  ammeter: define("Power", "Ammeter", 100, 84, "#3f83ca", 2, 0.12, 0.3, true),
};
export type PartKey = keyof typeof catalog;
export const defs: Record<string, Def> = catalog;
export function isPartKey(value: unknown): value is PartKey {
  return typeof value === "string" && Object.hasOwn(catalog, value);
}
export function part(
  kind: string,
  x: number,
  y: number,
  a = kind === "ram" ? 90 : ["mirror", "splitter"].includes(kind) ? 45 : 0,
  w = defs[kind].w,
  h = defs[kind].h,
): Part {
  return {
    kind,
    x,
    y,
    w,
    h,
    a: kind === "ramp" && !a ? 18 : a,
    fixed: defs[kind].fixed,
    ...(kind === "controller" ? { program: starter() } : {}),
    // Absent powered means a pre-upgrade launcher. New pads are passive.
    ...(kind === "spring" ? { powered: false } : {}),
    // Write white explicitly so older designs without a band still play red.
    ...(kind === "laser" || kind === "flashlight" ? { band: 3 } : {}),
  };
}
export const rad = (a: number) => (a * Math.PI) / 180;

export type LinkType =
  | "air"
  | "overflow"
  | "tube"
  | "hose"
  | "chain"
  | "wire"
  | "rope"
  | "coil"
  | "rod"
  | "hinge"
  | "drive";
export type Link = {
  belt?: "open" | "crossed";
  from?: number;
  end?: number;
  damping?: number;
  flex?: boolean;
  length?: number;
  tension?: number;
  to: number;
  type: LinkType;
};
export const instruments: Record<string, string> = {
  drum: "drum",
  chimes: "chimes",
  gong: "gong",
  snare: "snare",
  cymbal: "cymbal",
};
export const zones: string[] = [
  "pool",
  "gravity",
  "drag",
  "wind",
  "portal",
  "vortex",
  "repel",
  "orbit",
  "float",
  "blackhole",
  "whitehole",
  "wormhole",
] satisfies PartKey[];
export const drives: string[] = [
  "motor",
  "gear",
  "rotor",
  "pivot",
  "wheel",
  "mixer",
  "turbine",
  "generator",
  "ratchet",
  "waterwheel",
  "airmotor",
  "watermotor",
  "flywheel",
  "windmill",
  "swing",
] satisfies PartKey[];
export const tappable: string[] = [
  "tank",
  "basin",
  "diverter",
  "airvalve", "inflatable",
  "tap",
  "switch",
  "button",
  "plunger",
  "scissors",
  "cage",
  "cannon",
  "popgun",
  "glove",
] satisfies PartKey[];
export const devices: string[] = [
  "receiver",
  "relay",
  "latch",
  "xor",
  "generator",
  "turbine",
  "ratchet",
  "drum",
  "chimes",
  "gong",
  "snare",
  "cymbal",
] satisfies PartKey[];
export const channels: string[] = [
  "blackhole",
  "whitehole",
  "wormhole",
  "fibre",
] satisfies PartKey[];
export const conductors: string[] = [
  "steel",
  "beam",
  "copper",
] satisfies PartKey[];
export const electrical: string[] = [
  "watercontact",
  "cell",
  "capacitor",
  "resistor",
  "fuse",
  "transformer",
  "voltmeter",
  "ammeter",
  "steel",
  "beam",
  "copper",
] satisfies PartKey[];
export const sendsPower: string[] = [
  "reader", "dispatch", "batch",
  "pressureswitch",
  "battery",
  "controller",
  "timer",
  "plate",
  "switch",
  "sensor",
  "levelsensor",
  "watercontact",
  "and",
  "or",
  "not",
  "counter",
  "button",
  "bell",
  "cat",
  "plunger",
  "receiver",
  "relay",
  "latch",
  "xor",
  "generator",
  "turbine",
  "windturbine",
  "drum",
  "chimes",
  "gong",
  "snare",
  "cymbal",
  "nand",
  "nor",
  "pulse",
  "toggle",
  "colorsensor",
  "solar",
  "photocell",
  "cell",
  "capacitor",
  "resistor",
  "fuse",
  "transformer",
  "voltmeter",
  "ammeter",
  "steel",
  "beam",
  "copper",
] satisfies PartKey[];
export const manualControl = (k: string) => k === "switch" || k === "button";
export const generates = (k: string) =>
  k === "generator" || k === "solar" || k === "turbine" || k === "windturbine";
export const batterySeconds = 20;
export const carriesPower = (k: string) =>
  k === "battery" || generates(k) || manualControl(k) || electrical.includes(k);
const loads = new Set<string>([
  "lamp", "speaker", "motor", "rotor", "mixer", "fan", "belt", "winch",
  "electro", "tesla", "laser", "flashlight", "compressor", "pump", "forcefield",
] satisfies PartKey[]);
export function electricLoad(k: string) {
  return loads.has(k);
}
export const takesPower: string[] = [
  "watercontact",
  "switch",
  "button",
  "battery",
  "controller",
  "timer",
  "lamp",
  "counter",
  "and",
  "or",
  "not",
  "speaker",
  "motor",
  "rotor",
  "gate",
  "lift",
  "piston",
  "belt",
  "fan",
  "magnet",
  "party",
  "robot",
  "car",
  "bell",
  "wind",
  "gravity",
  "drag",
  "portal",
  "claw",
  "diverter", "batch", "feeder", "stamper",
  "compressor",
  "pump",
  "train",
  "toy",
  "plunger",
  "scissors",
  "cage",
  "cannon",
  "popgun",
  "glove",
  "dynamite",
  "tnt",
  "rocket",
  "mixer",
  "candle",
  "laser",
  "teapot",
  "relay",
  "latch",
  "xor",
  "drum",
  "chimes",
  "gong",
  "snare",
  "cymbal",
  "nand",
  "nor",
  "pulse",
  "toggle",
  "vortex",
  "repel",
  "orbit",
  "float",
  "winch",
  "swing",
  "bumper",
  "blackhole",
  "planet",
  "forcefield",
  "wormhole",
  "flashlight",
  "cell",
  "capacitor",
  "resistor",
  "fuse",
  "transformer",
  "voltmeter",
  "ammeter",
  "steel",
  "beam",
  "copper",
  "tesla",
  "electro",
] satisfies PartKey[];
const labArtwork = [
  "concave",
  "convex",
  "filter",
  "combiner",
  "grating",
  "fibre",
  "photocell",
  "glassblock",
  "polarizer",
  "flashlight",
  "north",
  "south",
  "electro",
  "cell",
  "capacitor",
  "resistor",
  "fuse",
  "transformer",
  "tesla",
  "copper",
  "voltmeter",
  "ammeter",
] satisfies PartKey[];
const rollingKeys = ["skate", "car", "cart", "train"] satisfies PartKey[];
export const spectrum = [
  "#ff144e",
  "#18f773",
  "#3387ff",
  "#fff6cf",
  "#ffda18",
  "#20efff",
  "#fe48fb",
];
export const bands = [
  "Red",
  "Green",
  "Blue",
  "White",
  "Yellow",
  "Cyan",
  "Magenta",
];

export const rolling = new Set<string>(rollingKeys);
export const labParts = new Set<string>(labArtwork);
export const labStart = Object.keys(catalog).length - labParts.size;
// Compatibility names refer to the input and output sides of a wire.
export const inputs: string[] = sendsPower;
export const outputs: string[] = takesPower;

export const opticalBounds = {
  intensity: [0.1, 3],
  beamWidth: [1, 14],
  split: [0.05, 0.95],
  polar: [0, 180],
} as const;
