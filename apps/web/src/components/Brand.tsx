import Image from "next/image";
import logo from "./zittbooks.webp";
import darkLogo from "./zittbooks-dark.webp";

export function Brand({ className }: { className?: string }) {
  return (
    <span className={className}>
      <Image src={logo} alt="Zittbooks" unoptimized className="h-auto w-full dark:hidden" />
      <Image src={darkLogo} alt="Zittbooks" unoptimized className="hidden h-auto w-full dark:block" />
    </span>
  );
}
