export interface LayoutRect {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface DistrictLayout extends LayoutRect {
  id: string;
  name: string;
  path: string;
  level: number;
  metrics: {
    fileCount: number;
    totalLines: number;
    totalSize: number;
  };
}

export interface BuildingLayout {
  id: string;
  name: string;
  path: string;
  extension: string;
  author: string;
  lastCommitAt: string;
  linesOfCode: number;
  size: number;
  importCount: number;
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  districtId: string;
  activity: number;
  filtered: boolean;
}

export interface ConnectionLayout {
  from: string;
  to: string;
  intensity: number;
}

export interface LayoutResult {
  districts: DistrictLayout[];
  buildings: BuildingLayout[];
  connections: ConnectionLayout[];
}
