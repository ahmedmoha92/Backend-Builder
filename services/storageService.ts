import { ApiFunction } from '../types';

const STORAGE_KEY = 'nexus_api_functions';

export const getFunctions = (): ApiFunction[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load functions", error);
    return [];
  }
};

export const getFunctionById = (id: string): ApiFunction | undefined => {
  const functions = getFunctions();
  return functions.find(f => f.id === id);
};

export const saveFunction = (func: ApiFunction): void => {
  const functions = getFunctions();
  const existingIndex = functions.findIndex(f => f.id === func.id);
  
  if (existingIndex >= 0) {
    functions[existingIndex] = func;
  } else {
    functions.push(func);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(functions));
};

export const deleteFunction = (id: string): void => {
  const functions = getFunctions().filter(f => f.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(functions));
};
