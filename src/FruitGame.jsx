import { useEffect, useState, useRef } from "react";
import { Play, RotateCcw, Trophy, XCircle, Zap } from "lucide-react";

const fruitsList = ["🍎", "🍌", "🥭", "🍇", "🍓"];
const COLUMN_COUNT = 3;
const GAME_HEIGHT = 320;
const BUCKET_HEIGHT = 50;

export default function FruitGame() {
  const [gameStarted, setGameStarted] = useState(false);
  const [bucketPos, setBucketPos] = useState(1);
  const [fruits, setFruits] = useState([]);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const requestRef = useRef();

  const startGame = () => {
    setScore(0);
    setMiss(0);
    setFruits([]);
    setBucketPos(1);
    setGameStarted(true);
    setGameOver(false);
  };

  useEffect(() => {
    // prevent body scroll
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (!gameStarted) return;
      if (e.key === "ArrowLeft") setBucketPos((p) => Math.max(0, p - 1));
      if (e.key === "ArrowRight") setBucketPos((p) => Math.min(COLUMN_COUNT - 1, p + 1));
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameStarted]);

  const moveLeft = () => setBucketPos((p) => Math.max(0, p - 1));
  const moveRight = () => setBucketPos((p) => Math.min(COLUMN_COUNT - 1, p + 1));

  useEffect(() => {
    if (!gameStarted) return;
    const interval = setInterval(() => {
      const col = Math.floor(Math.random() * COLUMN_COUNT);
      const fruit = fruitsList[Math.floor(Math.random() * fruitsList.length)];
      setFruits((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), col, y: 0, fruit, rotation: Math.random() * 360 },
      ]);
    }, 800);
    return () => clearInterval(interval);
  }, [gameStarted]);

  useEffect(() => {
    if (!gameStarted) return;

    const FALL_SPEED = 3;
    const animate = () => {
      setFruits((prev) => {
        let newScore = 0;
        let newMiss = 0;
        const updated = prev
          .map((f) => {
            const newY = f.y + FALL_SPEED;
            const bucketTop = GAME_HEIGHT - BUCKET_HEIGHT;
            const bucketBottom = GAME_HEIGHT;
            const isCatch = newY >= bucketTop && newY <= bucketBottom && f.col === bucketPos;
            const isMiss = newY > GAME_HEIGHT;

            if (isCatch){
                 newScore += 1;
                 newScore=newScore/2;
            }
            if (isMiss) {
                newMiss += 1;
                newMiss=newMiss/2;
            }

            return { ...f, y: newY, rotation: f.rotation + 3 };
          })
          .filter((f) => f.y <= GAME_HEIGHT && !((f.y >= GAME_HEIGHT - BUCKET_HEIGHT && f.col === bucketPos) || f.y > GAME_HEIGHT));

        if (newScore) setScore((s) => s + newScore);
        if (newMiss) setMiss((m) => m + newMiss);

        return updated;
      });
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [bucketPos, gameStarted]);

  useEffect(() => {
    if (miss >= 3 && gameStarted) {
      setGameStarted(false);
      setGameOver(true);
    }
  }, [miss, gameStarted]);

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        padding: 16,
        backgroundImage: "url('/bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
        overflow: "hidden", // prevent scroll
      }}
    >
      {/* Opaque overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(255,255,255,0.6)",
          zIndex: 1,
        }}
      />

      <div
        style={{
          width: "100%",
          maxWidth: 320,
          background: "white",
          borderRadius: 24,
          boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
          overflow: "hidden",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #80deea 0%, #4dd0e1 100%)",
            color: "#004d40",
            padding: "10px 10px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              fontWeight: 800,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Zap size={24} />
            Fruit Catch
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: 12 }}>Use ← → keys or buttons to catch fruits</p>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", padding: 12, gap: 8 }}>
          <div style={{ flex: 1, textAlign: "center", padding: 8, background: "#e0f2f1", borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 4, fontWeight: 600, color: "#004d40", fontSize: 12 }}>
              <Trophy size={12} /> SCORE
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#00796b", marginTop: 2 }}>{score}</div>
          </div>
          <div style={{ flex: 1, textAlign: "center", padding: 8, background: "#fff3e0", borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 4, fontWeight: 600, color: "#bf360c", fontSize: 12 }}>
              <XCircle size={12} /> MISS
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#d84315", marginTop: 2 }}>{miss}/3</div>
          </div>
        </div>

        {/* Game Area */}
        <div
          style={{
            position: "relative",
            height: GAME_HEIGHT,
            overflow: "hidden", // fix overflow
          }}
        >
          {fruits.map((f) => (
            <div
              key={f.id}
              style={{
                position: "absolute",
                fontSize: 32,
                left: `calc(${f.col} * 100% / ${COLUMN_COUNT} + ${100 / (2 * COLUMN_COUNT)}%)`,
                top: f.y,
                transform: `translateX(-50%) rotate(${f.rotation}deg)`,
              }}
            >
              {f.fruit}
            </div>
          ))}

          {/* Bucket */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: `calc(${bucketPos} * 100% / ${COLUMN_COUNT} + ${100 / (2 * COLUMN_COUNT)}%)`,
              transform: "translateX(-50%)",
              fontSize: 40,
            }}
          >
            🧺
          </div>

          {/* Start / Game Over Overlay */}
          {!gameStarted && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(255,255,255,0.95)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
                textAlign: "center",
              }}
            >
              {gameOver ? (
                <>
                  <div style={{ fontSize: 60, marginBottom: 12 }}>😢</div>
                  <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Game Over!</h2>
                  <p style={{ fontSize: 16, marginBottom: 16 }}>
                    Final Score: <strong style={{ color: "#00796b" }}>{score}</strong>
                  </p>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 60, marginBottom: 12 }}>🍎</div>
                  <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Catch the Fruits!</h2>
                  <p style={{ fontSize: 14, marginBottom: 24 }}>Move the basket with arrow keys or buttons to catch falling fruits. Avoid missing 3 fruits!</p>
                </>
              )}

              <button
                onClick={startGame}
                style={{
                  padding: "12px 24px",
                  borderRadius: 12,
                  border: "none",
                  background: "#00796b",
                  color: "white",
                  fontSize: 16,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {gameOver ? <RotateCcw size={20} /> : <Play size={20} />}
                {gameOver ? "Play Again" : "Start Game"}
              </button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        {gameStarted && (
          <div style={{ display: "flex", justifyContent: "space-between", padding: 16 }}>
            <button
              onClick={moveLeft}
              style={{ flex: 1, marginRight: 8, padding: "12px 0", fontSize: 16, borderRadius: 12, background: "#4dd0e1", color: "white" }}
            >
              ← Left
            </button>
            <button
              onClick={moveRight}
              style={{ flex: 1, marginLeft: 8, padding: "12px 0", fontSize: 16, borderRadius: 12, background: "#26c6da", color: "white" }}
            >
              Right →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
