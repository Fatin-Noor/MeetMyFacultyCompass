# Local setup and security notes

## Backend
1. Open a terminal in `server/`.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your own Atlas URI, database password and JWT secret. Never commit or share `.env`.
4. Run `npm run dev`.

The backend resolves Atlas SRV records using Google Public DNS because the development network's default resolver previously refused Node.js SRV lookups. This setting is local to the Node.js process and does not change Windows network settings.

## Frontend
1. Open a second terminal in `client/`.
2. Run `npm install`.
3. Run `npm run dev`.

## Atlas access-list safety
A `0.0.0.0/0` Atlas Network Access entry allows connection attempts from any public IP. It is broad and should not be used as a permanent setting. Once the connection is verified, remove that broad entry and add the specific current public IP (or the organization's controlled egress IP). Keep database authentication enabled and use a unique strong password.

## Progress tracker notes
- Student progress is a self-reported completion percentage unless subtasks are configured.
- If subtasks exist, progress is calculated from completed subtasks.
- Submission review is separate from progress: 100% does not mean the faculty member accepted the work.
- Submission files are represented by shareable URLs in this version; binary upload/storage is a future integration.
