document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const setupMenu = document.getElementById('setup-menu');
    const gameContainer = document.getElementById('game-container');
    const boardContainer = document.getElementById('board-container');
    const statusText = document.getElementById('status');
    const startBtn = document.getElementById('start-btn');
    const menuBtn = document.getElementById('menu-btn');
    const resetBtn = document.getElementById('reset-btn');

    // Config
    let gameType = 'ultimate'; // 'normal' | 'ultimate'
    let opponent = 'pvp'; // 'pvp' | 'pvc'

    // Game State
    let currentPlayer = 'X';
    let isGameActive = true;
    let isAITurn = false;

    // Normal State
    let normalBoard = []; // array of 9
    
    // Ultimate State
    let globalBoard = [];
    let localBoards = [];
    let activeBoardIndex = null;

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const getPlayerHTML = (player) => {
        const colorClass = player === 'X' ? 'x-color' : 'o-color';
        return `<span class="${colorClass}">${player}</span>`;
    };

    // Initialization
    function init() {
        startBtn.addEventListener('click', startGame);
        menuBtn.addEventListener('click', backToMenu);
        resetBtn.addEventListener('click', resetGame);
    }

    function startGame() {
        gameType = document.querySelector('input[name="game-type"]:checked').value;
        opponent = document.querySelector('input[name="opponent"]:checked').value;

        setupMenu.classList.remove('menu-active');
        setupMenu.classList.add('menu-hidden');
        gameContainer.classList.remove('game-hidden');
        gameContainer.classList.add('game-active');

        resetGame();
    }

    function backToMenu() {
        gameContainer.classList.remove('game-active');
        gameContainer.classList.add('game-hidden');
        setupMenu.classList.remove('menu-hidden');
        setupMenu.classList.add('menu-active');
    }

    function resetGame() {
        currentPlayer = 'X';
        isGameActive = true;
        isAITurn = false;
        statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)}'s Turn`;
        boardContainer.innerHTML = '';

        if (gameType === 'normal') {
            normalBoard = ['', '', '', '', '', '', '', '', ''];
            buildNormalBoard();
        } else {
            globalBoard = ['', '', '', '', '', '', '', '', ''];
            localBoards = Array(9).fill(null).map(() => ['', '', '', '', '', '', '', '', '']);
            activeBoardIndex = null;
            buildUltimateBoard();
        }
    }

    // --- NORMAL BOARD --- 

    function buildNormalBoard() {
        const boardElem = document.createElement('div');
        boardElem.className = 'normal-board';
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('button');
            cell.className = 'normal-cell';
            cell.dataset.index = i;
            cell.addEventListener('click', handleNormalClick);
            boardElem.appendChild(cell);
        }
        boardContainer.appendChild(boardElem);
    }

    function handleNormalClick(e) {
        if (!isGameActive || isAITurn) return;
        const cell = e.target;
        const index = parseInt(cell.dataset.index);

        if (normalBoard[index] !== '') return;

        makeNormalMove(index);
    }

    function makeNormalMove(index) {
        normalBoard[index] = currentPlayer;
        const cell = document.querySelector(`.normal-cell[data-index="${index}"]`);
        cell.innerHTML = currentPlayer;
        cell.dataset.value = currentPlayer;
        cell.classList.add('occupied');

        if (checkNormalWin()) return;
        
        changePlayer();

        if (opponent === 'pvc' && isGameActive && currentPlayer === 'O') {
            playAITurnNormal();
        }
    }

    function checkNormalWin() {
        let won = false;
        let winArray = null;

        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (normalBoard[a] && normalBoard[a] === normalBoard[b] && normalBoard[a] === normalBoard[c]) {
                won = true;
                winArray = [a, b, c];
                break;
            }
        }

        if (won) {
            statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)} Wins! ✨`;
            isGameActive = false;
            winArray.forEach(idx => {
                document.querySelector(`.normal-cell[data-index="${idx}"]`).classList.add('win-cell');
            });
            return true;
        }

        if (!normalBoard.includes('')) {
            statusText.innerHTML = `<span class="draw-color">Game Ended in a Draw!</span>`;
            isGameActive = false;
            return true;
        }

        return false;
    }

    // Minimax wrapper for normal mode AI
    function playAITurnNormal() {
        isAITurn = true;
        statusText.innerHTML = `Computer <span class="o-color">O</span> is thinking...`;
        
        setTimeout(() => {
            // Find best move via basic heuristic: win, block, or random
            const bestMove = getNormalBestMove();
            isAITurn = false;
            makeNormalMove(bestMove);
        }, 500);
    }

    function getNormalBestMove() {
        // 1. Can we win?
        let move = findWinningMoveFor('O', normalBoard);
        if (move !== null) return move;

        // 2. Can we block X?
        move = findWinningMoveFor('X', normalBoard);
        if (move !== null) return move;

        // 3. Take center if available
        if (normalBoard[4] === '') return 4;

        // 4. Take random corner
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(c => normalBoard[c] === '');
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // 5. Take random edge
        const edges = [1, 3, 5, 7];
        const availableEdges = edges.filter(e => normalBoard[e] === '');
        if (availableEdges.length > 0) {
            return availableEdges[Math.floor(Math.random() * availableEdges.length)];
        }

        return normalBoard.findIndex(c => c === '');
    }

    function findWinningMoveFor(player, board) {
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            const vals = [board[a], board[b], board[c]];
            const playerCount = vals.filter(v => v === player).length;
            const emptyCount = vals.filter(v => v === '').length;
            if (playerCount === 2 && emptyCount === 1) {
                if (board[a] === '') return a;
                if (board[b] === '') return b;
                if (board[c] === '') return c;
            }
        }
        return null;
    }

    // --- ULTIMATE BOARD --- 

    function buildUltimateBoard() {
        const boardElem = document.createElement('div');
        boardElem.className = 'ultimate-board';
        
        for (let i = 0; i < 9; i++) {
            const localBoard = document.createElement('div');
            localBoard.className = 'local-board';
            localBoard.dataset.boardIndex = i;

            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('button');
                cell.className = 'ultimate-cell';
                cell.dataset.boardIndex = i;
                cell.dataset.cellIndex = j;
                cell.addEventListener('click', handleUltimateClick);
                localBoard.appendChild(cell);
            }
            boardElem.appendChild(localBoard);
        }
        
        boardContainer.appendChild(boardElem);
        updateActiveBoardUI(null);
    }

    function handleUltimateClick(e) {
        if (!isGameActive || isAITurn) return;
        const cell = e.target;
        const boardIndex = parseInt(cell.dataset.boardIndex);
        const cellIndex = parseInt(cell.dataset.cellIndex);

        if (localBoards[boardIndex][cellIndex] !== '' || 
            globalBoard[boardIndex] !== '' ||
            (activeBoardIndex !== null && activeBoardIndex !== boardIndex)) {
            return;
        }

        makeUltimateMove(boardIndex, cellIndex);
    }

    function makeUltimateMove(boardIndex, cellIndex) {
        localBoards[boardIndex][cellIndex] = currentPlayer;
        const cell = document.querySelector(`.ultimate-cell[data-board-index="${boardIndex}"][data-cell-index="${cellIndex}"]`);
        cell.innerHTML = currentPlayer;
        cell.dataset.value = currentPlayer;
        cell.classList.add('occupied');

        checkLocalWin(boardIndex);
        
        if (checkGlobalWin()) return;

        updateActiveBoard(cellIndex);
        changePlayer();

        if (opponent === 'pvc' && isGameActive && currentPlayer === 'O') {
            playAITurnUltimate();
        }
    }

    function checkLocalWin(boardIndex) {
        const board = localBoards[boardIndex];
        let roundWon = false;

        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                roundWon = true;
                break;
            }
        }

        const localBoardDOM = document.querySelector(`.local-board[data-board-index="${boardIndex}"]`);

        if (roundWon) {
            globalBoard[boardIndex] = currentPlayer;
            localBoardDOM.classList.add(`won-${currentPlayer.toLowerCase()}`);
        } else if (!board.includes('')) {
            globalBoard[boardIndex] = 'Draw';
            localBoardDOM.classList.add('draw');
        }
    }

    function checkGlobalWin() {
        let won = false;

        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (globalBoard[a] && globalBoard[a] !== 'Draw' && globalBoard[a] === globalBoard[b] && globalBoard[a] === globalBoard[c]) {
                won = true;
                break;
            }
        }

        if (won) {
            statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)} Wins the Ultimate Game! ✨`;
            isGameActive = false;
            updateActiveBoardUI(null);
            return true;
        }

        if (!globalBoard.includes('')) {
            statusText.innerHTML = `<span class="draw-color">Game Ended in a Draw!</span>`;
            isGameActive = false;
            updateActiveBoardUI(null);
            return true;
        }

        return false;
    }

    function updateActiveBoard(nextIndex) {
        if (globalBoard[nextIndex] !== '') {
            activeBoardIndex = null;
        } else {
            activeBoardIndex = nextIndex;
        }
        updateActiveBoardUI(activeBoardIndex);
    }

    function updateActiveBoardUI(activeIndex) {
        const boards = document.querySelectorAll('.local-board');
        boards.forEach((boardDOM, index) => {
            boardDOM.classList.remove('active', 'inactive');
            
            if (!isGameActive) {
                // game over
            } else if (globalBoard[index] !== '') {
                boardDOM.classList.add('inactive');
            } else if (activeIndex === null) {
                boardDOM.classList.add('active');
            } else if (activeIndex === index) {
                boardDOM.classList.add('active');
            } else {
                boardDOM.classList.add('inactive');
            }
        });
    }

    function playAITurnUltimate() {
        isAITurn = true;
        statusText.innerHTML = `Computer <span class="o-color">O</span> is thinking...`;
        
        setTimeout(() => {
            let possibleBoards = [];
            if (activeBoardIndex !== null && globalBoard[activeBoardIndex] === '') {
                possibleBoards.push(activeBoardIndex);
            } else {
                for (let i = 0; i < 9; i++) {
                    if (globalBoard[i] === '') possibleBoards.push(i);
                }
            }

            // Pick a board
            let chosenBoard = possibleBoards[Math.floor(Math.random() * possibleBoards.length)];
            
            // Try to pick a good move within chosen board
            let move = findWinningMoveFor('O', localBoards[chosenBoard]);
            if (move === null) move = findWinningMoveFor('X', localBoards[chosenBoard]);
            
            if (move === null) {
                let openCells = [];
                for (let i = 0; i < 9; i++) {
                    if (localBoards[chosenBoard][i] === '') openCells.push(i);
                }
                move = openCells[Math.floor(Math.random() * openCells.length)];
            }

            isAITurn = false;
            makeUltimateMove(chosenBoard, move);
        }, 800);
    }

    // --- SHARED ---
    function changePlayer() {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)}'s Turn`;
    }

    init();
});
