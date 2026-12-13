import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

let runtime;
self.onmessage = async ({ data }) => {
  const output = [];
  let outputSize = 0;
  const outputLimit = 20000;
  try {
    runtime ??= loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/" });
    const pyodide = await runtime;
    pyodide.setStdout({ batched: (line) => {
      if (outputSize >= outputLimit) return;
      const remaining = outputLimit - outputSize;
      const chunk = line.slice(0, remaining);
      output.push(chunk);
      outputSize += chunk.length;
      if (line.length > remaining) output.push("Output truncated to keep the editor responsive.");
    } });
    await pyodide.runPythonAsync(data.code);
    self.postMessage({ output: output.join("\n"), ok: true });
  } catch (error) {
    self.postMessage({ output: error instanceof Error ? error.message : String(error), ok: false });
  }
};
