# Help at 2 A.M.

A campus emergency assistance simulation with a Next.js student portal, an
Express security API, MongoDB persistence, and Socket.IO updates.

## Run locally

Start the backend in one terminal:

```powershell
cd backend
npm install
npm start
```

Start the frontend in another terminal:

```powershell
npm install
npm run dev
```

The frontend is available at `http://localhost:3000`; the backend is at
`http://localhost:5000`. For local development, the API defaults to
`http://localhost:5000`. Set `NEXT_PUBLIC_API_URL` if the backend uses another
origin.

Backend environment variables are read from `backend/.env`:

```text
PORT=5000
MONGODB_URI=your-local-or-atlas-mongodb-uri
JWT_SECRET=your-local-development-secret
SECURITY_USERNAME=security
SECURITY_PASSWORD=your-local-development-password
FRONTEND_URL=http://localhost:3000
```

Do not commit `.env` files or share secrets in chat. The local demo login is
shown only in development; production requires configured security credentials.

## Deploy to Render with MongoDB Atlas

Create a MongoDB Atlas database, a database user, and allow connections from
Render in the Atlas network access settings. Keep the Atlas URI private.

Create two Render **Web Services** from the GitHub repository and deploy the
`feature/security-dashboard` branch:

### Backend service

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables:
  - `MONGODB_URI`: MongoDB Atlas connection URI
  - `JWT_SECRET`: randomly generated secret with at least 32 characters
  - `SECURITY_USERNAME`: production security officer username
  - `SECURITY_PASSWORD`: strong password with at least 12 characters
  - `FRONTEND_URL`: the final frontend origin, including `https://` and no
    trailing slash

On backend startup, the configured security user's password is synchronized
with `SECURITY_PASSWORD`, including when the account already exists.

The backend exits on startup if production database or security configuration
is missing or invalid; it will not silently store production requests in memory.

### Frontend service

- Root directory: repository root
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add `NEXT_PUBLIC_API_URL` with the backend's public origin, for example
  `https://your-backend.onrender.com` (no `/api` suffix).

Set `FRONTEND_URL` on the backend to the frontend's final Render origin. Since
`NEXT_PUBLIC_API_URL` is used during the frontend build, configure it before the
first deploy and rebuild after changing it.

After both services deploy, verify the backend root endpoint, student request
creation/tracking, security login/status updates, and Socket.IO notifications.

> This is an academic simulation. It does not dispatch real emergency services
> or guarantee an emergency response.
