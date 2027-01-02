export const wireframeBackdropVertexShader = /* glsl */ `
  attribute float aLineWeight;

  uniform vec4 uTopoWeights;
  uniform float uFreqU;
  uniform float uFreqV;
  uniform float uAmp;
  uniform float uTwist;
  uniform float uPinch;
  uniform float uTime;
  uniform float uAudioHigh;

  varying float vLineWeight;
  varying float vViewZ;
  varying vec2 vNdc;
  varying float vFacing;

  const float PI = 3.14159265359;
  const float TAU = 6.28318530718;

  vec3 evalSheet(float u, float v) {
    float x = (u - 0.5) * 18.0;
    float y = (v - 0.5) * 11.5;
    float z = sin((u - 0.5) * PI) * cos((v - 0.5) * PI) * 1.45;
    return vec3(x, y, z);
  }

  vec3 evalTorus(float u, float v) {
    float theta = u * TAU;
    float phi = v * TAU;
    float R = 5.4;
    float r = 2.65;
    float radial = R + r * cos(phi);
    return vec3(
      radial * cos(theta),
      radial * sin(theta),
      r * sin(phi)
    );
  }

  vec3 evalSaddle(float u, float v) {
    float a = (u - 0.5) * 2.0;
    float b = (v - 0.5) * 2.0;
    return vec3(
      a * 8.4,
      b * 6.4,
      (a * a - b * b) * 2.75
    );
  }

  vec3 evalTunnel(float u, float v) {
    float theta = u * TAU;
    float zNorm = (v - 0.5) * 2.0;
    float rad = 4.6 + zNorm * zNorm * 2.65;
    return vec3(
      cos(theta) * rad,
      sin(theta) * rad,
      zNorm * 6.4
    );
  }

  vec3 evalSurface(float u, float v) {
    vec3 pSheet = evalSheet(u, v);
    vec3 pTorus = evalTorus(u, v);
    vec3 pSaddle = evalSaddle(u, v);
    vec3 pTunnel = evalTunnel(u, v);

    vec3 pos =
      uTopoWeights.x * pSheet +
      uTopoWeights.y * pTorus +
      uTopoWeights.z * pSaddle +
      uTopoWeights.w * pTunnel;

    // Smooth deterministic harmonic wave deformation
    float wave =
      sin(u * TAU * uFreqU + uTime * 0.85) *
      cos(v * TAU * uFreqV - uTime * 0.65);
    float ripple = sin((u + v) * TAU * (uFreqU * 0.5) + uTime * 0.5);

    pos.z += wave * uAmp * 1.35;
    pos.xy *= 1.0 + ripple * uPinch * 0.14;

    // Subtle high-frequency harmonic shimmer driven by glitch/hi-hat transients
    float shimmer =
      sin(u * TAU * 9.0 + uTime * 4.2) *
      cos(v * TAU * 7.0 - uTime * 3.5);
    pos.z += shimmer * uAudioHigh * 0.22;

    // Helical twist around Z
    float twistAngle = (v - 0.5) * uTwist * 1.35 + sin(uTime * 0.35) * 0.08;
    float ct = cos(twistAngle);
    float st = sin(twistAngle);
    pos.xy = mat2(ct, -st, st, ct) * pos.xy;

    return pos;
  }

  void main() {
    float u = position.x;
    float v = position.y;

    const float EPS = 0.004;
    vec3 pos = evalSurface(u, v);
    vec3 dU = evalSurface(u + EPS, v) - pos;
    vec3 dV = evalSurface(u, v + EPS) - pos;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPosition;

    vec3 objNormal = cross(dU, dV);
    float nLen = length(objNormal);
    vec3 viewNormal = nLen > 0.00001
      ? normalize(normalMatrix * (objNormal / nLen))
      : vec3(0.0, 0.0, 1.0);
    vec3 viewDir = normalize(-mvPosition.xyz);

    vLineWeight = aLineWeight;
    vViewZ = -mvPosition.z;
    vNdc = clipPos.xy / max(abs(clipPos.w), 0.0001);
    vFacing = abs(dot(viewNormal, viewDir));

    gl_Position = clipPos;
  }
`;

export const wireframeBackdropFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uPassOpacity;

  varying float vLineWeight;
  varying float vViewZ;
  varying vec2 vNdc;
  varying float vFacing;

  void main() {
    // Smooth depth fade (attenuate far back lines and prevent near-plane harshness)
    float nearFade = smoothstep(2.2, 5.4, vViewZ);
    float farFade = 1.0 - smoothstep(9.0, 21.5, vViewZ);

    // Dissolve grazing-angle silhouette folds before lines stack into dense knots
    float grazingFade = smoothstep(0.08, 0.46, vFacing);

    // Gentle radial edge softening so lines dissolve gracefully around HUD chrome
    float edgeDist = length(vNdc * vec2(0.84, 1.0));
    float edgeFade = 1.0 - smoothstep(0.68, 1.42, edgeDist);

    float alpha =
      uOpacity *
      uPassOpacity *
      vLineWeight *
      nearFade *
      farFade *
      grazingFade *
      (0.35 + 0.65 * edgeFade);

    if (alpha < 0.003) discard;

    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
