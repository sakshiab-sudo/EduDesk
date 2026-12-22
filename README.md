EduDesk
EduDesk is a browser-based virtual study desk that brings your everyday study tools and resources into one clean workspace. 
Instead of bouncing between a dozen open tabs, students can manage daily tasks, track their study time, pull up notes or videos, and stay focused, all from a single dashboard.

The Problem
Studying online usually means juggling a timer app, a to-do list, PDFs, YouTube lectures and a dictionary across separate tabs. 
Constant tab-switching breaks focus and makes it easy to lose track of what you actually need to get done. EduDesk fixes that by putting everything on one calm, 
desk-style dashboard.

Features
Virtual Study Desk: a cosy dashboard with a gingham carpet, a wooden border and a spiral notepad. Add your own photo, held up with a strip of tape.
Daily Task List: add, complete and delete tasks. The list is saved in your browser and starts fresh each day.
Study Timer: start, stop and reset your daily study time. If you refresh the page, the timer keeps running from where it left off.
Study Streak: a Monday-to-Sunday tracker that counts consecutive days on which you finished all your tasks.
Interactive Study Resources: upload files from your device (images, audio, video, PDFs) or paste YouTube links to create resource cards on your desk. 
Drag a card by its title to move it, drag its bottom-right corner to resize it, and the carpet grows to fit wherever you place it. 
Files that can't be previewed can be downloaded or opened separately.

Built-in Dictionary: look up English word definitions with the Free Dictionary API without leaving your workspace.
Away Reminder: set how many minutes of inactivity should pass before an in-page reminder and a desktop notification appear. 
Light and Dark Mode: switch themes any time. Your choice is saved.

Tech Stack
Frontend: HTML, CSS and JavaScript (no frameworks)
Storage: localStorage for tasks, timer, streaks, theme, settings and the dashboard image, and IndexedDB for uploaded study files
APIs and integrations: Free Dictionary API (word lookups) and YouTube (video embeds and links)

Project Structure
EduDesk/
├── index.html          # Landing page
├── styles.css          # Landing page styles
├── DASHBOARDS.HTML     # Study dashboard
├── DASHBOARDS.css      # Dashboard styles
├── DASHBOARDS.js       # Dashboard logic
├── assets/             # Landing page assets (expects mainPage.jpg)
└── images/             # Dashboard background (expects studyboard.png)

How to Run
Download or clone the project and keep the folder structure intact, so the stylesheets can find assets/mainPage.jpg and images/studyboard.png.
Open the folder in VS Code, right-click index.html and choose Open with Live Server.
No VS Code? Run python -m http.server 8000 in the folder and visit http://localhost:8000.
Use the landing page to continue to DASHBOARDS.HTML and start studying.

Notes
YouTube videos only play inside the page when it runs from a server such as Live Server. If you double-click the file instead, videos show as a clickable 
thumbnail that opens YouTube. Some videos also have embedding switched off by their owners.
The dictionary needs an internet connection.
Desktop notifications need browser support and your permission.

Data and Privacy
Your tasks, preferences and uploaded files stay in your browser. The only thing sent out is the word you search, which goes to the dictionary service, 
and YouTube videos load from YouTube. There is no account and no server of our own.
This also means data does not sync between devices, and clearing your browser's site data will reset your workspace.

AI Usage
The idea for EduDesk and its basic version were created by our team. To enhance the project and complete work that was not feasible for us within the available time,
we used an AI assistant, Claude (by Anthropic). EduDesk itself does not contain any AI features.

Current Status and Roadmap
EduDesk is a working front-end prototype: the landing page and the full study dashboard are ready to use. 
The sign-up and log-in elements on the landing page are placeholders and are not connected to a backend yet.

Future Scope
User authentication (sign-up and log-in)
Cloud sync across devices
Better resource organisation and search
More productivity tools, plus mobile and accessibility polish

Team HackerHers
Sakshi Bhatt
Priyanka Gupta

Credits
image credit: unsplash
Word definitions: Free Dictionary API
