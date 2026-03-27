import { useMemo } from "react";
import { CubicBezierLine } from "@react-three/drei";
import type { BuildingLayout, ConnectionLayout } from "../types/scene";

interface ConnectionLinesProps {
  connections: ConnectionLayout[];
  buildings: BuildingLayout[];
}

export const ConnectionLines = ({
  connections,
  buildings,
}: ConnectionLinesProps) => {
  const positionById = useMemo(
    () =>
      new Map(
        buildings.map((building) => [
          building.path,
          {
            start: building.position,
            height: building.scale[1],
          },
        ]),
      ),
    [buildings],
  );

  return (
    <group>
      {connections.map((connection) => {
        const from = positionById.get(connection.from);
        const to = positionById.get(connection.to);

        if (!from || !to) {
          return null;
        }

        const [sx, sy, sz] = from.start;
        const [tx, ty, tz] = to.start;
        const start: [number, number, number] = [
          sx,
          sy + from.height / 2 + 0.12,
          sz,
        ];
        const end: [number, number, number] = [
          tx,
          ty + to.height / 2 + 0.12,
          tz,
        ];
        const midLift = Math.max(
          2.5,
          Math.abs(sx - tx) * 0.18 + Math.abs(sz - tz) * 0.18,
        );

        return (
          <CubicBezierLine
            key={`${connection.from}:${connection.to}`}
            start={start}
            end={end}
            midA={[sx, start[1] + midLift, sz]}
            midB={[tx, end[1] + midLift, tz]}
            color="#7dd3fc"
            lineWidth={0.9}
            transparent
            opacity={0.12 + connection.intensity * 0.35}
          />
        );
      })}
    </group>
  );
};
