import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// These paths are both React SPA routes AND API prefixes.
// The bypass ensures browser navigation (Accept: text/html) is served by Vite
// while XHR/fetch API calls are proxied to Express.
function spaAwareProxy(target: string) {
  return {
    target,
    changeOrigin: true,
    bypass: (req: { headers: Record<string, string | string[] | undefined> }) => {
      const accept = (req.headers["accept"] as string) ?? "";
      if (accept.includes("text/html")) {
        return "/index.html";
      }
      return null;
    },
  };
}

function apiProxy(target: string) {
  return { target, changeOrigin: true };
}

/**
 * Dev-only: serve the SPA shell for unmatched page navigations.
 *
 * This app proxies several URL prefixes (/courses, /ai-tutor, /admin, …) to
 * the Express API. When that API is not running — a front-end-only preview,
 * for example — an HTML page request for those paths would otherwise return
 * a proxy error. This middleware runs *before* the proxy and answers
 * navigation requests (Accept: text/html) with index.html so React Router
 * can take over. API calls (fetch / JSON) still pass through untouched.
 */
function spaFallback() {
  return {
    name: "ophunzila:spa-fallback",
    apply: "serve" as const,
    configureServer(server: { middlewares: { use: (fn: unknown) => void } }) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "/").split("?")[0];
        const accept = String(req.headers?.accept ?? "");
        const isNavigation = req.method === "GET" && accept.includes("text/html");
        const hasExtension = /\.[a-z0-9]+$/i.test(url);
        const isRoot = url === "/" || url === "/index.html";
        const isInternal =
          url.startsWith("/@") ||
          url.startsWith("/src/") ||
          url.startsWith("/node_modules/") ||
          url.startsWith("/api/");

        if (isNavigation && !isRoot && !hasExtension && !isInternal) {
          req.url = "/index.html";
        }
        next();
      });
    },
  };
}

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5000,
    allowedHosts: true,
    hmr: { overlay: false },
    // Serve the SPA shell for any unmatched navigation route (e.g. /courses,
    // /ai-tutor, /dashboard) so client-side routing works even when the API
    // server is not running. Registered above the proxy middleware.
    proxy: {
      // ── Socket.IO ──────────────────────────────────────────────────────────
      // MUST come before other routes. Proxying /socket.io/* through Vite
      // keeps the WebSocket connection same-origin from the browser's point
      // of view, which eliminates the CORS credentialed-request error.
      "/socket.io": {
        target: "http://localhost:3001",
        changeOrigin: false, // preserve the Host header so socket.io accepts it
        ws: true,            // enable WebSocket upgrade proxying
      },

      // ── REST API routes ────────────────────────────────────────────────────
      "/auth":         apiProxy("http://localhost:3001"),
      "/users":        apiProxy("http://localhost:3001"),
      "/levels":       apiProxy("http://localhost:3001"),
      "/lessons":      apiProxy("http://localhost:3001"),
      // Routes that serve as both React SPA pages AND API prefixes
      "/courses":      spaAwareProxy("http://localhost:3001"),
      "/topics":       apiProxy("http://localhost:3001"),
      "/subtopics":    apiProxy("http://localhost:3001"),
      "/explanations": apiProxy("http://localhost:3001"),
      "/experiments":  spaAwareProxy("http://localhost:3001"),
      "/health":       apiProxy("http://localhost:3001"),
      // Routes that exist as both React pages and API prefixes
      "/payments":     spaAwareProxy("http://localhost:3001"),
      "/ai-tutor":     spaAwareProxy("http://localhost:3001"),
      "/admin":        spaAwareProxy("http://localhost:3001"),
      "/quizzes":      spaAwareProxy("http://localhost:3001"),
      "/schedule":     spaAwareProxy("http://localhost:3001"),
      "/upload":       apiProxy("http://localhost:3001"),
      "/uploads":      apiProxy("http://localhost:3001"),
      "/discussions":  spaAwareProxy("http://localhost:3001"),
    },
  },
  plugins: [react(), spaFallback()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
});
