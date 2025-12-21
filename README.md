# TuneAura 🎵✨

TuneAura is a modern, mood-based music recommendation application. It uses your device's camera to detect your facial emotion and curates a unique playlist that matches your current vibe.

![TuneAura Screenshot](placeholder.png) 
*(Note: You can replace `placeholder.png` with a screenshot of your application)*

---

## 🚀 Key Features

- **Emotion-Based Playlists:** Dynamically generates music playlists based on real-time facial emotion recognition (Happy, Sad, Angry, etc.).
- **Real-Time Detection:** Uses client-side TensorFlow.js models for fast and private facial analysis directly in the browser.
- **Full Music Player:** A complete and intuitive music player with controls for play, pause, skip, and volume adjustment.
- **User Authentication:** Secure user registration and login system.
- **Personalized Experience:** Users can manage their profiles and view their listening insights.
- **Modern UI:** A sleek, responsive, and user-friendly interface built with React and Tailwind CSS.

---

## 🛠️ Technology Stack

- **Frontend:**
  - **Framework:** React.js
  - **Build Tool:** Vite
  - **Styling:** Tailwind CSS
  - **Facial Recognition:** TensorFlow.js (face-api.js)
- **Backend:**
  - **Runtime:** Node.js
  - **Framework:** Express.js (Assumed)
- **Emotion Service:**
  - **Language:** Python
- **Data:**
  - JSON files for storing user and playlist data.

---

## 📂 Project Structure

The project is organized into three main directories:

```
TuneAura_Project_Structure/
├── client/          # All Frontend React code
├── server/          # Backend Node.js server
├── emotion_service/ # Python service for advanced emotion processing
├── data/            # Shared data files (playlists, users)
└── README.md
```

---

## 🏁 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.x or higher recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- [Python](https://www.python.org/) (for the `emotion_service`)

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/TuneAura_Project_Structure.git
    cd TuneAura_Project_Structure
    ```

2.  **Set up the Frontend (`client`):**
    ```sh
    cd client
    npm install
    ```

3.  **Set up the Backend (`server`):**
    ```sh
    cd ../server
    npm install
    ```

4.  **Set up the Emotion Service (`emotion_service`):**
    *(Instructions may vary depending on the implementation)*
    ```sh
    cd ../emotion_service
    # Example: pip install -r requirements.txt
    ```

### Running the Application

1.  **Start the Backend Server:**
    From the `server` directory:
    ```sh
    npm start 
    # Or: node server.js
    ```
    The server will typically run on `http://localhost:3001`.

2.  **Start the Frontend Development Server:**
    From the `client` directory (in a new terminal):
    ```sh
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

3.  **Start the Emotion Service:**
    From the `emotion_service` directory (in a new terminal):
    ```sh
    # Example: python app.py
    ```

---

## 使い方 (Usage)

1.  Navigate to the application URL in your browser.
2.  Sign up or log in to your account.
3.  Allow the browser to access your camera.
4.  The application will detect your emotion and suggest a playlist.
5.  Enjoy the music!

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.


Images/Pictures of the webpage
Landing page
_<img width="1879" height="905" alt="Screenshot 2025-12-21 115746" src="https://github.com/user-attachments/assets/c13db08f-061f-466d-b16a-78f2f5f20b57" />
