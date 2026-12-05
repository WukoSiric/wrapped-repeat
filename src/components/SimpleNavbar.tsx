import { useCallback, useRef, type ChangeEvent } from "react";
import { Button } from "./Button";
import Heading from "./Heading";
import { usePresentationConfiguration } from "../hooks/usePresentationConfiguration";

const SimpleNavbar = () => {
  const { exportPresentation, importPresentation } =
    usePresentationConfiguration();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      const file = input.files?.[0];

      if (!file) {
        return;
      }

      try {
        await importPresentation(file);
      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : "Unable to import presentation.",
        );
      } finally {
        input.value = "";
      }
    },
    [importPresentation],
  );

  return (
    <nav className="navbar bg-primary-surface border-primary-surface-highlight top-0 left-0 z-50 w-full border-b">
      <div className="flex-sp mx-auto flex h-14 items-center justify-between px-6">
        <Heading variant="3XL" className="select-none">
          <div className="flex flex-row items-center">
            <span>Re</span>
            <span className="text-brand">Wrapped</span>
          </div>
        </Heading>
        <div className="flex flex-row gap-2">
          <input
            ref={fileInputRef}
            className="hidden"
            type="file"
            accept=".json,application/json"
            aria-label="Import presentation file"
            onChange={handleImport}
          />
          <Button
            className="bg-gray-500 hover:bg-gray-600"
            leftIcon="upload"
            onClick={() => fileInputRef.current?.click()}
          >
            Import
          </Button>
          <Button
            className="bg-gray-500 hover:bg-gray-600"
            leftIcon="save"
            onClick={exportPresentation}
          >
            Export
          </Button>
          <Button leftIcon="co_present">Present</Button>
        </div>
      </div>
    </nav>
  );
};

export default SimpleNavbar;
