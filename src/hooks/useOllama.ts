import { useCallback, useRef } from 'react';

export interface OllamaMessage {
  role: string;
  content: string;
}

export interface OllamaOptions {
  temperature?: number;
  num_ctx?: number;
  top_p?: number;
  top_k?: number;
  num_predict?: number;
  seed?: number;
}

export interface OllamaModel {
  name: string;
  modified_at?: string;
  size?: number;
  digest?: string;
}

export interface AvailableModel {
  name: string;
  description: string;
  tags?: string[];
}

const OLLAMA_HOST = (import.meta.env.VITE_OLLAMA_HOST as string) || 'http://localhost:11434';

export function useOllama(_apiKey?: string) {
  const abortRef = useRef<AbortController | null>(null);

  const generateResponse = useCallback(async (
    model: string,
    messages: OllamaMessage[],
    onChunk: (chunk: string) => void,
    options?: OllamaOptions
  ): Promise<string> => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        options: options || {},
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Ollama error ${response.status}: ${text || response.statusText}`);
    }

    if (!response.body) {
      throw new Error('No response body from Ollama');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed);
            if (parsed.message?.content) {
              fullResponse += parsed.message.content;
              onChunk(parsed.message.content);
            }
            if (parsed.done) break;
          } catch { /* ignore invalid JSON */ }
        }
      }

      if (buffer.trim()) {
        try {
          const parsed = JSON.parse(buffer.trim());
          if (parsed.message?.content) {
            fullResponse += parsed.message.content;
            onChunk(parsed.message.content);
          }
        } catch { /* ignore */ }
      }
    } finally {
      reader.releaseLock();
      if (abortRef.current === controller) abortRef.current = null;
    }

    return fullResponse;
  }, []);

  const listLocalModels = useCallback(async (): Promise<OllamaModel[]> => {
    try {
      const response = await fetch(`${OLLAMA_HOST}/api/tags`, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) return [];
      const data = await response.json();
      return (data.models || []).map((m: OllamaModel) => m);
    } catch {
      return [];
    }
  }, []);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch(`${OLLAMA_HOST}/api/tags`, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  }, []);

  const cancelGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  // Lista de modelos populares disponibles para descargar
  const listAvailableModels = useCallback(async (): Promise<AvailableModel[]> => {
    // Lista curada de modelos populares que funcionan bien con Ollama
    return [
      { name: 'llama3.2', description: 'Meta Llama 3.2 - Modelo multilingüe versátil' },
      { name: 'llama3.2:1b', description: 'Llama 3.2 1B - Ultra ligero, rápido' },
      { name: 'llama3.2:3b', description: 'Llama 3.2 3B - Balance rendimiento/tamaño' },
      { name: 'llama3.1', description: 'Meta Llama 3.1 - Modelo principal' },
      { name: 'llama3.1:8b', description: 'Llama 3.1 8B - Versión estándar' },
      { name: 'llama3.1:70b', description: 'Llama 3.1 70B - Alta capacidad' },
      { name: 'mistral', description: 'Mistral 7B - Razonamiento y código' },
      { name: 'mistral-nemo', description: 'Mistral Nemo - Multilingüe' },
      { name: 'qwen2.5', description: 'Qwen 2.5 - Excelente en español' },
      { name: 'qwen2.5:7b', description: 'Qwen 2.5 7B - Balance perfecto' },
      { name: 'qwen2.5:14b', description: 'Qwen 2.5 14B - Mayor capacidad' },
      { name: 'phi4', description: 'Microsoft Phi-4 - Razonamiento avanzado' },
      { name: 'phi4-mini', description: 'Phi-4 Mini - Ligero pero capaz' },
      { name: 'deepseek-r1', description: 'DeepSeek R1 - Razonamiento profundo' },
      { name: 'deepseek-r1:7b', description: 'DeepSeek R1 7B - Optimizado' },
      { name: 'deepseek-r1:14b', description: 'DeepSeek R1 14B - Más potente' },
      { name: 'gemma2', description: 'Google Gemma 2 - General purpose' },
      { name: 'gemma2:2b', description: 'Gemma 2 2B - Muy ligero' },
      { name: 'gemma2:9b', description: 'Gemma 2 9B - Balance' },
      { name: 'codellama', description: 'Code Llama - Especializado en código' },
      { name: 'codellama:7b', description: 'Code Llama 7B - Programación' },
      { name: 'codellama:13b', description: 'Code Llama 13B - Mejor código' },
      { name: 'starcoder2', description: 'StarCoder 2 - Autocompletado' },
      { name: 'nomic-embed-text', description: 'Nomic Embed - Embeddings locales' },
      { name: 'mxbai-embed-large', description: 'MXBAI Embed - Embeddings multilingües' },
    ];
  }, []);

  // Descargar un modelo con callback de progreso
  const downloadModel = useCallback(async (
    modelName: string,
    onProgress: (progress: number) => void
  ): Promise<void> => {
    const response = await fetch(`${OLLAMA_HOST}/api/pull`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: modelName, stream: true }),
    });

    if (!response.ok) {
      throw new Error(`Error al descargar ${modelName}: ${response.statusText}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed);
            // Ollama envía progreso en diferentes formatos
            if (parsed.completed && parsed.total) {
              const progress = (parsed.completed / parsed.total) * 100;
              onProgress(Math.min(progress, 100));
            } else if (parsed.status === 'success') {
              onProgress(100);
            }
          } catch { /* ignore invalid JSON */ }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }, []);

  return {
    generateResponse,
    listLocalModels,
    checkConnection,
    cancelGeneration,
    listAvailableModels,
    downloadModel,
  };
}
