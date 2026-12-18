export function supported() {
  return (
    typeof MediaRecorder !== "undefined" &&
    !!HTMLCanvasElement.prototype.captureStream
  );
}
// The source is the game canvas only. No camera, microphone or network.
export async function clip(canvas: HTMLCanvasElement, valid: () => boolean) {
  const out = document.createElement("canvas");
  const scale = Math.min(1, 1280 / Math.max(canvas.width, canvas.height));
  out.width = 2 * Math.max(1, Math.round((canvas.width * scale) / 2));
  out.height = 2 * Math.max(1, Math.round((canvas.height * scale) / 2));
  const c = out.getContext("2d")!,
    stream = out.captureStream(30);
  try {
    const recorder = new MediaRecorder(stream),
      chunks: Blob[] = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    const result = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () =>
        resolve(new Blob(chunks, { type: recorder.mimeType }));
      recorder.onerror = reject;
    });
    const start = performance.now();
    recorder.start();
    while (
      valid() &&
      performance.now() - start < 6000 &&
      recorder.state === "recording"
    ) {
      c.fillStyle = "#104540";
      c.fillRect(0, 0, out.width, out.height);
      c.drawImage(canvas, 0, 0, out.width, out.height);
      await new Promise((done) => setTimeout(done, 32));
    }
    if (recorder.state === "recording") recorder.stop();
    const blob = await result;
    if (!blob.size) throw Error("Empty recording");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "WonderWorks." + (blob.type.includes("mp4") ? "mp4" : "webm");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}
