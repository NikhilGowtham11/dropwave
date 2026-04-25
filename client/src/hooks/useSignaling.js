import { useState, useEffect, useCallback, useRef } from 'react';

export const useSignaling = (serverUrl) => {
  const [socket, setSocket] = useState(null);
  const [socketId, setSocketId] = useState(null);
  const [nearbyPeers, setNearbyPeers] = useState([]);
  const [roomPeers, setRoomPeers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);
  const callbacks = useRef({}); // Store event callbacks

  useEffect(() => {
    const ws = new WebSocket(serverUrl);
    
    ws.onopen = () => {
      console.log('Connected to signaling server');
      setIsConnected(true);
      setSocket(ws);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'welcome':
          setSocketId(data.id);
          break;
        case 'nearby-peers':
          setNearbyPeers(data.peers);
          break;
        case 'room-peers':
          setRoomPeers(data.peers);
          if (data.roomId) setCurrentRoom(data.roomId);
          break;
        case 'offer':
        case 'answer':
        case 'ice-candidate':
          if (callbacks.current[data.type]) {
            callbacks.current[data.type](data);
          }
          break;
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from signaling server');
      setIsConnected(false);
      setSocket(null);
      setCurrentRoom(null);
    };

    ws.onerror = (err) => {
      console.error('WebSocket Error:', err);
    };

    return () => {
      ws.close();
    };
  }, [serverUrl]);

  const sendSignal = useCallback((type, target, payload) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type, target, payload }));
    }
  }, [socket]);

  const register = useCallback((name, deviceType, browser) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'register', name, deviceType, browser }));
    }
  }, [socket]);

  const joinRoom = useCallback((roomId) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'join-room', roomId }));
      if (!roomId) setCurrentRoom(null);
    }
  }, [socket]);

  const onSignal = useCallback((type, callback) => {
    callbacks.current[type] = callback;
  }, []);

  return {
    socketId,
    isConnected,
    nearbyPeers,
    roomPeers,
    currentRoom,
    sendSignal,
    register,
    joinRoom,
    onSignal
  };
};
