"use strict";

// --- DOM Elements ---
const canvas = document.getElementById('shapeCanvas');
const ctx = canvas.getContext('2d');
const questionPrompt = document.getElementById('questionPrompt');
const optionsContainer = document.getElementById('optionsContainer');
const timerDisplay = document.getElementById('timerDisplay');
const feedbackArea = document.getElementById('feedbackArea');
const scoreArea = document.getElementById('scoreArea');
const questionCounter = document.getElementById('questionCounter');
const finalScoreArea = document.getElementById('finalScoreArea');
const finalScoreText = document.getElementById('finalScoreText');
const playAgainBtn = document.getElementById('playAgainBtn');

// --- Game Constants ---
const SHAPES = [
    { name: '圓形', drawFunc: drawCircle }, { name: '三角形', drawFunc: drawTriangle },
    { name: '正方形', drawFunc: drawSquare }, { name: '長方形', drawFunc: drawRectangle },
    { name: '五邊形', drawFunc: drawPentagon }, { name: '六邊形', drawFunc: drawHexagon }
];
const TOTAL_QUESTIONS = 10;
const COUNTDOWN_SECONDS = 5;
const FEEDBACK_DELAY = 1500;
const BRIGHT_COLORS = [ '#FF6347', '#FFD700', '#ADFF2F', '#40E0D0', '#6495ED', '#EE82EE', '#FFA500', '#32CD32', '#FF69B4', '#1E90FF' ];
const OUTLINE_COLOR = "#444";
const OUTLINE_WIDTH = 2;

// --- Game State ---
let score = 0;
let questionNumber = 0;
let currentCorrectAnswer = '';
let currentOptions = [];
let timerInterval = null;
let timeLeft = COUNTDOWN_SECONDS;
let answerSelected = false;

