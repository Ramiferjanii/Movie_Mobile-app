# Netlify Deployment Guide

This guide will help you deploy your Expo Router movie app to Netlify.

## Prerequisites

1. A Netlify account (sign up at [netlify.com](https://www.netlify.com))
2. Your project pushed to a Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Steps

### Option 1: Deploy via Netlify UI (Recommended)

1. **Push your code to GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Prepare for Netlify deployment"
   git push origin main
   ```

2. **Connect to Netlify**
   - Go to [app.netlify.com](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your Git provider and select your repository

3. **Configure Build Settings**
   - **Build command:** `npm install && npm run build:web`
   - **Publish directory:** `dist`
   - Netlify will automatically detect the `netlify.toml` file

4. **Set Environment Variables** (if needed)
   - Go to Site settings → Environment variables
   - Add your environment variables:
     - `EXPO_PUBLIC_APPWRITE_PROJECT_ID`
     - `EXPO_PUBLIC_APPWRITE_DATABASE_ID`
     - `EXPO_PUBLIC_APPWRITE_MOVIES_COLLECTION_ID`
     - `EXPO_PUBLIC_MOVIE_API_KEY`

5. **Deploy**
   - Click "Deploy site"
   - Wait for the build to complete
   - Your site will be live at `https://your-site-name.netlify.app`

### Option 2: Deploy via Netlify CLI

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Initialize Netlify**
   ```bash
   netlify init
   ```

4. **Build and Deploy**
   ```bash
   npm run build:web
   netlify deploy --prod
   ```

## Build Configuration

The project is configured with:
- **Build command:** `npm install && npm run build:web`
- **Publish directory:** `dist`
- **Node version:** 18

All settings are in `netlify.toml`.

## Environment Variables

Make sure to set these environment variables in Netlify:
- `EXPO_PUBLIC_APPWRITE_PROJECT_ID`
- `EXPO_PUBLIC_APPWRITE_DATABASE_ID`
- `EXPO_PUBLIC_APPWRITE_MOVIES_COLLECTION_ID`
- `EXPO_PUBLIC_MOVIE_API_KEY`

## Troubleshooting

### Build fails
- Check that all environment variables are set
- Verify Node.js version (should be 18)
- Check build logs in Netlify dashboard

### Routes not working
- The `netlify.toml` includes redirects for SPA routing
- All routes redirect to `/index.html` for client-side routing

### Build output not found
- Verify the build command creates the `dist` directory
- Check that `dist` is not in `.gitignore` (it should be ignored)

## Testing Locally

Before deploying, test the build locally:

```bash
npm run build:web
```

This will create a `dist` folder with the static files. You can test it with:

```bash
npx serve dist
```

## Custom Domain

After deployment, you can add a custom domain:
1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Follow the instructions to configure DNS

