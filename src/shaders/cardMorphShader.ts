export const cardMorphVertexShader = /* glsl */ `
  uniform float uMorph;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uHover;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Organic mid-transition curvature that settles completely flat at 0 and 1
    float wave = sin(uMorph * 3.14159265);
    float bendY = sin(uv.y * 3.14159265) * 0.35;
    float bendX = sin(uv.x * 3.14159265) * 0.12;
    pos.z += (bendY + bendX) * wave;

    // Subtle breathing lift on hover while in gallery state
    float hoverLift = uHover * (1.0 - uMorph) * 0.06;
    pos.z += hoverLift * sin(uv.y * 3.14159265);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const cardMorphFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uAccentColor;
  uniform float uMorph;
  uniform float uHover;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uTime;
  uniform float uOpacity;

  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // Aspect-corrected centered coordinates for crisp SDF rounded corners
    vec2 centered = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec2 halfSize = vec2(uAspect * 0.5, 0.5);
    float dist = sdRoundedBox(centered, halfSize, uRadius);

    float aa = max(fwidth(dist), 0.001);
    float alpha = (1.0 - smoothstep(-aa, aa, dist)) * uOpacity;
    if (alpha < 0.005) discard;

    // Rich surface gradient that flattens subtly as it floods the full frame
    float gradMix = smoothstep(0.0, 1.0, vUv.y * 0.7 + vUv.x * 0.3);
    vec3 baseCol = mix(uColor, uSecondaryColor, gradMix * mix(0.65, 0.25, uMorph));

    // Subtle accent rim glow when hovered in card mode
    float edgeDist = abs(dist);
    float rim = (1.0 - smoothstep(0.0, 0.02, edgeDist)) * uHover * (1.0 - uMorph);
    baseCol = mix(baseCol, uAccentColor, rim * 0.55);

    // Subtle top sheen
    float sheen = smoothstep(0.6, 1.0, vUv.y) * 0.05 * (1.0 - uMorph * 0.5);
    baseCol += sheen;

    gl_FragColor = vec4(baseCol, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
