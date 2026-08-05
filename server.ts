import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

interface Room {
  code: string;
  hostWs: WebSocket | null;
  guestWs: WebSocket | null;
}

const rooms = new Map<string, Room>();

const waitingPlayers: WebSocket[] = [];

function findRoomByWs(ws: WebSocket): { room: Room; role: 'player1' | 'player2' } | null {
  for (const room of rooms.values()) {
    if (room.hostWs === ws) {
      return { room, role: 'player1' };
    }
    if (room.guestWs === ws) {
      return { room, role: 'player2' };
    }
  }
  return null;
}

function generateRoomCode(): string {
  let code = '';
  do {
    code = Math.floor(1000 + Math.random() * 9000).toString();
  } while (rooms.has(code));
  return code;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/multiplayer' });

  app.use(express.json());

  // API health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', activeRooms: rooms.size });
  });

  // Helper check room validity
  app.get('/api/rooms/check/:code', (req, res) => {
    const code = req.params.code.trim();
    const room = rooms.get(code);
    if (!room) {
      return res.status(404).json({ error: 'Room code not found' });
    }
    if (room.guestWs && room.guestWs.readyState === WebSocket.OPEN) {
      return res.status(400).json({ error: 'Room is already full' });
    }
    res.json({ valid: true, code });
  });

  wss.on('connection', (ws: WebSocket) => {
    let currentRoomCode: string | null = null;
    let role: 'player1' | 'player2' | null = null;

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());

        if (data.type === 'HOST_ROOM') {
          const code = generateRoomCode();
          const room: Room = { code, hostWs: ws, guestWs: null };
          rooms.set(code, room);
          currentRoomCode = code;
          role = 'player1';
          ws.send(JSON.stringify({ type: 'ROOM_CREATED', code, role: 'player1' }));
        } else if (data.type === 'JOIN_ROOM') {
          const code = String(data.code).trim();
          const room = rooms.get(code);
          if (!room) {
            ws.send(JSON.stringify({ type: 'ERROR', message: 'Room code not found. Please check and try again.' }));
            return;
          }
          if (room.guestWs && room.guestWs.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ERROR', message: 'This room is already full!' }));
            return;
          }

          room.guestWs = ws;
          currentRoomCode = code;
          role = 'player2';

          ws.send(JSON.stringify({ type: 'ROOM_JOINED', code, role: 'player2' }));

          if (room.hostWs && room.hostWs.readyState === WebSocket.OPEN) {
            room.hostWs.send(JSON.stringify({ type: 'GUEST_JOINED', code }));
          }
        } else if (data.type === 'GAME_STATE_UPDATE') {
          const roomInfo = findRoomByWs(ws);
          if (roomInfo) {
            const { room, role: currentRole } = roomInfo;
            const target = currentRole === 'player1' ? room.guestWs : room.hostWs;
            if (target && target.readyState === WebSocket.OPEN) {
              target.send(JSON.stringify({ type: 'GAME_STATE_UPDATE', payload: data.payload }));
            }
          }
        } else if (data.type === 'PADDLE_MOVE') {
          const roomInfo = findRoomByWs(ws);
          if (roomInfo) {
            const { room, role: currentRole } = roomInfo;
            const target = currentRole === 'player1' ? room.guestWs : room.hostWs;
            if (target && target.readyState === WebSocket.OPEN) {
              target.send(JSON.stringify({ type: 'PADDLE_MOVE', payload: data.payload, role: currentRole }));
            }
          }
        } else if (data.type === 'TRIGGER_TWIST') {
          const roomInfo = findRoomByWs(ws);
          if (roomInfo) {
            const { room } = roomInfo;
            const payload = data.payload;
            if (room.hostWs && room.hostWs.readyState === WebSocket.OPEN) {
              room.hostWs.send(JSON.stringify({ type: 'TRIGGER_TWIST', payload }));
            }
            if (room.guestWs && room.guestWs.readyState === WebSocket.OPEN) {
              room.guestWs.send(JSON.stringify({ type: 'TRIGGER_TWIST', payload }));
            }
          }
        } else if (data.type === 'MATCHMAKE') {
          // If there is a waiting player
          if (waitingPlayers.length > 0) {
            const waitingWs = waitingPlayers.shift();
            if (waitingWs && waitingWs.readyState === WebSocket.OPEN) {
              const code = generateRoomCode();
              const room: Room = { code, hostWs: waitingWs, guestWs: ws };
              rooms.set(code, room);
              
              // We send them events and they will handle them.
              ws.send(JSON.stringify({ type: 'ROOM_JOINED', code, role: 'player2' }));
              
              waitingWs.send(JSON.stringify({ type: 'ROOM_CREATED', code, role: 'player1' }));
              // Need to trigger GUEST_JOINED so the host starts the match
              waitingWs.send(JSON.stringify({ type: 'GUEST_JOINED', code }));
            } else {
              // Waiting player disconnected, add this one to queue
              waitingPlayers.push(ws);
            }
          } else {
            waitingPlayers.push(ws);
          }
        } else if (data.type === 'CANCEL_MATCHMAKE') {
          const index = waitingPlayers.indexOf(ws);
          if (index !== -1) {
            waitingPlayers.splice(index, 1);
          }
        } else if (data.type === 'PAUSE_MATCH') {
          const roomInfo = findRoomByWs(ws);
          if (roomInfo) {
            const { room } = roomInfo;
            const payload = data.payload;
            if (room.hostWs && room.hostWs.readyState === WebSocket.OPEN) {
              room.hostWs.send(JSON.stringify({ type: 'PAUSE_MATCH', payload }));
            }
            if (room.guestWs && room.guestWs.readyState === WebSocket.OPEN) {
              room.guestWs.send(JSON.stringify({ type: 'PAUSE_MATCH', payload }));
            }
          }
        }
      } catch (e) {
        console.error('WS Error:', e);
      }
    });

    ws.on('close', () => {
      const index = waitingPlayers.indexOf(ws);
      if (index !== -1) {
        waitingPlayers.splice(index, 1);
      }
      const roomInfo = findRoomByWs(ws);
      if (roomInfo) {
        const { room, role: closedRole } = roomInfo;
        if (closedRole === 'player1') {
          room.hostWs = null;
          if (room.guestWs && room.guestWs.readyState === WebSocket.OPEN) {
            room.guestWs.send(JSON.stringify({ type: 'PEER_DISCONNECTED', message: 'Host disconnected' }));
          }
        } else if (closedRole === 'player2') {
          room.guestWs = null;
          if (room.hostWs && room.hostWs.readyState === WebSocket.OPEN) {
            room.hostWs.send(JSON.stringify({ type: 'PEER_DISCONNECTED', message: 'Guest disconnected' }));
          }
        }
        if (!room.hostWs && !room.guestWs) {
          rooms.delete(room.code);
        }
      }
    });
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
