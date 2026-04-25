import { useRef, useCallback, useEffect, useMemo } from 'react';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
  ],
};

export const useWebRTC = (signaling) => {
  // peerConnections: Map<peerId, RTCPeerConnection>
  const peerConnections = useRef(new Map());
  // dataChannels: Map<peerId, RTCDataChannel>
  const dataChannels = useRef(new Map());
  
  // Callbacks
  const onDataRef = useRef(null);
  const onConnectRef = useRef(null);
  const onDisconnectRef = useRef(null);

  const createPeerConnection = useCallback((peerId) => {
    if (peerConnections.current.has(peerId)) {
      return peerConnections.current.get(peerId);
    }

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnections.current.set(peerId, pc);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        signaling.sendSignal('ice-candidate', peerId, event.candidate);
      }
    };

    pc.ondatachannel = (event) => {
      setupDataChannel(peerId, event.channel);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        if (onConnectRef.current) onConnectRef.current(peerId);
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        if (onDisconnectRef.current) onDisconnectRef.current(peerId);
        cleanupConnection(peerId);
      }
    };

    return pc;
  }, [signaling]);

  const setupDataChannel = (peerId, channel) => {
    dataChannels.current.set(peerId, channel);
    channel.binaryType = 'arraybuffer';
    
    channel.onopen = () => {
      if (onConnectRef.current) onConnectRef.current(peerId);
    };

    channel.onmessage = (event) => {
      if (onDataRef.current) {
        onDataRef.current(peerId, event.data);
      }
    };

    channel.onclose = () => {
      cleanupConnection(peerId);
    };
  };

  const cleanupConnection = (peerId) => {
    if (dataChannels.current.has(peerId)) {
      dataChannels.current.get(peerId).close();
      dataChannels.current.delete(peerId);
    }
    if (peerConnections.current.has(peerId)) {
      peerConnections.current.get(peerId).close();
      peerConnections.current.delete(peerId);
    }
  };

  const connectToPeer = useCallback(async (peerId) => {
    const pc = createPeerConnection(peerId);
    const dc = pc.createDataChannel('file-transfer');
    setupDataChannel(peerId, dc);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    signaling.sendSignal('offer', peerId, offer);
  }, [createPeerConnection, signaling]);

  useEffect(() => {
    signaling.onSignal('offer', async ({ sender, payload }) => {
      const pc = createPeerConnection(sender);
      await pc.setRemoteDescription(new RTCSessionDescription(payload));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      signaling.sendSignal('answer', sender, answer);
    });

    signaling.onSignal('answer', async ({ sender, payload }) => {
      const pc = peerConnections.current.get(sender);
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(payload));
      }
    });

    signaling.onSignal('ice-candidate', async ({ sender, payload }) => {
      const pc = peerConnections.current.get(sender);
      if (pc) {
        await pc.addIceCandidate(new RTCIceCandidate(payload));
      }
    });
  }, [signaling, createPeerConnection]);

  const sendData = useCallback((peerId, data) => {
    const dc = dataChannels.current.get(peerId);
    if (dc && dc.readyState === 'open') {
      dc.send(data);
    }
  }, []);

  const onData = useCallback((cb) => { onDataRef.current = cb; }, []);
  const onConnect = useCallback((cb) => { onConnectRef.current = cb; }, []);
  const onDisconnect = useCallback((cb) => { onDisconnectRef.current = cb; }, []);

  const getDataChannel = useCallback((peerId) => {
    return dataChannels.current.get(peerId);
  }, []);

  return useMemo(() => ({
    connectToPeer,
    sendData,
    getDataChannel,
    onData,
    onConnect,
    onDisconnect
  }), [connectToPeer, sendData, getDataChannel, onData, onConnect, onDisconnect]);
};
