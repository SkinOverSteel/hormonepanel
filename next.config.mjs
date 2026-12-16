/** @type {import('next').NextConfig} */
export default {
  output: 'export',
  poweredByHeader: false,
  devIndicators: false,
  // Run the repository's flat ESLint config with the pinned CLI in CI.
  eslint: { ignoreDuringBuilds: true },
}
