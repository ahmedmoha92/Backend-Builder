import { GoogleGenAI, Type } from "@google/genai";
import { ApiFunction, ApiParameter } from '../types';

const getAiClient = () => {
  const userApiKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : null;
  const apiKey = userApiKey || process.env.API_KEY;

  if (!apiKey) {
    throw new Error("API Key is missing. Please set your Gemini API Key in Settings.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateFunctionCode = async (
  name: string,
  description: string,
  parameters: ApiParameter[],
  outputType: string,
  language: 'nodejs' | 'python' = 'nodejs'
): Promise<string> => {
  const ai = getAiClient();

  const paramDesc = parameters
    .map(p => `${p.name} (${p.type}) - ${p.description || 'No description'}`)
    .join(', ');

  const isPython = language === 'python';
  const langName = isPython ? 'Python' : 'JavaScript';
  const langEnv = isPython 
    ? 'standard Python 3.x methods (e.g., math, json, datetime). Do not use external libraries unless necessary.'
    : 'standard JavaScript methods available in a browser environment (e.g., Math, JSON, Date).';

  const prompt = `
    You are an expert ${langName} developer. Write the body of a ${langName} function.

    Function Name: ${name}
    Description of Logic: ${description}
    Input Parameters: ${paramDesc}
    Expected Output Type: ${outputType}
    Target Language: ${langName}

    IMPORTANT: ${isPython ? 'Use proper Python indentation (4 spaces). Each code block after a colon MUST be indented.' : ''}

    Constraints:
    1. WRITE ONLY THE FUNCTION BODY CODE. Do not write the function signature/declaration.
    2. Do not use 'import' or 'require'${isPython ? ' or external packages' : ''}. Use ${langEnv}
    3. Assume input parameters are available as variables with their defined names.
    4. You MUST return a value matching the output type.
    5. Handle potential errors gracefully by ${isPython ? 'raising a ValueError or TypeError' : 'throwing an Error'} with a descriptive message if inputs are invalid.
    ${isPython ? '6. Use proper Python syntax and indentation. All code blocks must be properly indented with 4 spaces.' : ''}

    Example Input:
    Logic: Add two numbers
    Params: a (number), b (number)

    Example Output (${langName}):
    ${isPython
      ? 'if not isinstance(a, (int, float)) or not isinstance(b, (int, float)):\n    raise ValueError("Inputs must be numbers")\nreturn a + b'
      : 'if (typeof a !== \'number\' || typeof b !== \'number\') throw new Error("Inputs must be numbers");\nreturn a + b;'
    }
  `;

  // We use flash for speed in code generation
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      temperature: 0.2,
      maxOutputTokens: 2000,
    }
  });

  let code = response.text || '';

  // 1. Clean up markdown decorators
  if (isPython) {
    code = code.replace(/```python/g, '').replace(/```py/g, '').replace(/```/g, '').trim();
  } else {
    code = code.replace(/```javascript/g, '').replace(/```js/g, '').replace(/```/g, '').trim();
  }

  if (isPython) {
    // 2. Remove potential function signatures for Python (e.g., def name(): ...)
    const pythonSignatureRegex = /^def\s+[^(]*\([^)]*\)\s*:([\s\S]*)$/;
    const match = code.match(pythonSignatureRegex);
    if (match) {
      code = match[1].trim();
      // Remove leading indentation if present
      const lines = code.split('\n');
      if (lines.length > 0 && lines[0].match(/^\s+/)) {
        const indent = lines[0].match(/^(\s+)/)?.[1] || '';
        code = lines.map(line => line.startsWith(indent) ? line.slice(indent.length) : line).join('\n');
      }
    }

    // 3. Fix Python indentation issues - more robust approach
    const lines = code.split('\n');
    const fixedLines: string[] = [];
    let indentLevel = 0;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      const trimmedLine = line.trim();

      // Skip empty lines as-is
      if (!trimmedLine) {
        fixedLines.push(line);
        continue;
      }

      // Handle dedentation for control flow keywords that start new blocks at the same level
      if (trimmedLine.match(/^(elif|else|except|finally)/)) {
        indentLevel = Math.max(0, indentLevel - 1);
      }

      // Check if the previous non-empty line ends with ':' and increase indent
      if (i > 0) {
        // Find the last non-empty line
        let lastNonEmptyIndex = fixedLines.length - 1;
        while (lastNonEmptyIndex >= 0 && !fixedLines[lastNonEmptyIndex].trim()) {
          lastNonEmptyIndex--;
        }

        if (lastNonEmptyIndex >= 0) {
          const lastNonEmptyLine = fixedLines[lastNonEmptyIndex].trim();
          if (lastNonEmptyLine.endsWith(':')) {
            indentLevel++;
          }
        }
      }

      // Apply the correct indentation
      const currentIndent = line.match(/^(\s*)/)?.[1] || '';
      const expectedIndent = '    '.repeat(indentLevel);

      // If the line has different indentation than expected, fix it
      if (currentIndent.length !== expectedIndent.length) {
        line = expectedIndent + trimmedLine;
      }

      fixedLines.push(line);
    }

    code = fixedLines.join('\n');

    // Additional pass: ensure lines after colons are properly indented
    const finalLines = code.split('\n');
    for (let i = 0; i < finalLines.length; i++) {
      const line = finalLines[i];
      if (i > 0 && finalLines[i - 1].trim().endsWith(':') && line.trim() && !line.match(/^\s/)) {
        console.warn(`Python indentation fix: Line ${i + 1} "${line.trim()}" should be indented after "${finalLines[i - 1].trim()}"`);
        finalLines[i] = '    ' + line;
      }
    }
    code = finalLines.join('\n');

    // Debug: Log the final code for Python
    if (isPython) {
      console.log('Final Python code after indentation fixes:', code);
    }
  } else {
    // 2. Remove potential function signatures (e.g., function name() { ... } or () => { ... })
    // This is a bit aggressive but helps when AI provides the full declaration despite instructions
    const signatureRegex = /^(?:async\s+)?(?:function\s*[^(]*\([^)]*\)\s*\{|(?:\([^)]*\)|[a-zA-Z_$][\w$]*)\s*=>\s*\{)([\s\S]*)\}\s*$/;
    const match = code.match(signatureRegex);
    if (match) {
      code = match[1].trim();
    }

    // 3. Robust Fix for "Unexpected token '}'"
    // If the code ends with an extra closing brace that isn't matched, remove it.
    // We count braces to see if they are balanced.
    let balance = 0;
    for (let i = 0; i < code.length; i++) {
      if (code[i] === '{') balance++;
      if (code[i] === '}') balance--;
    }

    // If there's one extra closing brace at the very end, it's a common AI hallucination
    if (balance === -1 && code.endsWith('}')) {
      code = code.slice(0, -1).trim();
    }
  }

  return code;
};

