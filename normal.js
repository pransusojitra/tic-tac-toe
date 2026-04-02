document.addEventListener('DOMContentLoaded', () => {
    const statusText = document.getElementById('status');
    const menuBtn = document.getElementById('menu-btn');
    const resetBtn = document.getElementById('reset-btn');
    const cells = document.querySelectorAll('.normal-cell');

    const params = new URLSearchParams(window.location.search);
    const opponent = params.get('opp') || 'pvp';
    const difficulty = params.get('diff') || 'basic';

    let normalBoard = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let isGameActive = true;
    let isAITurn = false;

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const getPlayerHTML = (player) => {
        const colorClass = player === 'X' ? 'x-color' : 'o-color';
        return `<span class="${colorClass}">${player}</span>`;
    };

    menuBtn.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    resetBtn.addEventListener('click', () => {
        normalBoard = ['', '', '', '', '', '', '', '', ''];
        currentPlayer = 'X';
        isGameActive = true;
        isAITurn = false;
        statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)}'s Turn`;
        cells.forEach(cell => {
            cell.innerHTML = '';
            cell.removeAttribute('data-value');
            cell.classList.remove('occupied', 'win-cell');
        });
    });

    cells.forEach(cell => {
        cell.addEventListener('click', (e) => {
            if (!isGameActive || isAITurn) return;
            const index = parseInt(e.target.dataset.index);
            if (normalBoard[index] !== '') return;
            makeMove(index);
        });
    });

    function makeMove(index) {
        normalBoard[index] = currentPlayer;
        const cell = document.querySelector(`.normal-cell[data-index="${index}"]`);
        cell.innerHTML = currentPlayer;
        cell.dataset.value = currentPlayer;
        cell.classList.add('occupied');

        if (checkWin()) return;
        
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusText.innerHTML = `Player ${getPlayerHTML(currentPlayer)}'s Turn`;

        if (opponent === 'pvc' && isGameActive && currentPlayer === 'O') {
            playAITurn();
        }
    }

    function checkWin() {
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

    function playAITurn() {
        isAITurn = true;
        statusText.innerHTML = `Computer <span class="o-color">O</span> is thinking...`;
        
        setTimeout(() => {
            let move;
            if (difficulty === 'basic') {
                move = getBasicMove();
            } else if (difficulty === 'medium') {
                move = getMediumMove();
            } else {
                move = getHardMove();
            }
            
            isAITurn = false;
            makeMove(move);
        }, 500);
    }

    function getBasicMove() {
        const open = [];
        normalBoard.forEach((v, i) => { if (v === '') open.push(i); });
        return open[Math.floor(Math.random() * open.length)];
    }

    function getMediumMove() {
        let move = findWinningMoveFor('O', normalBoard);
        if (move !== null) return move;

        move = findWinningMoveFor('X', normalBoard);
        if (move !== null) return move;

        return getBasicMove();
    }

    function getHardMove() {
        let move = findWinningMoveFor('O', normalBoard);
        if (move !== null) return move;

        move = findWinningMoveFor('X', normalBoard);
        if (move !== null) return move;

        if (normalBoard[4] === '') return 4;

        const corners = [0, 2, 6, 8];
        const openCorners = corners.filter(c => normalBoard[c] === '');
        if (openCorners.length > 0) {
            return openCorners[Math.floor(Math.random() * openCorners.length)];
        }

        return getBasicMove();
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
});
