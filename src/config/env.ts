/**
 * Central place for runtime configuration. Everything can be overridden with
 * environment variables so the same suite runs locally, in Docker and in CI.
 */
export const env = {
  baseURL: process.env.BASE_URL ?? 'http://localhost:3000',
  isCI: !!process.env.CI,
  /** Optional path to a preinstalled Chromium (useful in sandboxed environments). */
  chromiumExecutable: process.env.PW_CHROMIUM_EXECUTABLE || undefined,
  /** Set PW_VIDEO=off where ffmpeg is unavailable. */
  recordVideo: process.env.PW_VIDEO !== 'off',
} as const;
