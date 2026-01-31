export type ParamType = 'string' | 'number' | 'boolean' | 'array' | 'object';

export interface ApiParameter {
  id: string;
  name: string;
  type: ParamType;
  required: boolean;
  description?: string;
}

export interface ApiToken {
  id: string;
  name: string;
  key: string;
  createdAt: number;
  lastUsedAt?: number;
}

export interface RateLimitConfig {
  enabled: boolean;
  requestsPerMinute: number;
}

export interface ApiFunction {
  id: string;
  name: string;
  description: string;
  parameters: ApiParameter[];
  outputType: string;
  generatedCode: string; // The function core
  createdAt: number;
  rateLimit?: RateLimitConfig;
  language?: 'nodejs' | 'python'; // Programming language for the function
}

export interface ExecutionResult {
  success: boolean;
  data?: any;
  error?: string;
  executionTime?: number;
}
