export interface Frame {
  color: HTMLImageElement;
  depth: HTMLImageElement;
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      image
        .decode()
        .catch(() => undefined)
        .then(() => resolve(image));
    };
    image.onerror = () => reject(new Error(`Failed to load ${url}`));
    image.src = url;
  });
}

/**
 * Loads the frame sequence (colour image + depth map per frame) in priority order:
 * frame 0, then 1–8 together, then four at a time with 20 ms between batches.
 * A frame the scroll asks for jumps the queue. Failed frames are logged once, never retried.
 */
export class Sequence {
  count: number;
  frames: Array<Frame | null>;
  promises: Array<Promise<boolean> | undefined>;
  colorUrl: (index: number) => string;
  depthUrl: (index: number) => string;
  alive = true;
  timer = 0;

  constructor(
    count: number,
    colorUrl: (index: number) => string,
    depthUrl: (index: number) => string,
  ) {
    this.count = count;
    this.frames = new Array<Frame | null>(count).fill(null);
    this.promises = new Array<Promise<boolean> | undefined>(count);
    this.colorUrl = colorUrl;
    this.depthUrl = depthUrl;
  }

  /** Starts loading; resolves once frame 0 has settled (true when it loaded). */
  start() {
    return this.load(0).then((ok) => {
      if (this.alive) void this.runBatches();
      return ok;
    });
  }

  private async runBatches() {
    const first: Promise<boolean>[] = [];
    for (let i = 1; i <= 8 && i < this.count; i += 1) first.push(this.load(i));
    await Promise.allSettled(first);
    let next = 9;
    while (this.alive && next < this.count) {
      await new Promise<void>((resolve) => {
        this.timer = window.setTimeout(resolve, 20);
      });
      if (!this.alive) return;
      const batch: Promise<boolean>[] = [];
      while (batch.length < 4 && next < this.count) {
        if (!this.promises[next]) batch.push(this.load(next));
        next += 1;
      }
      await Promise.allSettled(batch);
    }
  }

  request(index: number) {
    if (index >= 0 && index < this.count && !this.promises[index]) void this.load(index);
  }

  /** The loaded frame nearest to index: index, index − 1, index + 1, index − 2, … */
  nearest(index: number): Frame | null {
    for (let d = 0; d < this.count; d += 1) {
      const before = this.frames[index - d];
      if (before) return before;
      const after = this.frames[index + d];
      if (after) return after;
    }
    return null;
  }

  private load(index: number) {
    const existing = this.promises[index];
    if (existing) return existing;
    const promise = Promise.all([loadImage(this.colorUrl(index)), loadImage(this.depthUrl(index))])
      .then(([color, depth]) => {
        this.frames[index] = { color, depth };
        return true;
      })
      .catch((error: unknown) => {
        console.warn(`[about] frame ${index} failed to load`, error);
        return false;
      });
    this.promises[index] = promise;
    return promise;
  }

  dispose() {
    this.alive = false;
    window.clearTimeout(this.timer);
  }
}
