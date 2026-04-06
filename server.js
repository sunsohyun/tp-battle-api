const { WebSocketServer } = require('ws');
const { joinRoom, leaveRoom, broadcast, getClientNames } = require('./src/roomManager');
const gameManager = require('./src/gameManager');

gameManager.init(broadcast, getClientNames);

const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', /** @param {import('ws').WebSocket} ws */ (ws) => {
    console.log('연결됨');

    ws.on('close', () => {
        const name = leaveRoom(ws);
        if (name) gameManager.playerLeft(name);
    });

    ws.on('message', (msg) => {
        let parsed;
        try {
            parsed = JSON.parse(msg.toString());
        } catch (e) {
            console.error('잘못된 JSON 메시지:', msg.toString());
            return;
        }

        const { type, name, text } = parsed;

        if (type === 'join_room') {
            joinRoom(ws, name);
            return;
        }

        if (type === 'chat') {
            broadcast({ type: 'chat', name, text });
        }

        if (type === 'start_game') {
            gameManager.startGame();
        }

        if (type === 'finish') {
            broadcast({ type: 'attempt', name, text });
            gameManager.handleFinish(name, text);
        }
    });
});

console.log('WebSocket 서버가 ws://localhost:8080 에서 실행 중입니다.');
