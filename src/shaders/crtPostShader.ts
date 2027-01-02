export const crtPostVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const crtPostFragmentShader = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uAudioHigh;
  uniform float uAudioBeat;
  uniform float uScrollVelocity;
  uniform float uReducedMotion;

  varying vec2 vUv;

  const float PI = 3.14159265359;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 applyEdgeFisheye(vec2 uv) {
    vec2 centered = uv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    // Very subtle edge-weighted barrel distortion (~1.5% bow) with slight
    // inward pre-scale so outer cards never hit the UV clamp boundary.
    float k1 = 0.008;
    float k2 = 0.003;
    float preScale = 0.986;
    vec2 distorted = centered * preScale * (1.0 + k1 * r2 + k2 * r2 * r2);
    return distorted * 0.5 + 0.5;
  }

  void main() {
    vec2 curvedUv = applyEdgeFisheye(vUv);

    // Subtle continuous ambient waves (disabled under prefers-reduced-motion)
    float motionScale = 1.0 - step(0.5, uReducedMotion);
    float slowWave = sin(curvedUv.y * 14.0 + uTime * 1.35) * 0.00065;
    float microRipple = sin(curvedUv.y * 42.0 - uTime * 3.1) * 0.00028;
    float verticalBreath = cos(curvedUv.x * 8.0 + uTime * 0.85) * 0.00035;

    // Periodic wave-like glitches, boosted by audio transients & scroll velocity
    float timeBucket = floor(uTime * 5.5);
    float burstNoise = hash12(vec2(timeBucket, 17.3));
    float activityBoost = clamp(
      uAudioHigh * 0.45 + uAudioBeat * 0.35 + uScrollVelocity * 0.55,
      0.0,
      0.85
    );
    float glitchGate = smoothstep(0.84 - activityBoost * 0.32, 0.98, burstNoise);

    float bandIndex = floor(curvedUv.y * 28.0 + sin(uTime * 2.0) * 1.5);
    float bandRand = hash12(vec2(bandIndex, timeBucket * 1.37));
    float bandMask = smoothstep(0.72, 0.96, bandRand) * glitchGate;

    float waveGlitch =
      sin(curvedUv.y * 85.0 + uTime * 26.0) *
      (0.0045 + activityBoost * 0.0075) *
      bandMask;

    vec2 sampleUv = curvedUv;
    sampleUv.x += (slowWave + microRipple + waveGlitch) * motionScale;
    sampleUv.y += verticalBreath * motionScale;

    // Subtle edge chromatic aberration + glitch RGB split
    vec2 radialDir = (curvedUv - 0.5) * 2.0;
    float edgeFactor = dot(radialDir, radialDir);
    float chromaOffset =
      (0.0006 * edgeFactor) +
      (0.0032 * bandMask * motionScale);

    vec2 clampedUv = clamp(sampleUv, 0.001, 0.999);
    float r = texture2D(tDiffuse, clamp(clampedUv + vec2(chromaOffset, 0.0), 0.001, 0.999)).r;
    float g = texture2D(tDiffuse, clampedUv).g;
    float b = texture2D(tDiffuse, clamp(clampedUv - vec2(chromaOffset, 0.0), 0.001, 0.999)).b;
    vec3 color = vec3(r, g, b);

    // Fine horizontal CRT scanlines (kept subtle to preserve editorial color accuracy)
    float scanlinePhase = curvedUv.y * uResolution.y * 0.5;
    float scanline = 0.5 + 0.5 * sin(scanlinePhase * PI * 2.0);
    float scanlineStrength = 0.055;
    color *= 1.0 - scanlineStrength * (1.0 - scanline);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
