document.addEventListener('DOMContentLoaded', () => {
    const statusText = document.getElementById('status');
    const boardContainer = document.getElementById('board-container');
    const menuBtn = document.getElementById('menu-btn');
    const resetBtn = document.getElementById('reset-btn');

    const params = new URLSearchParams(window.location.search);
    const opponent = params.get('opp') || 'pvp';
    const difficulty = params.get('diff') || 'basic';

    let globalBoard = ['', '', '', '', '', '', '', '', ''];
    let localBoards = Array(9).fill(null).map(() => ['', '', '', '', '', '', '', '', '']);
    let currentPlayer = 'X';
    let isGameActive = true;
    let isAITurn = false;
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

    menuBtn.addEventListener('click', () => { window.location.href = 'index.html'; });
    resetBtn.addEventListener('click', resetGame);

    function resetGame() {
        globalBoard = ['', '', '', '', '', '', '', '', ''];
        localBoards = Array(9).fill(null).map(() => ['', '', '', '', '', '', '', '', '']);
        currentPlayer = 'X';
        isGameActive = true;
        isAITurn = false;
        activeBoardIndex = null;
        statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)}'s Turn`;
        boardContainer.innerHTML = '';
        buildUltimateBoard();
    }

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

        makeMove(boardIndex, cellIndex);
    }

    function makeMove(boardIndex, cellIndex) {
        localBoards[boardIndex][cellIndex] = currentPlayer;
        const cell = document.querySelector(`.ultimate-cell[data-board-index="${boardIndex}"][data-cell-index="${cellIndex}"]`);
        cell.innerHTML = currentPlayer;
        cell.dataset.value = currentPlayer;
        cell.classList.add('occupied');

        checkLocalWin(boardIndex);
        
        if (checkGlobalWin()) return;

        updateActiveBoard(cellIndex);
        
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)}'s Turn`;

        if (opponent === 'pvc' && isGameActive && currentPlayer === 'O') {
            playAITurn();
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
            } else if (activeIndex === null || activeIndex === index) {
                boardDOM.classList.add('active');
            } else {
                boardDOM.classList.add('inactive');
            }
        });
    }

    // AI LOGIC
    function playAITurn() {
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

            let chosenBoard = possibleBoards[Math.floor(Math.random() * possibleBoards.length)];
            let move;

            if (difficulty === 'basic') {
                move = getBasicMove(chosenBoard);
            } else if (difficulty === 'medium') {
                move = getMediumMove(chosenBoard);
            } else {
                if (possibleBoards.length > 1) {
                    chosenBoard = getHardBoard(possibleBoards);
                }
                move = getHardMove(chosenBoard);
            }

            isAITurn = false;
            makeMove(chosenBoard, move);
        }, 800);
    }

    function getBasicMove(boardIndex) {
        const open = [];
        localBoards[boardIndex].forEach((v, i) => { if (v === '') open.push(i); });
        return open[Math.floor(Math.random() * open.length)];
    }

    function getMediumMove(boardIndex) {
        let move = findWinningMoveFor('O', localBoards[boardIndex]);
        if (move !== null) return move;
        move = findWinningMoveFor('X', localBoards[boardIndex]);
        if (move !== null) return move;
        return getBasicMove(boardIndex);
    }

    function getHardBoard(possibleBoards) {
        for(let board of possibleBoards) {
            if(findWinningMoveFor('O', localBoards[board]) !== null) return board;
        }
        for(let board of possibleBoards) {
            if(findWinningMoveFor('X', localBoards[board]) !== null) return board;
        }
        const safeBoards = possibleBoards.filter(b => {
           return findWinningMoveFor('X', localBoards[b]) === null;
        });
        if (safeBoards.length > 0) {
            return safeBoards[Math.floor(Math.random() * safeBoards.length)];
        }
        return possibleBoards[Math.floor(Math.random() * possibleBoards.length)];
    }

    function getHardMove(boardIndex) {
        let move = findWinningMoveFor('O', localBoards[boardIndex]);
        if (move !== null) return move;

        move = findWinningMoveFor('X', localBoards[boardIndex]);
        if (move !== null) return move;

        const open = [];
        localBoards[boardIndex].forEach((v, i) => { if (v === '') open.push(i); });

        const safeMoves = open.filter(m => {
            if (globalBoard[m] !== '') return false; 
            const targetBoard = localBoards[m];
            return findWinningMoveFor('X', targetBoard) === null;
        });

        if (safeMoves.length > 0) {
            if (safeMoves.includes(4)) return 4;
            return safeMoves[Math.floor(Math.random() * safeMoves.length)];
        }

        if (localBoards[boardIndex][4] === '') return 4;
        return getBasicMove(boardIndex);
    }

    function findWinningMoveFor(player, board) {
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            const vals = [board[a], board[b], board[c]];
            if (vals.filter(v => v === player).length === 2 && vals.filter(v => v === '').length === 1) {
                if (board[a] === '') return a;
                if (board[b] === '') return b;
                return c;
            }
        }
        return null;
    }

    resetGame();
});
