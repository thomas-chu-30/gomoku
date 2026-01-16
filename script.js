const canvas = document.getElementById('chess');
const ctx = canvas.getContext('2d');
const statusDisplay = document.getElementById('status');

const padding = 30; // 邊距
const step = 30;    // 格子大小
const rows = 15;    // 15x15 棋盤
let board = [];     // 0:空, 1:黑, 2:白
let isBlack = true; // 當前是否為黑棋
let gameOver = false;

// 初始化棋盤資料
function initBoard() {
    for (let i = 0; i < rows; i++) {
        board[i] = new Array(rows).fill(0);
    }
}

// 繪製棋盤線條
function drawBoard() {
    // 繪製棋盤背景
    ctx.fillStyle = '#f7e7ce';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 繪製網格線（確保邊框可見）
    ctx.strokeStyle = '#8b6f47';
    ctx.lineWidth = 1.5;

    for (let i = 0; i < rows; i++) {
        // 橫線 - 延伸到邊緣
        ctx.beginPath();
        ctx.moveTo(padding, padding + i * step);
        ctx.lineTo(padding + (rows - 1) * step, padding + i * step);
        ctx.stroke();

        // 直線 - 延伸到邊緣
        ctx.beginPath();
        ctx.moveTo(padding + i * step, padding);
        ctx.lineTo(padding + i * step, padding + (rows - 1) * step);
        ctx.stroke();
    }

    // 繪製外邊框（更明顯的邊框）- 確保四邊都有 padding
    ctx.strokeStyle = '#6b5b3a';
    ctx.lineWidth = 2.5;
    const boardWidth = (rows - 1) * step;
    ctx.beginPath();
    ctx.rect(padding - 1.25, padding - 1.25, boardWidth + 2.5, boardWidth + 2.5);
    ctx.stroke();

    // 繪製星位（五子棋的參考點）
    const starPoints = [
        [3, 3], [3, 7], [3, 11],
        [7, 3], [7, 7], [7, 11],
        [11, 3], [11, 7], [11, 11]
    ];

    ctx.fillStyle = '#8b6f47';
    starPoints.forEach(([r, c]) => {
        ctx.beginPath();
        ctx.arc(padding + c * step, padding + r * step, 3, 0, 2 * Math.PI);
        ctx.fill();
    });
}

// 畫棋子
function drawPiece(r, c, color) {
    const x = padding + c * step;
    const y = padding + r * step;
    const radius = 13;

    // 繪製陰影
    ctx.beginPath();
    ctx.arc(x + 1, y + 1, radius, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fill();

    // 繪製棋子
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);

    const gradient = ctx.createRadialGradient(
        x - 3, y - 3, radius * 0.3,
        x, y, radius
    );

    if (color === 1) { // 黑子
        gradient.addColorStop(0, '#666');
        gradient.addColorStop(0.5, '#333');
        gradient.addColorStop(1, '#000');
    } else { // 白子
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.5, '#e8e8e8');
        gradient.addColorStop(1, '#d0d0d0');
    }

    ctx.fillStyle = gradient;
    ctx.fill();

    // 繪製高光
    ctx.beginPath();
    ctx.arc(x - 4, y - 4, radius * 0.4, 0, 2 * Math.PI);
    if (color === 1) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    }
    ctx.fill();
}

// 更新狀態顯示
function updateStatus(isWinner = false) {
    if (isWinner) {
        statusDisplay.className = 'status winner';
    } else {
        statusDisplay.className = `status ${isBlack ? 'black-turn' : 'white-turn'}`;
    }
}

// 勝負判定邏輯
function checkWin(r, c, color) {
    const directions = [
        [0, 1],  // 水平
        [1, 0],  // 垂直
        [1, 1],  // 反斜
        [1, -1]  // 正斜
    ];

    for (let [dr, dc] of directions) {
        let count = 1;
        // 正向檢查
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < rows && nc >= 0 && nc < rows && board[nr][nc] === color) {
            count++; nr += dr; nc += dc;
        }
        // 反向檢查
        nr = r - dr; nc = c - dc;
        while (nr >= 0 && nr < rows && nc >= 0 && nc < rows && board[nr][nc] === color) {
            count++; nr -= dr; nc -= dc;
        }
        if (count >= 5) return true;
    }
    return false;
}

// 點擊事件
canvas.onclick = function(e) {
    if (gameOver) return;

    const rect = canvas.getBoundingClientRect();
    // 計算 canvas 的縮放比例
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    // 將點擊座標轉換為 canvas 內部座標
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const c = Math.round((x - padding) / step);
    const r = Math.round((y - padding) / step);

    // 確保點擊在棋盤範圍內且該處沒棋子
    if (r >= 0 && r < rows && c >= 0 && c < rows && board[r][c] === 0) {
        const curColor = isBlack ? 1 : 2;
        board[r][c] = curColor;
        drawPiece(r, c, curColor);

        if (checkWin(r, c, curColor)) {
            statusDisplay.innerText = `🎉 遊戲結束！${isBlack ? '黑子' : '白子'}獲勝！`;
            updateStatus(true);
            gameOver = true;
        } else {
            isBlack = !isBlack;
            statusDisplay.innerText = `輪到：${isBlack ? '黑子' : '白子'}`;
            updateStatus(false);
        }
    }
};

function resetGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    initBoard();
    drawBoard();
    isBlack = true;
    gameOver = false;
    statusDisplay.innerText = "輪到：黑子";
    updateStatus(false);
}

// 啟動遊戲
initBoard();
drawBoard();
