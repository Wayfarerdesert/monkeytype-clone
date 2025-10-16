import { words as INITIAL_WORDS } from "./data.js";

const $time = document.querySelector("time");
const $paragraph = document.querySelector("p");
const $input = document.querySelector("input");

const $game = document.querySelector('#game')
const $results = document.querySelector('#results')
const $wpmResult = $results.querySelector('.wpm-result')
const $accuracyResult = $results.querySelector('.accuracy-result')
const $buttonRestart = document.querySelectorAll('#restart-game, #restart-results')

const INITIAL_TIME = 30;

let words = [];
let currentTime = INITIAL_TIME;
let intervalID;

initGame();
initEvents();

function initGame() {
    if (intervalID) clearInterval(intervalID) // Stop any running timer
    // Reset UI to game state
    $game.style.display = 'flex'
    $results.style.display = 'none'
    $input.value = ''

    const INITIAL_TIME = parseInt(document.querySelector("#time-select").value);
    const INITIAL_WORDS_COUNT = parseInt(document.querySelector("#wordsCount-select").value);
    // Generate random words
    words = INITIAL_WORDS.toSorted(
        () => Math.random() - 0.5
    ).slice(0, INITIAL_WORDS_COUNT);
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
    // Activate first word & letter
    const $firstWord = $paragraph.querySelector('x-word')
    $firstWord.classList.add('active')
    $firstWord.querySelector('x-letter').classList.add('active')

    intervalID = setInterval(() => {
        currentTime--
        $time.textContent = currentTime

        if (currentTime === 0) {
            clearInterval(intervalID)
            gameOver()
        }
    }, 1000)
}

function initEvents() {
    document.addEventListener('keydown', () => {
        $input.focus()
    })
    $input.addEventListener('keydown', onKeyDown)
    $input.addEventListener('keyup', onKeyUp)
    // TIME CHANGE
    document.querySelector('#time-select').addEventListener('change', initGame);
    // WORDS COUNT
    document.querySelector('#wordsCount-select').addEventListener('change', initGame);
    $buttonRestart.forEach($btn => {
        $btn.addEventListener('click', initGame);
    });
}

function onKeyDown(event) {
    const $currentWord = $paragraph.querySelector('x-word.active');
    const $currentLetter = $currentWord.querySelector('x-letter.active');

    const { key } = event
    // SPACEBAR: Complete current word & move to next
    if (key === ' ') {
        event.preventDefault()

        const $nextWord = $currentWord.nextElementSibling
        const $nextLetter = $nextWord.querySelector('x-letter')

        $currentWord.classList.remove('active', 'has-mistakes')
        $currentLetter.classList.remove('active', 'is-last')

        const hasMissedLetters = $currentWord.querySelectorAll('.incorrect').length > 0

        const classToAdd = hasMissedLetters ? 'has-mistakes' : 'correct-word'
        $currentWord.classList.add(classToAdd)

        $nextWord.classList.add('active')
        $nextLetter.classList.add('active')

        $input.value = ''
        return
    }

    // BACKSPACE: Navigate backwards
    if (key === 'Backspace') {
        const $prevWord = $currentWord.previousElementSibling
        const $prevLetter = $currentLetter.previousElementSibling

        if (!$prevWord && !$prevLetter) {
            event.preventDefault()
            return
        }
        // Return to previous completed word
        const $wordMarked = $paragraph.querySelector('x-word.has-mistakes')
        if ($wordMarked && !$prevLetter) {
            event.preventDefault()
            $prevWord.classList.remove('has-mistakes')
            $prevWord.classList.add('active')

            const $lastLetterOfPrevWord = $prevWord.querySelector('x-letter:last-child')

            $currentLetter.classList.remove('active')
            $lastLetterOfPrevWord.classList.add('active')

            $input.value = [
                ...$prevWord.querySelectorAll('x-letter.correct, x-letter.incorrect')
            ].map($element => {
                return $element.classList.contains('correct') ? $element.innerText : '*'
            }).join('')
        }
    }
}

function onKeyUp() {
    // Get current active word and letter elements
    const $currentWord = $paragraph.querySelector('x-word.active');
    if (!$currentWord) {
        console.error('No element with class "x-word active" found');
        return;
    }
    const $currentLetter = $currentWord.querySelector('x-letter.active');
    if (!$currentLetter) {
        console.error('No element with class "x-letter active" found');
        return;
    }
    // Set input maxlength to current word length
    const currentWord = $currentWord.innerText.trim()
    $input.maxLength = currentWord.length
    console.log({ value: $input.value, currentWord })

    const $allLetters = $currentWord.querySelectorAll('x-letter')
    $allLetters.forEach(letter => letter.classList.remove('correct', 'incorrect'))
    // Mark each typed letter as correct/incorrect
    $input.value.split('').forEach((char, index) => {
        const $letter = $allLetters[index]
        const letterToCheck = currentWord[index]

        const isCorrect = char === letterToCheck
        const letterClass = isCorrect ? 'correct' : 'incorrect'
        $letter.classList.add(letterClass)
    })
    // Move active letter cursor
    $currentLetter.classList.remove('active', 'is-last')
    const inputLength = $input.value.length
    const $isEndOfWord = $allLetters[inputLength]

    if ($isEndOfWord) {
        $isEndOfWord.classList.add('active')
    } else {
        $currentLetter.classList.add('active', 'is-last')
    }
    // $allLetters[inputLength].classList.add('active')
}

function gameOver() {
    // console.log('Game Over')
    $game.style.display = 'none'
    $results.style.display = 'flex'
    // Calculate stats from typed words/letters
    const correctWords = $paragraph.querySelectorAll('x-word.correct-word').length
    const correctLetters = $paragraph.querySelectorAll('x-letter.correct').length
    const incorrectLetters = $paragraph.querySelectorAll('x-letter.incorrect').length
    // Accuracy: % of correct letters (exclude untyped)
    const totalLetters = correctLetters + incorrectLetters
    const accuracy = totalLetters > 0
        ? (correctLetters / totalLetters) * 100
        : 0

    const wpm = correctWords * (60 / INITIAL_TIME)

    $wpmResult.textContent = `${wpm}`
    $accuracyResult.textContent = `${accuracy.toFixed(2)}%`
}