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
  const view = new EditorView({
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
  return view;
}
