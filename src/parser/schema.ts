export interface RepositoryInput {
  root: string;
  generatedAt: string;
  files: RepositoryFileInput[];
}

export interface RepositoryFileInput {
  path: string;
  size: number;
  linesOfCode: number;
  imports: string[];
  extension: string;
  author: string;
  lastCommitAt: string;
}

export type TreeNode = DirectoryNode | FileNode;

export interface NodeBase {
  id: string;
  name: string;
  path: string;
  depth: number;
}

export interface DirectoryMetrics {
  fileCount: number;
  totalSize: number;
  totalLines: number;
  totalImports: number;
  footprint: number;
}

export interface DirectoryNode extends NodeBase {
  kind: "directory";
  children: TreeNode[];
  metrics: DirectoryMetrics;
}

export interface FileNode extends NodeBase {
  kind: "file";
  extension: string;
  size: number;
  linesOfCode: number;
  imports: string[];
  author: string;
  lastCommitAt: string;
  footprint: number;
}
