class RoomManager {
  constructor() {
    this.rooms = new Map(); // Map<roomId, Set<socketId>>
  }

  joinRoom(socketId, roomId) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId).add(socketId);
  }

  leaveRoom(socketId, roomId) {
    if (this.rooms.has(roomId)) {
      const room = this.rooms.get(roomId);
      room.delete(socketId);
      if (room.size === 0) {
        this.rooms.delete(roomId);
      }
    }
  }

  getRoomPeers(roomId) {
    if (this.rooms.has(roomId)) {
      return Array.from(this.rooms.get(roomId));
    }
    return [];
  }
}

module.exports = RoomManager;
