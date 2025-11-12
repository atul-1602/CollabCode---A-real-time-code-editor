# CollabCode Frontend

This package contains the CollabCode React single-page app built with Vite. It connects to the Socket.IO backend to deliver real-time collaborative editing.

## Scripts

- `npm run dev` – start the Vite dev server on `http://localhost:5173`
- `npm run build` – generate a production build in `dist/`
- `npm run preview` – preview the production build locally
- `npm run lint` – run ESLint using the shared configuration

## Environment

The frontend reads the backend URL from `VITE_COLLABCODE_API_URL` (defaults to `http://localhost:5000`). Configure this in a `.env` file for different environments.
