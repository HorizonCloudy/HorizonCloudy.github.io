// Merge public GitHub repositories and npm packages into one works index.
// Usage: GITHUB_TOKEN=... node scripts/fetch-works.mjs
// Falls back to `gh auth token` locally. Keeps the previous snapshot on failure.

import { execFileSync, execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "data", "works.json");
const LOGIN = "HorizonCloudy";
const NPM_USER = "horizoncloudy";
const SELF_REPO = "horizoncloudy.github.io";

const token =
  process.env.GITHUB_TOKEN ||
  process.env.GH_TOKEN ||
  (() => {
    try {
      return execSync("gh auth token", { encoding: "utf8" }).trim();
    } catch {
      return "";
    }
  })();

async function github(path) {
  // Prefer the authenticated gh CLI: it also works where direct API access is
  // restricted, and it is preinstalled on GitHub Actions runners.
  try {
    const out = execFileSync("gh", ["api", path], {
      encoding: "utf8",
      env: { ...process.env, ...(token ? { GITHUB_TOKEN: token } : {}) },
      maxBuffer: 32 * 1024 * 1024,
    });
    return JSON.parse(out);
  } catch {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "User-Agent": "horizoncloudy-index",
      },
    });
    if (!res.ok) throw new Error(`GitHub ${res.status} for ${path}`);
    return res.json();
  }
}

async function npmPackages() {
  const res = await fetch(
    `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(NPM_USER)}&size=250`,
  );
  if (!res.ok) throw new Error(`npm registry ${res.status}`);
  const data = await res.json();
  return data.objects
    .map((o) => o.package)
    .filter((p) => (p.publisher?.username || "").toLowerCase() === NPM_USER)
    .map((p) => ({
      name: p.name,
      version: p.version,
      description: p.description || "",
      date: (p.date || "").slice(0, 10),
      url: p.links?.npm || `https://www.npmjs.com/package/${p.name}`,
      repository: p.links?.repository || "",
      homepage: p.links?.homepage || "",
    }));
}

function repoFromUrl(url) {
  const m = String(url).match(/github\.com[:/]+([^/]+)\/([^/#?]+)/i);
  if (!m) return null;
  return `${m[1]}/${m[2].replace(/\.git$/i, "")}`.toLowerCase();
}

function familyOf(name) {
  const n = name.toLowerCase();
  if (n.startsWith("cortico-bridge")) return "BRIDGE";
  if (n.startsWith("cortico-world")) return "CORTICO";
  if (n.startsWith("n.e.k.o")) return "NEKO";
  if (n.includes("forge") || n.includes("flow-suite")) return "FORGE";
  return "OTHER";
}

const FAMILIES = {
  BRIDGE: { label: "桥接系统", code: "CBP" },
  CORTICO: { label: "Cortico World", code: "CW" },
  NEKO: { label: "N.E.K.O. 插件", code: "NK" },
  FORGE: { label: "专家团与套件", code: "FG" },
  OTHER: { label: "其他产物", code: "OT" },
};

async function main() {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await github(
      `/users/${LOGIN}/repos?per_page=100&page=${page}&type=owner&sort=updated`,
    );
    repos.push(
      ...batch.filter((r) => !r.fork && r.name.toLowerCase() !== SELF_REPO),
    );
    if (batch.length < 100) break;
  }

  const packages = await npmPackages();
  const byRepo = new Map(repos.map((r) => [r.full_name.toLowerCase(), r]));
  const attached = new Map(); // repo full_name -> packages[]
  const orphans = [];

  for (const p of packages) {
    const key = repoFromUrl(p.repository);
    if (key && byRepo.has(key)) {
      const arr = attached.get(key) || [];
      arr.push(p);
      attached.set(key, arr);
    } else {
      orphans.push(p);
    }
  }

  const works = repos.map((r) => {
    const npm = (attached.get(r.full_name.toLowerCase()) || []).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    return {
      id: `gh:${r.full_name}`,
      kind: "repo",
      name: r.name,
      fullName: r.full_name,
      url: r.html_url,
      description: r.description || "",
      language: r.language || "",
      stars: r.stargazers_count,
      forks: r.forks_count,
      issues: r.open_issues_count,
      updatedAt: r.updated_at,
      createdAt: r.created_at,
      topics: r.topics || [],
      fork: r.fork,
      archived: r.archived,
      npm,
      family: familyOf(r.name),
    };
  });

  for (const p of orphans) {
    works.push({
      id: `npm:${p.name}`,
      kind: "npm",
      name: p.name,
      fullName: p.name,
      url: p.url,
      description: p.description,
      language: "npm",
      stars: 0,
      forks: 0,
      issues: 0,
      updatedAt: `${p.date}T00:00:00Z`,
      createdAt: `${p.date}T00:00:00Z`,
      topics: [],
      fork: false,
      archived: false,
      npm: [p],
      family: "OTHER",
    });
  }

  works.sort(
    (a, b) =>
      b.npm.length - a.npm.length ||
      b.stars - a.stars ||
      b.updatedAt.localeCompare(a.updatedAt),
  );

  const languages = {};
  for (const r of repos) {
    if (r.language) languages[r.language] = (languages[r.language] || 0) + 1;
  }

  const snapshot = {
    generatedAt: new Date().toISOString(),
    profile: {
      login: LOGIN,
      name: "NavaCloudy",
      url: `https://github.com/${LOGIN}`,
      npmUrl: `https://www.npmjs.com/~${NPM_USER}`,
      publicRepos: repos.length,
    },
    families: FAMILIES,
    stats: {
      repos: repos.length,
      packages: packages.length,
      languages,
    },
    works,
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(
    `works.json: ${works.length} works, ${packages.length} npm packages, ${repos.length} repos`,
  );
}

main().catch((err) => {
  console.error(err.message);
  if (existsSync(OUT)) {
    console.error("keeping previous snapshot at src/data/works.json");
    process.exit(0);
  }
  process.exit(1);
});
