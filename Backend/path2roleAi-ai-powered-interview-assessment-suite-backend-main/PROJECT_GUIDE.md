# 🚀 InterviewAI: Project Master Guide

Welcome to the **InterviewAI** documentation. This project is a state-of-the-art AI-powered interview preparation platform designed to help users master their technical interviews through personalized question generation and document-based learning.

---

## 🛠️ Tech Stack & Architecture

### 1. Frontend: React.js + Vite
*   **Why?**: Vite provides lightning-fast development and optimized builds. React allows for a modular, component-based UI that feels responsive and premium.
*   **Styling**: Vanilla CSS for maximum control over the "Premium" aesthetic (Gradients, Glassmorphism, Micro-animations).

### 2. Backend: Node.js + Express
*   **Why?**: JavaScript across the whole stack (MERN-style) allows for seamless data flow. Express is lightweight and perfect for handling AI API requests and file uploads.

### 3. Database: NeDB (Local File-Based)
*   **The "Offline Mode" Switch**: Originally, this project used MongoDB Atlas (Cloud). However, due to network restrictions (ISP/Hotspot blocking Port 27017), we switched to **NeDB**.
*   **Why NeDB?**: It stores data in `.db` files within the `/backend/data` folder. This means:
    *   **100% Offline**: No internet required to save notes or sessions.
    *   **Zero Setup**: No need to install MongoDB on your machine.
    *   **Persistent**: Your data stays saved even after the server restarts.

### 4. AI Engine: Groq (Llama 3.3)
*   **The Switch**: Switched from Gemini to **Groq** because Gemini often encountered region-based blocks or "404 Model Not Found" errors.
*   **Why Groq?**: It is the fastest AI inference engine currently available. It uses Llama 3 models to generate high-quality, professional interview questions in under 2 seconds.

---

## 📂 Folder & File Structure

### `/frontend/interview-prep-ai`
*   **`/src/components`**: Reusable UI elements like cards, buttons, and navbars.
*   **`/src/pages`**: Main views (Dashboard, Interview Session, Auth).
*   **`/src/context`**: State management for user authentication.

### `/backend`
*   **`/config/db.js`**: Initializes the local file database.
*   **`/controllers`**: The logic layer (Auth, Sessions, AI, Notes, Uploads).
*   **`/middlewares`**: Security layers (JWT protection, File upload handling).
*   **`/models`**: (Legacy) Original Mongoose schemas for reference.
*   **`/data`**: **(CRITICAL)** This is where your actual data lives in `.db` files.
*   **`/uploads`**: Temporary storage for your PDF/Image study documents.
*   **`/utils`**: Helper functions for text extraction and AI prompts.

---

## 🧠 AI & RAG (Retrieval-Augmented Generation)

### What is RAG?
RAG is a technique that gives the AI "Long-Term Memory." Normally, an AI only knows what it was trained on. With RAG, we can give it **your notes** and **your documents** so it can ask you questions specifically about *your* study material.

### How it is implemented in InterviewAI:

1.  **Ingestion (The Knowledge Base)**: 
    *   When you upload a PDF/Image, the app extracts the text.
    *   It breaks the text into "Chunks" (small pieces).
    *   It creates "Embeddings" (mathematical summaries) of those chunks.

2.  **Retrieval**: 
    *   When you start an interview, the app looks at the "Topics to Focus" you entered.
    *   It searches your **Session Notes** and **Knowledge Base** for text that matches that topic.

3.  **Generation (The Prompt)**:
    *   The app sends a massive "Super-Prompt" to Groq. 
    *   This prompt includes:
        *   Your Role (e.g., Frontend Developer).
        *   Your Experience.
        *   **Context**: The relevant snippets found in your notes and documents.
    *   Groq then generates questions that are 100% relevant to the specific documents you uploaded.

### Key Functionalities:
*   **Session Notes**: Real-time note-taking during an interview. These notes are instantly fed back into the AI loop for the next session.
*   **Knowledge Base**: Uploading company docs, job descriptions, or technical blogs to generate tailored questions.
*   **Zero-Error Fallback**: If the AI API is unreachable, the app automatically switches to "Smart Mock Mode" to ensure you are never blocked from practicing.

---

## 🚦 Flow of Code
1.  **Auth**: User logs in -> JWT token is stored in the browser.
2.  **Dashboard**: Fetch `my-sessions` from `sessions.db`.
3.  **Creation**: User submits role/topic -> AI Controller fetches RAG context -> Groq generates JSON -> Session is saved to `sessions.db`.
4.  **Practice**: Questions are pulled from `questions.db` -> User takes notes -> Notes are saved to `notes.db`.

---
*Created by Antigravity AI for the InterviewAI Platform.*
