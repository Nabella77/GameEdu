import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ambilDetailSesi, PAKAI_DUMMY } from '../services/api';
import {
  connectArenaSocket,
  disconnectArenaSocket,
  SOCKET_EVENTS,
} from '../services/socket';
import { TIM, TIM_KEYS } from '../theme/tokens';

const DEMO_PLAYERS = [
  { id: 'p-1', nama: 'Rara Anggraini', tim: 'A', poin: 0 },
  { id: 'p-2', nama: 'Dimas Saputra', tim: 'B', poin: 0 },
  { id: 'p-3', nama: 'Salsabila Putri', tim: 'C', poin: 0 },
  { id: 'p-4', nama: 'Fajar Ramadhan', tim: 'D', poin: 0 },
  { id: 'p-5', nama: 'Nadia Kusuma', tim: 'A', poin: 0 },
  { id: 'p-6', nama: 'Bagas Pratama', tim: 'B', poin: 0 },
];

const DEMO_ARENA_QUESTIONS = [
  {
    id: 'aq-1',
    nomor: 1,
    teks: 'Suku ke-5 barisan aritmetika 3, 7, 11, 15, ... adalah?',
    bloom: 'C2',
    durasiDetik: 20,
    kunci: 'B',
    pembahasan: 'Beda (b) = 4, maka U5 = 3 + (5 - 1) × 4 = 19.',
    opsi: [
      { huruf: 'A', teks: '17', votes: 2 },
      { huruf: 'B', teks: '19', votes: 18 },
      { huruf: 'C', teks: '21', votes: 3 },
      { huruf: 'D', teks: '23', votes: 1 },
    ],
  },
  {
    id: 'aq-2',
    nomor: 2,
    teks: 'Jumlah 10 suku pertama deret aritmetika 2 + 4 + 6 + ... adalah?',
    bloom: 'C3',
    durasiDetik: 25,
    kunci: 'C',
    pembahasan: 'S10 = (10/2) × (2(2) + 9(2)) = 5 × 22 = 110.',
    opsi: [
      { huruf: 'A', teks: '90', votes: 3 },
      { huruf: 'B', teks: '100', votes: 5 },
      { huruf: 'C', teks: '110', votes: 15 },
      { huruf: 'D', teks: '120', votes: 1 },
    ],
  },
  {
    id: 'aq-3',
    nomor: 3,
    teks: 'Tabungan naik Rp5.000 per minggu dari Rp20.000. Pada minggu keberapa mencapai Rp60.000?',
    bloom: 'C4',
    durasiDetik: 30,
    kunci: 'B',
    pembahasan: '60.000 = 20.000 + (n - 1) × 5.000 → n - 1 = 8 → n = 9.',
    opsi: [
      { huruf: 'A', teks: 'Minggu ke-8', votes: 6 },
      { huruf: 'B', teks: 'Minggu ke-9', votes: 14 },
      { huruf: 'C', teks: 'Minggu ke-10', votes: 3 },
      { huruf: 'D', teks: 'Minggu ke-12', votes: 1 },
    ],
  },
];

function createInitialSawahBoard() {
  const nilaiGrid = [
    [100, 200, 300, 200, 100],
    [200, 300, 300, 300, 200],
    [300, 300, 500, 300, 300],
    [200, 300, 300, 300, 200],
    [100, 200, 300, 200, 100],
  ];
  const plots = [];
  for (let baris = 1; baris <= 5; baris += 1) {
    for (let kolom = 1; kolom <= 5; kolom += 1) {
      plots.push({
        id: `${baris}-${kolom}`,
        baris,
        kolom,
        nilai: nilaiGrid[baris - 1][kolom - 1],
        timPemilik: null,
      });
    }
  }
  return plots;
}

function mapQuestionsToArena(rawQuestions) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    return DEMO_ARENA_QUESTIONS;
  }
  return rawQuestions.map((q, index) => {
    const demoFallback = DEMO_ARENA_QUESTIONS[index % DEMO_ARENA_QUESTIONS.length];
    return {
      id: q.id || `aq-${index + 1}`,
      nomor: index + 1,
      teks: q.teks || q.question || demoFallback.teks,
      bloom: q.bloom || q.level || 'C2',
      durasiDetik: Number(q.durasiDetik || q.duration || 20),
      kunci: q.kunci || demoFallback.kunci,
      pembahasan: q.pembahasan || demoFallback.pembahasan,
      opsi: Array.isArray(q.opsi) && q.opsi.length > 0 ? q.opsi : demoFallback.opsi,
    };
  });
}

