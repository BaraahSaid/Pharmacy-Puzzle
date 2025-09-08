// ثوابت اللعبة
const GRID_SIZE = 8;
const TILE_SIZE = 60;
// قائمة بـ 7 أيقونات دواء مختلفة فقط
const PILL_TYPES = [
    '💊', '📦', '🫗', '💉', '🏥', 
    '🌡️', '🩹'
];

// جلب العناصر من صفحة HTML
const BOARD_ELEMENT = document.getElementById('game-board');
const SCORE_DISPLAY = document.getElementById('score-display');
const TIMER_DISPLAY = document.getElementById('timer-display');
const RESTART_BUTTON = document.getElementById('restart-button');

// متغيرات حالة اللعبة
let board = [];
let score = 0;
let selectedPill = null;
let timeLeft = 60;
let gameInterval;
let isGameOver = false;

// ضبط حجم لوحة اللعب
BOARD_ELEMENT.style.gridTemplateColumns = `repeat(${GRID_SIZE}, ${TILE_SIZE}px)`;
BOARD_ELEMENT.style.gridTemplateRows = `repeat(${GRID_SIZE}, ${TILE_SIZE}px)`;

// وظيفة تهيئة لوحة اللعبة وبدء اللعبة
function initializeBoard() {
    board = [];
    score = 0;
    timeLeft = 60;
    isGameOver = false;
    SCORE_DISPLAY.textContent = `النقاط: ${score}`;
    TIMER_DISPLAY.textContent = `الوقت: ${timeLeft}`;
    BOARD_ELEMENT.innerHTML = '';
    
    // إزالة أي رسائل نهاية سابقة
    const existingMessage = document.querySelector('#game-over-message');
    if (existingMessage) {
        existingMessage.remove();
    }

    for (let r = 0; r < GRID_SIZE; r++) {
        board[r] = [];
        for (let c = 0; c < GRID_SIZE; c++) {
            let type;
            do {
                type = PILL_TYPES[Math.floor(Math.random() * PILL_TYPES.length)];
            } while (
                (c >= 2 && board[r][c-1]?.textContent === type && board[r][c-2]?.textContent === type) ||
                (r >= 2 && board[r-1][c]?.textContent === type && board[r-2][c]?.textContent === type)
            );
            const pill = createPill(r, c, type);
            board[r][c] = pill;
            BOARD_ELEMENT.appendChild(pill);
        }
    }
    findAndClearMatches();
    startTimer();
}

// وظيفة لإنشاء أيقونة دواء جديدة
function createPill(row, col, type = null) {
    const pillElement = document.createElement('div');
    pillElement.classList.add('pill');
    pillElement.dataset.row = row;
    pillElement.dataset.col = col;
    pillElement.textContent = type || PILL_TYPES[Math.floor(Math.random() * PILL_TYPES.length)];
    pillElement.addEventListener('click', handlePillClick);
    return pillElement;
}

