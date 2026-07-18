# 🛡️ Police IT Cell — AI Complaint Analysis Portal

An advanced, premium Single Page Application (SPA) designed for police departments to automate complaint registration, perform keyword-based AI classification, track case lifecycle status, and visualize real-time crime analytics.

---

## 🌟 Key Features

*   **👥 Dual-Role System**: Smoothly toggle between **Citizen** and **Authority** roles. 
    *   *Citizen*: Securely submit new complaints.
    *   *Authority*: Access the full dashboard, search/filter/manage records, and print reports.
*   **📊 Analytics Dashboard**: Live visual tracking featuring animated counters, a **Category Distribution** doughnut chart, and a **7-Day Complaint Volume** trend bar chart powered by Chart.js.
*   **🤖 Intelligent Auto-Categorization**: An NLP-inspired client-side AI engine that analyzes complaint descriptions, extracts key tags, classifies them into categories, and estimates a confidence score.
*   **📁 Interactive Complaint Records**: A data table with server-like client-side searching, categorization filters, status filters, pagination, and inline status updating.
*   **📄 Executive Summary Reports**: A printable print-optimized section displaying key performance metrics, trends, and highlighting critical high-priority pending cases.
*   **💾 Offline Persistence**: Backed by browser `localStorage` with built-in automatic seed data for demo and testing purposes.
*   **🎨 Premium Glassmorphic UI**: High-fidelity dark-themed interface built using Tailwind CSS combined with custom responsive layouts.

---

## 🛠️ Tech Stack

*   **Frontend Core**: HTML5, Vanilla JavaScript (ES6 Modules/IIFE Pattern)
*   **Styling**: Tailwind CSS (via CDN) & Custom CSS3 Variables (`css/styles.css`)
*   **Data Visualization**: [Chart.js](https://www.chartjs.org/) (UMD v4)
*   **Persistence**: Browser Web Storage (LocalStorage API)
*   **Icons**: Custom inline SVG elements and Emoji assets

---

## 📂 Project Structure

```text
projectcheck/
├── assets/
│   └── police-badge.svg       # Brand icon logo
├── css/
│   └── styles.css             # Main styling, custom variables & glassmorphic layouts
├── js/
│   ├── app.js                 # SPA Router, event orchestration, and role management
│   ├── classifier.js          # NLP keyword matching engine and stop-word filters
│   ├── complaints.js          # Interactive data table view with pagination & search
│   ├── dashboard.js           # Analytics view with Chart.js configurations
│   ├── reports.js             # Printable executive report generator & status parser
│   ├── store.js               # LocalStorage manager and dummy seed generator
│   └── submit.js              # Validated complaint registration form with AI processing simulation
├── index.html                 # Main SPA skeleton containing sidebar layout and scripts
└── README.md                  # Project documentation (this file)
```

---

## 🚀 Getting Started

Since this is a client-side static application, there is no build step or package installation required.

### Option 1: Direct File Execution
Simply double-click the `index.html` file in your file explorer to open the portal directly in any modern web browser.

### Option 2: Local HTTP Server (Recommended)
Running through an HTTP server ensures correct URL hash routing behavior and standard origin controls. You can spin up a quick server using any of the following commands:

*   **Node.js**:
    ```bash
    npx http-server
    ```
*   **Python 3**:
    ```bash
    python -m http.server 8000
    ```
*   **VS Code extension**: Right-click `index.html` and select **Open with Live Server**.

Once the server is running, navigate to `http://localhost:8080` (or the port specified by Python/VS Code).

---

## ⚙️ AI Engine Details (`js/classifier.js`)

The auto-categorization system uses a modular rule-based classifier:
1.  **Keyword Dictionary**: Map queries against domain-specific vocabularies for categories like *Cybercrime*, *Theft*, *Fraud*, *Traffic Violation*, *Harassment*, and *Missing Person*.
2.  **Stop-Word Filter**: Filters out common English prepositions, conjunctions, and pronouns to extract clean keywords.
3.  **Confidence Estimator**: Computes categorization confidence scores dynamically based on word-match density.
4.  **Asynchronous Wrapper**: Uses `setTimeout` and `Promise` chains to simulate an API request delay (1.5s - 3s) for processing feedback loops.

---

## 🔒 Security & Data Compliance

*   **Client-Side Sandbox**: All submitted complaints remain strictly inside the user's browser via `localStorage`; no data is sent to external servers.
*   **Sanitization**: All dynamic UI renders employ HTML escaping to prevent Cross-Site Scripting (XSS) injections from user submissions.
*   **Role Access Control**: Direct redirects to `submit` occur if a user in the **Citizen** role attempts to access admin-only views (`dashboard`, `complaints`, `reports`).
"# AI-Based-Complaint-Categorization-and-Analysis-System" 
