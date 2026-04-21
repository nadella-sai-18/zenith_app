# 🏎️ Zenith Motors | Premium AI-Driven Automotive Experience

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![AI-Powered](https://img.shields.io/badge/AI-Llama_3-blue?logo=meta&logoColor=white)](https://groq.com/)

**Zenith Motors** is a high-end, Tesla-inspired single-page application (SPA) that redefines the luxury car dealership experience. Built with a signature matte-black aesthetic, the platform features a revolutionary AI Assistant that doesn't just answer questions—it physically orchestrates the UI for you.

---

## 🌟 Key Features

### 🧠 Intelligent AI Orchestrator
Our custom **Zenith AI Assistant** uses LLM prompt engineering to convert natural language queries into structured UI actions. 
- Try: *"Show me all SUVs under 20 Lakhs"* and watch the inventory filter and auto-scroll instantly.
- Try: *"I want to book a test drive for John Doe this Saturday"* and see the booking form pre-fill your details magically.

### 🍱 Cinematic UI/UX
- **Modern Minimalist Design:** Premium matte-black theme with high-resolution 8k vehicle assets and cinematic motion effects.
- **Glassmorphism:** Elegant, blurred navigation and container components for a sleek, contemporary feel.
- **Micro-Animations:** Smooth hover states, glowing AI-target highlights, and pulse effects for interactive elements.

### 📊 Dynamic Spec Comparison
Compare vehicle models side-by-side with our real-time comparison engine. The AI can even trigger specific comparisons (e.g., *"Compare our top 2 models"*).

### 🛠️ Production Ready
Prepared for high-performance deployment with Vercel (Frontend) and Render (Backend), featuring environment variable security and CORS handling.

---

## 💻 Tech Stack

- **Frontend:** React 18 (Hooks & Context API), Tailwind CSS, Framer-ready animations.
- **Backend:** Node.js, Express.js.
- **Intelligence:** Groq SDK (Llama 3-8b-8192) for sub-second JSON orchestrated responses.
- **Data:** Structured JSON-based vehicle database localized for the Indian market (₹ INR).

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16.0.0+)
- A Groq API Key (Free tier available at [console.groq.com](https://console.groq.com/))

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/zenith-motors.git
   ```
2. Navigate to the project folder:
   ```bash
   cd zenith-motors
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Configuration:
   - Rename `.env.example` to `.env`.
   - Paste your `GROQ_API_KEY` inside the file.

### Running Locally
For a one-click experience on Windows:
- Double-click `setup_and_run.bat`

Alternatively:
```bash
npm start
```
Open [http://localhost:8000](http://localhost:8000) in your browser.

---

## 💬 AI Assistant: Try These Queries

| User Prompt | Resulting UI Action |
| :--- | :--- |
| *"Show me SUVs under 15 Lakhs"* | Filters inventory and scrolls to results |
| *"Take me to the features section"* | Smooth scrolls to the Feature Grid |
| *"Compare the Safari and Voyager"* | Populates the comparison table with specified models |
| *"My name is Alex and I want to book a drive"* | Scrolls to the form and pre-fills "Alex" |

---

## 🗺️ Roadmap & Future Improvements

- [ ] **Interactive 3D Configurator:** Allow users to swap colors and wheels in a real-time WebGL/Three.js car viewer.
- [ ] **Live Chat Escalation:** Connect the AI assistant to a live human agent via WebSockets.
- [ ] **Auth & Saved Garage:** Let users log in to save their custom car configurations.
- [ ] **Payment Gateway Intelligence:** Integrate Razorpay/Stripe so users can pay their booking fee via voice/AI query.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Developed with ⚡ for Zenith Motors.
