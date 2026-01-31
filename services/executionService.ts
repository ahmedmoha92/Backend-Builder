import { ApiFunction, ExecutionResult } from '../types';
import { validateToken } from './tokenService';

// Simple in-memory rate limiter for simulation
const requestHistory: Record<string, number[]> = {};

export const executeApiFunction = async (
  func: ApiFunction,
  args: Record<string, any>,
  apiKey?: string
): Promise<ExecutionResult> => {
  const startTime = performance.now();

  // 1. Token Validation (if tokenisation is essentially required by the user's design)
  // For simulation, we'll check the token if one is provided
  if (apiKey && !validateToken(apiKey)) {
    return {
      success: false,
      error: "Invalid API Key. Access Denied.",
      executionTime: 0
    };
  }

  // 2. Simulated Rate Limiting
  if (func.rateLimit?.enabled) {
    const now = Date.now();
    const minuteAgo = now - 60000;

    if (!requestHistory[func.id]) requestHistory[func.id] = [];

    // Clean old requests
    requestHistory[func.id] = requestHistory[func.id].filter(t => t > minuteAgo);

    if (requestHistory[func.id].length >= func.rateLimit.requestsPerMinute) {
      return {
        success: false,
        error: `Rate Limit Exceeded: ${func.rateLimit.requestsPerMinute} RPM limit reached.`,
        executionTime: 0
      };
    }

    requestHistory[func.id].push(now);
  }

  try {
    // Check if function is Python - cannot execute in browser
    if (func.language === 'python') {
      const endTime = performance.now();
      return {
        success: false,
        error: "Python code cannot be executed in the browser. Please download and run the project locally or deploy it to a server.",
        executionTime: endTime - startTime
      };
    }

    // 3. Prepare argument values
    const paramNames = func.parameters.map(p => p.name);
    const paramValues = paramNames.map(name => {
      const val = args[name];
      if (typeof val === 'string') {
        const paramDef = func.parameters.find(p => p.name === name);
        if (paramDef && (paramDef.type === 'object' || paramDef.type === 'array')) {
          try {
            return JSON.parse(val);
          } catch (e) {
            return val;
          }
        }
      }
      return val;
    });

    // 4. Create and Execute (JavaScript only)
    const dynamicFunction = new Function(...paramNames, func.generatedCode);
    const result = dynamicFunction(...paramValues);
    const finalResult = result instanceof Promise ? await result : result;

    const endTime = performance.now();

    return {
      success: true,
      data: finalResult,
      executionTime: endTime - startTime
    };

  } catch (error: any) {
    const endTime = performance.now();
    return {
      success: false,
      error: error.message || "Unknown execution error",
      executionTime: endTime - startTime
    };
  }
};
