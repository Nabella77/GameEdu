import { io } from 'socket.io-client';
import { getStoredToken } from './api';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const SOCKET_EVENTS = {
  ROOM_JOIN: 'room:join',
  ROOM_PLAYER_JOINED: 'room:player-joined',
  GAME_START: 'game:start',
  QUESTION_SHOW: 'question:show',
  ANSWER_SUBMIT: 'answer:submit',
  ANSWER_COUNT: 'answer:count',
  ANSWER_REVEAL: 'answer:reveal',
  ANSWER_RESULT: 'answer:result',
  LEADERBOARD_UPDATE: 'leaderboard:update',
  SAWAH_PICK: 'sawah:pick',
  SAWAH_UPDATE: 'sawah:update',
  QUESTION_NEXT: 'question:next',
  GAME_END: 'game:end',
};

let socketInstance = null;

export function getArenaSocket() {
  if (!socketInstance) {
    socketInstance = io(BASE, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
      auth: {
        token: getStoredToken(),
      },
    });
  }
  return socketInstance;
}

export function connectArenaSocket(token) {
  const socket = getArenaSocket();
  socket.auth = { token: token || getStoredToken() };
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
}

export function disconnectArenaSocket() {
  if (socketInstance && socketInstance.connected) {
    socketInstance.disconnect();
  }
}
