const $time = document.querySelector("time");
const $paragraph = document.querySelector("p");
const $input = document.querySelector("input");

const INITIAL_TIME = 30;

const TEXT = "hola avion mar terreno casa codigo dinero amor vida";

let words = [];
let currentTime = INITIAL_TIME;

initGame();
initEvents();

function initGame() {
    words = TEXT.split(" ").slice(0, 32);
    currentTime = INITIAL_TIME;

    $time.textContent = currentTime;

    $paragraph.innerHTML = words
        .map((word, index) => {
            const letters = word.split("");

            return `
        <x-word>
          ${letters.map((letter) => `<x-letter>${letter}</x-letter>`).join("")}
          </x-word>`;
        })
        .join("");

    const $firstWord = $paragraph.querySelector('x-word')
    $firstWord.classList.add('active')
    $firstWord.querySelector('x-letter').classList.add('active')

    const intervalID = setInterval(() => {
        currentTime--
        $time.textContent = currentTime

        if (currentTime === 0) {
            clearInterval(intervalID)
            gameOver()
        }
    }, 1000)


}

