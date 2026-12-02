# MeetMyFaculty Compass – Demo Accounts

All accounts below are fictional project-demo accounts. They use the same demo-only password:

**Password: `Compass@123`**

## Named student accounts

| Name | Student ID | Demo email |
|---|---|---|
| Fatin Noor Hoque | 241-35-288 | fatin.noor@example.edu |
| Deluwar Hosen Makib | 241-35-225 | deluwar.makib@example.edu |
| Redoan Hasan Rafin | 241-35-200 | redoan.rafin@example.edu |
| Azim Hossain | 241-35-417 | azim.hossain@example.edu |
| Shihab Hosen | 241-35-235 | shihab.hosen@example.edu |
| MD Sadman Shaid | 241-35-102 | sadman.shaid@example.edu |
| MD Nimul Hoque | 241-35-238 | nimul.hoque@example.edu |

## Faculty accounts

| Faculty name | Demo email |
|---|---|
| Sadia Sultana Dia | sadia.dia@example.edu |
| Arif Faisal | arif.faisal@example.edu |
| Dr Kamrul Islam Shahin | kamrul.shahin@example.edu |
| Maria Afrin Bindu | maria.bindu@example.edu |
| Sohel Arman | sohel.arman@example.edu |

## Administrator

| Role | Demo email |
|---|---|
| Administrator | admin@demo.edu |

## Additional roster accounts

The academic tracker includes 43 generated roster-only demo students (`demo.student08@example.edu` through `demo.student50@example.edu`) so faculty can demonstrate a 50-student workload. They use the same demo-only password. These are fictional sample records, not real student identities.

## Run the frontend

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173). The browser-local mock API is used; MongoDB and the Express backend are not required for this demo mode.

The seeded mock data is initialized per browser profile. If an older demo was previously used, this build uses a new localStorage key to initialize the updated dataset.
