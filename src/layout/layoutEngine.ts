import type {
  BuildingLayout,
  ConnectionLayout,
  DistrictLayout,
  LayoutResult,
} from "../types/scene";
import type { DirectoryNode, FileNode } from "../parser/schema";

interface Rect {
  x: number;
  z: number;
  width: number;
  depth: number;
}

interface PositionedDirectory {
  node: DirectoryNode;
  rect: Rect;
  level: number;
}

const PADDING = 1.6;
const MIN_CELL = 1.4;

const extensionPalette: Record<string, string> = {
  ".rs": "#ff8c42",
  ".js": "#f7d154",
  ".ts": "#3ea6ff",
  ".tsx": "#2bd4bf",
  ".md": "#4f7cff",
  ".json": "#7dd3fc",
  ".css": "#fb7185",
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const brightnessFromActivity = (lastCommitAt: string) => {
  const now = new Date("2026-03-27T00:00:00.000Z").getTime();
  const updated = new Date(lastCommitAt).getTime();
  const days = Math.max(0, (now - updated) / (1000 * 60 * 60 * 24));
  return clamp(1 - days / 120, 0.18, 1);
};

const layoutRow = (
  row: PositionedDirectory[],
  horizontal: boolean,
  rect: Rect,
  totalArea: number,
) => {
  const rowArea = row.reduce((sum, item) => sum + item.node.metrics.footprint, 0);

  if (horizontal) {
    const rowDepth = rect.depth * (rowArea / totalArea);
    let cursor = rect.x;
    const mapped = row.map((item) => {
      const width = rect.width * (item.node.metrics.footprint / rowArea);
      const next = {
        ...item,
        rect: { x: cursor, z: rect.z, width, depth: rowDepth },
      };
      cursor += width;
      return next;
    });

    return {
      placed: mapped,
      remaining: {
        x: rect.x,
        z: rect.z + rowDepth,
        width: rect.width,
        depth: rect.depth - rowDepth,
      },
    };
  }

  const rowWidth = rect.width * (rowArea / totalArea);
  let cursor = rect.z;
  const mapped = row.map((item) => {
    const depth = rect.depth * (item.node.metrics.footprint / rowArea);
    const next = {
      ...item,
      rect: { x: rect.x, z: cursor, width: rowWidth, depth },
    };
    cursor += depth;
    return next;
  });

  return {
    placed: mapped,
    remaining: {
      x: rect.x + rowWidth,
      z: rect.z,
      width: rect.width - rowWidth,
      depth: rect.depth,
    },
  };
};

const worstAspectRatio = (row: PositionedDirectory[], side: number) => {
  if (row.length === 0) {
    return Number.POSITIVE_INFINITY;
  }

  const areas = row.map((item) => item.node.metrics.footprint);
  const sum = areas.reduce((total, area) => total + area, 0);
  const max = Math.max(...areas);
  const min = Math.min(...areas);

  return Math.max(
    (side * side * max) / (sum * sum),
    (sum * sum) / (side * side * min),
  );
};

const squarifyDirectories = (
  directories: PositionedDirectory[],
  rect: Rect,
): PositionedDirectory[] => {
  const items = [...directories].sort(
    (left, right) => right.node.metrics.footprint - left.node.metrics.footprint,
  );
  const totalArea = directories.reduce(
    (sum, item) => sum + item.node.metrics.footprint,
    0,
  );

  const result: PositionedDirectory[] = [];
  let remaining = rect;
  let row: PositionedDirectory[] = [];

  while (items.length > 0) {
    const candidate = items[0];
    const shortSide = Math.min(remaining.width, remaining.depth);
    const nextRow = [...row, candidate];

    if (
      row.length === 0 ||
      worstAspectRatio(nextRow, shortSide) <= worstAspectRatio(row, shortSide)
    ) {
      row = nextRow;
      items.shift();
      continue;
    }

    const horizontal = remaining.width >= remaining.depth;
    const laidOut = layoutRow(row, horizontal, remaining, totalArea);
    result.push(...laidOut.placed);
    remaining = laidOut.remaining;
    row = [];
  }

  if (row.length > 0) {
    const horizontal = remaining.width >= remaining.depth;
    const laidOut = layoutRow(row, horizontal, remaining, totalArea);
    result.push(...laidOut.placed);
  }

  return result;
};

const layoutFilesInRect = (
  files: FileNode[],
  district: PositionedDirectory,
): BuildingLayout[] => {
  const innerWidth = Math.max(district.rect.width - PADDING * 2, MIN_CELL);
  const innerDepth = Math.max(district.rect.depth - PADDING * 2, MIN_CELL);
  const columns = Math.max(1, Math.floor(innerWidth / 2.4));
  const cellWidth = innerWidth / columns;
  const rows = Math.max(1, Math.ceil(files.length / columns));
  const cellDepth = innerDepth / rows;

  return files.map((file, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const width = clamp(
      Math.sqrt(file.size) / 5 + file.imports.length * 0.08,
      0.8,
      cellWidth * 0.82,
    );
    const depth = clamp(
      file.imports.length * 0.16 + 0.8,
      0.8,
      cellDepth * 0.82,
    );
    const height = clamp(file.linesOfCode / 18, 1.2, 24);
    const activity = brightnessFromActivity(file.lastCommitAt);

    return {
      id: file.id,
      name: file.name,
      path: file.path,
      extension: file.extension,
      author: file.author,
      lastCommitAt: file.lastCommitAt,
      linesOfCode: file.linesOfCode,
      size: file.size,
      importCount: file.imports.length,
      districtId: district.node.id,
      color: extensionPalette[file.extension] ?? "#d4d4d8",
      activity,
      filtered: false,
      position: [
        district.rect.x -
          district.rect.width / 2 +
          PADDING +
          cellWidth * column +
          cellWidth / 2,
        district.level * 1.7 + height / 2 + 0.2,
        district.rect.z -
          district.rect.depth / 2 +
          PADDING +
          cellDepth * row +
          cellDepth / 2,
      ],
      scale: [width, height, depth],
    };
  });
};

const gatherDirectories = (
  node: DirectoryNode,
  rect: Rect,
  level: number,
  districts: DistrictLayout[],
  buildings: BuildingLayout[],
) => {
  districts.push({
    id: node.id,
    name: node.name,
    path: node.path,
    level,
    x: rect.x - rect.width / 2,
    z: rect.z - rect.depth / 2,
    width: rect.width,
    depth: rect.depth,
    metrics: {
      fileCount: node.metrics.fileCount,
      totalLines: node.metrics.totalLines,
      totalSize: node.metrics.totalSize,
    },
  });

  const directories = node.children
    .filter((child): child is DirectoryNode => child.kind === "directory")
    .map((child) => ({
      node: child,
      rect: { x: 0, z: 0, width: 0, depth: 0 },
      level: level + 1,
    }));

  const files = node.children.filter((child): child is FileNode => child.kind === "file");
  const currentDistrict = { node, rect, level };
  buildings.push(...layoutFilesInRect(files, currentDistrict));

  if (directories.length === 0) {
    return;
  }

  const available = {
    x: rect.x + PADDING,
    z: rect.z + PADDING,
    width: Math.max(rect.width - PADDING * 2, MIN_CELL),
    depth: Math.max(rect.depth - PADDING * 2, MIN_CELL),
  };

  const placed = squarifyDirectories(directories, available);
  placed.forEach((directory) => {
    gatherDirectories(
      directory.node,
      directory.rect,
      directory.level,
      districts,
      buildings,
    );
  });
};

const collectConnections = (
  root: DirectoryNode,
  buildings: BuildingLayout[],
): ConnectionLayout[] => {
  const fileMap = new Map<string, FileNode>();

  const visit = (node: DirectoryNode) => {
    node.children.forEach((child) => {
      if (child.kind === "file") {
        fileMap.set(child.path, child);
      } else {
        visit(child);
      }
    });
  };

  visit(root);
  const visible = new Set(
    buildings.filter((item) => !item.filtered).map((item) => item.path),
  );
  const edges: ConnectionLayout[] = [];

  for (const building of buildings) {
    if (building.filtered) {
      continue;
    }

    const source = fileMap.get(building.path);
    if (!source) {
      continue;
    }

    source.imports.forEach((target) => {
      if (!visible.has(target)) {
        return;
      }

      edges.push({
        from: source.path,
        to: target,
        intensity: clamp(
          (building.activity + brightnessFromActivity(source.lastCommitAt)) / 2,
          0.15,
          1,
        ),
      });
    });
  }

  return edges.slice(0, 180);
};

export const createLayout = (
  root: DirectoryNode,
  hiddenExtensions: Set<string>,
): LayoutResult => {
  const districts: DistrictLayout[] = [];
  const buildings: BuildingLayout[] = [];

  gatherDirectories(
    root,
    { x: 0, z: 0, width: 72, depth: 72 },
    0,
    districts,
    buildings,
  );

  const preparedBuildings = buildings.map((building) => ({
    ...building,
    filtered: hiddenExtensions.has(building.extension),
  }));

  return {
    districts,
    buildings: preparedBuildings,
    connections: collectConnections(root, preparedBuildings),
  };
};
