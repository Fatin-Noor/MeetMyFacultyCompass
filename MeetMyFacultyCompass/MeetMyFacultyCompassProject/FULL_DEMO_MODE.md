# Full Demo Mode (MongoDB-Free)

The frontend mock API in `client/src/services/api.js` stores demo records in browser `localStorage`. MongoDB Atlas, a local MongoDB installation, and the Express backend are not required for the browser demo.

## Start on Windows / VS Code

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Demo accounts

All demo-only accounts use password `Compass@123`. The full list is in `DEMO_ACCOUNTS.md`.

Named students: Fatin Noor Hoque, Deluwar Hosen Makib, Redoan Hasan Rafin, Azim Hossain, Shihab Hosen, MD Sadman Shaid, and MD Nimul Hoque.

Faculty: Sadia Sultana Dia, Arif Faisal, Dr Kamrul Islam Shahin, Maria Afrin Bindu, and Sohel Arman.

There are also 43 generated fictional roster-only students so the Academic Progress Tracker can demonstrate a faculty workload of 50 students. These records are synthetic and are not real people.

## Seeded demo content

The browser store is pre-populated with faculty profiles, student profiles, courses, resource links, forum discussions and replies, connection requests, an academic concern and support case, a meeting, and academic tasks/progress updates for the 50-student roster. User changes persist in the current browser profile.

If an older copy of the demo was used, this release uses a new localStorage key (`mmc_demo_store_v2`) so the updated sample data initializes cleanly. To reset the demo later, clear the site's localStorage.

## Notes

- Demo data is local to the browser profile; separate computers do not share updates.
- The shared demo password is for classroom demonstration only. Do not use these credentials in production.
- The optional Express server can be started separately, but the frontend mock adapter is the intended MongoDB-free demo path.
- Functions 10, 11, and 12 remain reserved placeholders.
