import React, { useState, useEffect } from "react";

const WORD_SETS = [
  {
    id: "juncture-set-1",
    title: "Syllable Junctures: List 1",
    categories: ["VCCV", "VCV (Before)", "VCV (After)"],
    words: [
      { id: "w1", text: "Rabbit", correctCategory: "VCCV" },
      { id: "w2", text: "Basket", correctCategory: "VCCV" },
      { id: "w3", text: "Summer", correctCategory: "VCCV" },
      { id: "w10", text: "Sudden", correctCategory: "VCCV" },
      { id: "w11", text: "Napkin", correctCategory: "VCCV" },
      { id: "w12", text: "Picnic", correctCategory: "VCCV" },
      { id: "w4", text: "Tiger", correctCategory: "VCV (Before)" },
      { id: "w5", text: "Paper", correctCategory: "VCV (Before)" },
      { id: "w6", text: "Pilot", correctCategory: "VCV (Before)" },
      { id: "w13", text: "Bacon", correctCategory: "VCV (Before)" },
      { id: "w14", text: "Bonus", correctCategory: "VCV (Before)" },
      { id: "w15", text: "Human", correctCategory: "VCV (Before)" },
      { id: "w7", text: "Camel", correctCategory: "VCV (After)" },
      { id: "w8", text: "Planet", correctCategory: "VCV (After)" },
      { id: "w9", text: "Lemon", correctCategory: "VCV (After)" },
      { id: "w16", text: "Dragon", correctCategory: "VCV (After)" },
      { id: "w17", text: "Closet", correctCategory: "VCV (After)" },
      { id: "w18", text: "Robin", correctCategory: "VCV (After)" },
    ],
  },
  {
    id: "juncture-set-2",
    title: "Syllable Junctures: List 2",
    categories: ["VCCV", "VCV (Before)", "VCV (After)"],
    words: [
      { id: "o1", text: "Magnet", correctCategory: "VCCV" },
      { id: "o2", text: "Window", correctCategory: "VCCV" },
      { id: "o3", text: "Garden", correctCategory: "VCCV" },
      { id: "o10", text: "Cactus", correctCategory: "VCCV" },
      { id: "o11", text: "Button", correctCategory: "VCCV" },
      { id: "o12", text: "Insect", correctCategory: "VCCV" },
      { id: "o4", text: "Spider", correctCategory: "VCV (Before)" },
      { id: "o5", text: "Frozen", correctCategory: "VCV (Before)" },
      { id: "o6", text: "Music", correctCategory: "VCV (Before)" },
      { id: "o13", text: "Silent", correctCategory: "VCV (Before)" },
      { id: "o14", text: "Robot", correctCategory: "VCV (Before)" },
      { id: "o15", text: "Student", correctCategory: "VCV (Before)" },
      { id: "o7", text: "Cabin", correctCategory: "VCV (After)" },
      { id: "o8", text: "Seven", correctCategory: "VCV (After)" },
      { id: "o9", text: "River", correctCategory: "VCV (After)" },
      { id: "o16", text: "Limit", correctCategory: "VCV (After)" },
      { id: "o17", text: "Habit", correctCategory: "VCV (After)" },
      { id: "o18", text: "Lizard", correctCategory: "VCV (After)" },
    ],
  },
];

