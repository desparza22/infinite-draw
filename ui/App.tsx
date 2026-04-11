import { useEffect, useRef } from "react";
import { EditorView } from "codemirror";
import { createEditor } from "./editor";
import { AnimationDisplay } from "./animation_display/animation_display";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView>(null);

  useEffect(() => {
    if (canvasRef.current) {
      const animation_display = new AnimationDisplay(canvasRef.current);
      animation_display.start();
      if (!editorRef.current) return;
      viewRef.current = createEditor(editorRef.current, (state) => {
        animation_display.setEditorState(state);
      });
    }
    return () => viewRef.current?.destroy();
  }, []);

  return (
    <div style={{ display: "flex", gap: "16px" }}>
      <div ref={editorRef} />
      <canvas ref={canvasRef} width={800} height={600} />
    </div>
  );
}
