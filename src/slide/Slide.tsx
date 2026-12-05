import React from "react";

import { Icon } from "../components/Icon";
import Heading from "../components/Heading";
import { Pill } from "../components/Pill";
import { twMerge } from "tailwind-merge";

interface SlideProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  slideType: "award" | "transition";
  active?: boolean;
  onClick?: () => void;
}

export const Slide = ({
  title,
  description,
  slideType,
  active,
  onClick,
}: SlideProps) => {
  return (
    <div
      className={twMerge(
        "bg-primary-surface hover:bg-secondary-surface border-secondary-surface text-primary-text flex w-full cursor-pointer flex-row items-center justify-between rounded-lg border px-4 py-2 select-none",
        active && "bg-secondary-surface border-secondary-accent",
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <Heading className="flex-1">{title}</Heading>
        <div className="flex flex-row items-center gap-1">
          {slideType === "award" ? (
            <Pill className="py-0" enabled={true} allowToggle={false}>
              Award
            </Pill>
          ) : (
            <Pill
              className="bg-primary-surface shrink-0 py-0"
              enabled={true}
              allowToggle={false}
            >
              Transition
            </Pill>
          )}
          <p className="min-w-0 flex-1 truncate overflow-hidden">
            {description}
          </p>
        </div>
      </div>
      <Icon name="reorder_horizontal" className="h-6 w-6 shrink-0 p-1" />
    </div>
  );
};
