const puzzle = JSON.parse(sessionStorage.getItem("puzzle"));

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

// A function that dynamically creates a new rung on the ladder:
function createRung(word) {
    const rung = document.createElement("div");
    rung.classList.add("rung");

    for (let i = 0; i < word.length; i++) {
        const tile = document.createElement("span");
        tile.classList.add("letter-tile");
        tile.textContent = word[i];
        rung.appendChild(tile);
    }
    return rung; 
}

const startRung = document.querySelector("#start-rung");
const targetRung = document.querySelector("#target-rung");
const activeRung = document.querySelector("#active-rung");

function displayLadder() {
    // Displaying the starting rung:
    startRung.appendChild(createRung(puzzle.startWord));

    // Displaying the empty active rung:
    activeRung.appendChild(createRung(" ".repeat(puzzle.startWord.length)));
    
    // Displaying the target rung:
    targetRung.appendChild(createRung(puzzle.targetWord));
}

// Initializing the current word to the starting word:
let startWord = puzzle.startWord;
let targetWord = puzzle.targetWord;
let currentWord = startWord;

let game = {
    startWord: startWord,
    targetWord: targetWord,
    history: [startWord],
    status: "playing"
};

const guessInput = document.querySelector("#guess");

guessInput.addEventListener("input", (event) => {
    const typedWord = event.target.value.toUpperCase();
    console.log(typedWord);
    const tiles = activeRung.querySelectorAll(".letter-tile");

    for (let i = 0; i < tiles.length; i++) {
        if (typedWord[i] !== undefined) {
            tiles[i].textContent = typedWord[i];
        } else {
            tiles[i].textContent = "";
        }
    }
}); 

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
const reset = document.querySelector("#restart");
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
});

async function initializeGame() {
    // Displaying today's date:
    displayDate();
    
    // Loading in word data:
    await loadGameWords();

    // Displaying the passed in puzzle:
    displayLadder();

    // Enabling the `submit` and `restart` buttons:
    document.querySelector("#guess-form button").disabled = false;
    document.querySelector("#restart").disabled = false;
}

initializeGame();