export const generateCrudAssets = async (
  dbType: string,
  tableName: string,
  description: string,
  connectionDetails: string,
  language: 'node' | 'python' = 'node'
): Promise<{ sql: string; microservice: string }> => {
  const ai = getAiClient();

  const prompt = `
    You are an expert Backend Developer and Database Architect.
    
    Task: Generate CRUD assets for a ${dbType} database table named '${tableName}'.
    
    Context:
    - Database Type: ${dbType}
    - Table Name: ${tableName}
    - Description/Requirements: ${description}
    - Connection Details for Code: ${connectionDetails}
    - Target Language: ${language === 'node' ? 'Node.js (Express)' : 'Python (Flask)'}

    Please generate the following 2 assets in a JSON object format:
    1. "sql": The complete CREATE TABLE SQL statement for this table, including appropriate field types and constraints for ${dbType}.
    2. "microservice": A COMPLETE, SINGLE-FILE ${language === 'node' ? 'Node.js/Express.js' : 'Python/Flask'} microservice that implements CRUD operations (GET/POST/PUT/DELETE) for this table. 
       - It MUST use the provided connection details. 
       - It MUST use a standard driver for the database type (e.g., mysql2 for node, psycopg2/pymysql for python).
       - Include all necessary imports.

    Output Format:
    Return ONLY a valid JSON object matching this interface:
    {
      "sql": "string",
      "microservice": "string"
    }
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: 'application/json'
    }
  });

  const text = response.text || '{}';
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse AI response", text);
    throw new Error("Failed to generate valid JSON assets.");
  }
};

