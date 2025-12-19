
export type DiskSize = number;
export type TowerState = DiskSize[][];

export interface Move {
  from: number;
  to: number;
}

export interface GameStatus {
  moves: number;
  isSolved: boolean;
  message: string;
}
