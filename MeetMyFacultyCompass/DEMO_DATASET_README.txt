MEETMYFACULTYCOMPASS — COMPLETE DEMO DATASET
=============================================

WHAT THIS CREATES
- 5 faculty accounts
- 3 student accounts
- 1 administrator account
- Faculty academic profiles, qualifications, experience, expertise, research interests,
  publications, teaching subjects, support topics and availability
- Course information, course/faculty assignments and weekly class routines
- Login accounts, academic profiles and registered courses
- Faculty resources and resource access requests
- Forum posts, comments and announcements
- Student/faculty connection requests
- Academic support requests and private message examples
- Concerns, support cases, case events, notes, tasks and resources
- Faculty meeting requests, confirmed/requested meetings and availability slots
- Counseling slots and counseling requests
- Academic progress tasks, subtasks, progress history and sample submissions
- Feedback records

IMPORTANT
1. This script is written for the schema in the supplied MeetMyFacultyCompass project ZIP.
2. It does NOT replace your existing seed.js.
3. It removes/recreates only records connected to these exact demo email addresses.
   Other users and unrelated records in your database are preserved.
4. Run it against a DEVELOPMENT/demo database, not production.
5. URLs for sample resource files and meeting links are placeholders. Replace them with
   real files/links if you want working downloads or video meetings.
6. The project has no separate Course model. Course catalogue/timetable information is
   stored in Routine documents; course names/codes also appear in student registrations
   and faculty coursesTaught fields.
7. Never share your real .env file or MongoDB password.

INSTALL
- Copy seed-complete-demo.js into your project's server folder.
- Keep your existing server/.env file in place.
- From the server folder run:

    npm install

    node seed-complete-demo.js

LOGIN PASSWORD
All nine demo accounts use:
    Compass@123

FACULTY ACCOUNTS
- ayesha.rahman@demo.edu       Dr. Ayesha Rahman
- tanvir.hasan@demo.edu        Mr. Tanvir Hasan
- nabila.karim@demo.edu        Dr. Nabila Karim
- farhan.chowdhury@demo.edu    Mr. Farhan Chowdhury
- sadia.islam@demo.edu         Ms. Sadia Islam

STUDENT ACCOUNTS
- student1@demo.edu            Fatin Noor Hoque
- student2@demo.edu            Redoan Hasan Rafin
- student3@demo.edu            Deluwar Makib

ADMIN ACCOUNT
- admin@demo.edu               MeetMyFaculty Demo Administrator

After import, sign in through your website with one of the accounts above.
