# 🤖 RoboBuddy - Kids Voice Task Reminder & AI Companion

A modern, web-based interactive voice reminder bot designed for kids to build healthy daily habits and routines (e.g., drinking water, brushing teeth, reading, packing school bag, cleaning up toys, etc).

---

## 🌟 Key Features

1. **Voice Reminders at Specific Times**:
   - Speaks out loud using device speech synthesis and upbeat attention-grabbing chime bells (synthesized with Web Audio API).
   - Adjustable voice pitch, speed, and character tone tailored for children.
   - Includes a **"Test Voice Preview"** button on every reminder.

2. **Nagging Repeat Frequency (Until "Finish" is Clicked)**:
   - When a reminder triggers, a vibrant, kid-friendly alert modal appears with a prominent **"I FINISHED THIS TASK!"** button.
   - If the task is not completed, RoboBuddy repeats the voice reminder at your chosen frequency (e.g., every 1 min, 2 min, 5 min, 10 min, 15 min) until marked finished!

3. **Flexible Recurrence**:
   - **One-Time**: Specific date and time.
   - **Daily**: Runs every single day, automatically resetting at midnight.
   - **Monthly**: Runs on the same day each month.
   - **Custom Days**: Specific days of the week (e.g. Mon–Fri for school days).

4. **Gemini API for Live AI Character Interactions**:
   - **Interactive Live Chat**: Kids can tap the microphone or type to chat with "RoboBuddy" about why drinking water makes them strong, hear silly jokes, or listen to 1-minute bedtime stories.
   - **AI Reminder Generator**: Parents can tap "AI Prompt" to let Gemini craft inspiring superhero, astronaut, or funny robot voice lines tailored to the child's name!
   - **Celebration Cheers**: When "Finish" is clicked, Gemini generates custom victory praises.

5. **Gamification & Multi-Child Support**:
   - Multi-child profiles (e.g., Leo 🦁, Mia 🦄) with custom avatars and color themes.
   - Stars ⭐ and daily streaks 🔥 earned on every completed task.
   - Trophy room with unlockable badges (e.g., *Water Champion*, *Sparkle Teeth*, *Tidy Superpower*).
   - Joyful confetti bursts and fanfare on completion.

6. **Android & Mobile-Ready**:
   - Progressive Web App (PWA) enabled (`manifest.json` + `sw.js` service worker).
   - Touch-optimized responsive interface with large tap targets for tablets and phones.
   - Web Notification support for push-style alerts on Android.
   - "Wake Up RoboBuddy" audio activation banner to ensure seamless mobile browser audio playback.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. (Optional) Configure Gemini API Key
You can add your Gemini API key in two ways:
- **In the UI**: Click the ⚙️ Settings gear icon in the top right, paste your API key, and tap **"Test Key"**.
- **Via `.env` file**:
  ```env
  VITE_GEMINI_API_KEY=your_gemini_api_key_here
  ```
*(Note: RoboBuddy includes smart offline fallback responses, so the bot functions smoothly even without an API key!)*

---

## 📱 How to Run on Android / Tablet in Kids' Room

1. Open Chrome on the Android phone or tablet and visit your hosted URL or local IP address (e.g., `http://192.168.x.x:5173`).
2. Tap the Chrome menu (three dots `⋮`) and select **"Add to Home screen"** or **"Install app"**.
3. Place the tablet or phone on a stand in your child's room or kitchen.
4. Tap the **"Wake Up RoboBuddy"** button once so the browser grants audio and speech permissions.
5. RoboBuddy is now ready to speak voice reminders all day long!

---

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Fredoka Kids Typography
- **AI**: Official `@google/genai` SDK (Interactions API / `gemini-4-hydrogen`)
- **Speech & Audio**: Web Speech API (`speechSynthesis` + `SpeechRecognition`) + Web Audio API synthesizer
- **Celebrations**: `canvas-confetti`
- **Icons**: `lucide-react`
