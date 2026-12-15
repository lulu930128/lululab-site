// Next 16 may write nested segment files on Windows. The browser requests dotted names.
import { constants } from "node:fs";
import { copyFile, readdir, readFile } from "node:fs/promises";
import path from "node:path";

async function visit(dir, segmentRoot) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "_next") {
      await visit(file, segmentRoot ?? (entry.name.startsWith("__next.") ? dir : undefined));
    } else if (segmentRoot && entry.isFile() && entry.name.endsWith(".txt")) {
      const flat = path.join(segmentRoot, path.relative(segmentRoot, file).split(path.sep).join("."));
      try {
        await copyFile(file, flat, constants.COPYFILE_EXCL);
      } catch (error) {
        if (error.code !== "EEXIST" || !(await readFile(flat)).equals(await readFile(file))) throw error;
      }
    }
  }
}
await visit("out");
