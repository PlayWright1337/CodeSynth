import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Color, type InstancedMesh, Object3D } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { BuildingLayout } from "../types/scene";

interface BuildingProps {
  buildings: BuildingLayout[];
  selectedId: string | null;
  onSelect: (building: BuildingLayout) => void;
  onHover: (
    building: BuildingLayout | null,
    point?: { x: number; y: number },
  ) => void;
}

export const Building = ({
  buildings,
  selectedId,
  onSelect,
  onHover,
}: BuildingProps) => {
  const meshRef = useRef<InstancedMesh>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    buildings.forEach((building, index) => {
      const [x, y, z] = building.position;
      const [sx, sy, sz] = building.scale;
      const isHovered = hoveredIndex === index;
      const isSelected = selectedId === building.id;
      const scaleBoost = isHovered || isSelected ? 1.08 : 1;
      const filteredMultiplier = building.filtered ? 0.18 : 1;

      dummy.position.set(x, y, z);
      dummy.scale.set(sx * scaleBoost, sy * scaleBoost, sz * scaleBoost);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      color
        .set(building.color)
        .multiplyScalar(
          (0.7 + building.activity * 0.5 + (isSelected ? 0.2 : 0)) *
            filteredMultiplier,
        );
      mesh.setColorAt(index, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [buildings, color, dummy, hoveredIndex, selectedId]);

  const getBuilding = (event: ThreeEvent<PointerEvent>) => {
    if (event.instanceId === undefined) {
      return null;
    }

    return buildings[event.instanceId] ?? null;
  };

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, Math.max(buildings.length, 1)]}
      castShadow
      receiveShadow
      onPointerMove={(event) => {
        const building = getBuilding(event);
        if (!building || event.instanceId === undefined) {
          return;
        }

        setHoveredIndex(event.instanceId);
        onHover(building, { x: event.clientX, y: event.clientY });
      }}
      onPointerOut={() => {
        setHoveredIndex(null);
        onHover(null);
      }}
      onClick={(event) => {
        const building = getBuilding(event as unknown as ThreeEvent<PointerEvent>);
        if (building) {
          onSelect(building);
        }
      }}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial metalness={0.2} roughness={0.35} />
    </instancedMesh>
  );
};
