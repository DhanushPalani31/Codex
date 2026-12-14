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
    if (Array.isArray(data.cases)) {
      const payload = JSON.stringify(data.cases);
      const harness = `import json as __codemotion_json\n__codemotion_cases = __codemotion_json.loads(${JSON.stringify(payload)})\n__codemotion_code = compile(${JSON.stringify(data.code)}, '<learner>', 'exec')\nfor __codemotion_index, __codemotion_case in enumerate(__codemotion_cases, 1):\n    __codemotion_scope = {'data': __codemotion_case['input']}\n    exec(__codemotion_code, __codemotion_scope)\n    if 'result' not in __codemotion_scope:\n        raise AssertionError(f'Test {__codemotion_index}: assign your answer to result for input {__codemotion_case[\"input\"]!r}.')\n    if __codemotion_scope['result'] != __codemotion_case['expected']:\n        raise AssertionError(f'Test {__codemotion_index} failed for input {__codemotion_case[\"input\"]!r}. Expected {__codemotion_case[\"expected\"]!r}, received {__codemotion_scope[\"result\"]!r}.')\nprint(f'Passed {len(__codemotion_cases)} of {len(__codemotion_cases)} tests.')`;
      await pyodide.runPythonAsync(harness);
    } else {
      await pyodide.runPythonAsync(data.code);
    }
    self.postMessage({ output: output.join("\n"), ok: true, passed: Array.isArray(data.cases) ? data.cases.length : undefined, total: Array.isArray(data.cases) ? data.cases.length : undefined });
  } catch (error) {
    self.postMessage({ output: error instanceof Error ? error.message : String(error), ok: false });
  }
};
