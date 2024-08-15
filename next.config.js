/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                hostname: "test-directus.webkreatif.id",
                protocol: "https",
            },
            {
                hostname: "directus.webkreatif.id",
                protocol: "https",
            },
            {
                hostname: "assets.tripay.co.id",
                protocol: "https",
            }
        ]
    }
}

module.exports = nextConfig
