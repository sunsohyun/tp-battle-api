const messages = require('./messages');

const MAX_CLIENTS = 8;
const clients = new Map();

function joinRoom(ws, name) {
    if (clients.size >= MAX_CLIENTS) {
        ws.send(JSON.stringify({ type: 'system', text: messages.room_full }));
        ws.close();
        return;
    }

    clients.set(ws, name);
    broadcast({
        type: 'system',
        text: messages.join(name),
    });
}

function leaveRoom(ws) {
    const name = clients.get(ws);
    clients.delete(ws);

    if (name) {
        broadcast({
            type: 'system',
            text: messages.leave(name),
        });
    }

    return name;
}

function broadcast(message) {
    const json = JSON.stringify(message);
    for (const [client] of clients) {
        if (client.readyState === 1) {
            client.send(json);
        }
    }
}

function getClientCount() {
    return clients.size;
}

function getClientNames() {
    return new Set(clients.values());
}

module.exports = { joinRoom, leaveRoom, broadcast, getClientCount, getClientNames };
