/**
 * @file terminal.ts
 * @description Interactive terminal shell logic
 */

export function initTerminal() {
  const input = document.getElementById('term-input') as HTMLInputElement;
  const output = document.getElementById('term-output') as HTMLElement;

  if (!input || !output) return;

  function appendLine(text: string, isPrompt: boolean = false) {
    const div = document.createElement('div');
    div.className = 'term-line';
    if (isPrompt) {
      div.innerHTML = `<span class="term-prompt">sanidhya@core:~$</span> ${text}`;
    } else {
      div.innerHTML = text;
    }
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const cmd = input.value.trim().toLowerCase();
      if (!cmd) return;

      appendLine(cmd, true);
      input.value = '';

      switch (cmd) {
        case 'help':
          appendLine('Available commands:');
          appendLine('  <span class="term-prompt">whoami</span>    - Brief intro & philosophy');
          appendLine('  <span class="term-prompt">skills</span>    - Technical stack & competencies');
          appendLine('  <span class="term-prompt">projects</span>  - Highlights of ML projects');
          appendLine('  <span class="term-prompt">contact</span>   - Get in touch directly');
          appendLine('  <span class="term-prompt">clear</span>     - Clear shell history');
          break;

        case 'whoami':
          appendLine('SANIDHYA VIJAY — Machine Learning & AI Specialist.');
          appendLine('Engineering high-performance neural operators, computer vision pipelines, and agentic AI models.');
          break;

        case 'skills':
          appendLine('[+] ML Frameworks : PyTorch, JAX, CUDA, TensorFlow, TensorRT');
          appendLine('[+] Vision & 3D   : 3D Gaussian Splatting, NeRFs, OpenCV, WebGPU');
          appendLine('[+] LLMs & Agents : LangChain, LlamaIndex, vLLM, Agentic RAG');
          appendLine('[+] Languages     : Python, C++, TypeScript, Rust, SQL');
          break;

        case 'projects':
          appendLine('1. PhysiNet-Sim       : Physics-Informed FNO (450x faster fluid prediction)');
          appendLine('2. GaussianVision-3D  : 60fps 3D Scene Reconstruction');
          appendLine('3. Synapse-Agent      : Agentic LLM Memory Graph Platform');
          break;

        case 'contact':
          appendLine('Email: <a href="mailto:sanidhya.vijay@example.com" style="color:#00f0ff;">sanidhya.vijay@example.com</a>');
          appendLine('GitHub: <a href="https://github.com/Sanidhyavijay24" target="_blank" style="color:#00f0ff;">github.com/Sanidhyavijay24</a>');
          break;

        case 'clear':
          output.innerHTML = '';
          break;

        default:
          appendLine(`Command not found: ${cmd}. Type <span class="term-prompt">'help'</span> for list of commands.`);
          break;
      }
    }
  });
}
