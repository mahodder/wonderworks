import { Screening, type Board } from "./cinema.ts";
import { icon } from "./icons.ts";
import { draw, canvas } from "./render.ts";
import { audioView, motionAudio, sound, unlock, recordMix } from "./audio.ts";
import { supported, clip } from "./clips.ts";
import type { Part } from "./registry.ts";
import type { Recording } from "./replay.ts";
import "./theatre.css";

const control = (
  id: string,
  image: Parameters<typeof icon>[0],
  label: string,
) =>
  `<button data-cine="${id}" title="${label}" aria-label="${label}">${icon(image)}<span>${label}</span></button>`;

export class Theatre {
  private panel = document.createElement("section");
  private film: Screening;
  private playing = true;
  private slow = true;
  private track: boolean;
  private filming = false;
  private preparing = false;
  private dirty = true;
  private game = document.querySelector<HTMLElement>("#game")!;
  private make: () => Screening;
  private timeline: HTMLProgressElement;
  private clock: HTMLElement;
  private note: HTMLElement;
  private observer = new ResizeObserver(() => (this.dirty = true));
  constructor(
    parts: Part[],
    gravity: number,
    private board: Board,
    events: Recording["events"],
    end: number,
    reduced: MediaQueryList,
    private close: () => void,
  ) {
    this.make = () => new Screening(parts, gravity, board, events, end, sound);
    this.film = this.make();
    this.track = !reduced.matches;
    this.slow = !reduced.matches;
    this.panel.id = "cinema";
    this.panel.setAttribute("aria-label", "Cinematic replay");
    this.panel.innerHTML = `<div class="movieBar"><div class="movieTime">${icon("Clapperboard")}<strong>Cinematic replay</strong><progress aria-label="Replay progress" max="${end}" value="0"></progress><output></output></div>
 <div class="movieKeys">${control("restart", "RefreshCw", "Restart")}${control("pause", "Pause", "Pause")}${control("track", "Route", "Auto camera")}${control("slow", "Snail", "Slow highlights")}${control("hide", "Maximize", "Hide controls")}${supported() ? control("save", "Download", "Save clip") : ""}${control("exit", "X", "Exit")}</div>
 <div role="status"></div></div>`;
    this.timeline = this.panel.querySelector("progress")!;
    this.clock = this.panel.querySelector("output")!;
    this.note = this.panel.querySelector('[role="status"]')!;
    this.game.classList.add("screening");
    this.game.append(this.panel);
    this.observer.observe(canvas);
    this.panel.onclick = (e) => {
      const button = (e.target as Element).closest<HTMLElement>("[data-cine]");
      if (button) this.action(button.dataset.cine!);
      else if (e.target === this.panel)
        this.present(!this.panel.classList.contains("present"));
    };
    this.controls();
    this.button("pause").focus();
  }
  private button(id: string) {
    return this.panel.querySelector<HTMLButtonElement>(`[data-cine="${id}"]`)!;
  }
  private present(hide: boolean) {
    this.panel.classList.toggle("present", hide);
    if (!hide) this.button("hide").focus();
  }
  private controls() {
    const done = this.film.finished;
    const b = this.button("pause"),
      label = done ? "Replay" : this.playing ? "Pause" : "Play";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML =
      icon(done ? "RefreshCw" : this.playing ? "Pause" : "Play") +
      "<span>" +
      label +
      "</span>";
    this.button("track").setAttribute("aria-pressed", String(this.track));
    this.button("slow").setAttribute("aria-pressed", String(this.slow));
    if (supported()) this.button("save").disabled = this.filming;
    this.note.textContent = this.filming
      ? "Recording with game sound · Pause to finish"
      : done
        ? "Replay finished. Exit to return to your machine."
        : "Tap the board to hide or show controls." +
          (supported() ? " Save up to 6 seconds with game sound." : "");
    this.dirty = true;
  }
  key(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (this.panel.classList.contains("present")) this.present(false);
      else this.action("exit");
    } else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      this.action("pause");
    }
  }
  private action(id: string) {
    unlock();
    switch (id) {
      case "exit":
        this.playing = false;
        this.observer.disconnect();
        this.panel.remove();
        this.game.classList.remove("screening");
        motionAudio();
        this.close();
        return;
      case "hide":
        this.present(true);
        return;
      case "pause":
        if (!this.film.finished) {
          this.playing = !this.playing;
          break;
        }
      // Replay from the exact same inputs.
      case "restart":
        this.film = this.make();
        this.playing = true;
        break;
      case "track":
        this.track = !this.track;
        break;
      case "slow":
        this.slow = !this.slow;
        break;
      case "save":
        void this.save();
        return;
    }
    this.controls();
  }
  private async save() {
    if (this.filming) return;
    if (this.film.finished) this.film = this.make();
    const source = this.film;
    this.preparing = this.playing = this.filming = true;
    this.controls();
    try {
      this.paint();
      let finish = 0;
      await clip(
        canvas,
        () => {
          if (!this.panel.isConnected || this.film !== source) return false;
          if (!source.finished) return this.playing;
          // Hold the last frame so a one-tick puzzle still exports a playable movie.
          finish ||= performance.now() + 480;
          return performance.now() < finish;
        },
        recordMix,
        () => (this.preparing = false),
      );
      this.note.textContent = "Clip ready. Check your downloads.";
    } catch {
      this.note.textContent =
        "This browser couldn’t save the clip. Try another browser.";
    } finally {
      this.preparing = this.filming = false;
      this.button("save").disabled = false;
    }
  }
  private paint() {
    const f = this.film;
    const camera = draw(
      f.run.parts,
      f.run,
      -1,
      0,
      this.board,
      undefined,
      undefined,
      this.track ? f.director.shot : f.director.center,
    );
    if (camera) audioView(camera.x, camera.z, canvas.clientWidth);
    this.timeline.value = f.run.ticks;
    this.clock.textContent =
      (f.run.ticks / 120).toFixed(2) +
      " s" +
      (this.playing && f.rate(this.slow) < 1 ? " · Slow" : "");
    this.dirty = false;
  }
  frame(ms: number) {
    if (this.playing && !this.preparing && !document.hidden) {
      this.film.advance(ms, this.slow);
      if (this.film.finished) {
        this.playing = false;
        if (this.panel.classList.contains("present")) this.present(false);
        this.controls();
      }
      this.dirty = true;
    }
    if (this.dirty) this.paint();
    motionAudio(this.playing && !document.hidden ? this.film.run : undefined);
  }
}
