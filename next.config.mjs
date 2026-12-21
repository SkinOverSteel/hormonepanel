/** @type {import('next').NextConfig} */
export default {
  output: 'export',
  // Explicit release builds use the clean checkout's SHA in static asset paths.
  ...(process.env.HP_BUILD_REVISION && {
    generateBuildId: async () => process.env.HP_BUILD_REVISION,
  }),
  poweredByHeader: false,
  devIndicators: false,
  // Run the repository's flat ESLint config with the pinned CLI in CI.
  eslint: { ignoreDuringBuilds: true },
}
