// Testing connection:
console.log("Script successfully connected.")

// Defining necessary variables for displaying today's date:
const today = new Date();

const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

// Initializing the current word to the starting word:
let startWord = "";
let targetWord = "";

async function initializeGame() {
    await loadGameWords(); // waits for word data to load in
    startWord = wordPool[Math.floor(Math.random() * wordPool.length)];
    targetWord = wordPool[Math.floor(Math.random() * wordPool.length)];
    console.assert(startWord !== targetWord, "Words must be different");
    
    /* Regenerating the startWord in fail cases: 
        1) startWord is the same as targetWord
        2) there is no solution to the puzzle
    */

    let path = bfs(startWord, targetWord, getNeighbors);
    
    while (path === null || startWord == targetWord) {
        console.log("Invalid puzzle, regenerating the startWord.")
        startWord = wordPool[Math.floor(Math.random() * wordPool.length)];
        path = bfs(startWord, targetWord, getNeighbors);
        
        console.log("New start word: ", startWord);
        console.log(path);
    }

    // Displaying both the startWord and the targetWord:
    document.querySelector("#start-word").textContent = startWord;
    document.querySelector("#target-word").textContent = targetWord;
    // Displaying today's date on the header:
    document.querySelector("#current-date").textContent = formattedDate;
    
    // Calcualting and displaying optimal solution:
    const optimalSolution = path.length - 1;
    document.querySelector("#minimum-moves").textContent = optimalSolution;
}

initializeGame();