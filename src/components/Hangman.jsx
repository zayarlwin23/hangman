
import { useState, useEffect, useRef } from "react";
import { generate } from "random-words";
import { useAuth } from "../context/AuthContext";

export default function Hangman() {
  const { username } = useAuth();

  const canvasRef = useRef(null);
  const roundSaved = useRef(false);

  const [targetWord, setTargetWord] = useState("");
  const [definition, setDefinition] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [hintError, setHintError] = useState(false);

  const [guessedLetters, setGuessedLetters] = useState([]);
  const [letterInput, setLetterInput] = useState("");
  const [wordInput, setWordInput] = useState("");

  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [result, setResult] = useState("");

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hangmanHistory")) || [];
    } catch {
      return [];
    }
  });

  // Generate a new word and get its dictionary hint
  async function startNewRound() {
    roundSaved.current = false;

    setIsLoading(true);
    setHintError(false);
    setDefinition("");
    setGuessedLetters([]);
    setLetterInput("");
    setWordInput("");
    setWrongGuesses(0);
    setTotalAttempts(0);
    setResult("");

    const word = generate({ minLength: 5, maxLength: 8 })
      .toLowerCase();

    setTargetWord(word);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
      );

      if (!response.ok) {
        throw new Error("Cannot get dictionary hint");
      }

      const data = await response.json();

      setDefinition(
        data[0].meanings[0].definitions[0].definition
      );
    } catch {
      setHintError(true);
    }

    setIsLoading(false);
  }

  // Start the first round
  useEffect(() => {
    startNewRound();
  }, []);

  // Draw the Hangman
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    const drawLine = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    // Gallows
    drawLine(20, 230, 120, 230);
    drawLine(50, 230, 50, 20);
    drawLine(50, 20, 150, 20);
    drawLine(150, 20, 150, 50);

    // Head
    if (wrongGuesses >= 1) {
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body
    if (wrongGuesses >= 2) {
      drawLine(150, 90, 150, 150);
    }

    // Left arm
    if (wrongGuesses >= 3) {
      drawLine(150, 110, 120, 135);
    }

    // Right arm
    if (wrongGuesses >= 4) {
      drawLine(150, 110, 180, 135);
    }

    // Left leg
    if (wrongGuesses >= 5) {
      drawLine(150, 150, 125, 190);
    }

    // Right leg
    if (wrongGuesses >= 6) {
      drawLine(150, 150, 175, 190);
    }
 }, [wrongGuesses, isLoading]);

  // Save the round result
  function finishRound(outcome, attempts, wrong) {
    if (roundSaved.current) return;

    roundSaved.current = true;

    setResult(outcome);

    const score =
      outcome === "win"
        ? Math.max(0, 100 - wrong * 10 - attempts)
        : 0;

    const record = {
      username,
      word: targetWord,
      score,
      attempts,
      wrongGuesses: wrong,
    };

    const updatedHistory = [record, ...history];

    setHistory(updatedHistory);
    localStorage.setItem(
      "hangmanHistory",
      JSON.stringify(updatedHistory)
    );
  }

  // Guess one letter
  function guessLetter(event) {
    event.preventDefault();

    if (result || isLoading) return;

    const letter = letterInput.trim().toLowerCase();

    if (!/^[a-z]$/.test(letter)) return;

    if (guessedLetters.includes(letter)) return;

    const updatedLetters = [...guessedLetters, letter];
    const attempts = totalAttempts + 1;

    setGuessedLetters(updatedLetters);
    setLetterInput("");
    setTotalAttempts(attempts);

    if (targetWord.includes(letter)) {
      const hasWon = [...targetWord].every((char) =>
        updatedLetters.includes(char)
      );

      if (hasWon) {
        finishRound("win", attempts, wrongGuesses);
      }
    } else {
      const wrong = wrongGuesses + 1;

      setWrongGuesses(wrong);

      if (wrong >= 6) {
        finishRound("lose", attempts, wrong);
      }
    }
  }

  // Guess the whole word
  function guessWord(event) {
    event.preventDefault();

    if (result || isLoading) return;

    const word = wordInput.trim().toLowerCase();

    if (!/^[a-z]+$/.test(word)) return;

    const attempts = totalAttempts + 1;
    setTotalAttempts(attempts);
    setWordInput("");

    if (word === targetWord) {
      finishRound("win", attempts, wrongGuesses);
    } else {
      const wrong = wrongGuesses + 1;

      setWrongGuesses(wrong);

      if (wrong >= 6) {
        finishRound("lose", attempts, wrong);
      }
    }
  }

  if (isLoading) {
    return <h3>Loading new word...</h3>;
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
        <canvas
          width={220}
          height={250}
          ref={canvasRef}
        />

        <div>
          <h3>Hint</h3>

          {hintError ? (
            <p>Sorry, no dictionary hint is available. You can still play!</p>
          ) : (
            <p>{definition}</p>
          )}
        </div>
      </div>

      <hr />

      <h3>
        {targetWord.split("").map((letter, index) => (
          <span key={index} style={{ marginRight: "12px" }}>
            {guessedLetters.includes(letter) || result
              ? letter.toUpperCase()
              : "_"}
          </span>
        ))}
      </h3>

      <p>
        Used letters: {guessedLetters.join(", ").toUpperCase() || "None"}
      </p>

      <p>Wrong guesses: {wrongGuesses} / 6</p>
      <p>Total attempts: {totalAttempts}</p>

      <form onSubmit={guessLetter}>
        <input
          type="text"
          maxLength={1}
          placeholder="Enter one letter"
          value={letterInput}
          onChange={(event) => setLetterInput(event.target.value)}
          disabled={!!result}
        />

        <button type="submit" disabled={!!result}>
          Guess Letter
        </button>
      </form>

      <br />

      <form onSubmit={guessWord}>
        <input
          type="text"
          placeholder="Guess the whole word"
          value={wordInput}
          onChange={(event) => setWordInput(event.target.value)}
          disabled={!!result}
        />

        <button type="submit" disabled={!!result}>
          Guess Word
        </button>
      </form>

      {result && (
        <div>
          <h2>{result === "win" ? "You Win!" : "You Lose!"}</h2>

          <p>The correct word was: {targetWord.toUpperCase()}</p>

          <button onClick={startNewRound}>
            Play Again
          </button>
        </div>
      )}

      <hr />

      <h2>Score History</h2>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>User</th>
            <th>Word</th>
            <th>Score</th>
            <th>Attempt</th>
            <th>Wrong Guessed</th>
          </tr>
        </thead>

        <tbody>
          {history.map((record, index) => (
            <tr key={index}>
              <td>{record.username}</td>
              <td>{record.word.toUpperCase()}</td>
              <td>{record.score}</td>
              <td>{record.attempts}</td>
              <td>{record.wrongGuesses}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
