// Testing connection:
console.log("Script successfully connected.")

// Creating a function to check whether or not a guess is an allowed word:
function isAllowedWord(guess) { 
    let isAllowed = false;
    if (allowedWords.includes(guess)) {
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

        // Comparing the words leter by letter:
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

// Small set of allowed words for MVP:
const allowedWords = [
    "COLD",
    "CORD",
    "CARD",
    "WARD",
    "WARM",
    "WORD",
    "CART",
    "WART",
];

// ~~~~ GAME OBJECT ~~~~:
const startWord = "COLD";
const targetWord = "WARM";

// Initilaizing the current word to the starting word:
let currentWord = startWord;

let game = {
    startWord: startWord,
    targetWord: targetWord,
    history: [startWord],
    status: "playing"
};

// Processing user responses:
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
    if (isAllowedWord(userGuess) && validMove(userGuess, currentWord)) {
        console.log("Valid move.")
        const validGuess = document.createElement("li")
        const boldWord = document.createElement("strong");
        // Adding the guess to the word ladder;
        boldWord.textContent = userGuess;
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
    while (wordLadder.children.length > 1) {
        wordLadder.lastElementChild.remove(); 
    }
    messageDisplay.textContent = "";
})
