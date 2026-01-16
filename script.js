const canvas = document.getElementById('chess');
const ctx = canvas.getContext('2d');
const statusDisplay = document.getElementById('status');

const padding = 30; // 邊距
const step = 30;    // 格子大小
const rows = 15;    // 15x15 棋盤
let board = [];     // 0:空, 1:黑, 2:白
let isBlack = true; // 當前是否為黑棋
let gameOver = false;
let previewRow = -1; // 預選位置的行
let previewCol = -1; // 預選位置的列

// 載入下棋音效
const moveSound = new Audio('5390.mp3');
moveSound.volume = 0.5; // 設定音量（0.0 到 1.0）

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
function drawPiece(r, c, color, isPreview = false) {
    const x = padding + c * step;
    const y = padding + r * step;
    const radius = 13;
    const opacity = isPreview ? 0.5 : 1;

    // 繪製陰影
    ctx.beginPath();
    ctx.arc(x + 1, y + 1, radius, 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.2 * opacity})`;
    ctx.fill();

    // 繪製棋子
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);

    const gradient = ctx.createRadialGradient(
        x - 3, y - 3, radius * 0.3,
        x, y, radius
    );

    if (color === 1) { // 黑子
        gradient.addColorStop(0, `rgba(102, 102, 102, ${opacity})`);
        gradient.addColorStop(0.5, `rgba(51, 51, 51, ${opacity})`);
        gradient.addColorStop(1, `rgba(0, 0, 0, ${opacity})`);
    } else { // 白子
        gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        gradient.addColorStop(0.5, `rgba(232, 232, 232, ${opacity})`);
        gradient.addColorStop(1, `rgba(208, 208, 208, ${opacity})`);
    }

    ctx.fillStyle = gradient;
    ctx.fill();

    // 繪製高光
    ctx.beginPath();
    ctx.arc(x - 4, y - 4, radius * 0.4, 0, 2 * Math.PI);
    if (color === 1) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.15 * opacity})`;
    } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.6 * opacity})`;
    }
    ctx.fill();
    
    // 如果是預選，繪製確認提示圓圈
    if (isPreview) {
        ctx.strokeStyle = isBlack ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, radius + 3, 0, 2 * Math.PI);
        ctx.stroke();
    }
}

// 更新狀態顯示
function updateStatus(isWinner = false) {
    if (isWinner) {
        statusDisplay.className = 'status winner';
    } else {
        statusDisplay.className = `status ${isBlack ? 'black-turn' : 'white-turn'}`;
        if (previewRow >= 0 && previewCol >= 0) {
            statusDisplay.innerText = `輪到：${isBlack ? '黑子' : '白子'}（再次點擊確認下棋）`;
        } else {
            statusDisplay.innerText = `輪到：${isBlack ? '黑子' : '白子'}`;
        }
    }
}

// 重新繪製整個棋盤（包含已下的棋子和預選位置）
function redrawBoard() {
    // 清除畫布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 繪製棋盤
    drawBoard();
    
    // 繪製已下的棋子
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < rows; c++) {
            if (board[r][c] !== 0) {
                drawPiece(r, c, board[r][c]);
            }
        }
    }
    
    // 繪製預選位置
    if (previewRow >= 0 && previewCol >= 0 && board[previewRow][previewCol] === 0) {
        const previewColor = isBlack ? 1 : 2;
        drawPiece(previewRow, previewCol, previewColor, true);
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
        // 如果點擊的是預選位置，確認下棋
        if (previewRow === r && previewCol === c) {
            const curColor = isBlack ? 1 : 2;
            board[r][c] = curColor;
            previewRow = -1;
            previewCol = -1;
            
            // 播放下棋音效
            moveSound.currentTime = 0; // 重置音效到開頭
            moveSound.play().catch(err => {
                // 如果播放失敗（例如瀏覽器自動播放政策），靜默處理
                console.log('音效播放失敗:', err);
            });
            
            redrawBoard();

            if (checkWin(r, c, curColor)) {
                statusDisplay.innerText = `🎉 遊戲結束！${isBlack ? '黑子' : '白子'}獲勝！`;
                updateStatus(true);
                gameOver = true;
            } else {
                isBlack = !isBlack;
                updateStatus(false);
            }
        } else {
            // 設置新的預選位置
            previewRow = r;
            previewCol = c;
            redrawBoard();
            updateStatus(false);
        }
    }
};

function resetGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    initBoard();
    isBlack = true;
    gameOver = false;
    previewRow = -1;
    previewCol = -1;
    statusDisplay.innerText = "輪到：黑子";
    updateStatus(false);
    drawBoard();
}

// 啟動遊戲
initBoard();
redrawBoard();

// 頁面載入時播放音效 0.5 秒後停止
window.addEventListener('load', () => {
    moveSound.currentTime = 0;
    moveSound.play().catch(err => {
        console.log('音效播放失敗:', err);
    });
    
    // 0.5 秒後停止音效
    setTimeout(() => {
        moveSound.pause();
        moveSound.currentTime = 0; // 重置到開頭
    }, 500);
});

// 註冊 Service Worker (PWA 支援)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then((registration) => {
        console.log('Service Worker 註冊成功:', registration.scope);
        
        // 檢查是否有更新
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // 有新版本可用，可以提示用戶更新
              console.log('新版本可用，請重新載入頁面');
            }
          });
        });
      })
      .catch((error) => {
        console.log('Service Worker 註冊失敗:', error);
      });
  });
  
  // 監聽 Service Worker 更新
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('Service Worker 已更新，重新載入頁面...');
    // 可選：自動重新載入頁面
    // window.location.reload();
  });
}