// وظيفة للتحكم في المؤقت
function startTimer() {
    clearInterval(gameInterval);
    gameInterval = setInterval(() => {
        timeLeft--;
        TIMER_DISPLAY.textContent = `الوقت: ${timeLeft}`;
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// وظيفة إنهاء اللعبة
function endGame() {
    isGameOver = true;
    clearInterval(gameInterval);
    // إزالة مستمعي الأحداث من جميع الأيقونات لمنع النقر
    document.querySelectorAll('.pill').forEach(pill => {
        pill.removeEventListener('click', handlePillClick);
    });
    // عرض رسالة نهاية اللعبة
    const gameOverMessage = document.createElement('h2');
    gameOverMessage.id = 'game-over-message';
    gameOverMessage.textContent = 'انتهى الوقت! النقاط النهائية: ' + score;
    BOARD_ELEMENT.appendChild(gameOverMessage);
}

// وظيفة التعامل مع النقر على الأيقونات
function handlePillClick(event) {
    if (isGameOver) return; // منع النقر بعد انتهاء اللعبة

    const clickedPill = event.target;

    if (selectedPill === null) {
        selectedPill = clickedPill;
        selectedPill.classList.add('selected');
    } else if (selectedPill === clickedPill) {
        selectedPill.classList.remove('selected');
        selectedPill = null;
    } else {
        if (areAdjacent(selectedPill, clickedPill)) {
            swapPills(selectedPill, clickedPill);
            setTimeout(() => {
                if (!findAndClearMatches()) {
                    swapPills(selectedPill, clickedPill);
                }
                selectedPill.classList.remove('selected');
                selectedPill = null;
            }, 300);
        } else {
            selectedPill.classList.remove('selected');
            selectedPill = clickedPill;
            selectedPill.classList.add('selected');
        }
    }
}

// وظيفة للتحقق مما إذا كانت الأيقونات متجاورة
function areAdjacent(pill1, pill2) {
    const row1 = parseInt(pill1.dataset.row);
    const col1 = parseInt(pill1.dataset.col);
    const row2 = parseInt(pill2.dataset.row);
    const col2 = parseInt(pill2.dataset.col);

    return (
        (Math.abs(row1 - row2) === 1 && col1 === col2) ||
        (Math.abs(col1 - col2) === 1 && row1 === row2)
    );
}

// وظيفة لتبديل محتوى أيقونتين
function swapPills(pill1, pill2) {
    const tempText = pill1.textContent;
    pill1.textContent = pill2.textContent;
    pill2.textContent = tempText;
}

// وظيفة البحث عن التطابقات وإزالتها
function findAndClearMatches() {
    let matchesFound = false;
    const matches = new Set();

    // البحث عن التطابقات الأفقية
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE - 2; c++) {
            const pillType = board[r][c].textContent;
            if (pillType &&
                board[r][c+1].textContent === pillType &&
                board[r][c+2].textContent === pillType) {
                
                matchesFound = true;
                matches.add(board[r][c]);
                matches.add(board[r][c+1]);
                matches.add(board[r][c+2]);
            }
        }
    }

    // البحث عن التطابقات العمودية
    for (let c = 0; c < GRID_SIZE; c++) {
        for (let r = 0; r < GRID_SIZE - 2; r++) {
            const pillType = board[r][c].textContent;
            if (pillType &&
                board[r+1][c].textContent === pillType &&
                board[r+2][c].textContent === pillType) {
                
                matchesFound = true;
                matches.add(board[r][c]);
                matches.add(board[r+1][c]);
                matches.add(board[r+2][c]);
            }
        }
    }

    if (matchesFound) {
        clearMatches(Array.from(matches));
        updateScore(matches.size);
        setTimeout(() => {
            dropPills();
            fillEmptySpaces();
            setTimeout(findAndClearMatches, 500);
        }, 400);
    }
    return matchesFound;
}

// وظيفة لإزالة الأيقونات المتطابقة
function clearMatches(matchedPills) {
    matchedPills.forEach(pill => {
        pill.textContent = '';
    });
}

// وظيفة لإسقاط الأيقونات لملء الفراغات
function dropPills() {
    for (let c = 0; c < GRID_SIZE; c++) {
        let emptySpots = 0;
        for (let r = GRID_SIZE - 1; r >= 0; r--) {
            if (board[r][c].textContent === '') {
                emptySpots++;
            } else if (emptySpots > 0) {
                board[r + emptySpots][c].textContent = board[r][c].textContent;
                board[r][c].textContent = '';
            }
        }
    }
}

// وظيفة لملء الفراغات بأيقونات جديدة
function fillEmptySpaces() {
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (board[r][c].textContent === '') {
                board[r][c].textContent = PILL_TYPES[Math.floor(Math.random() * PILL_TYPES.length)];
            }
        }
    }
}

// وظيفة تحديث النقاط على الشاشة
function updateScore(points) {
    score += points;
    SCORE_DISPLAY.textContent = `النقاط: ${score}`;
}

// إضافة حدث النقر لزر إعادة البدء
RESTART_BUTTON.addEventListener('click', initializeBoard);

// بدء اللعبة عند تحميل الصفحة
initializeBoard();