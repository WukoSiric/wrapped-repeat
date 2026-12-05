import {
  createContext,
  useCallback,
  useContext,
  useState,
  type PropsWithChildren,
} from "react";
import cloneDeep from "lodash/cloneDeep";
import set from "lodash/set";

import type { PresentationConfiguration } from "../types/PresentationConfiguration";

type PresentationConfigurationContextValue = {
  presentationConfiguration: PresentationConfiguration;
  patchConfiguration: (path: string, value: unknown) => void;
  exportPresentation: () => void;
  importPresentation: (file: File) => Promise<void>;
};

const PresentationConfigurationContext = createContext<
  PresentationConfigurationContextValue | undefined
>(undefined);

export const PresentationConfigurationProvider = ({
  children,
  initialConfiguration,
}: PropsWithChildren<{
  initialConfiguration: PresentationConfiguration;
}>) => {
  const [presentationConfiguration, setPresentationConfiguration] =
    useState(initialConfiguration);

  const patchConfiguration = useCallback((path: string, value: unknown) => {
    setPresentationConfiguration((currentConfiguration) => {
      const nextConfiguration = cloneDeep(currentConfiguration);
      set(nextConfiguration, path, value);
      return nextConfiguration;
    });
  }, []);

  const exportPresentation = useCallback(() => {
    const json = JSON.stringify(presentationConfiguration, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "presentation.json";
    link.click();
    URL.revokeObjectURL(url);
  }, [presentationConfiguration]);

  const importPresentation = useCallback(async (file: File) => {
    const importedConfiguration = JSON.parse(
      await file.text(),
    ) as PresentationConfiguration;
    setPresentationConfiguration(importedConfiguration);
  }, []);

  return (
    <PresentationConfigurationContext.Provider
      value={{
        presentationConfiguration,
        patchConfiguration,
        exportPresentation,
        importPresentation,
      }}
    >
      {children}
    </PresentationConfigurationContext.Provider>
  );
};

export const usePresentationConfiguration = () => {
  const context = useContext(PresentationConfigurationContext);

  if (!context) {
    throw new Error(
      "usePresentationConfiguration must be used within a PresentationConfigurationProvider",
    );
  }

  return context;
};
