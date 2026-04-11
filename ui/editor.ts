import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { parser } from "./lang/parser";
import { styleTags, tags } from "@lezer/highlight";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  LRLanguage,
  syntaxHighlighting,
  HighlightStyle,
} from "@codemirror/language";

const myLang = LRLanguage.define({
  parser: parser.configure({
    props: [
      styleTags({
        "sqr crl": tags.keyword,
        number: tags.number,
        Name: tags.variableName,
        "⚠": tags.invalid,
      }),
    ],
  }),
});

const myHighlight = HighlightStyle.define([
  {
    tag: tags.invalid,
    color: "#00dddd !important",
  },
]);

export function createEditor(
  element: HTMLDivElement,
  onStateChange: (state: EditorState) => void,
): EditorView {
  const _ = `for i upto 10
for j upto i
sqr (i * 20) + j * 2 + 100, (j * 20) + i * 2 + 100, (i + j) * 0.5
end
end

for i upto 10
for j upto i
ix = 9 - i
jx = 9 - j
crl (j * 20) + i * 2 + 100, (i * 20) + j * 2 + 100, ix + jx + 1
end
end`;
  const initial_text = `center_x = 450
center_y = 300
points = 720
for i upto (points / 2)
i = i * 2
angle = i / (points / 62.4) + frame / 60
x = cos(angle) * i / 3 + center_x
y = sin(angle) * i / 3 + center_y
crl x, y, i / 80
end

for i upto (points / 2)
i = i * 2 + 1
angle = i / (points / 62.4) + frame / 60
x = cos(angle) * i / 3 + center_x
y = sin(angle) * i / 3 + center_y
sqr x, y, i / 80
end`;
  const view = new EditorView({
    doc: initial_text,
    parent: element,
    extensions: [
      oneDark,
      syntaxHighlighting(myHighlight),
      basicSetup,
      myLang,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) onStateChange(update.state);
      }),
    ],
  });

  onStateChange(view.state);
  return view;
}
