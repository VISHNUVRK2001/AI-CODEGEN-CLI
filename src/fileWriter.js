import fs from "fs-extra";
import path from "path";

/**
 * Safely writes generated files to disk, preventing path traversal attacks
 * @param {string} baseDir Base output directory
 * @param {Array<{ path: string, content: string }>} files Files to write
 * @returns {Promise<{ writtenFiles: Array<{ path: string, sizeBytes: number }>, totalFiles: number, totalBytes: number }>}
 */
export async function writeFiles(baseDir, files) {
  const resolvedBase = path.resolve(baseDir);
  const writtenFiles = [];
  let totalBytes = 0;

  for (const file of files) {
    if (!file.path || typeof file.content !== "string") {
      continue;
    }

    const fullPath = path.resolve(resolvedBase, file.path);

    // Prevent directory traversal attacks
    if (!fullPath.startsWith(resolvedBase)) {
      throw new Error(`Security Exception: Path traversal detected for "${file.path}"`);
    }

    await fs.ensureDir(path.dirname(fullPath));
    await fs.writeFile(fullPath, file.content, "utf8");

    const sizeBytes = Buffer.byteLength(file.content, "utf8");
    totalBytes += sizeBytes;
    writtenFiles.push({
      path: path.relative(resolvedBase, fullPath),
      sizeBytes,
    });
  }

  return {
    writtenFiles,
    totalFiles: writtenFiles.length,
    totalBytes,
  };
}
