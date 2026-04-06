const words = require('./words');

const MAX_ROUNDS = 10;    //라운드 수
const ROUND_TIME = 30000; //매 라운드 제한시간
const ROUND_SCORES = [10, 8, 6, 5, 4, 3, 2, 1]; // 1등~8등, 이후 전부 0점

let status = 'waiting'; //상태값 'waiting' | 'countdown' | 'playing' | 'finished'
let currentRound = 0; //현재라운드
let roundWords = [];
let roundFinishers = []; // [{ name, time, rank, roundScore }]
let roundStartTime = null;
let roundTimer = null;
let totalScores = new Map(); // name → 누적점수

let broadcast = null;
let getClientNames = null;
let activePlayers = new Set(); // 게임 참가 중인 플레이어 이름

function init(broadcastFn, getClientNamesFn) {
    broadcast = broadcastFn;
    getClientNames = getClientNamesFn;
}

function startGame() {
    if (status !== 'waiting') return;

    currentRound = 0;
    activePlayers = getClientNames();
    totalScores = new Map();
    roundWords = pickRoundWords();
    status = 'countdown';

    runCountdown(3, () => {
        status = 'playing';
        startRound();
    });
}

function startRound() {
    status = 'playing';
    currentRound++;
    roundFinishers = [];
    roundStartTime = Date.now();

    broadcast({
        type: 'round_start',
        round: currentRound,
        total: MAX_ROUNDS,
        text: roundWords[currentRound - 1],
    });

    roundTimer = setTimeout(() => endRound(), ROUND_TIME);
}

function handleFinish(name, text) {
    if (status !== 'playing') return;
    if (roundFinishers.find(f => f.name === name)) return;
    if (text !== roundWords[currentRound - 1]) return;

    const time = ((Date.now() - roundStartTime) / 1000).toFixed(1);
    const rank = roundFinishers.length + 1;
    const roundScore = ROUND_SCORES[rank - 1] ?? 0;
    const totalScore = (totalScores.get(name) ?? 0) + roundScore;

    totalScores.set(name, totalScore);
    roundFinishers.push({ name, time, rank, roundScore });

    broadcast({ type: 'player_finish', rank, name, time, roundScore, totalScore });

    if (roundFinishers.length >= activePlayers.size) {
        endRound();
    }
}

function playerLeft(name) {
    if (status === 'waiting') return;
    activePlayers.delete(name);
    if (activePlayers.size > 0 && roundFinishers.length >= activePlayers.size) {
        endRound();
    }
}

function endRound() {
    if (status !== 'playing') return;
    status = 'between_rounds';
    clearTimeout(roundTimer);
    roundTimer = null;

    if (currentRound >= MAX_ROUNDS) {
        status = 'finished';
        const results = [...totalScores.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([name, score], i) => ({ rank: i + 1, name, score }));
        broadcast({ type: 'game_over', results });
        resetGame();
    } else {
        runCountdown(3, startRound);
    }
}

function runCountdown(count, onFinish) {
    if (count === 0) {
        onFinish();
        return;
    }
    broadcast({ type: 'countdown', count });
    setTimeout(() => runCountdown(count - 1, onFinish), 1000);
}

function pickRoundWords() {
    const shuffled = [...words].sort(() => Math.random() - 0.5);
    const result = [];
    while (result.length < MAX_ROUNDS) {
        result.push(...shuffled);
    }
    return result.slice(0, MAX_ROUNDS);
}

function getStatus() {
    return status;
}

function resetGame() {
    status = 'waiting';
    currentRound = 0;
    roundWords = [];
    roundFinishers = [];
    totalScores = new Map();
    activePlayers = new Set();
}

module.exports = { init, startGame, handleFinish, playerLeft, getStatus, resetGame };
