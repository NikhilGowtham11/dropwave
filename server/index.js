const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const crypto = require('crypto');

const RoomManager = require('./roomManager');
const SubnetGrouper = require('./subnetGrouper');

const app = express();
app.use(cors());

// ✅ Add route BEFORE listen
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const roomManager = new RoomManager();
const subnetGrouper = new SubnetGrouper();

const peerInfo = new Map();
const sockets = new Map();

function broadcastToSubnet(subnet) {
  const peers = subnetGrouper.getSubnetPeers(subnet);
  const subnetPeersInfo = peers.map(id => ({ id, ...peerInfo.get(id) }));

  peers.forEach(peerId => {
    const socket = sockets.get(peerId);
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'nearby-peers',
        peers: subnetPeersInfo.filter(p => p.id !== peerId)
      }));
    }
  });
}

function broadcastToRoom(roomId) {
  const peers = roomManager.getRoomPeers(roomId);
  const roomPeersInfo = peers.map(id => ({ id, ...peerInfo.get(id) }));

  peers.forEach(peerId => {
    const socket = sockets.get(peerId);
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({
        type: 'room-peers',
        roomId,
        peers: roomPeersInfo.filter(p => p.id !== peerId)
      }));
    }
  });
}

wss.on('connection', (ws, req) => {
  const socketId = crypto.randomUUID();
  sockets.set(socketId, ws);

  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  let currentSubnet = subnetGrouper.joinSubnet(socketId, ip);
  let currentRoom = null;

  ws.send(JSON.stringify({ type: 'welcome', id: socketId }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      switch (data.type) {
        case 'register':
          peerInfo.set(socketId, {
            name: data.name,
            deviceType: data.deviceType,
            browser: data.browser
          });
          broadcastToSubnet(currentSubnet);
          break;

        case 'join-room':
          if (currentRoom) {
            roomManager.leaveRoom(socketId, currentRoom);
            broadcastToRoom(currentRoom);
          }
          currentRoom = data.roomId;
          roomManager.joinRoom(socketId, currentRoom);
          broadcastToRoom(currentRoom);
          break;

        case 'leave-room':
          if (currentRoom) {
            roomManager.leaveRoom(socketId, currentRoom);
            broadcastToRoom(currentRoom);
            currentRoom = null;
          }
          break;

        case 'offer':
        case 'answer':
        case 'ice-candidate':
          const targetSocket = sockets.get(data.target);
          if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
            targetSocket.send(JSON.stringify({
              type: data.type,
              sender: socketId,
              payload: data.payload
            }));
          }
          break;
      }
    } catch (e) {
      console.error('Failed to parse message', e);
    }
  });

  ws.on('close', () => {
    sockets.delete(socketId);
    peerInfo.delete(socketId);

    subnetGrouper.leaveSubnet(socketId, currentSubnet);
    broadcastToSubnet(currentSubnet);

    if (currentRoom) {
      roomManager.leaveRoom(socketId, currentRoom);
      broadcastToRoom(currentRoom);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Signaling server running on port ${PORT}`);
});