export function useArena(sesiId, modeType = 'speed-clash') {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(PAKAI_DUMMY);

  const [phase, setPhase] = useState('lobby'); // 'lobby' | 'question' | 'reveal' | 'ended'
  const [players, setPlayers] = useState(DEMO_PLAYERS);
  const [questions, setQuestions] = useState(DEMO_ARENA_QUESTIONS);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [answerCount, setAnswerCount] = useState({ sudah: 0, total: DEMO_PLAYERS.length });
  const [leaderboard, setLeaderboard] = useState([]);

  // Rebut Sawah 5x5 board state
  const [sawahPlots, setSawahPlots] = useState(createInitialSawahBoard);
  const [timGiliran, setTimGiliran] = useState('A');
  const [selectedPlotId, setSelectedPlotId] = useState(null);

  const socketRef = useRef(null);

  useEffect(() => {
    let active = true;

    ambilDetailSesi(sesiId)
      .then((detail) => {
        if (!active) return;
        setSession(detail);
        const mapped = mapQuestionsToArena(detail?.questions);
        setQuestions(mapped);
        setTimeLeft(mapped[0]?.durasiDetik || 20);
        setLeaderboard(
          DEMO_PLAYERS.map((p) => ({ ...p, poin: 0 })).sort((a, b) => b.poin - a.poin)
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Gagal memuat sesi arena');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sesiId]);

  useEffect(() => {
    if (PAKAI_DUMMY) {
      return undefined;
    }

    const socket = connectArenaSocket();
    socketRef.current = socket;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onPlayerJoined = (payload) => {
      if (!payload?.nama) return;
      setPlayers((prev) => {
        if (prev.some((p) => p.nama === payload.nama)) return prev;
        const next = [
          ...prev,
          { id: `p-${Date.now()}`, nama: payload.nama, tim: payload.tim || 'A', poin: 0 },
        ];
        setAnswerCount((c) => ({ ...c, total: next.length }));
        return next;
      });
    };

    const onQuestionShow = (payload) => {
      setPhase('question');
      setTimeLeft(payload?.durasiDetik || 20);
      setAnswerCount((prev) => ({ ...prev, sudah: 0 }));
    };

    const onAnswerCount = (payload) => {
      if (payload) {
        setAnswerCount({ sudah: payload.sudah ?? 0, total: payload.total ?? players.length });
      }
    };

    const onAnswerReveal = () => {
      setPhase('reveal');
    };

    const onLeaderboardUpdate = (list) => {
      if (Array.isArray(list)) {
        setLeaderboard(list);
      }
    };

    const onSawahUpdate = (payload) => {
      if (payload?.petak) {
        setSawahPlots(payload.petak);
      }
      if (payload?.timGiliran) {
        setTimGiliran(payload.timGiliran);
      }
    };

    const onGameEnd = (payload) => {
      if (Array.isArray(payload?.skorAkhir)) {
        setLeaderboard(payload.skorAkhir);
      }
      setPhase('ended');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on(SOCKET_EVENTS.ROOM_PLAYER_JOINED, onPlayerJoined);
    socket.on(SOCKET_EVENTS.QUESTION_SHOW, onQuestionShow);
    socket.on(SOCKET_EVENTS.ANSWER_COUNT, onAnswerCount);
    socket.on(SOCKET_EVENTS.ANSWER_REVEAL, onAnswerReveal);
    socket.on(SOCKET_EVENTS.LEADERBOARD_UPDATE, onLeaderboardUpdate);
    socket.on(SOCKET_EVENTS.SAWAH_UPDATE, onSawahUpdate);
    socket.on(SOCKET_EVENTS.GAME_END, onGameEnd);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off(SOCKET_EVENTS.ROOM_PLAYER_JOINED, onPlayerJoined);
      socket.off(SOCKET_EVENTS.QUESTION_SHOW, onQuestionShow);
      socket.off(SOCKET_EVENTS.ANSWER_COUNT, onAnswerCount);
      socket.off(SOCKET_EVENTS.ANSWER_REVEAL, onAnswerReveal);
      socket.off(SOCKET_EVENTS.LEADERBOARD_UPDATE, onLeaderboardUpdate);
      socket.off(SOCKET_EVENTS.SAWAH_UPDATE, onSawahUpdate);
      socket.off(SOCKET_EVENTS.GAME_END, onGameEnd);
      disconnectArenaSocket();
    };
  }, [players.length]);

  const currentQuestion = questions[questionIndex] || DEMO_ARENA_QUESTIONS[0];

  // Countdown timer during active question
  useEffect(() => {
    if (phase !== 'question') return undefined;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, questionIndex]);

  // Simulate answer progress in dummy mode during active question
  useEffect(() => {
    if (!PAKAI_DUMMY || phase !== 'question') return undefined;
    const interval = window.setInterval(() => {
      setAnswerCount((prev) => {
        if (prev.sudah >= prev.total) return prev;
        return { ...prev, sudah: prev.sudah + 1 };
      });
    }, 1100);
    return () => window.clearInterval(interval);
  }, [phase, questionIndex]);

  const teamScores = useMemo(() => {
    const totals = { A: 0, B: 0, C: 0, D: 0 };
    if (modeType === 'rebut-sawah') {
      sawahPlots.forEach((plot) => {
        if (plot.timPemilik && plot.timPemilik in totals) {
          totals[plot.timPemilik] += plot.nilai;
        }
      });
      return TIM_KEYS.map((key) => ({
        id: `team-${key}`,
        tim: key,
        nama: `Tim ${TIM[key].nama}`,
        poin: totals[key],
      })).sort((a, b) => b.poin - a.poin);
    }

    const baseList = leaderboard.length > 0 ? leaderboard : players;
    return [...baseList].sort((a, b) => b.poin - a.poin);
  }, [leaderboard, modeType, players, sawahPlots]);

  const startGame = useCallback(() => {
    if (!PAKAI_DUMMY && socketRef.current) {
      socketRef.current.emit(SOCKET_EVENTS.GAME_START, { sesiId: session?.id || sesiId });
    }
    setQuestionIndex(0);
    setTimeLeft(questions[0]?.durasiDetik || 20);
    setAnswerCount({ sudah: 0, total: players.length });
    setPhase('question');
  }, [players.length, questions, sesiId, session?.id]);

  const revealAnswer = useCallback(() => {
    if (!PAKAI_DUMMY && socketRef.current) {
      socketRef.current.emit(SOCKET_EVENTS.ANSWER_REVEAL, { soalId: currentQuestion?.id });
    }
    if (PAKAI_DUMMY) {
      setAnswerCount((prev) => ({ ...prev, sudah: prev.total }));
      setPlayers((prev) => {
        const updated = prev.map((p, idx) => ({
          ...p,
          poin: p.poin + (idx % 3 === 0 ? 120 : 180),
        }));
        setLeaderboard([...updated].sort((a, b) => b.poin - a.poin));
        return updated;
      });
    }
    setPhase('reveal');
  }, [currentQuestion?.id]);

  const pickSawahPlot = useCallback(
    (plotId, winningTeam = timGiliran) => {
      const target = sawahPlots.find((p) => p.id === plotId);
      if (!target) return;
      if (!PAKAI_DUMMY && socketRef.current) {
        socketRef.current.emit(SOCKET_EVENTS.SAWAH_PICK, {
          baris: target.baris,
          kolom: target.kolom,
        });
      }
      setSawahPlots((prev) =>
        prev.map((plot) =>
          plot.id === plotId ? { ...plot, timPemilik: winningTeam } : plot
        )
      );
      setSelectedPlotId(plotId);
      const nextTurnIdx = (TIM_KEYS.indexOf(timGiliran) + 1) % TIM_KEYS.length;
      setTimGiliran(TIM_KEYS[nextTurnIdx]);
    },
    [sawahPlots, timGiliran]
  );

  const nextQuestion = useCallback(() => {
    if (!PAKAI_DUMMY && socketRef.current) {
      socketRef.current.emit(SOCKET_EVENTS.QUESTION_NEXT, {});
    }
    if (questionIndex + 1 >= questions.length) {
      setPhase('ended');
      return;
    }
    const nextIdx = questionIndex + 1;
    setQuestionIndex(nextIdx);
    setTimeLeft(questions[nextIdx]?.durasiDetik || 20);
    setAnswerCount({ sudah: 0, total: players.length });
    setSelectedPlotId(null);
    setPhase('question');
  }, [players.length, questionIndex, questions]);

  const addSimulatedPlayer = useCallback(() => {
    const sampleNames = ['Alya Nabila', 'Bima Pratama', 'Citra Lestari', 'Daffa Kurniawan'];
    const nextIdx = players.length;
    const tim = TIM_KEYS[nextIdx % TIM_KEYS.length];
    const nama = sampleNames[nextIdx % sampleNames.length] || `Siswa ${nextIdx + 1}`;
    setPlayers((prev) => {
      const next = [...prev, { id: `p-${Date.now()}`, nama, tim, poin: 0 }];
      setAnswerCount((c) => ({ ...c, total: next.length }));
      return next;
    });
  }, [players.length]);

  const resetArena = useCallback(() => {
    setPhase('lobby');
    setQuestionIndex(0);
    setTimeLeft(questions[0]?.durasiDetik || 20);
    setAnswerCount({ sudah: 0, total: players.length });
    setSawahPlots(createInitialSawahBoard());
    setTimGiliran('A');
    setSelectedPlotId(null);
    setPlayers((prev) => prev.map((p) => ({ ...p, poin: 0 })));
    setLeaderboard([]);
  }, [players.length, questions]);

  return {
    session,
    loading,
    error,
    connected,
    phase,
    players,
    questions,
    currentQuestion,
    questionIndex,
    timeLeft,
    answerCount,
    leaderboard: teamScores,
    sawahPlots,
    timGiliran,
    selectedPlotId,
    startGame,
    revealAnswer,
    pickSawahPlot,
    nextQuestion,
    addSimulatedPlayer,
    resetArena,
  };
}
