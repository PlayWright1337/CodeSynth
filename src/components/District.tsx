import { Edges, RoundedBox } from "@react-three/drei";
import type { DistrictLayout } from "../types/scene";

interface DistrictProps {
  district: DistrictLayout;
}

export const District = ({ district }: DistrictProps) => (
  <group
    position={[
      district.x + district.width / 2,
      district.level * 1.7 - 0.35,
      district.z + district.depth / 2,
    ]}
  >
    <RoundedBox
      args={[district.width, 0.45, district.depth]}
      radius={0.25}
      smoothness={4}
      receiveShadow
    >
      <meshStandardMaterial
        color={district.level === 0 ? "#132033" : "#1f314d"}
        metalness={0.15}
        roughness={0.8}
      />
      <Edges color="#7dd3fc" opacity={0.16} transparent />
    </RoundedBox>
  </group>
);
