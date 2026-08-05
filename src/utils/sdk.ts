import { soundManager } from './audio';
import { GameSettings } from '../types';

export interface PongGameSDKInterface {
  mute: () => boolean;
  unmute: () => boolean;
  toggleMute: (muted?: boolean) => boolean;
  setVolume: (volume: number) => number;
  getVolume: () => number;
  isMuted: () => boolean;
  isSoundEnabled: () => boolean;
  getState: () => {
    isMuted: boolean;
    soundEnabled: boolean;
    soundVolume: number;
  };
  onMuteChange: (callback: (isMuted: boolean, volume: number) => void) => () => void;
  version: string;
}

declare global {
  interface Window {
    PongGameSDK?: PongGameSDKInterface;
    PongSDK?: PongGameSDKInterface;
    CrazyGames?: any;
  }
}

export function initPongSDK(
  getSettings: () => GameSettings,
  updateSettings: (fn: (prev: GameSettings) => GameSettings) => void
) {
  // Function to broadcast current state via postMessage to parent window / iframe host
  const broadcastAudioState = (isMuted: boolean, volume: number) => {
    const payload = {
      type: 'PONG_SDK_AUDIO_CHANGED',
      event: 'audio_state_change',
      isMuted,
      soundEnabled: !isMuted,
      volume,
      timestamp: Date.now(),
    };

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*');
      }
    } catch {
      // Ignore cross-origin error
    }
  };

  // Create the SDK object
  const sdkInstance: PongGameSDKInterface = {
    version: '1.0.0',

    mute: () => {
      soundManager.setMuted(true);
      updateSettings((s) => ({ ...s, soundEnabled: false }));
      return true;
    },

    unmute: () => {
      soundManager.setMuted(false);
      updateSettings((s) => ({ ...s, soundEnabled: true }));
      return false;
    },

    toggleMute: (muted?: boolean) => {
      const isMuted = soundManager.toggleMute(muted);
      updateSettings((s) => ({ ...s, soundEnabled: !isMuted }));
      return isMuted;
    },

    setVolume: (vol: number) => {
      const newVol = soundManager.setVolume(vol);
      updateSettings((s) => ({ ...s, soundVolume: newVol }));
      return newVol;
    },

    getVolume: () => {
      return soundManager.getVolume();
    },

    isMuted: () => {
      return !soundManager.isSoundEnabled();
    },

    isSoundEnabled: () => {
      return soundManager.isSoundEnabled();
    },

    getState: () => {
      return {
        isMuted: !soundManager.isSoundEnabled(),
        soundEnabled: soundManager.isSoundEnabled(),
        soundVolume: soundManager.getVolume(),
      };
    },

    onMuteChange: (callback) => {
      const handler = (isMuted: boolean, volume: number) => {
        callback(isMuted, volume);
      };
      soundManager.addListener(handler);
      return () => soundManager.removeListener(handler);
    },
  };

  // Expose on global window object
  window.PongGameSDK = sdkInstance;
  window.PongSDK = sdkInstance;

  // Listen to soundManager internal state updates
  soundManager.addListener((isMuted, volume) => {
    broadcastAudioState(isMuted, volume);
  });

  // Handle postMessage events from hosting websites / embedding iframes
  const handleMessage = (event: MessageEvent) => {
    if (!event.data) return;

    let data = event.data;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return;
      }
    }

    const type = (data.type || data.action || '').toUpperCase();

    if (type === 'PONG_SDK_MUTE' || type === 'MUTE' || type === 'PONG_MUTE') {
      sdkInstance.mute();
      respondToSource(event, { type: 'PONG_SDK_RESPONSE', action: 'mute', success: true });
    } else if (type === 'PONG_SDK_UNMUTE' || type === 'UNMUTE' || type === 'PONG_UNMUTE') {
      sdkInstance.unmute();
      respondToSource(event, { type: 'PONG_SDK_RESPONSE', action: 'unmute', success: true });
    } else if (type === 'PONG_SDK_TOGGLE_MUTE' || type === 'TOGGLE_MUTE' || type === 'PONG_TOGGLE_MUTE') {
      const isMuted = sdkInstance.toggleMute(data.muted);
      respondToSource(event, { type: 'PONG_SDK_RESPONSE', action: 'toggleMute', isMuted });
    } else if (type === 'PONG_SDK_SET_VOLUME' || type === 'SET_VOLUME' || type === 'PONG_SET_VOLUME') {
      const vol = typeof data.volume === 'number' ? data.volume : typeof data.value === 'number' ? data.value : 0.8;
      const newVol = sdkInstance.setVolume(vol);
      respondToSource(event, { type: 'PONG_SDK_RESPONSE', action: 'setVolume', volume: newVol });
    } else if (type === 'PONG_SDK_GET_STATE' || type === 'GET_STATE' || type === 'PONG_GET_STATE') {
      respondToSource(event, {
        type: 'PONG_SDK_STATE_RESPONSE',
        state: sdkInstance.getState(),
      });
    }
  };

  const respondToSource = (event: MessageEvent, responseData: object) => {
    try {
      if (event.source && typeof (event.source as Window).postMessage === 'function') {
        (event.source as Window).postMessage(responseData, '*');
      }
    } catch {
      // Ignore
    }
  };

  window.addEventListener('message', handleMessage);

  return () => {
    window.removeEventListener('message', handleMessage);
    delete window.PongGameSDK;
    delete window.PongSDK;
  };
}
