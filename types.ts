
export interface LeaderboardEntry {
  id?: string;
  player_name: string;
  attempts: number;
  duration_seconds: number;
  created_at?: string;
}

export enum GameStatus {
  STARTING = 'STARTING',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED'
}

export interface GuessHistory {
  value: number;
  result: 'up' | 'down' | 'correct';
}
