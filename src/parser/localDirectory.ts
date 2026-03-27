import type { RepositoryFileInput, RepositoryInput } from "./schema";

type BrowserFile = File & { webkitRelativePath?: string };

const textFileExtensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".rs",
  ".md",
  ".json",
  ".css",
  ".scss",
  ".html",
  ".yml",
  ".yaml",
  ".toml",
  ".txt",
  ".py",
  ".java",
  ".go",
  ".c",
  ".cpp",
  ".h",
  ".hpp",
]);

const importPatterns = [
  /from\s+["']([^"']+)["']/g,
  /import\s+["']([^"']+)["']/g,
  /require\(\s*["']([^"']+)["']\s*\)/g,
  /use\s+([a-zA-Z0-9_:\-/]+)/g,
];

const normalizePath = (file: BrowserFile) =>
  (file.webkitRelativePath && file.webkitRelativePath.length > 0
    ? file.webkitRelativePath
    : file.name
  ).replaceAll("\\", "/");

const getExtension = (path: string) => {
  const filename = path.split("/").at(-1) ?? path;
  const dotIndex = filename.lastIndexOf(".");
  return dotIndex >= 0 ? filename.slice(dotIndex) : "";
};

const resolveImport = (
  rawImport: string,
  sourcePath: string,
  knownFiles: Set<string>,
): string | null => {
  if (!rawImport.startsWith(".")) {
    return null;
  }

  const sourceParts = sourcePath.split("/");
  sourceParts.pop();

  const candidate = rawImport.split("/");
  for (const part of candidate) {
    if (part === "." || part === "") {
      continue;
    }
    if (part === "..") {
      sourceParts.pop();
      continue;
    }
    sourceParts.push(part);
  }

  const base = sourceParts.join("/");
  const attempts = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.rs`,
    `${base}.md`,
    `${base}/index.ts`,
    `${base}/index.tsx`,
    `${base}/index.js`,
  ];

  return attempts.find((item) => knownFiles.has(item)) ?? null;
};

const extractImports = (
  content: string,
  sourcePath: string,
  knownFiles: Set<string>,
) => {
  const imports = new Set<string>();

  for (const pattern of importPatterns) {
    const matches = content.matchAll(pattern);
    for (const match of matches) {
      const value = match[1]?.trim();
      if (!value) {
        continue;
      }

      const resolved = resolveImport(value, sourcePath, knownFiles);
      if (resolved) {
        imports.add(resolved);
      }
    }
  }

  return [...imports];
};

const readRepositoryFile = async (
  file: BrowserFile,
  knownFiles: Set<string>,
): Promise<RepositoryFileInput> => {
  const path = normalizePath(file);
  const extension = getExtension(path);
  const isTextFile = textFileExtensions.has(extension.toLowerCase());
  const content = isTextFile ? await file.text() : "";
  const linesOfCode = isTextFile
    ? content.split(/\r?\n/).filter((line) => line.trim().length > 0).length
    : 0;

  return {
    path,
    size: file.size,
    linesOfCode,
    imports: isTextFile ? extractImports(content, path, knownFiles) : [],
    extension,
    author: "Local file",
    lastCommitAt: new Date(file.lastModified).toISOString(),
  };
};

export const parseDirectoryFiles = async (
  inputFiles: FileList | File[],
): Promise<RepositoryInput> => {
  const files = Array.from(inputFiles) as BrowserFile[];
  const normalizedPaths = files.map(normalizePath);
  const knownFiles = new Set(normalizedPaths);
  const parsedFiles = await Promise.all(
    files.map((file) => readRepositoryFile(file, knownFiles)),
  );

  const firstPath = normalizedPaths[0] ?? "local-repository";
  const root = firstPath.includes("/") ? firstPath.split("/")[0] : "local-repository";

  return {
    root,
    generatedAt: new Date().toISOString(),
    files: parsedFiles,
  };
};
