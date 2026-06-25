# Just4Just: Educational Content Platform for Students

![Build Status](https://github.com/just4just-jo/Just4Just/workflows/Build%20and%20Test/badge.svg)
[![License](https://img.shields.io/github/license/just4just-jo/Just4Just)](LICENSE)
[![Language](https://img.shields.io/static/v1?label=Primary&message=HTML&color=blue)]()
[![Version](https://img.shields.io/static/v1?label=Version&message=v1.0.0&color=purple)]()

## Introduction
Just4Just is a comprehensive educational platform designed to provide students with free, high-quality resources and tools. The platform offers a variety of features including GPA calculators, study planners, and access to educational materials from various universities in Jordan.

## Table of Contents
1. [Features](#features)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Folder Structure](#folder-structure)
5. [Installation](#installation)
6. [Configuration](#configuration)
7. [Usage](#usage)
8. [Screenshots](#screenshots)
9. [Roadmap](#roadmap)
10. [Contributing](#contributing)
11. [License](#license)
12. [Author](#author)

## Features
- **GPA Calculator:** A user-friendly interface to calculate your Grade Point Average (GPA).
- **Study Planner:** An interactive tool to help students plan their study schedules.
- **Educational Resources:** Access to a wide range of educational materials from top Jordanian universities.

## Architecture
Just4Just is structured as a static HTML-based web application. The frontend is built using HTML, CSS, and JavaScript. The platform leverages Firebase for user authentication and data storage without the need for a traditional backend or database setup.

### Main Components:
- **Admin Interface:** Custom HTML pages (`admin.html`, `ads.txt`) for administrative tasks.
- **User Interface:** Interactive features like GPA calculation and study planning (`gpa.html`, `study-planner.html`).
- **Service Worker & Cache Management:** Utilizes a service worker to manage caching and offline support.

## Tech Stack
| Technology | Purpose | Version |
|------------|---------|---------|
| HTML       | Frontend structure     | N/A    |
| JavaScript | Interactivity         | N/A    |
| CSS        | Styling               | N/A    |
| Firebase   | Data storage & auth   | N/A    |

## Folder Structure
```
Just4Just/
├── admin.html
├── ads.txt
├── app.js
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── difficult-guide.html
├── gpa.html
├── index.html
├── LICENSE
├── manifest.json
├── markscalc.html
├── README.md
├── robot.txt
├── schedule.html
├── SECURITY.md
├── service-worker.js
├── sitemap.xml
├── study-planner.html
├── style.css
├── subject.html
```

## Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/just4just-jo/Just4Just.git
   cd Just4Just
   ```
2. Install dependencies if any (none detected in this project).

## Configuration
No specific environment variables or configuration files are used for this static website.

## Usage
1. Open `index.html` in your web browser to access the main application.
2. Use the GPA calculator by entering your grades and credits.
3. Plan your study schedule using the interactive study planner.

### Example Commands
```bash
# Start a local development server (if any)
npm run dev  # Placeholder, actual command may vary or be non-existent

# Build the project for production
make build
```

## Screenshots
No screenshots available at this time. However, you can view and interact with the platform directly through your browser.

## Roadmap
- Enhance user interface design.
- Integrate more educational resources.
- Improve offline support using service worker.
- Implement user feedback mechanisms.

## Contributing
Contributions to Just4Just are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to get started, our coding standards, and the development workflow.

1. Fork the project.
2. Create a new branch: `git checkout -b feature-branch-name`.
3. Commit your changes: `git commit -m 'Add some feature'`.
4. Push to the branch: `git push origin feature-branch-name`.
5. Open a pull request.

## License
This project is licensed under the [MIT License](LICENSE).

## Author
[Your Name]  
[Contact Information]

---

Feel free to explore and contribute to Just4Just, making it a better resource for students everywhere!

## 🔐 Environment Variables

This repository originally contained hard-coded secrets. They were
automatically detected and **replaced with placeholders** before upload —
nothing sensitive was pushed to GitHub.

| Variable | Type detected |
|----------|---------------|
| `APIKEY` | Google API Key |

### How to run this project

1. Copy the example env file:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your own real values for the variables above.
3. Make sure your code reads them from the environment (e.g. `os.environ["APIKEY"]` in Python, or `process.env.APIKEY` in Node) instead of the hard-coded values that were removed.
4. `.env` is already git-ignored — never commit your real secrets.
