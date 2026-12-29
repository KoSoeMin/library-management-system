# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Firebase and upload server configuration

Copy `.env.example` to `.env` and set the Firebase configuration variables before running the frontend. The Firebase web API key is public in a browser app; do not treat it as a secret. In Google Cloud Console, restrict it to the APIs this app uses and to the app's HTTP referrers. Rotate the key if its current restrictions are inadequate, and enable Firebase App Check for the Firebase services used by the app.

The upload server verifies Firebase ID tokens with the Firebase Admin SDK. Configure Application Default Credentials (for local development, set `GOOGLE_APPLICATION_CREDENTIALS` to a service-account JSON file kept outside this repository) and set `UPLOAD_ALLOWED_ORIGINS` to a comma-separated list of the frontend origins. The server defaults to `http://localhost:5173` for local development. Set `FIREBASE_PROJECT_ID` if the server should target a project other than `library-app-dec93`. Set `VITE_UPLOAD_SERVER_URL` in the frontend deployment to the upload server URL, then run the server with `node server/index.js`.
