import { mkdir, copyFile, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const manifest = JSON.parse(await readFile("manifest.json", "utf8"));
if (manifest.id !== "coz-initiative-tracker" || manifest.version.includes("-")) {
    throw new Error("Expected the stable Community Edition identity and version.");
}
const output = path.resolve("dist/stable", manifest.id);
await mkdir(output, { recursive: true });
const runtime = ["main.js", "styles.css"];
const sourceFiles = ["manifest.json", "CHANGELOG.md", "README.md", "LICENSE", "THIRD-PARTY-NOTICES.txt"];
const files = [...runtime, ...sourceFiles];
const hashes = {};
for (const file of files) {
    const destination = path.join(output, file);
    if (sourceFiles.includes(file)) {
        // Make the packaged text files match across LF and CRLF checkouts.
        const source = await readFile(file, "utf8");
        await writeFile(destination, source.replaceAll("\r\n", "\n"));
    } else {
        await copyFile(file, destination);
    }
    hashes[file] = createHash("sha256").update(await readFile(path.join(output, file))).digest("hex");
}
await writeFile(path.resolve("dist/stable/checksums.json"), JSON.stringify({ version: manifest.version, files: hashes }, null, 2) + "\n");
console.log(`Community Edition ${manifest.version} packaged at ${output}`);
