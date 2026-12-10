/**
 * Daftar konstanta nama event Socket.io untuk mode game realtime (Speed Clash & Rebut Sawah).
 * Harus sinkron dengan docs/EVENTS.md dan frontend smartboard / aplikasi mobile.
 */
const EVENTS = {
    ROOM_JOIN: "room:join",
    ROOM_PLAYER_JOINED: "room:player-joined",
    ROOM_ERROR: "room:error",
    GAME_START: "game:start",
    QUESTION_SHOW: "question:show",
    ANSWER_SUBMIT: "answer:submit",
    ANSWER_COUNT: "answer:count",
    ANSWER_REVEAL: "answer:reveal",
    ANSWER_RESULT: "answer:result",
    LEADERBOARD_UPDATE: "leaderboard:update",
    SAWAH_PICK: "sawah:pick",
    SAWAH_UPDATE: "sawah:update",
    QUESTION_NEXT: "question:next",
    GAME_END: "game:end"
};

module.exports = EVENTS;
