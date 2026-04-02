document.addEventListener('DOMContentLoaded', () => {
    const oppPvpRadio = document.getElementById('opp-pvp');
    const oppPvcRadio = document.getElementById('opp-pvc');
    const difficultySection = document.getElementById('difficulty-section');
    const startBtn = document.getElementById('start-btn');

    // Toggle Difficulty section based on Opponent
    const toggleDifficulty = () => {
        if (oppPvcRadio.checked) {
            difficultySection.style.display = 'block';
        } else {
            difficultySection.style.display = 'none';
        }
    };

    oppPvpRadio.addEventListener('change', toggleDifficulty);
    oppPvcRadio.addEventListener('change', toggleDifficulty);
    toggleDifficulty(); // Initial state

    startBtn.addEventListener('click', () => {
        const gameType = document.querySelector('input[name="game-type"]:checked').value;
        const opponent = document.querySelector('input[name="opponent"]:checked').value;
        let diff = 'basic';
        if (opponent === 'pvc') {
            diff = document.querySelector('input[name="difficulty"]:checked').value;
        }

        const params = new URLSearchParams({
            opp: opponent,
            diff: diff
        });

        if (gameType === 'normal') {
            window.location.href = `normal.html?${params.toString()}`;
        } else {
            window.location.href = `ultimate.html?${params.toString()}`;
        }
    });
});
