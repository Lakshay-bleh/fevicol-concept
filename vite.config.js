import {defineConfig} from 'vite'
// source lives in src/, the built page lands in docs-free repo root so Pages keeps serving "/" from main
export default defineConfig({base:'./',build:{outDir:'../',emptyOutDir:false,assetsDir:'assets',modulePreload:{polyfill:false}}})
