import { EditorState } from "@codemirror/state";
import { interpret } from "./interpreter";
import { parseProgram, type Program } from "./parser";

export class AnimationDisplay {
  private ctx: CanvasRenderingContext2D;
  private program: Program | null = null;
  private requested_animation_id: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
  }

  setEditorState(state: EditorState) {
    this.program = parseProgram(state);
  }

  start() {
    let frame = 0;
    const loop = async (timestamp: number) => {
      if (this.program) {
        frame++;
        this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
        interpret(this.program, this.ctx, frame);
        this.requested_animation_id = requestAnimationFrame(loop);
        const to_wait = 1000 / 60 - timestamp;
        if (to_wait > 0) {
          await new Promise((resolve) => setTimeout(resolve, to_wait));
        }
      }
    };
    this.requested_animation_id = requestAnimationFrame(loop);
  }

  stop() {
    if (this.requested_animation_id)
      cancelAnimationFrame(this.requested_animation_id);
  }
}
