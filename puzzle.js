// Shared function to dispaly today's date:
function displayDate() {
    // Defining necessary variables:
    const today = new Date();

    const formattedDate = today.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // Displaying the date on the header:
    document.querySelector("#current-date").textContent = formattedDate;
}

// Creating a function to read in a list of valid English words (this only includes 4 letter words for now):
let wordSet = new Set();
let wordPool = [];

// Asynchronous func responsible for loading in the word lists (generic):
async function loadWordList(filename) {
    const response =  await fetch(filename);

    if(!response.ok) {
        throw new Error(`Could not load ${filename} (HTTP ${response.status})`);
    }

    const text = await response.text();

    // Selects 4 letter words specifically:
    return text
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => /^[a-z]{4}$/.test(line))
        .map(line => line.toUpperCase());
}

// Asynchronous function responsible for defining the variables we need to run verfication logic:
async function loadGameWords() {
    const dictionaryWords = await loadWordList("dictionary.txt");
    wordSet = new Set(dictionaryWords);
    wordPool = await loadWordList("word_pool.txt");
}

// A function that finds all words that are one letter shifts (neighbors) away from the word being passed in
const alphabet = [
    "a", "b", "c", "d", "e", "f",
    "g", "h", "i", "j", "k", "l", 
    "m", "n", "o", "p", "q", "r", 
    "s", "t", "u", "v", "w", "x",
    "y", "z", ];

// A function used for finding the neighbors (one letter shifts) of a word:
function getNeighbors(word) {
    const candidates = [];
    word = word.toUpperCase();

    // Iterating over the lenght of the word:
    for(let i = 0; i < word.length; i++) {
        for(let j = 0; j < alphabet.length; j++) {
            // Replacing each letter of the word with each letter in the alphabet to create candidates:
            const candidate = 
                word.slice(0, i) 
                + alphabet[j].toUpperCase() 
                + word.slice(i + 1);

            // Storing candidates in an array:
            candidates.push(candidate);
        }
    }
    // Returning candidates that are valid words and not the start word itself:
    return candidates.filter(candidate => (candidate !== word) && wordSet.has(candidate));
}

// BFS algorithm used for finding the best solution:
function bfs(start, target, getNeighbors) {
    // Initializing our queue:
    const queue = [start];
    // Creating a map to store parent nodes:
    const parent = new Map([[start, null]]);
    let nextIndex = 0;

    while (nextIndex < queue.length) {
        const current = queue[nextIndex];
        nextIndex += 1;

        if (current === target) {
            const path = [current];

            while (path[path.length - 1] !== start) {
                const lastNode = path[path.length - 1];
                path.push(parent.get(lastNode));
            }
        
        return path.reverse();
        }

        for (const neighbor of getNeighbors(current)) {
            if (!parent.has(neighbor)) {
                parent.set(neighbor, current);
                queue.push(neighbor);
            }
        }
    }

    return null; // The target is unreachable
}

function generatePuzzle() {
    let startWord = wordPool[Math.floor(Math.random() * wordPool.length)];
    let targetWord = wordPool[Math.floor(Math.random() * wordPool.length)];
    
    /* Regenerating the startWord in fail cases: 
        1) startWord is the same as targetWord
        2) there is no solution to the puzzle
    */
    let path = bfs(startWord, targetWord, getNeighbors);

    while (path === null || startWord == targetWord) {
        console.log("Invalid puzzle, regenerating the startWord.")
        
        // Note: Regenerating both words reduces the time to find a new solvable puzzle 
        startWord = wordPool[Math.floor(Math.random() * wordPool.length)];
        targetWord = wordPool[Math.floor(Math.random() * wordPool.length)];

        path = bfs(startWord, targetWord, getNeighbors);
    }

    const minimumMoves = path.length - 1;

    return {
        startWord,
        targetWord,
        minimumMoves
    }
}

// Shared function for displaying puzzle:
function displayPuzzle(puzzle) {
    // Displaying both the startWord and the targetWord:
    document.querySelector("#start-word").textContent = puzzle.startWord;
    document.querySelector("#target-word").textContent = puzzle.targetWord;

    // Displaying minimum moves required:
    document.querySelector("#minimum-moves").textContent = puzzle.minimumMoves;
}