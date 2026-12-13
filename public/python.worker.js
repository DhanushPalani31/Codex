import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

let runtime;
self.onmessage = async ({ data }) => {
  const output = [];
  try {
    runtime ??= loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/" });
    const pyodide = await runtime;
    pyodide.setStdout({ batched: (line) => output.push(line) });
    await pyodide.runPythonAsync(data.code);
    self.postMessage({ output: output.join("\n"), ok: true });
  } catch (error) {
    self.postMessage({ output: error instanceof Error ? error.message : String(error), ok: false });
  }
};
