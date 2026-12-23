#!/usr/bin/env node
/**
 * Build a self-contained tarball for offline DSH installations.
 *
 * The normal npm package declares `@deepseek-ai/schemastery` as a runtime
 * dependency. An offline machine cannot fetch it from a registry, so this
 * script packs a temporary copy of the package with all production
 * dependencies bundled. The generated file can be copied to an air-gapped
 * machine and installed directly:
 *
 *   dsh plugin --profile web add --offline C:\path\to\dsh-thinking-language-2.1.0.tgz
 *
 * Usage:
 *   pnpm run pack:offline
 *   node scripts/pack-offline.mjs
 */
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const staging = mkdtempSync(join(tmpdir(), "dsh-thinking-language-pack-"));
const outputDir = join(root, "dist");
const dependencies = Object.keys(manifest.dependencies ?? {});

// These commands are fixed strings (no paths or other input are interpolated),
// so using the platform shell to resolve npm works safely on Windows and
// Linux without Node's deprecated execFileSync({ shell: true, args }) path.
const INSTALL_COMMAND = "npm install --omit=dev --ignore-scripts --no-package-lock --no-audit --no-fund";
const PACK_COMMAND = "npm pack --json";

try {
	// Copy only the paths npm would publish, plus package.json and LICENSE.
	const entries = [...new Set(["package.json", "LICENSE", ...(manifest.files ?? [])])];
	for (const entry of entries) {
		const source = join(root, entry);
		if (!existsSync(source)) throw new Error(`pack-offline: missing package file: ${entry}`);
		cpSync(source, join(staging, entry), { recursive: true });
	}

	// Bundle production dependencies in the temporary copy only. The published
	// npm package stays lean and continues to rely on normal dependency install.
	const stagedManifestPath = join(staging, "package.json");
	const stagedManifest = JSON.parse(readFileSync(stagedManifestPath, "utf8"));
	stagedManifest.bundledDependencies = dependencies;
	writeFileSync(stagedManifestPath, `${JSON.stringify(stagedManifest, null, 2)}\n`);

	// npm's hoisted node_modules layout ships bundled dependencies reliably;
	// pnpm's default isolated linker rejects bundledDependencies during pack.
	execSync(INSTALL_COMMAND, { cwd: staging, stdio: "inherit" });
	for (const dependency of dependencies) {
		if (!existsSync(join(staging, "node_modules", ...dependency.split("/"), "package.json"))) {
			throw new Error(`pack-offline: bundled dependency was not installed: ${dependency}`);
		}
	}

	const output = execSync(PACK_COMMAND, {
		cwd: staging,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "inherit"],
	});
	const packed = JSON.parse(output.slice(output.indexOf("[")));
	const filename = packed[0]?.filename;
	if (typeof filename !== "string" || filename.length === 0) {
		throw new Error(`pack-offline: npm did not report a tarball name: ${output}`);
	}

	mkdirSync(outputDir, { recursive: true });
	const destination = join(outputDir, filename);
	cpSync(join(staging, filename), destination, { force: true });
	const digest = createHash("sha256").update(readFileSync(destination)).digest("hex");

	console.log("");
	console.log(`Offline package: ${destination}`);
	console.log(`Version: ${manifest.version}`);
	console.log(`Bundled: ${dependencies.join(", ") || "(none)"}`);
	console.log(`SHA256: ${digest}`);
} finally {
	rmSync(staging, { recursive: true, force: true });
}
