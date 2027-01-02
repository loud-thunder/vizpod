export const wireframeBackdropVertexShader = /* glsl */ `
  attribute float aLineWeight;

  uniform vec4 uTopoWeights;
  uniform float uFreqU;
  uniform float uFreqV;
  uniform float uAmp;
  uniform float uTwist;
  uniform float uPinch;
  uniform float uTime;

  varying float vLineWeight;
  varying float vViewZ;
  varying vec2 vNdc;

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

  void main() {
    float u = position.x;
    float v = position.y;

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

    // Helical twist around Z
    float twistAngle = (v - 0.5) * uTwist * 1.35 + sin(uTime * 0.35) * 0.08;
    float ct = cos(twistAngle);
    float st = sin(twistAngle);
    pos.xy = mat2(ct, -st, st, ct) * pos.xy;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPosition;

    vLineWeight = aLineWeight;
    vViewZ = -mvPosition.z;
    vNdc = clipPos.xy / max(abs(clipPos.w), 0.0001);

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

  void main() {
    // Smooth depth fade (attenuate far back lines and prevent near-plane harshness)
    float nearFade = smoothstep(2.2, 5.4, vViewZ);
    float farFade = 1.0 - smoothstep(9.0, 21.5, vViewZ);

    // Gentle radial edge softening so lines dissolve gracefully around HUD chrome
    float edgeDist = length(vNdc * vec2(0.84, 1.0));
    float edgeFade = 1.0 - smoothstep(0.68, 1.42, edgeDist);

    float alpha =
      uOpacity *
      uPassOpacity *
      vLineWeight *
      nearFade *
      farFade *
      (0.35 + 0.65 * edgeFade);

    if (alpha < 0.003) discard;

    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
