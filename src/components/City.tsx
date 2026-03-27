import { CameraControls, Environment } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { Vector3 } from "three";
import { createLayout } from "../layout/layoutEngine";
import type { DirectoryNode } from "../parser/schema";
import type { BuildingLayout } from "../types/scene";
import { Building } from "./Building";
import { ConnectionLines } from "./ConnectionLines";
import { District } from "./District";
import { GroundGrid } from "./GroundGrid";

interface CityProps {
  tree: DirectoryNode;
  hiddenExtensions: Set<string>;
  selectedId: string | null;
  onSelect: (building: BuildingLayout) => void;
  onHover: (
    building: BuildingLayout | null,
    point?: { x: number; y: number },
  ) => void;
}

export const City = ({
  tree,
  hiddenExtensions,
  selectedId,
  onSelect,
  onHover,
}: CityProps) => {
  const controlsRef = useRef<CameraControls>(null);
  const layout = useMemo(
    () => createLayout(tree, hiddenExtensions),
    [hiddenExtensions, tree],
  );
  const selectedBuilding =
    layout.buildings.find((building) => building.id === selectedId) ?? null;

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || !selectedBuilding) {
      return;
    }

    const [x, y, z] = selectedBuilding.position;
    const cameraPosition = controls.camera.position.clone();
    const targetPosition = controls.getTarget(new Vector3());
    const proxy = {
      px: cameraPosition.x,
      py: cameraPosition.y,
      pz: cameraPosition.z,
      tx: targetPosition.x,
      ty: targetPosition.y,
      tz: targetPosition.z,
    };

    const tween = gsap.to(proxy, {
      px: x + 10,
      py: y + 10,
      pz: z + 10,
      tx: x,
      ty: y + selectedBuilding.scale[1] * 0.3,
      tz: z,
      duration: 1.2,
      ease: "power3.out",
      onUpdate() {
        void controls.setLookAt(
          proxy.px,
          proxy.py,
          proxy.pz,
          proxy.tx,
          proxy.ty,
          proxy.tz,
          false,
        );
      },
    });

    return () => {
      tween.kill();
    };
  }, [selectedBuilding]);

  return (
    <Canvas
      shadows
      camera={{ position: [30, 24, 30], fov: 46, near: 0.1, far: 300 }}
      dpr={[1, 1.8]}
    >
      <color attach="background" args={["#060b14"]} />
      <fog attach="fog" args={["#060b14", 55, 120]} />
      <ambientLight intensity={0.45} />
      <spotLight
        position={[25, 35, 20]}
        angle={0.34}
        penumbra={0.5}
        intensity={1300}
        castShadow
      />
      <directionalLight position={[-24, 22, -12]} intensity={1.1} />
      <Environment preset="night" />
      <CameraControls
        ref={controlsRef}
        makeDefault
        maxPolarAngle={Math.PI / 2.05}
      />
      <GroundGrid />
      {layout.districts.map((district) => (
        <District key={district.id} district={district} />
      ))}
      <Building
        buildings={layout.buildings}
        selectedId={selectedId}
        onSelect={onSelect}
        onHover={onHover}
      />
      <ConnectionLines
        connections={layout.connections}
        buildings={layout.buildings}
      />
    </Canvas>
  );
};
