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

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5000,
    allowedHosts: true,
    hmr: { overlay: false },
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
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
});
