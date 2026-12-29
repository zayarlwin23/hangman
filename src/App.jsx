
import { useState } from "react";
import Hangman from "./components/Hangman";
import { AuthProvider, useAuth } from "./context/AuthContext";

function AppContent() {
  const { username, isLoggedIn, login, logout } = useAuth();
  const [name, setName] = useState("");

  function handleLogin(event) {
    event.preventDefault();

    const cleanName = name.trim();

    if (cleanName !== "") {
      login(cleanName);
    }
  }

  if (!isLoggedIn) {
    return (
      <div>
        <h1>Hangman Game</h1>

        <h2>Login</h2>

        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Enter your username"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h1>Hangman Game</h1>

      <p>Welcome, {username}!</p>

      <button onClick={logout}>Logout</button>

      <Hangman />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
