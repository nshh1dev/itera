import { ShellFrame } from "@/components/shell-frame";

export default function BrowserLayout({ children }: { children: React.ReactNode }) {
  return <ShellFrame user={null} local>{children}</ShellFrame>;
}
