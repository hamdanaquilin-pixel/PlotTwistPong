export interface MultiplayerMessage {
  type:
    | 'HOST_ROOM'
    | 'JOIN_ROOM'
    | 'ROOM_CREATED'
    | 'ROOM_JOINED'
    | 'GUEST_JOINED'
    | 'ERROR'
    | 'PADDLE_MOVE'
    | 'GAME_STATE_UPDATE'
    | 'TRIGGER_TWIST'
    | 'PAUSE_MATCH'
    | 'PEER_DISCONNECTED';
  code?: string;
  role?: 'player1' | 'player2';
  message?: string;
  payload?: any;
}

export class MultiplayerManager {
  private ws: WebSocket | null = null;
  private roomCode: string | null = null;
  private role: 'player1' | 'player2' | null = null;
  private messageCallbacks = new Map<string, (msg: MultiplayerMessage) => void>();
  private disconnectCallbacks = new Map<string, (msg: string) => void>();

  public connect(): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        resolve(true);
        return;
      }

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/ws/multiplayer`;

      try {
        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log('Connected to Multiplayer WebSocket');
          resolve(true);
        };

        this.ws.onerror = (err) => {
          console.error('WebSocket connection error:', err);
          resolve(false);
        };

        this.ws.onmessage = (event) => {
          try {
            const msg: MultiplayerMessage = JSON.parse(event.data);
            if (msg.type === 'ROOM_CREATED') {
              this.roomCode = msg.code || null;
              this.role = 'player1';
              
              if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.game && this.roomCode) {
                try {
                  // First, the player joins/registers the room ID
                  window.CrazyGames.SDK.game.updateRoom({ roomId: this.roomCode });
                  // Then, the room is opened so the player can invite others or be joined
                  window.CrazyGames.SDK.game.updateRoom({
                    isJoinable: true,
                    inviteParams: { roomCode: this.roomCode }
                  });
                } catch (e) {
                  console.error('Failed to update CrazyGames room state on creation:', e);
                }
              }
            } else if (msg.type === 'ROOM_JOINED') {
              this.roomCode = msg.code || null;
              this.role = 'player2';
              
              if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.game && this.roomCode) {
                try {
                  // The player joins the room
                  window.CrazyGames.SDK.game.updateRoom({ roomId: this.roomCode });
                  // The room is now full and no more players can join
                  window.CrazyGames.SDK.game.updateRoom({ isJoinable: false });
                } catch (e) {
                  console.error('Failed to update CrazyGames room state on join:', e);
                }
              }
            } else if (msg.type === 'PEER_DISCONNECTED') {
              this.disconnectCallbacks.forEach((cb) => {
                try {
                  cb(msg.message || 'Opponent left the room.');
                } catch (e) {
                  console.error('Error in disconnect callback:', e);
                }
              });
            } else if (msg.type === 'GUEST_JOINED') {
               // When guest joins the host's room, the room is no longer joinable
               if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.game && this.roomCode) {
                try {
                  window.CrazyGames.SDK.game.updateRoom({ isJoinable: false });
                } catch (e) {
                  console.error('Failed to update CrazyGames room state on guest join:', e);
                }
              }
            }

            this.messageCallbacks.forEach((cb) => {
              try {
                cb(msg);
              } catch (e) {
                console.error('Error in message callback:', e);
              }
            });
          } catch (e) {
            console.error('Error parsing WS message:', e);
          }
        };

        this.ws.onclose = () => {
          console.log('Multiplayer WS disconnected');
        };
      } catch (err) {
        console.error('Failed to instantiate WebSocket:', err);
        resolve(false);
      }
    });
  }

  public addOnMessage(id: string, cb: (msg: MultiplayerMessage) => void) {
    this.messageCallbacks.set(id, cb);
  }

  public removeOnMessage(id: string) {
    this.messageCallbacks.delete(id);
  }

  public addOnDisconnect(id: string, cb: (msg: string) => void) {
    this.disconnectCallbacks.set(id, cb);
  }

  public removeOnDisconnect(id: string) {
    this.disconnectCallbacks.delete(id);
  }

  public setOnMessage(cb: (msg: MultiplayerMessage) => void) {
    this.addOnMessage('default', cb);
  }

  public setOnDisconnect(cb: (msg: string) => void) {
    this.addOnDisconnect('default', cb);
  }

  public hostRoom() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'HOST_ROOM' }));
    }
  }

  public joinRoom(code: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'JOIN_ROOM', code }));
    }
  }

  public startMatchmaking() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'MATCHMAKE' }));
    }
  }

  public cancelMatchmaking() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'CANCEL_MATCHMAKE' }));
    }
  }

  public sendPaddleMove(y: number) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'PADDLE_MOVE', payload: { y } }));
    }
  }

  public sendGameState(payload: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'GAME_STATE_UPDATE', payload }));
    }
  }

  public triggerTwist(twistId: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'TRIGGER_TWIST', payload: { twistId } }));
    }
  }

  public pauseMatch(isPaused: boolean) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'PAUSE_MATCH', payload: { isPaused } }));
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.roomCode = null;
    this.role = null;
    
    if ((window as any).CrazyGamesSDKInitialized && window.CrazyGames?.SDK?.game) {
      window.CrazyGames.SDK.game.leftRoom();
    }
  }

  public getRoomCode() {
    return this.roomCode;
  }

  public getRole() {
    return this.role;
  }
}

export const mpManager = new MultiplayerManager();
