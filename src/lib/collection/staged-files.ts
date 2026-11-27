import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export class StagedFiles {
  private readonly pending: Array<{ temp: string; final: string }> = [];
  private n = 0;
  constructor(private readonly directory: string) {}
  async write(final: string, content: string | Buffer) {
    await mkdir(this.directory, { recursive: true });
    const temp = path.join(this.directory, `${this.n++}-${path.basename(final)}`);
    await writeFile(temp, content);
    this.pending.push({ temp, final });
  }
  async publish() {
    for (const { temp, final } of this.pending) {
      await mkdir(path.dirname(final), { recursive: true });
      await rename(temp, final);
    }
    await this.discard();
  }
  async discard() {
    await rm(this.directory, { recursive: true, force: true });
  }
}
