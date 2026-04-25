import { useState, useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CHUNK_SIZE = 64 * 1024; // 64KB for better compatibility across browsers

export const useFileTransfer = (webrtc) => {
  const [transfers, setTransfers] = useState({}); // { id: { file, progress, status, direction } }
  
  // State for receiving files
  const receivingFiles = useRef({}); // { fileId: { metadata, chunks: [], receivedSize } }

  const updateTransfer = (id, data) => {
    setTransfers(prev => ({
      ...prev,
      [id]: { ...prev[id], ...data }
    }));
  };

  const removeTransfer = (id) => {
    setTransfers(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const sendFile = useCallback(async (peerId, file) => {
    const fileId = uuidv4();
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    
    // 1. Send metadata
    const metadata = {
      type: 'metadata',
      fileId,
      name: file.name,
      size: file.size,
      fileType: file.type,
      totalChunks
    };
    
    webrtc.sendData(peerId, JSON.stringify(metadata));
    
    updateTransfer(fileId, {
      file: metadata,
      progress: 0,
      status: 'transferring',
      direction: 'out',
      timestamp: Date.now()
    });

    // 2. Send chunks
    let offset = 0;
    let chunkIndex = 0;
    
    const readSlice = (o) => {
      return new Promise((resolve, reject) => {
        const slice = file.slice(o, o + CHUNK_SIZE);
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsArrayBuffer(slice);
      });
    };

    const dc = webrtc.getDataChannel(peerId);

    while (offset < file.size) {
      // PACING: Wait if buffer is full (WebRTC buffer limit is usually 16MB)
      if (dc && dc.bufferedAmount > 8 * 1024 * 1024) {
        await new Promise(resolve => {
          const check = () => {
            if (dc.bufferedAmount < 1024 * 1024) resolve();
            else setTimeout(check, 50);
          };
          check();
        });
      }

      const chunkBuffer = await readSlice(offset);
      
      const header = new TextEncoder().encode(fileId + chunkIndex.toString().padStart(8, '0'));
      const combined = new Uint8Array(header.byteLength + chunkBuffer.byteLength);
      combined.set(header, 0);
      combined.set(new Uint8Array(chunkBuffer), header.byteLength);

      webrtc.sendData(peerId, combined.buffer);
      
      offset += CHUNK_SIZE;
      chunkIndex++;
      
      const progress = Math.min((offset / file.size) * 100, 100);
      updateTransfer(fileId, { progress });
    }

    updateTransfer(fileId, { status: 'completed', progress: 100 });
  }, [webrtc]);

  useEffect(() => {
    webrtc.onData((peerId, data) => {
      if (typeof data === 'string') {
        const parsed = JSON.parse(data);
        if (parsed.type === 'metadata') {
          receivingFiles.current[parsed.fileId] = {
            metadata: parsed,
            chunks: [],
            receivedSize: 0
          };
          updateTransfer(parsed.fileId, {
            file: parsed,
            progress: 0,
            status: 'transferring',
            direction: 'in'
          });
        }
      } else {
        const processBuffer = (buffer) => {
          if (buffer.byteLength < 44) return;

          const headerText = new TextDecoder().decode(buffer.slice(0, 44));
          const fileId = headerText.slice(0, 36);
          const chunkIndex = parseInt(headerText.slice(36, 44), 10);
          
          if (isNaN(chunkIndex)) return;

          const chunkData = buffer.slice(44);
          const recFile = receivingFiles.current[fileId];
          
          if (recFile) {
            if (!recFile.chunks[chunkIndex]) {
              recFile.chunks[chunkIndex] = chunkData;
              recFile.receivedSize += chunkData.byteLength;
              
              const progress = (recFile.receivedSize / recFile.metadata.size) * 100;
              updateTransfer(fileId, { progress });

              if (recFile.receivedSize >= recFile.metadata.size) {
                const blob = new Blob(recFile.chunks, { type: recFile.metadata.fileType });
                const url = URL.createObjectURL(blob);
                updateTransfer(fileId, { status: 'completed', progress: 100, downloadUrl: url });
                delete receivingFiles.current[fileId];
              }
            }
          }
        };

        if (data instanceof ArrayBuffer) {
          processBuffer(data);
        } else if (data instanceof Blob) {
          data.arrayBuffer().then(processBuffer);
        }
      }
    });
  }, [webrtc]);

  return {
    transfers,
    sendFile,
    removeTransfer
  };
};
