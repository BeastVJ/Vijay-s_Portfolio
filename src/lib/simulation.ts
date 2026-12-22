export const modes = [
  "Token Bucket",
  "Fixed Window",
  "Sliding Window",
  "Sliding Log",
  "Leaky Bucket",
];
export function simulate(
  mode: string,
  rate: number,
  seconds: number,
  capacity: number,
  limit: number,
) {
  let tokens = capacity,
    queue = 0,
    count = 0,
    prior = 0,
    log: number[] = [];
  return Array.from({ length: 60 }, (_, time) => {
    if (time % seconds === 0) {
      prior = count;
      count = 0;
    }
    let accepted = 0,
      state = 0;
    for (let j = 0; j < rate; j++) {
      const now = time + j / rate,
        step = limit / (seconds * rate);
      tokens = Math.min(capacity, tokens + step);
      queue = Math.max(0, queue - step);
      log = log.filter((t) => now - t < seconds);
      switch (mode) {
        case "Token Bucket":
          if (tokens >= 1 - 1e-9) {
            tokens--;
            accepted++;
          }
          state = tokens;
          break;
        case "Fixed Window":
          if (count < limit) {
            count++;
            accepted++;
          }
          state = count;
          break;
        case "Sliding Window": {
          const weight = 1 - (now % seconds) / seconds;
          if (count + prior * weight + 1 <= limit + 1e-9) {
            count++;
            accepted++;
          }
          state = count + prior * weight;
          break;
        }
        case "Sliding Log":
          if (log.length < limit) {
            log.push(now);
            accepted++;
          }
          state = log.length;
          break;
        case "Leaky Bucket":
          if (queue + 1 <= capacity + 1e-9) {
            queue++;
            accepted++;
          }
          state = queue;
      }
    }
    return {
      time: time + 1,
      accepted,
      rejected: rate - accepted,
      state: Math.abs(state).toFixed(1),
    };
  });
}
export type Lesson = {
  teacher: number;
  subject: number;
  room: number;
  slot: number;
};
function cost(a: Lesson, b: Lesson) {
  return Number(
    a.slot === b.slot && (a.teacher === b.teacher || a.room === b.room),
  );
}
export function conflicts(rows: Lesson[]) {
  return rows.reduce(
    (s, a, i) => s + rows.slice(0, i).reduce((n, b) => n + cost(a, b), 0),
    0,
  );
}
export function plan(
  teachers: number,
  subjects: number,
  rooms: number,
  slots: number,
) {
  const rows = Array.from({ length: subjects }, (_, i) => ({
    teacher: i % teachers,
    subject: i,
    room: 0,
    slot: 0,
  }));
  const progress = [conflicts(rows)];
  for (const row of rows) {
    let best = { ...row },
      score = Infinity;
    for (let slot = 0; slot < slots; slot++)
      for (let room = 0; room < rooms; room++) {
        const candidate = { ...row, slot, room };
        const n = rows.reduce(
          (s, b) => s + (b === row ? 0 : cost(candidate, b)),
          0,
        );
        if (n < score) {
          best = candidate;
          score = n;
        }
      }
    Object.assign(row, best);
    progress.push(conflicts(rows));
  }
  return { rows, progress };
}
