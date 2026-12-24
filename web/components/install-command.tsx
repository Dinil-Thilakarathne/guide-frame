"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { CopyButton } from "@/components/common/copy-button";
import {
  AnimatedDropdown,
  AnimatedDropdownContent,
  AnimatedDropdownItem,
  AnimatedDropdownTrigger,
  AnimatedDropdownTriggerIndicator,
} from "@/components/ui/animated-dropdown/animated-dropdown";

const commands = {
  npm: "npm install @guideframe/react",
  pnpm: "pnpm add @guideframe/react",
  yarn: "yarn add @guideframe/react",
  bun: "bun add @guideframe/react",
};

type PackageManager = keyof typeof commands;

const packageManagers = Object.keys(commands) as PackageManager[];

export default function InstallCommand({ section }: { section: string }) {
  const [manager, setManager] = useState<PackageManager>("npm");
  const command = commands[manager];

  return (
    <div className="border-border flex h-11 w-full min-w-0 items-center rounded-xl border sm:w-fit">
      <AnimatedDropdown modal={false}>
        <AnimatedDropdownTrigger
          aria-label={`Package manager: ${manager}`}
          className="border-border text-foreground-main hover:bg-hover-state h-full w-[4.75rem] shrink-0 justify-between gap-1 rounded-none rounded-l-[11px] border-r bg-transparent px-3 sm:w-24 sm:px-4"
        >
          {manager}
          <AnimatedDropdownTriggerIndicator />
        </AnimatedDropdownTrigger>
        <AnimatedDropdownContent align="start" className="min-w-36">
          {packageManagers.map((name) => (
            <AnimatedDropdownItem key={name} onClick={() => setManager(name)}>
              <span className="flex items-center justify-between gap-3">
                {name}
                {manager === name && (
                  <>
                    <span className="sr-only">selected</span>
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="size-4"
                    />
                  </>
                )}
              </span>
            </AnimatedDropdownItem>
          ))}
        </AnimatedDropdownContent>
      </AnimatedDropdown>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-1 pr-1 pl-3 sm:gap-3 sm:pr-2 sm:pl-4">
        {/* Wide enough for the longest command, so switching doesn't resize the box. */}
        <code className="text-foreground-main truncate font-mono text-xs sm:text-sm sm:min-w-[29ch]">
          {command}
        </code>
        <CopyButton
          content={command}
          className="size-8 shrink-0"
          posthogEventName="landing_install_command_copied"
          posthogProperties={{
            page_name: "guideframe landing page",
            command_name: "install",
            package_manager: manager,
            section,
          }}
        />
      </div>
    </div>
  );
}
