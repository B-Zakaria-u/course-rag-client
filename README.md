# Course RAG Client

This is the frontend client for the Course RAG application. It is a modern React application built with Vite and TailwindCSS, designed to interact with the [Course RAG Backend](https://github.com/B-Zakaria-u/course-rag-backend) to provide an intelligent Q&A experience over your course materials.

It can be run as a web application or packaged as a desktop application using Electron.

## 🚀 Features

*   **Modern UI**: Built with React and TailwindCSS for a responsive and polished interface.
*   **Real-time Chat**: Interact with your local LLMs via the backend.
*   **Document Management**: Upload and manage your course PDFs.
*   **3D Backgrounds**: Immersive visual experience.
*   **Electron Support**: Run as a native desktop app on Windows.

## 🛠️ Configuration

The application is configured to connect to the backend server.
By default, it expects the backend to be running on `http://localhost:8080`.

You can configure the Vite proxy in `vite.config.js` if you need to point to a different backend location during development.

## 📦 Getting Started

### Prerequisites
*   Node.js (LTS version recommended)
*   Course RAG Backend running (see below)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/B-Zakaria-u/course-rag-client.git
    cd course-rag-client
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Web App

To start the development server for the web version:
```bash
npm run dev
```
The app will be available at `http://localhost:5173`.

### Running the Desktop App (Electron)

To run the application in Electron mode during development:
```bash
npm run electron:dev
```

To build a production executable for Windows:
```bash
npm run electron:build
```
The output will be in the `dist_electron` directory.

## 🔌 Backend Setup

This client requires the **Course RAG Backend** to function.
You must have the backend running for chat and document upload features to work.

👉 **Go to the Backend Repository for setup instructions:**
**https://github.com/B-Zakaria-u/course-rag-backend**

## 🖥️ Unified Desktop Shell

If you are looking for the complete unified desktop experience, check out our unified shell project:
👉 **https://github.com/B-Zakaria-u/unified-desktop-shell**
