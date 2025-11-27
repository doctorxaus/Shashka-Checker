document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const boardElement = document.getElementById('board');
    const turnIndicator = document.getElementById('turn-indicator');
    const statusMessage = document.getElementById('status-message');
    const timerWhiteEl = document.getElementById('timer-white');
    const timerBlackEl = document.getElementById('timer-black');
    const capturedTop = document.getElementById('captured-top');
    const capturedBottom = document.getElementById('captured-bottom');
    const moveListEl = document.getElementById('move-list');

    // Buttons
    const sidebarNewGameBtn = document.getElementById('sidebar-newgame-btn');
    const flipBtn = document.getElementById('flip-btn');
    const settingsBtn = document.getElementById('settings-btn');

    // Modals
    const winModal = document.getElementById('win-modal');
    const winMessage = document.getElementById('win-message');
    const modalRestartBtn = document.getElementById('modal-restart-btn');

    const settingsModal = document.getElementById('settings-modal');
    const resumeBtn = document.getElementById('resume-btn');
    const modalNewGameBtn = document.getElementById('modal-newgame-btn');

    const confettiContainer = document.getElementById('confetti-container');

    // Constants
    const WHITE = 'w';
    const BLACK = 'b';
    const MAN = 'm';
    const KING = 'k';
    const INITIAL_TIME = 600; // 10 minutes

    // SVG Pieces (Enhanced)
    const PIECE_SVGS = {
        'w-m': "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='grad1' cx='30%25' cy='30%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23ffffff;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23d0d0d0;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='42' fill='url(%23grad1)' stroke='%23a0a0a0' stroke-width='2'/%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23a0a0a0' stroke-width='2'/%3E%3C/svg%3E",

        'w-k': "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='grad1' cx='30%25' cy='30%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23ffffff;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23d0d0d0;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='42' fill='url(%23grad1)' stroke='%23a0a0a0' stroke-width='2'/%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23a0a0a0' stroke-width='2'/%3E%3Cpath d='M50 20 L60 40 L80 40 L65 55 L70 75 L50 65 L30 75 L35 55 L20 40 L40 40 Z' fill='%23ffd700' stroke='%23a0a0a0' stroke-width='1'/%3E%3C/svg%3E",

        'b-m': "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='grad2' cx='30%25' cy='30%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23505050;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23202020;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='42' fill='url(%23grad2)' stroke='%23000' stroke-width='2'/%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23666' stroke-width='2'/%3E%3C/svg%3E",

        'b-k': "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3CradialGradient id='grad2' cx='30%25' cy='30%25' r='70%25'%3E%3Cstop offset='0%25' style='stop-color:%23505050;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23202020;stop-opacity:1' /%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='50' cy='50' r='42' fill='url(%23grad2)' stroke='%23000' stroke-width='2'/%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23666' stroke-width='2'/%3E%3Cpath d='M50 20 L60 40 L80 40 L65 55 L70 75 L50 65 L30 75 L35 55 L20 40 L40 40 Z' fill='%23ffd700' stroke='%23fff' stroke-width='1'/%3E%3C/svg%3E"
    };

    // Game State
    let board = [];
    let currentPlayer = WHITE;
    let selectedPiece = null;
    let validMoves = [];
    let isFlipped = false;
    let lastMove = null;
    let capturedPieces = { w: 0, b: 0 };
    let whiteTime = INITIAL_TIME;
    let blackTime = INITIAL_TIME;
    let timerInterval = null;
    let gameActive = false;
    let gameStarted = false;
    let moveHistory = [];

    // --- Initialization ---
    function initGame() {
        createBoard();
        resetGameState();
        renderBoard();
        updateUI();
        // Timer starts on first move
    }

    function createBoard() {
        board = Array(8).fill(null).map(() => Array(8).fill(null));
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if ((r + c) % 2 !== 0) {
                    if (r < 3) board[r][c] = { type: MAN, color: BLACK };
                    else if (r > 4) board[r][c] = { type: MAN, color: WHITE };
                }
            }
        }
    }

    function resetGameState() {
        currentPlayer = WHITE;
        selectedPiece = null;
        validMoves = [];
        lastMove = null;
        capturedPieces = { w: 0, b: 0 };
        whiteTime = INITIAL_TIME;
        blackTime = INITIAL_TIME;
        gameActive = true;
        gameStarted = false;
        moveHistory = [];
        isFlipped = false; // Reset view

        if (timerInterval) clearInterval(timerInterval);

        renderCaptured();
        renderHistory();
        statusMessage.textContent = '';
        winModal.classList.add('hidden');
        settingsModal.classList.add('hidden');
        updateTimerUI();
    }

    // --- Game Logic ---
    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            if (!gameActive) return;
            if (currentPlayer === WHITE) {
                whiteTime--;
                if (whiteTime <= 0) endGame(BLACK, "Vaqt tugadi!");
            } else {
                blackTime--;
                if (blackTime <= 0) endGame(WHITE, "Vaqt tugadi!");
            }
            updateTimerUI();
        }, 1000);
    }

    function selectPiece(r, c) {
        if (!gameActive) return;

        const allMoves = getAllLegalMoves(currentPlayer);
        const captureMoves = allMoves.filter(m => m.captured.length > 0);

        let movesForThisPiece = [];

        if (captureMoves.length > 0) {
            // Mandatory capture rule
            if (!captureMoves.some(m => m.fromR === r && m.fromC === c)) return;
            movesForThisPiece = captureMoves.filter(m => m.fromR === r && m.fromC === c);
        } else {
            movesForThisPiece = allMoves.filter(m => m.fromR === r && m.fromC === c);
        }

        if (movesForThisPiece.length > 0) {
            selectedPiece = { r, c };
            validMoves = movesForThisPiece;
            renderBoard();
        }
    }

    function makeMove(move) {
        if (!gameStarted) {
            gameStarted = true;
            startTimer();
        }

        const piece = board[move.fromR][move.fromC];
        const isCapture = move.captured.length > 0;

        // Execute Move
        board[move.r][move.c] = piece;
        board[move.fromR][move.fromC] = null;

        // Handle Captures
        move.captured.forEach(cap => {
            board[cap.r][cap.c] = null;
            capturedPieces[piece.color === WHITE ? 'w' : 'b']++;
        });

        // Promotion
        let promoted = false;
        if (piece.type === MAN) {
            if ((piece.color === WHITE && move.r === 0) || (piece.color === BLACK && move.r === 7)) {
                piece.type = KING;
                promoted = true;
            }
        }

        lastMove = move;
        renderCaptured();

        // Record History
        const notation = `${getSquareName(move.fromR, move.fromC)} → ${getSquareName(move.r, move.c)}`;
        moveHistory.push({
            player: piece.color,
            text: notation + (isCapture ? ' (x)' : '') + (promoted ? ' (K)' : '')
        });
        renderHistory();

        // Multi-jump Logic
        if (isCapture) {
            // Check if same piece can capture again
            const moreMoves = getPieceMoves(move.r, move.c, piece).filter(m => m.captured.length > 0);
            if (moreMoves.length > 0) {
                selectedPiece = { r: move.r, c: move.c };
                validMoves = moreMoves;
                renderBoard();
                return; // Continue turn
            }
        }

        endTurn();
    }

    function endTurn() {
        selectedPiece = null;
        validMoves = [];
        currentPlayer = currentPlayer === WHITE ? BLACK : WHITE;

        // Auto-flip
        isFlipped = currentPlayer === BLACK;

        updateUI();
        renderBoard();

        if (!hasMoves(currentPlayer)) {
            endGame(currentPlayer === WHITE ? BLACK : WHITE, "Yurish qolmadi!");
        }
    }

    // --- Helper Logic ---
    function getAllLegalMoves(player) {
        let moves = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (board[r][c] && board[r][c].color === player) {
                    moves.push(...getPieceMoves(r, c, board[r][c]));
                }
            }
        }
        // Enforce mandatory capture
        const captureMoves = moves.filter(m => m.captured.length > 0);
        return captureMoves.length > 0 ? captureMoves : moves;
    }

    function getPieceMoves(r, c, piece) {
        let moves = [];
        const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

        if (piece.type === MAN) {
            const forward = piece.color === WHITE ? -1 : 1;

            // Simple Moves
            dirs.forEach(([dr, dc]) => {
                if (dr === forward) {
                    const tr = r + dr, tc = c + dc;
                    if (isValidPos(tr, tc) && !board[tr][tc]) {
                        moves.push({ fromR: r, fromC: c, r: tr, c: tc, captured: [] });
                    }
                }
            });

            // Captures
            dirs.forEach(([dr, dc]) => {
                const tr = r + dr * 2, tc = c + dc * 2;
                const mr = r + dr, mc = c + dc;
                if (isValidPos(tr, tc) && !board[tr][tc]) {
                    const mid = board[mr][mc];
                    if (mid && mid.color !== piece.color) {
                        moves.push({ fromR: r, fromC: c, r: tr, c: tc, captured: [{ r: mr, c: mc }] });
                    }
                }
            });
        } else {
            // KING
            dirs.forEach(([dr, dc]) => {
                let captured = null;
                for (let i = 1; i < 8; i++) {
                    const tr = r + dr * i, tc = c + dc * i;
                    if (!isValidPos(tr, tc)) break;

                    const target = board[tr][tc];
                    if (target) {
                        if (target.color === piece.color) break;
                        if (captured) break; // Already captured one

                        // Check landing
                        const nextR = tr + dr, nextC = tc + dc;
                        if (isValidPos(nextR, nextC) && !board[nextR][nextC]) {
                            captured = { r: tr, c: tc };
                            // Can land anywhere after
                            for (let j = 1; j < 8; j++) {
                                const landR = tr + dr * j, landC = tc + dc * j;
                                if (!isValidPos(landR, landC) || board[landR][landC]) break;
                                moves.push({ fromR: r, fromC: c, r: landR, c: landC, captured: [captured] });
                            }
                        }
                        break;
                    } else {
                        if (!captured) {
                            moves.push({ fromR: r, fromC: c, r: tr, c: tc, captured: [] });
                        }
                    }
                }
            });
        }
        return moves;
    }

    function isValidPos(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
    function hasMoves(player) { return getAllLegalMoves(player).length > 0; }
    function getSquareName(r, c) {
        const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        return `${files[c]}${8 - r}`;
    }

    // --- Rendering ---
    function renderBoard() {
        boardElement.innerHTML = '';
        if (isFlipped) boardElement.classList.add('flipped');
        else boardElement.classList.remove('flipped');

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const square = document.createElement('div');
                square.classList.add('square');
                square.classList.add((r + c) % 2 === 0 ? 'light' : 'dark');

                // Highlights
                if (lastMove && ((lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c))) {
                    square.classList.add('last-move');
                }
                if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
                    square.classList.add('highlight');
                }

                // Valid Moves
                const move = validMoves.find(m => m.r === r && m.c === c);
                if (move) {
                    square.classList.add('valid-move');
                    if (move.captured.length > 0) square.classList.add('valid-capture');
                    square.onclick = (e) => { e.stopPropagation(); makeMove(move); };
                    square.style.cursor = 'pointer';
                }

                // Pieces
                const piece = board[r][c];
                if (piece) {
                    const pieceEl = document.createElement('div');
                    pieceEl.classList.add('piece');
                    pieceEl.style.backgroundImage = `url("${PIECE_SVGS[piece.color + '-' + piece.type]}")`;
                    if (piece.color === currentPlayer) {
                        pieceEl.onclick = (e) => { e.stopPropagation(); selectPiece(r, c); };
                    }
                    square.appendChild(pieceEl);
                }
                boardElement.appendChild(square);
            }
        }
    }

    function renderCaptured() {
        capturedTop.innerHTML = '';
        capturedBottom.innerHTML = '';
        // Top is Black's captured pieces (White pieces captured by Black)
        // Wait, logic: captured-top usually shows opponent's captured pieces?
        // Let's just show captured pieces.
        // capturedPieces.w = number of white pieces captured.
        // capturedPieces.b = number of black pieces captured.

        // If I am White (bottom), I want to see how many Black pieces I captured (at top?)
        // Let's put Black captured pieces (captured by White) at bottom (my side) or top?
        // Standard: Captured pieces are usually off to the side.
        // Let's put captured Black pieces at Bottom (White's collection) and White at Top (Black's collection).

        for (let i = 0; i < capturedPieces.b; i++) {
            const el = document.createElement('div');
            el.className = 'captured-piece';
            el.style.backgroundImage = `url("${PIECE_SVGS['b-m']}")`;
            capturedBottom.appendChild(el);
        }
        for (let i = 0; i < capturedPieces.w; i++) {
            const el = document.createElement('div');
            el.className = 'captured-piece';
            el.style.backgroundImage = `url("${PIECE_SVGS['w-m']}")`;
            capturedTop.appendChild(el);
        }
    }

    function renderHistory() {
        moveListEl.innerHTML = '';
        if (moveHistory.length === 0) {
            moveListEl.innerHTML = '<div class="empty-history">O\'yin boshlanmadi</div>';
            return;
        }
        // Show last 20 moves or all?
        moveHistory.forEach((move, index) => {
            const div = document.createElement('div');
            div.className = 'move-item';
            div.innerHTML = `<span style="color: ${move.player === WHITE ? '#fff' : '#aaa'}">${index + 1}. ${move.text}</span>`;
            moveListEl.appendChild(div);
        });
        moveListEl.scrollTop = moveListEl.scrollHeight;
    }

    function updateUI() {
        turnIndicator.textContent = currentPlayer === WHITE ? "Oqlar navbati" : "Qoralar navbati";
        turnIndicator.className = `turn-badge ${currentPlayer === WHITE ? 'white-turn' : 'black-turn'}`;

        timerWhiteEl.textContent = formatTime(whiteTime);
        timerBlackEl.textContent = formatTime(blackTime);

        if (currentPlayer === WHITE) {
            timerWhiteEl.classList.add('active');
            timerBlackEl.classList.remove('active');
        } else {
            timerBlackEl.classList.add('active');
            timerWhiteEl.classList.remove('active');
        }
    }

    function updateTimerUI() {
        timerWhiteEl.textContent = formatTime(whiteTime);
        timerBlackEl.textContent = formatTime(blackTime);
    }

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    function endGame(winner, reason) {
        gameActive = false;
        clearInterval(timerInterval);
        const winnerName = winner === WHITE ? "Oqlar" : "Qoralar";
        statusMessage.textContent = reason;
        winMessage.textContent = `${winnerName} g'alaba qozondi!`;
        winModal.classList.remove('hidden');
        startConfetti();
    }

    function startConfetti() {
        const colors = ['#ff5252', '#64ffda', '#ffd700', '#ff4081', '#e040fb'];
        for (let i = 0; i < 100; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            confetti.style.opacity = Math.random();
            confettiContainer.appendChild(confetti);
            setTimeout(() => confetti.remove(), 5000);
        }
    }

    // --- Event Listeners ---
    sidebarNewGameBtn.onclick = initGame;
    modalNewGameBtn.onclick = () => {
        settingsModal.classList.add('hidden');
        initGame();
    };
    modalRestartBtn.onclick = () => {
        winModal.classList.add('hidden');
        initGame();
    };

    flipBtn.onclick = () => {
        isFlipped = !isFlipped;
        renderBoard();
    };

    settingsBtn.onclick = () => settingsModal.classList.remove('hidden');
    resumeBtn.onclick = () => settingsModal.classList.add('hidden');

    // Start
    initGame();
});
