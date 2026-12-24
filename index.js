const next = document.querySelector("#next-btn");
const start = document.querySelector("#start-btn");

async function initializeHome() {
    // Displaying today's date:
    displayDate();
    
    // Loading in word data:
    await loadGameWords();

    // Generating our puzzle:
    let puzzle = generatePuzzle();

    // Displaying the puzzle:
    displayPuzzle(puzzle);
    
    // Event listener for the `start` and `next` buttons:
    next.addEventListener("click", (event) => {
        puzzle = generatePuzzle();
        displayPuzzle(puzzle);
    });   

    start.addEventListener("click", (event) => {
        // Save the current selected puzzle:
        sessionStorage.setItem("puzzle", JSON.stringify(puzzle));

        // Navigating to the game page:
        window.location.href = "game.html";
    });   
}

initializeHome();