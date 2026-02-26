"use client";

import { useRef, useEffect, useCallback } from "react";
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { oneDark } from "@codemirror/theme-one-dark";
import { ViewUpdate } from "@codemirror/view";

const languageExtensions: Record<string, () => ReturnType<typeof javascript>> = {
    javascript: () => javascript(),
    typescript: () => javascript({ typescript: true }),
    python: () => python(),
    java: () => java(),
};

interface CodeEditorProps {
    value: string;
    onChange: (value: string) => void;
    language: string;
    readOnly?: boolean;
}

export default function CodeEditor({ value, onChange, language, readOnly = false }: CodeEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);

    const handleChange = useCallback(
        (update: ViewUpdate) => {
            if (update.docChanged) {
                onChange(update.state.doc.toString());
            }
        },
        [onChange]
    );

    useEffect(() => {
        if (!editorRef.current) return;

        const langExt = languageExtensions[language] || languageExtensions.javascript;

        const state = EditorState.create({
            doc: value,
            extensions: [
                basicSetup,
                langExt(),
                oneDark,
                EditorView.updateListener.of(handleChange),
                EditorView.theme({
                    "&": {
                        backgroundColor: "transparent",
                        fontSize: "14px",
                        height: "100%",
                    },
                    ".cm-gutters": {
                        backgroundColor: "rgba(255,255,255,0.02)",
                        borderRight: "1px solid rgba(255,255,255,0.05)",
                        color: "rgba(255,255,255,0.2)",
                    },
                    ".cm-activeLineGutter": {
                        backgroundColor: "rgba(0,245,255,0.05)",
                    },
                    ".cm-activeLine": {
                        backgroundColor: "rgba(255,255,255,0.02)",
                    },
                    ".cm-cursor": {
                        borderLeftColor: "#00F5FF",
                    },
                    ".cm-selectionBackground": {
                        backgroundColor: "rgba(0,245,255,0.15) !important",
                    },
                    "&.cm-focused .cm-selectionBackground": {
                        backgroundColor: "rgba(0,245,255,0.2) !important",
                    },
                    ".cm-scroller": {
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    },
                }),
                EditorState.readOnly.of(readOnly),
            ],
        });

        const view = new EditorView({
            state,
            parent: editorRef.current,
        });

        viewRef.current = view;

        return () => {
            view.destroy();
        };
        // We intentionally only recreate the editor when language changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [language, readOnly]);

    return (
        <div
            ref={editorRef}
            className="h-full w-full overflow-auto [&_.cm-editor]:h-full [&_.cm-scroller]:!overflow-auto"
        />
    );
}