export default function App() {
  const [activeSetIndex, setActiveSetIndex] = useState(0);
  const [words, setWords] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [selectedWordId, setSelectedWordId] = useState(null);
  const [score, setScore] = useState(null);
  const [isStyleLoaded, setIsStyleLoaded] = useState(false);

  const activeSet = WORD_SETS[activeSetIndex];

  // Inject Tailwind CSS for CodeSandbox portability
  useEffect(() => {
    if (!document.getElementById("tailwind-cdn")) {
      const script = document.createElement("script");
      script.id = "tailwind-cdn";
      script.src = "https://cdn.tailwindcss.com";
      script.onload = () => setIsStyleLoaded(true);
      document.head.appendChild(script);
    } else {
      setIsStyleLoaded(true);
    }
  }, []);

  // Initialize words when the set changes
  useEffect(() => {
    initializeSet();
  }, [activeSetIndex]);

  const initializeSet = () => {
    // Shuffle words and set them all to the 'bank'
    const shuffledWords = [...WORD_SETS[activeSetIndex].words]
      .sort(() => Math.random() - 0.5)
      .map((word) => ({ ...word, currentCategory: "bank" }));

    setWords(shuffledWords);
    setIsChecking(false);
    setSelectedWordId(null);
    setScore(null);
  };

  // --- Drag and Drop Handlers ---
  const handleDragStart = (e, wordId) => {
    e.dataTransfer.setData("wordId", wordId);
    setSelectedWordId(wordId); // Also select it for visual feedback
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e, targetCategory) => {
    e.preventDefault();
    const wordId = e.dataTransfer.getData("wordId");
    moveWord(wordId, targetCategory);
  };

  // --- Click/Tap Handlers (Mobile Friendly) ---
  const handleWordClick = (wordId, currentCategory) => {
    if (isChecking) return;

    if (selectedWordId === wordId) {
      // Deselect if already selected
      setSelectedWordId(null);
    } else if (currentCategory !== "bank" && selectedWordId === null) {
      // If clicking a sorted word with nothing selected, move it back to bank
      moveWord(wordId, "bank");
    } else {
      // Select the word
      setSelectedWordId(wordId);
    }
  };

  const handleCategoryClick = (targetCategory) => {
    if (isChecking || !selectedWordId) return;
    moveWord(selectedWordId, targetCategory);
  };

  // --- Core Logic ---
  const moveWord = (wordId, targetCategory) => {
    setWords((prevWords) =>
      prevWords.map((word) =>
        word.id === wordId ? { ...word, currentCategory: targetCategory } : word
      )
    );
    setSelectedWordId(null);
    setIsChecking(false); // Reset checking state if they move something
    setScore(null);
  };

  const checkAnswers = () => {
    const unsortedCount = words.filter(
      (w) => w.currentCategory === "bank"
    ).length;

    if (unsortedCount > 0) {
      alert("Please sort all words before checking!");
      return;
    }

    let correctCount = 0;
    words.forEach((word) => {
      if (word.currentCategory === word.correctCategory) {
        correctCount++;
      }
    });

    setScore(Math.round((correctCount / words.length) * 100));
    setIsChecking(true);
    setSelectedWordId(null);
  };

  // --- Render Helpers ---
  const getWordClasses = (word) => {
    let classes =
      "relative flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm md:text-base shadow-sm transition-all duration-200 cursor-pointer border-2 select-none ";

    // Status colors
    if (isChecking) {
      if (word.currentCategory === "bank") {
        classes += "bg-white border-slate-200 text-slate-700 ";
      } else if (word.currentCategory === word.correctCategory) {
        classes += "bg-green-100 border-green-500 text-green-800 ";
      } else {
        classes += "bg-red-100 border-red-500 text-red-800 ";
      }
    } else {
      // Selection and default colors
      if (selectedWordId === word.id) {
        classes +=
          "bg-blue-100 border-blue-500 text-blue-800 scale-105 shadow-md ";
      } else {
        classes +=
          "bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:shadow-md active:scale-95 ";
      }
    }
    return classes;
  };

  const bankWords = words.filter((w) => w.currentCategory === "bank");

  // Show a loading state briefly while the styles are injecting
  if (!isStyleLoaded) {
    return (
      <div
        style={{
          padding: "2rem",
          textAlign: "center",
          fontFamily: "sans-serif",
        }}
      >
        Loading activity...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 px-6 py-4 mb-8 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <span role="img" aria-label="activity" className="text-blue-500">
              🧩
            </span>
            Word Sort Activity
          </h1>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500">Topic:</span>
            <select
              className="bg-slate-100 border border-slate-300 text-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              value={activeSetIndex}
              onChange={(e) => setActiveSetIndex(Number(e.target.value))}
            >
              {WORD_SETS.map((set, index) => (
                <option key={set.id} value={index}>
                  {set.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6">
        {/* Instructions & Controls */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8 gap-4">
          <div className="flex items-center text-slate-600 text-sm gap-2">
            <span
              role="img"
              aria-label="pointer"
              className="text-blue-500 text-lg"
            >
              👆
            </span>
            <span>
              <strong>Drag and drop</strong> words, or <strong>tap</strong> a
              word then tap a box to move it.
            </span>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={initializeSet}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors text-sm"
            >
              <span role="img" aria-label="reset">
                🔄
              </span>
              Reset
            </button>
            <button
              onClick={checkAnswers}
              disabled={bankWords.length > 0 || isChecking}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors text-sm shadow-sm
                ${
                  bankWords.length > 0 || isChecking
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
            >
              <span role="img" aria-label="check">
                ✅
              </span>
              Check Answers
            </button>
          </div>
        </div>

        {/* Score Display */}
        {score !== null && (
          <div
            className={`mb-8 p-4 rounded-xl text-center font-bold text-lg flex items-center justify-center gap-3 animate-in fade-in slide-in-from-top-4 ${
              score === 100
                ? "bg-green-100 text-green-800 border border-green-200"
                : "bg-amber-100 text-amber-800 border border-amber-200"
            }`}
          >
            {score === 100 ? (
              <span role="img" aria-label="trophy" className="text-2xl">
                🏆
              </span>
            ) : null}
            You scored {score}%!
            {score < 100 && (
              <span className="text-sm font-normal ml-2 text-amber-700">
                Keep trying! Tap 'Reset' to play again.
              </span>
            )}
          </div>
        )}

        {/* Word Bank */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-700 mb-3 px-1 flex justify-between items-end">
            <span>Word Bank</span>
            <span className="text-xs font-medium text-slate-400 bg-slate-200 px-2 py-1 rounded-full">
              {bankWords.length} remaining
            </span>
          </h2>
          <div
            className={`min-h-[100px] bg-slate-200 border-2 border-dashed rounded-xl p-4 flex flex-wrap gap-3 transition-colors ${
              selectedWordId
                ? "border-blue-400 bg-blue-50/50"
                : "border-slate-300"
            }`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, "bank")}
            onClick={() => handleCategoryClick("bank")}
          >
            {bankWords.length === 0 ? (
              <div className="w-full flex items-center justify-center text-slate-400 text-sm italic py-4">
                All words sorted!
              </div>
            ) : (
              bankWords.map((word) => (
                <div
                  key={word.id}
                  draggable={!isChecking}
                  onDragStart={(e) => handleDragStart(e, word.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWordClick(word.id, word.currentCategory);
                  }}
                  className={getWordClasses(word)}
                >
                  {word.text}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Categories Grid */}
        <div
          className={`grid gap-6 ${
            activeSet.categories.length === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-3"
          }`}
        >
          {activeSet.categories.map((category) => {
            const categoryWords = words.filter(
              (w) => w.currentCategory === category
            );

            return (
              <div
                key={category}
                className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
              >
                {/* Category Header */}
                <div className="bg-slate-100 border-b border-slate-200 py-3 px-4 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">{category}</h3>
                  <span className="text-xs font-semibold bg-white text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 shadow-sm">
                    {categoryWords.length}
                  </span>
                </div>

                {/* Category Drop Zone */}
                <div
                  className={`flex-1 min-h-[250px] p-4 flex flex-col gap-3 transition-colors
                    ${
                      selectedWordId
                        ? "bg-blue-50/30 cursor-pointer hover:bg-blue-50"
                        : "bg-white"
                    }
                  `}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, category)}
                  onClick={() => handleCategoryClick(category)}
                >
                  {categoryWords.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-slate-300 text-sm italic pointer-events-none">
                      Drop words here
                    </div>
                  ) : (
                    categoryWords.map((word) => (
                      <div
                        key={word.id}
                        draggable={!isChecking}
                        onDragStart={(e) => handleDragStart(e, word.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWordClick(word.id, word.currentCategory);
                        }}
                        className={getWordClasses(word)}
                      >
                        <span className="text-slate-400 mr-1 opacity-50 text-xs">
                          ⠿
                        </span>
                        {word.text}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
