// Testing connection:
console.log("Script successfully connected.")

// Creating a function to read in a list of valid English words (this only includes 4 letter words for now):
let wordSet = new Set();
let wordPool = [];

const today = new Date();

const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

async function loadWordList(filename) {
    const response =  await fetch(filename);

    if(!response.ok) {
        throw new Error(`Could not load ${filename} (HTTP ${response.status})`);
    }

    const text = await response.text();

    return text
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => /^[a-z]{4}$/.test(line))
        .map(line => line.toUpperCase());
}

async function loadGameWords() {
    const dictionaryWords = await loadWordList("dictionary.txt");
    wordSet = new Set(dictionaryWords);

    wordPool = await loadWordList("word_pool.txt");
    console.log(wordPool);
}

// Creating a function to check whether or not a guess is an allowed word:
function isAllowedWord(guess) { 
    let isAllowed = false;
    if (wordSet.has(guess)) {
        isAllowed = true;
    }
    return isAllowed;
}

// A function that checks if the guess is a one-letter-shift away:
function validMove(guess, lastWord) {
    let isValid = true;
    let shiftCount = 0;

    // CASE 1: Checking if the guess is one shift away from the last word
    for (let i = 0; i < lastWord.length; i++) {
        let wordALetter = guess[i];
        let wordBLetter = lastWord[i];

        // Comparing the words letter by letter:
        if (wordALetter !== wordBLetter) {
            shiftCount += 1;
        }
    }
    if (shiftCount >= 2) {
        console.log("It seems your guess is more than just one shift away from the last word.")
        isValid = false;
    }

    // CASE 2: The guess word is not the correct length
    if (guess.length != lastWord.length) {
        isValid = false;
    } 

    // CASE 3: The same word is entered
    if (guess == lastWord) {
        isValid = false;
    }

    return isValid;
}

// Initializing the current word to the starting word:
let startWord = "";
let targetWord = "";
let currentWord = "";

let game = {
    startWord: startWord,
    targetWord: targetWord,
    history: [startWord],
    status: "playing"
};

// PROCESSING USER RESPONSES:
const guessForm = document.querySelector("#guess-form");
const messageDisplay = document.querySelector("#message");
const moveDisplay = document.querySelector("#move-count");
const wordLadder = document.querySelector("ol");
let moveCount = 0;

guessForm.addEventListener("submit", (event) => {
    event.preventDefault(); // prevents the page from reloading
    const userGuess = document.querySelector("#guess").value.toUpperCase();
    document.querySelector("#message").textContent = "";
    console.log(userGuess);
    console.log("Guess submitted.");

    // Checking the validity of the move:
    if ( isAllowedWord(userGuess) && validMove(userGuess, currentWord ) && !(game.history.includes(userGuess) )) {
        const validGuess = document.createElement("li")
        const boldWord = document.createElement("strong");
        // Adding the guess to the word ladder:
        for (let i = 0; i < userGuess.length; i++) {
            const letter = document.createElement("span");
            letter.textContent = userGuess[i];
            
            if (userGuess[i] === game.targetWord[i]) {
                letter.classList.add("correct-letter");
            }
            
            boldWord.appendChild(letter);
        }
        validGuess.appendChild(boldWord);
        wordLadder.appendChild(validGuess);
        
        currentWord = userGuess;

        // Updating the game history to include guess:
        game.history.push(userGuess); 

        // Keeping track of the number of moves:
        moveCount = game.history.length - 1;
        moveDisplay.textContent = moveCount;

        // Checking if the winning condition is met:
        if (userGuess == game.targetWord) {     
            messageDisplay.textContent = "You Won!";
            document.querySelector("#guess").disabled = true;
            document.querySelector("#guess-form button").disabled = true;

        }
    } else {
        messageDisplay.textContent = "Oops, it seems your guess is invalid. Check your guess and try again."
    }
    
    // Resetting the text field to clear old guess:
    document.querySelector("#guess").value = "";

    // Logging useful game stats:
    console.log(game.history);
    console.log(`No. of moves: ${moveCount}`);
})

// Resetting the game:
const reset = document.querySelector("#restart")
reset.addEventListener("click", (event) => {
    currentWord = startWord;
    game.history = [startWord]; // resets history to an array containing only startWord 
    moveCount = 0;
    console.log(`No. of Moves Post Reset: ${moveCount}`);
    moveDisplay.textContent = moveCount;
    
    document.querySelector("#guess").value = "";
    document.querySelector("#guess").disabled = false;
    document.querySelector("#guess-form button").disabled = false;
    
    // Clearing the history and message display:
    while (wordLadder.children.length > 0) {
        wordLadder.lastElementChild.remove(); 
    }
    messageDisplay.textContent = "";
})

// A function that finds all words that are one letter shifts (neighbors) away from the word being passed in
const alphabet = [
    "a", "b", "c", "d", "e", "f",
    "g", "h", "i", "j", "k", "l", 
    "m", "n", "o", "p", "q", "r", 
    "s", "t", "u", "v", "w", "x",
    "y", "z", ];
let neighbors = [];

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

    game.startWord = startWord;
    game.targetWord = targetWord;
    currentWord = startWord;

    // Displaying both the startWord and the targetWord:
    document.querySelector("#start-word").textContent = startWord;
    document.querySelector("#target-word").textContent = targetWord;
    // Displaying today's date on the header:
    document.querySelector("#current-date").textContent = formattedDate;
    
    // Calcualting and displaying optimal solution:
    const optimalSolution = path.length - 1;
    document.querySelector("#minimum-moves").textContent = optimalSolution;
    
    // Buttons start out disabled to prevent usage before data loads in, this turns them back on:
    document.querySelector("#guess-form button").disabled = false;
    document.querySelector("#restart").disabled = false;
}

initializeGame();