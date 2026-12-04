import { Textarea } from "@headlessui/react";
import Heading from "../components/Heading";
import { Editor } from "@monaco-editor/react";
import { Card } from "../components/Card";
import { useEffect, useMemo, useState } from "react";
import { debounce } from "lodash";
import { registerMonacoTransformTypes } from "../helpers/monacoTransformTypes";
import { Pill } from "../components/Pill";
import "../assets/css/SlideContent.css";
import ReactJson from "@microlink/react-json-view";
import { useSlide } from "../hooks/useSlide";

export const SlideContent = () => {
  const {
    currentSlideConfiguration,
    code,
    result,
    isValid,
    error,
    isExecuting,
    updateCode,
    updateDescription,
    selectedSlideId,
  } = useSlide();
  const [editorCode, setEditorCode] = useState(code);
  const debouncedUpdateCode = useMemo(
    () => debounce(updateCode, 500),
    [updateCode],
  );

  useEffect(() => {
    setEditorCode(code);
  }, [selectedSlideId, code]);

  useEffect(() => () => debouncedUpdateCode.cancel(), [debouncedUpdateCode]);

  const columnsToShowcase = useMemo(() => {
    if (!Array.isArray(result)) {
      return;
    }

    if (!result?.[0]) {
      return;
    }

    const columns = Object.keys(result[0]);

    return columns.map((columnName) => {
      return (
        <Pill key={columnName} className="py-0">
          {columnName}
        </Pill>
      );
    });
  }, [result]);

  if (!currentSlideConfiguration) {
    return null;
  }

  return (
    <Card className="slideContent flex h-full flex-col">
      <Heading className="header" variant="4XL">
        {currentSlideConfiguration.title}
      </Heading>
      <div className="description flex flex-col gap-1">
        <Heading variant="XL">Description</Heading>
        <Textarea
          className="outline-tertiary-highlight border-primary-surface-highlight bg-secondary-surface text-primary-text outline-primary-surface-highlight w-full rounded-lg p-2 outline-1"
          value={currentSlideConfiguration.description}
          onChange={(event) => updateDescription(event.target.value)}
        />
      </div>
      <div className="input flex min-h-0 w-full flex-col">
        <Heading variant="L">Input</Heading>
        <Editor
          theme="vs-dark"
          className="outline-tertiary-highlight bg-primary-surface absolute h-full rounded-l"
          options={{
            minimap: { enabled: false },
            automaticLayout: true,
            fontSize: 13,
          }}
          value={editorCode}
          defaultLanguage="javascript"
          beforeMount={(monaco) => {
            registerMonacoTransformTypes(monaco);
          }}
          onChange={(value) => {
            const nextCode = value ?? "";
            setEditorCode(nextCode);
            debouncedUpdateCode(nextCode);
          }}
        />
      </div>
      <div className="result flex w-full flex-col overflow-auto">
        <Heading variant="L">
          Result{isExecuting ? " (running...)" : ""}
          {isValid === false ? " (invalid code)" : ""}
        </Heading>
        {error && <p role="alert">{error}</p>}
        <div className="max-h-full overflow-y-scroll rounded-lg">
          <ReactJson
            quotesOnKeys={false}
            indentWidth={2}
            src={(result ?? {}) as object}
            theme={"eighties"}
            name={false}
            collapsed={2}
            displayArrayKey={false}
            style={{
              backgroundColor: "var(--color-primary-surface)",
            }}
          />
        </div>
      </div>
      <div className="columns flow-row flex gap-2">
        <Heading className="min-w-fit" variant="XL">
          Columns to showcase:
        </Heading>
        <div className="flex flex-row gap-2 overflow-scroll">
          {columnsToShowcase}
        </div>
      </div>
    </Card>
  );
};
