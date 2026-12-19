import type { TreeEntry } from "./github";

/** File extensions the agent knows how to write tests for. */
const SOURCE_EXTENSIONS = [
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".py", ".go", ".java", ".kt", ".rb", ".rs", ".cs", ".php",
];

/** Manifest/config files that reveal language, framework and test setup. */
const MANIFEST_FILES = [
  "package.json", "tsconfig.json", "vitest.config.ts", "vitest.config.js", "jest.config.js",
  "jest.config.ts", "pyproject.toml", "requirements.txt", "setup.py", "pytest.ini", "go.mod",
  "pom.xml", "build.gradle", "build.gradle.kts", "Gemfile", "Cargo.toml", "composer.json",
];

const IGNORED_DIRS = [
  "node_modules/", "dist/", "build/", ".next/", "out/", "vendor/", "venv/", ".venv/",
  "__pycache__/", "target/", "coverage/", ".git/", "public/", "migrations/", "drizzle/",
];

const TEST_PATTERN = /(^|\/)(__tests__|tests?|spec)\/|\.(test|spec)\.[a-z]+$|_test\.(go|py)$|(^|\/)test_[^/]+\.py$/i;

const MAX_FILE_BYTES = 60_000;

export type RepoScan = {
  sourceFiles: { path: string; size: number }[];
  existingTests: string[];
  manifests: string[];
};

export function scanTree(tree: TreeEntry[]): RepoScan {
  const blobs = tree.filter((e) => e.type === "blob");
  const notIgnored = blobs.filter(
    (e) => !IGNORED_DIRS.some((d) => e.path.startsWith(d) || e.path.includes(`/${d}`)),
  );

  const existingTests = notIgnored.filter((e) => TEST_PATTERN.test(e.path)).map((e) => e.path);

  const sourceFiles = notIgnored
    .filter((e) => SOURCE_EXTENSIONS.some((ext) => e.path.endsWith(ext)))
    .filter((e) => !TEST_PATTERN.test(e.path))
    .filter((e) => !e.path.endsWith(".d.ts") && !/\.config\.[a-z]+$/.test(e.path))
    .filter((e) => (e.size ?? 0) > 0 && (e.size ?? 0) <= MAX_FILE_BYTES)
    .map((e) => ({ path: e.path, size: e.size ?? 0 }));

  const manifests = notIgnored
    .filter((e) => MANIFEST_FILES.includes(e.path.split("/").pop() ?? "") && e.path.split("/").length <= 2)
    .map((e) => e.path);

  return { sourceFiles, existingTests, manifests };
}
