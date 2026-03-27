const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
varying vec2 vUv;

void main() {
  vec2 centered = vUv * 18.0;
  vec2 grid = abs(fract(centered - 0.5) - 0.5) / fwidth(centered);
  float line = 1.0 - min(min(grid.x, grid.y), 1.0);
  vec3 base = vec3(0.035, 0.04, 0.06);
  vec3 accent = vec3(0.09, 0.36, 0.52);
  vec3 color = mix(base, accent, line * 0.8);
  gl_FragColor = vec4(color, 1.0);
}
`;

export const GroundGrid = () => (
  <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
    <planeGeometry args={[120, 120, 1, 1]} />
    <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} />
  </mesh>
);
