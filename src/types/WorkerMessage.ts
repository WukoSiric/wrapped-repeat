import type { GlobalVariableBuilderResult } from "../helpers/GlobalVariableBuilder";
import type { StreamingHistory } from "./StreamingHistory";

export type ResultRequest = {
  requestId: number;
  code: string;
  globalVariables: GlobalVariableBuilderResult;
  streamingHistory: StreamingHistory[];
};

export type ResultResponse = {
  requestId: number;
  result?: unknown;
  isValid: boolean;
  error?: string;
};

export type StreamingHistoryRequest = MessageEvent<{ files: File[] }>;

export type StreamingHistoryResponse = {
  streamingHistory: StreamingHistory[];
  years: number[];
  globalVariables: GlobalVariableBuilderResult;
};
