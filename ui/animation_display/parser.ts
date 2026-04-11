import { parse, type EvalFunction } from "mathjs";
import { syntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { TreeCursor } from "@lezer/common";

export interface Program {
  type: "Program";
  instructions: Instruction[];
}

export type Instruction = Square | Circle | Assignment | Loop;
export type Value = {
  type: "Value";
  expr: EvalFunction;
};

export interface Loop {
  type: "Loop";
  name: string;
  value: Value;
  instructions: Instruction[];
}

export interface Assignment {
  type: "Assignment";
  name: string;
  value: Value;
}

export interface Square {
  type: "Square";
  x: Value;
  y: Value;
  size: Value;
}

export interface Circle {
  type: "Circle";
  x: Value;
  y: Value;
  size: Value;
}

function cursorText(code: string, cursor: TreeCursor): string {
  return code.slice(cursor.from, cursor.to);
}

function parseValue(code: string, cursor: TreeCursor): Value {
  const expr = cursorText(code, cursor);
  return { type: "Value", expr: parse(expr).compile() };
}

function parseXYSize(
  code: string,
  cursorParent: TreeCursor,
): [Value, Value, Value] {
  const cursor = cursorParent.node.cursor();
  cursor.firstChild();

  const x = parseValue(code, cursor);
  cursor.nextSibling();

  const y = parseValue(code, cursor);
  cursor.nextSibling();

  const size = parseValue(code, cursor);
  cursor.parent();

  return [x, y, size];
}

function hasError(cursor: TreeCursor): boolean {
  const c = cursor.node.cursor();
  let found = false;
  c.iterate((node) => {
    if (node.type.isError) found = true;
  });
  return found;
}

function parseInstructionList(code: string, cursor: TreeCursor): Instruction[] {
  const instructions: Instruction[] = [];

  do {
    if (hasError(cursor)) {
      continue;
    }
    if (cursor.name === "Square" || cursor.name === "Circle") {
      const name = cursor.name;
      const [x, y, size] = parseXYSize(code, cursor);
      instructions.push({ type: name, x: x, y: y, size: size });
    } else if (cursor.name === "Assignment") {
      cursor.firstChild();
      const name = cursorText(code, cursor);
      cursor.nextSibling();
      const value = parseValue(code, cursor);
      cursor.parent();
      instructions.push({
        type: "Assignment",
        name: name,
        value: value,
      });
    } else if (cursor.name === "Loop") {
      cursor.firstChild();
      const name = cursorText(code, cursor);
      cursor.nextSibling();
      const value = parseValue(code, cursor);
      cursor.nextSibling();
      const loop_instructions = parseInstructionList(code, cursor);
      cursor.parent();

      instructions.push({
        type: "Loop",
        name: name,
        value: value,
        instructions: loop_instructions,
      });
    }
  } while (cursor.nextSibling());

  return instructions;
}

export function parseProgram(state: EditorState): Program {
  const tree = syntaxTree(state);
  const code = state.doc.toString();
  const cursor = tree.cursor();

  cursor.next();
  const instructions = parseInstructionList(code, cursor);

  return { type: "Program", instructions: instructions };
}
