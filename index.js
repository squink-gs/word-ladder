// Defining necessary variables for displaying today's date:
const today = new Date();

const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

async function initializeHome() {
    // Loading in word data:
    await loadGameWords();

    // Generating our puzzle:
    const puzzle = generatePuzzle();

    // Displaying both the startWord and the targetWord:
    document.querySelector("#start-word").textContent = puzzle.startWord;
    document.querySelector("#target-word").textContent = puzzle.targetWord;

    // Displaying today's date on the header:
    document.querySelector("#current-date").textContent = formattedDate;
    
    // Displaying minimum moves required:
    document.querySelector("#minimum-moves").textContent = puzzle.minimumMoves;
}

initializeHome();