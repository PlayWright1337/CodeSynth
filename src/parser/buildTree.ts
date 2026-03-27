import {
  type DirectoryNode,
  type FileNode,
  type RepositoryFileInput,
  type RepositoryInput,
  type TreeNode,
} from "./schema";

const createDirectory = (
  name: string,
  path: string,
  depth: number,
): DirectoryNode => ({
  id: path || "root",
  kind: "directory",
  name,
  path,
  depth,
  children: [],
  metrics: {
    fileCount: 0,
    totalSize: 0,
    totalLines: 0,
    totalImports: 0,
    footprint: 1,
  },
});

const createFileNode = (
  file: RepositoryFileInput,
  depth: number,
): FileNode => ({
  id: file.path,
  kind: "file",
  name: file.path.split("/").at(-1) ?? file.path,
  path: file.path,
  depth,
  extension: file.extension,
  size: file.size,
  linesOfCode: file.linesOfCode,
  imports: file.imports,
  author: file.author,
  lastCommitAt: file.lastCommitAt,
  footprint: Math.max(1, file.size * 0.02 + file.imports.length * 4),
});

const computeMetrics = (node: TreeNode): number => {
  if (node.kind === "file") {
    return node.footprint;
  }

  let totalFootprint = 0;
  let fileCount = 0;
  let totalSize = 0;
  let totalLines = 0;
  let totalImports = 0;

  for (const child of node.children) {
    totalFootprint += computeMetrics(child);
    if (child.kind === "file") {
      fileCount += 1;
      totalSize += child.size;
      totalLines += child.linesOfCode;
      totalImports += child.imports.length;
    } else {
      fileCount += child.metrics.fileCount;
      totalSize += child.metrics.totalSize;
      totalLines += child.metrics.totalLines;
      totalImports += child.metrics.totalImports;
    }
  }

  node.metrics = {
    fileCount,
    totalSize,
    totalLines,
    totalImports,
    footprint: Math.max(totalFootprint, 1),
  };

  return node.metrics.footprint;
};

export const buildRepositoryTree = (input: RepositoryInput): DirectoryNode => {
  const root = createDirectory(input.root, input.root, 0);
  const directoryMap = new Map<string, DirectoryNode>([[input.root, root]]);

  for (const file of input.files) {
    const parts = file.path.split("/");
    const filename = parts.pop();

    if (!filename) {
      continue;
    }

    let currentPath = input.root;
    let parent = root;

    parts.forEach((segment, index) => {
      currentPath = `${currentPath}/${segment}`;

      if (!directoryMap.has(currentPath)) {
        const directory = createDirectory(segment, currentPath, index + 1);
        directoryMap.set(currentPath, directory);
        parent.children.push(directory);
      }

      parent = directoryMap.get(currentPath)!;
    });

    parent.children.push(createFileNode(file, parts.length + 1));
  }

  computeMetrics(root);
  return root;
};
