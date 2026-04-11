import { drawSquare, drawCircle } from "./canvas";
import { type Program, type Instruction, type Value } from "./parser";

function resolveValue(
  value: Value,
  valueMap: Record<string, number>,
): number | null {
  let resolved;
  try {
    resolved = value.expr.evaluate(valueMap);
  } catch (e) {
    console.error(e);
    return null;
  }
  if (resolved === undefined) {
    return null;
  } else {
    return resolved;
  }
}

function resolveValueOr0(
  value: Value,
  valueMap: Record<string, number>,
): number {
  const resolved = resolveValue(value, valueMap);
  if (resolved == null) {
    return 0;
  } else {
    return resolved;
  }
}

function assignHelper(
  name: string,
  resolved: number,
  valueMap: Record<string, number>,
) {
  valueMap[name] = resolved;
}

function assign(name: string, value: Value, valueMap: Record<string, number>) {
  const resolved = resolveValue(value, valueMap);
  if (resolved !== null) {
    assignHelper(name, resolved, valueMap);
  }
}

function interpretInstructions(
  instructions: Instruction[],
  valueMap: Record<string, number>,
  ctx: CanvasRenderingContext2D,
) {
  for (const instruction of instructions) {
    if (instruction.type === "Square" || instruction.type === "Circle") {
      let drawF = undefined;
      if (instruction.type === "Square") {
        drawF = drawSquare;
      } else {
        drawF = drawCircle;
      }
      const [x, y, size] = [
        resolveValue(instruction.x, valueMap),
        resolveValue(instruction.y, valueMap),
        resolveValue(instruction.size, valueMap),
      ];
      if (x !== null && y !== null && size !== null) {
        drawF(ctx, x, y, size);
      }
    } else if (instruction.type === "Assignment") {
      assign(instruction.name, instruction.value, valueMap);
    } else if (instruction.type === "Loop") {
      for (
        let i = 0;
        i < resolveValueOr0(instruction.value, valueMap);
        i += 1
      ) {
        assignHelper(instruction.name, i, valueMap);
        interpretInstructions(instruction.instructions, valueMap, ctx);
      }
    }
  }
}

export function interpret(
  program: Program,
  ctx: CanvasRenderingContext2D,
  frame: number,
) {
  const valueMap: Record<string, number> = { frame: frame };

  interpretInstructions(program.instructions, valueMap, ctx);
}
