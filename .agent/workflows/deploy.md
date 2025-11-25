---
description: How to deploy the application
---

# Deployment Workflow

This guide explains how to build and deploy the application.

## 1. Build the Application

Run the following command to create a production-ready build:

```bash
npm run build
```

This will create a `dist` folder containing the compiled assets.

## 2. Preview the Build

To verify the build locally before deploying:

```bash
npm run preview
```

This will start a local server serving the content of the `dist` folder.

## 3. Deploy

You can deploy the `dist` folder to any static hosting provider.

### Netlify
1.  Drag and drop the `dist` folder to the Netlify Drop area.
2.  Or connect your GitHub repository and set the build command to `npm run build` and publish directory to `dist`.

### Vercel
1.  Install Vercel CLI: `npm i -g vercel`
2.  Run `vercel` and follow the prompts.
3.  Or connect your GitHub repository and Vercel will automatically detect the Vite settings.

### GitHub Pages
1.  Update `vite.config.js` to set `base` to your repository name (e.g., `base: '/repo-name/'`).
2.  Push your code to GitHub.
3.  Configure GitHub Pages in repository settings to deploy from a branch or use a GitHub Action.
