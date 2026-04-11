import { useEffect, useRef } from "react";
import { EditorView } from "codemirror";
import { createEditor } from "./editor";
import { AnimationDisplay } from "./animation_display/animation_display";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView>(null);
  const programNameRef = useRef<HTMLInputElement>(null);

  async function loadProgram(program_name: string) {
    if (viewRef.current) {
      const res = await fetch("/api/load-program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ program_name: program_name }),
      });
      const data = await res.json();

      viewRef.current.dispatch({
        changes: {
          from: 0,
          to: viewRef.current.state.doc.length,
          insert: data.program,
        },
      });
    }
  }

  async function storeProgram(program_name: string) {
    if (viewRef.current) {
      const program = viewRef.current.state.doc.toString();
      await fetch("/api/store-program", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program_name: program_name,
          program_contents: program,
        }),
      });
    }
  }

  useEffect(() => {
    if (canvasRef.current) {
      const animation_display = new AnimationDisplay(canvasRef.current);
      animation_display.start();
      if (!editorRef.current) return;
      viewRef.current = createEditor(editorRef.current, (state) => {
        animation_display.setEditorState(state);
      });

      loadProgram("default");
    }
    return () => viewRef.current?.destroy();
  }, []);

  const store = async () => {
    const name = programNameRef.current?.value;
    if (!name) return;
    await storeProgram(name);
  };

  const load = async () => {
    const name = programNameRef.current?.value;
    if (!name) return;
    await loadProgram(name);
  };

  return (
    <div style={{ display: "flex", gap: "16px" }}>
      <div ref={editorRef} />
      <canvas ref={canvasRef} width={800} height={600} />
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <input
          ref={programNameRef}
          placeholder="program name"
          defaultValue="default"
        />
        <button onClick={store}>Store</button>
        <button onClick={load}>Load</button>
      </div>
    </div>
  );
}
