/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        // Izinkan gambar dari /api/media/* maupun URL eksternal apa pun dari editor blog
        unoptimized: true,
    },
};

export default nextConfig;
