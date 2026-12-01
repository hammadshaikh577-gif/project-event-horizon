import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { wgslVitePlugin } from "vgpu/client";

// vgpu's own loader turns .wgsl imports into prepared ShaderSource objects.
// base "./" keeps asset paths relative so the site works under a sub-path (GitHub Pages).
export default defineConfig({
  base: "./",
  plugins: [wgslVitePlugin(), react()],
});
