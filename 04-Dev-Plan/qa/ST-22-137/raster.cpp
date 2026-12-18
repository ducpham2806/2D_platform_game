#include <algorithm>
#include <cmath>
#include <cstddef>
#include <limits>
#include <vector>

namespace {
double linear(double s) {
    return s <= 0.04045 ? s / 12.92 : std::pow((s + 0.055) / 1.055, 2.4);
}

unsigned char srgb(double v) {
    v = std::min(1.0, std::max(0.0, v));
    double s = v <= 0.0031308 ? 12.92 * v : 1.055 * std::pow(v, 1.0 / 2.4) - 0.055;
    return static_cast<unsigned char>(255.0 * s + 0.5);
}
}

extern "C" void draw(unsigned char* rgb, int w, int h, const double* xyz,
                     const int* faces, int count) {
    if (!rgb || !xyz || !faces || w <= 0 || h <= 0 || count <= 0) return;
    std::vector<double> depth(static_cast<std::size_t>(w) * h,
                              -std::numeric_limits<double>::infinity());

    for (int i = 0; i < count; ++i, faces += 4) {
        if (faces[0] < 0 || faces[1] < 0 || faces[2] < 0) continue;
        const double* a = xyz + 3LL * faces[0];
        const double* b = xyz + 3LL * faces[1];
        const double* c = xyz + 3LL * faces[2];
        const double ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
        const double vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
        const double area = ux*vy - uy*vx;
        if (!std::isfinite(area) || std::abs(area) < 1e-12) continue;

        const double left = std::max(0.0, std::min({a[0], b[0], c[0]}));
        const double right = std::min(double(w), std::max({a[0], b[0], c[0]}));
        const double top = std::max(0.0, std::min({a[1], b[1], c[1]}));
        const double bottom = std::min(double(h), std::max({a[1], b[1], c[1]}));
        if (left >= right || top >= bottom) continue;

        // Orient both windings toward +Z. The key light is above and left.
        double nx = uy*vz - uz*vy, ny = uz*vx - ux*vz;
        const double scale = std::copysign(1.0 / std::sqrt(nx*nx + ny*ny + area*area), area);
        nx *= scale;
        ny *= scale;
        const double nz = area*scale;
        const double key = std::max(0.0, -0.48*nx - 0.64*ny + 0.60*nz);
        const double halfDot = std::max(0.0, (key + nz) / std::sqrt(3.2));
        const double highlight = 0.095 * std::pow(halfDot, 36.0);
        const double rim = 0.115 * std::pow(1.0 - nz, 3.0);
        unsigned char color[3];
        for (int k = 0; k < 3; ++k) {
            const int channel = (faces[3] >> (16 - 8*k)) & 255;
            color[k] = srgb(linear(channel / 255.0) * (0.46 + 0.9*key) + highlight + rim);
        }

        const double inv = 1.0 / area;
        const int xmax = static_cast<int>(std::ceil(right));
        const int ymax = static_cast<int>(std::ceil(bottom));
        for (int y = static_cast<int>(top); y < ymax; ++y) {
            const double dy = y + 0.5 - a[1];
            std::size_t row = static_cast<std::size_t>(y) * w;
            for (int x = static_cast<int>(left); x < xmax; ++x) {
                const double dx = x + 0.5 - a[0];
                const double s = (dx*vy - dy*vx)*inv;
                const double t = (dy*ux - dx*uy)*inv;
                if (s < -1e-10 || t < -1e-10 || s+t > 1.0+1e-10) continue;
                const double z = a[2] + s*uz + t*vz;
                const std::size_t p = row + x;
                if (z > depth[p]) {
                    depth[p] = z;
                    std::copy_n(color, 3, rgb + 3*p);
                }
            }
        }
    }
}