// --- Drawing Functions ---
function clearCanvas() { if (!ctx || !canvas) return; ctx.clearRect(0, 0, canvas.width, canvas.height); }
function getRandomColor() { return BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)]; }
function drawCircle(ctx, x, y, size, color) { ctx.beginPath(); ctx.arc(x, y, size / 2, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = OUTLINE_COLOR; ctx.lineWidth = OUTLINE_WIDTH; ctx.stroke(); }
function drawSquare(ctx, x, y, size, color) { ctx.beginPath(); ctx.rect(x - size / 2, y - size / 2, size, size); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = OUTLINE_COLOR; ctx.lineWidth = OUTLINE_WIDTH; ctx.stroke(); }
function drawRectangle(ctx, x, y, width, height, color) { ctx.beginPath(); ctx.rect(x - width / 2, y - height / 2, width, height); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = OUTLINE_COLOR; ctx.lineWidth = OUTLINE_WIDTH; ctx.stroke(); }
function drawTriangle(ctx, x, y, size, color) { const h = size * Math.sqrt(3) / 2; const b = size / 2; const yAdj = y + h * (1/6); ctx.beginPath(); ctx.moveTo(x, yAdj - h / 2); ctx.lineTo(x - b, yAdj + h / 2); ctx.lineTo(x + b, yAdj + h / 2); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = OUTLINE_COLOR; ctx.lineWidth = OUTLINE_WIDTH; ctx.stroke(); }
function drawRegularPolygon(ctx, x, y, radius, sides, color, startAngle = -Math.PI / 2) { if (sides < 3) return; ctx.beginPath(); for (let i = 0; i < sides; i++) { const angle = startAngle + (i * 2 * Math.PI / sides); const px = x + radius * Math.cos(angle); const py = y + radius * Math.sin(angle); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = OUTLINE_COLOR; ctx.lineWidth = OUTLINE_WIDTH; ctx.stroke(); }
function drawPentagon(ctx, x, y, size, color) { drawRegularPolygon(ctx, x, y, size * 0.55, 5, color, -Math.PI / 2); }
function drawHexagon(ctx, x, y, size, color) { drawRegularPolygon(ctx, x, y, size * 0.5, 6, color, 0); }
function drawText(text, x, y, size = 14, color = COLOR_TEXT, align = 'center', targetCtx = ctx) { if (!ctx) return; try { ctx.fillStyle=color; ctx.font=`${size}px sans-serif`; ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(text,x,y); } catch(e){} }

// --- Game Logic ---

function initializeGame() {
    console.log("Initializing game...");
    score = 0; questionNumber = 0;
    if(scoreArea) scoreArea.textContent = `得分：${score}`;
    if(finalScoreArea) finalScoreArea.style.display = 'none';
    if(optionsContainer) optionsContainer.style.display = 'grid';
    if(questionPrompt) questionPrompt.style.display = 'block';
    if(canvas) { canvas.style.display = 'block'; canvas.width = 400; canvas.height = 300; }
    else { console.error("Canvas not found!"); return; }
    if(timerDisplay) timerDisplay.style.display = 'block';
    nextQuestion();
}

function nextQuestion() {
    if (!canvas || !ctx) { console.error("Canvas/Context missing in nextQuestion"); return; }
    if (questionNumber >= TOTAL_QUESTIONS) { showFinalScore(); return; }
    questionNumber++;
    if(questionCounter) questionCounter.textContent = `題目：${questionNumber} / ${TOTAL_QUESTIONS}`;
    if(feedbackArea) { feedbackArea.textContent = ""; feedbackArea.className = ""; }
    if(optionsContainer) optionsContainer.innerHTML = "";
    answerSelected = false; // <<-- 重置答案標記

    const randomIndex = Math.floor(Math.random() * SHAPES.length);
    const selectedShape = SHAPES[randomIndex];
    currentCorrectAnswer = selectedShape.name;
    console.log("Correct answer:", currentCorrectAnswer);

    clearCanvas();
    const canvasCenterX = canvas.width / 2;
    const canvasCenterY = canvas.height / 2;
    const shapeColor = getRandomColor();
    const maxDrawableSize = Math.min(canvas.width, canvas.height) * 0.65;
    const minDrawableSize = Math.min(canvas.width, canvas.height) * 0.35;

    if (selectedShape.name === '長方形') {
        let rectWidth = minDrawableSize + Math.random() * (maxDrawableSize * 0.9 - minDrawableSize);
        let rectHeight = minDrawableSize + Math.random() * (maxDrawableSize * 0.7 - minDrawableSize);
        if (Math.abs(rectWidth - rectHeight) < maxDrawableSize * 0.15) { rectHeight = rectWidth * (Math.random() > 0.5 ? 1.6 : 0.5); rectHeight = Math.min(rectHeight, maxDrawableSize * 0.8); rectWidth = Math.min(rectWidth, maxDrawableSize); }
        rectWidth = Math.max(minDrawableSize * 0.8, rectWidth); rectHeight = Math.max(minDrawableSize * 0.8, rectHeight);
        drawRectangle(ctx, canvasCenterX, canvasCenterY, rectWidth, rectHeight, shapeColor);
    } else {
        let shapeSize = minDrawableSize + Math.random() * (maxDrawableSize - minDrawableSize);
        selectedShape.drawFunc(ctx, canvasCenterX, canvasCenterY, shapeSize, shapeColor);
    }

    currentOptions = generateOptions(currentCorrectAnswer);
    displayOptions(currentOptions);
    startTimer(); // 開始計時
}

function generateOptions(correctAnswer) {
    let options = new Set([correctAnswer]);
    let distractors = SHAPES.map(s => s.name).filter(name => name !== correctAnswer);
    distractors.sort(() => 0.5 - Math.random());
    while (options.size < 4 && distractors.length > 0) { options.add(distractors.pop()); }
    let allShapeNames = SHAPES.map(s => s.name);
    while (options.size < 4 && options.size < SHAPES.length) { options.add(allShapeNames[Math.floor(Math.random() * allShapeNames.length)]); }
    let finalOptions = Array.from(options);
    finalOptions.sort(() => 0.5 - Math.random());
    return finalOptions;
}

function displayOptions(options) {
    if (!optionsContainer) return;
    optionsContainer.innerHTML = '';
    options.forEach(option => {
        const button = document.createElement('button');
        button.textContent = option;
        button.classList.add('option-button');
        button.onclick = () => handleAnswerClick(option);
        optionsContainer.appendChild(button);
    });
}

// **【修正後的 startTimer 函數】**
function startTimer() {
    if (!timerDisplay) return;
    timeLeft = COUNTDOWN_SECONDS;
    timerDisplay.textContent = timeLeft;
    timerDisplay.style.backgroundColor = '#E76F51';
    stopTimer(); // 清除可能存在的舊計時器
    console.log("Timer started");

    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft < 3 && timeLeft >= 0) {
            timerDisplay.style.backgroundColor = '#E63946'; // 時間快到時變紅
        }

        if (timeLeft < 0) { // 時間到！
            stopTimer(); // 停止計時器本身
            // **檢查是否已經回答過了**
            if (!answerSelected) {
                console.log("Time's up! No answer selected by player.");
                answerSelected = true; // 標記此題結束
                disableOptions(); // 禁用按鈕
                checkAnswer(null); // <<-- 直接調用 checkAnswer 並傳入 null 表示超時
            } else {
                 console.log("Time's up, but answer was already selected.");
            }
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    // console.log("Timer stopped");
}

function handleAnswerClick(selectedAnswer) {
    if (answerSelected) return; // 如果已回答或超時，則忽略點擊
    answerSelected = true; // 標記為已回答
    stopTimer();
    disableOptions();
    console.log("Answer selected by click:", selectedAnswer);
    checkAnswer(selectedAnswer); // 檢查答案
}

function checkAnswer(selectedAnswer) {
    console.log(`Checking answer. Selected: ${selectedAnswer}, Correct: ${currentCorrectAnswer}`);
    let isCorrect = (selectedAnswer === currentCorrectAnswer);

    if (isCorrect) {
        score++;
        if(scoreArea) scoreArea.textContent = `得分：${score}`;
    }
    displayFeedback(isCorrect, currentCorrectAnswer, selectedAnswer);

    // 無論對錯或超時，都在顯示回饋後安排下一題
    console.log("Scheduling nextQuestion...");
    setTimeout(nextQuestion, FEEDBACK_DELAY);
}

function displayFeedback(isCorrect, correctAnswer, selectedAnswer) {
    if (!optionsContainer || !feedbackArea) return;
    const buttons = optionsContainer.querySelectorAll('button');
    buttons.forEach(button => {
        if (button.textContent === correctAnswer) button.classList.add('correct');
        else if (button.textContent === selectedAnswer && !isCorrect && selectedAnswer !== null) button.classList.add('incorrect');
    });

    if (isCorrect) {
        feedbackArea.textContent = `✅ 答對了！是 ${correctAnswer}，你好棒！✨`;
        feedbackArea.className = "feedback-correct";
    } else if (selectedAnswer === null) { // 時間到
         feedbackArea.textContent = `⏱️ 時間到！答案是 ${correctAnswer}。下次加油！`;
         feedbackArea.className = "feedback-info";
    } else { // 答錯
        feedbackArea.textContent = `❌ 哎呀！這個是 ${correctAnswer} 才對喔。不要灰心！`;
        feedbackArea.className = "feedback-incorrect";
    }
}

function disableOptions() {
    if (!optionsContainer) return;
    const buttons = optionsContainer.querySelectorAll('button');
    buttons.forEach(button => { button.disabled = true; });
    console.log("Option buttons disabled.");
}

function showFinalScore() {
    console.log("Game finished. Final score:", score);
    clearCanvas(); // 清空畫布
    if(questionPrompt) questionPrompt.style.display = 'none';
    if(optionsContainer) optionsContainer.style.display = 'none';
    if(timerDisplay) timerDisplay.style.display = 'none';
    if(feedbackArea) feedbackArea.textContent = "";
    if(questionCounter) questionCounter.textContent = `遊戲完成！`;
    if(finalScoreText) finalScoreText.textContent = `你的總得分是： ${score} / ${TOTAL_QUESTIONS}`;
    if(finalScoreArea) finalScoreArea.style.display = 'block'; // 顯示最終分數區域
}

// --- Event Listeners ---
if(playAgainBtn) {
    playAgainBtn.addEventListener('click', initializeGame);
} else { console.error("Play Again button not found!"); }

// --- Initialize ---
function initializeGameWrapper() {
    console.log("DOM ready, initializing game...");
    if (!canvas || !ctx || !questionPrompt || !optionsContainer || !timerDisplay || !feedbackArea || !scoreArea || !questionCounter || !finalScoreArea || !finalScoreText || !playAgainBtn) {
         console.error("One or more required elements are missing!");
         alert("頁面加載不完整，無法啟動遊戲！"); return;
    }
    initializeGame();
}
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initializeGameWrapper); }
else { initializeGameWrapper(); }