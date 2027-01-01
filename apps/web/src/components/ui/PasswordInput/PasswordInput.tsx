"use client";

import * as React from "react";
import { EyeIcon as Eye } from "@solar-icons/react/linear/eye";
import { EyeOffIcon as EyeOff } from "@solar-icons/react/linear/eye-off";
import { Input, type InputProps } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export type PasswordInputProps = Omit<InputProps, "type">;

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, disabled, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    const Icon = visible ? EyeOff : Eye;

    return (
      <div className="relative">
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          disabled={disabled}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          // Edge draws its own reveal button, which would sit next to ours.
          className={cn("pr-10 [&::-ms-reveal]:hidden", className)}
          {...props}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          <Icon className="size-5" />
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";
