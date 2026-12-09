import { spawn } from "node:child_process";
import { access, copyFile, readdir, readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";

const publicAppUrl = process.env.STATIC_PUBLIC_APP_URL?.trim() || "https://aaradhyanursary.com";

const child = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "build", "--mode", "static"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      ADMIN_EMAIL: "",
      ADMIN_PASSWORD: "",
      DATABASE_SSL: "",
      DATABASE_SSL_CA: "",
      DATABASE_URL: "",
      MYSQL_ADMIN_HOST: "",
      MYSQL_ADMIN_PASSWORD: "",
      MYSQL_ADMIN_PORT: "",
      MYSQL_ADMIN_USER: "",
      MYSQL_APP_HOST: "",
      MYSQL_APP_PASSWORD: "",
      MYSQL_APP_USER: "",
      MYSQL_DATABASE: "",
      PUBLIC_APP_URL: publicAppUrl,
      STATIC_FRONTEND_BUILD: "true",
    },
  },
);

child.on("error", (error) => {
  console.error(error);
  process.exitCode = 1;
});

child.on("exit", async (code, signal) => {
  if (signal) {
    console.error(`Static build terminated by ${signal}.`);
    process.exitCode = 1;
    return;
  }
  if (code !== 0) {
    process.exitCode = code ?? 1;
    return;
  }

  try {
    await repairStaticAssetAliases();
    process.exitCode = 0;
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
});

async function repairStaticAssetAliases() {
  const publicDirectory = resolve(".output/public");
  const assetsDirectory = join(publicDirectory, "assets");
  const htmlFiles = await findHtmlFiles(publicDirectory);
  const referencedAssets = new Set();

  for (const htmlFile of htmlFiles) {
    const html = await readFile(htmlFile, "utf8");
    for (const match of html.matchAll(/\/assets\/([^"'<>\s)]+)/g)) referencedAssets.add(match[1]);
  }

  let repaired = 0;
  for (const assetName of referencedAssets) {
    const assetPath = join(assetsDirectory, assetName);
    if (await exists(assetPath)) continue;

    const extension = extname(assetName);
    const stem = assetName.slice(0, -extension.length);
    const aliasCandidates = [
      join(assetsDirectory, `${stem}2${extension}`),
      ...(stem.endsWith("2") ? [join(assetsDirectory, `${stem.slice(0, -1)}${extension}`)] : []),
    ];
    const aliasSource = await firstExistingPath(aliasCandidates);
    if (!aliasSource) throw new Error(`Static build references a missing asset: ${assetName}`);

    await copyFile(aliasSource, assetPath);
    repaired += 1;
  }

  if (repaired) console.log(`Created ${repaired} static asset aliases.`);
}

async function firstExistingPath(paths) {
  for (const path of paths) if (await exists(path)) return path;
  return undefined;
}

async function findHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await findHtmlFiles(entryPath)));
    else if (entry.name.endsWith(".html")) files.push(entryPath);
  }
  return files;
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}
