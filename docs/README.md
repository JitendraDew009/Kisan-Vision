# Kisan Vision web app

This is a static website and can be published directly from the repository's `docs` folder on GitHub Pages. It does not need Node.js, a build step, or a frontend API key.

## Publish on GitHub Pages

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose the branch containing these files and select the `/docs` folder, then save.
5. Wait for GitHub Pages to publish the site.

## Publish as a Render Static Site

Create a **Static Site** connected to this repository and the `main` branch. Set the root directory to `docs`, leave the build command empty (or use `echo "No build step required"` if required), and set the publish directory to `.`. The frontend is plain HTML, CSS, and JavaScript; it does not need Poetry or a Python build.

The current frontend API URL is set in `config.js`. In the API Web Service, set `NETRA_CORS_ORIGINS` to the exact frontend origins, separated by commas and without trailing slashes. For the current deployments:

```text
https://jitendradew009.github.io,https://kisan-vision-1.onrender.com
```

## Background and glass UI

The page background image is `assets/bg.jpg`, included with the static files. Keep the `assets` folder in the published site.

## Connect the analysis server

GitHub Pages hosts only the website; it does not run the FastAPI or Gemini server. Deploy the FastAPI app to Render (or another public HTTPS host), set its `GEMINI_API_KEY` there, and allow the published page's exact origin in the server's `NETRA_CORS_ORIGINS` environment variable. For example:

```text
NETRA_CORS_ORIGINS=https://your-account.github.io
```

If the GitHub Pages site uses a custom domain, use that domain's origin instead. Multiple origins can be separated with commas. Do not put a Gemini API key in this website.

Before publishing, open `docs/config.js` and set `window.KISAN_VISION_API_URL` to your Render service URL, for example `https://kisan-vision-api.onrender.com`. This is a developer deployment setting; farmers do not need to configure it in the website. Do not use `localhost` for the deployed site: on a mobile phone, `localhost` means the phone itself, not your computer or Render.

For local development, put `GEMINI_API_KEY=your-key` in the project-root `.env` file, then start FastAPI from the project root and open `docs/index.html` through a local static server. The app loads `.env` before initializing the Gemini client. Restart FastAPI after changing `.env`. `config.js` automatically uses `http://127.0.0.1:8000` on localhost. Keep the key on the backend; never put it in `docs/config.js`.

To test from a phone on the same Wi-Fi as your development computer, point `window.KISAN_VISION_API_URL` in `docs/config.js` at your computer's LAN address (for example `http://192.168.1.20:8000`), and add the site origin `http://192.168.1.20:5500` to `NETRA_CORS_ORIGINS`. Allow the ports through your computer firewall. A GitHub Pages site uses HTTPS, so it needs a publicly reachable HTTPS analysis server; a private LAN address or local `localhost` server will not work from the deployed site.

## Photos and reports

Choose multiple JPG/PNG photos from the phone gallery, or tap **Take a photo with camera** to add a photo from the rear camera. Each photo can be up to 15 MB and is sent to `/analyse/batch`; results are shown with the matching preview. Reports include a plain-language assessment, visible observations, and practical next steps even when no disease is identified. **Save report as PDF** opens the browser's print dialog. Choose **Save as PDF** to keep or print a field note.

## English and Hindi

On first visit, choose English or Hindi. The choice is saved in that browser; use the language button in the header to switch later. The selected language is sent with each upload so the analysis and recommendations are returned in the same language.
