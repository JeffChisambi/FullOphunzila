import { useState, type ReactNode } from "react";
import { Outlet } from "react-router-dom";
import AppLayout from "./AppLayout";

export interface DashboardLayoutContext {
  setTitle: (title: ReactNode) => void;
  setSubtitle: (subtitle: string) => void;
  setOnSearch: (handler: ((q: string) => void) | undefined) => void;
  setHeaderRight: (node: ReactNode) => void;
  setNoPadding: (v: boolean) => void;
}

export default function DashboardLayoutWrapper() {
  const [title,       setTitle]       = useState<ReactNode>("Dashboard");
  const [subtitle,    setSubtitle]    = useState<string>("");
  const [onSearch,    setOnSearch]    = useState<((q: string) => void) | undefined>(undefined);
  const [headerRight, setHeaderRight] = useState<ReactNode>(undefined);
  const [noPadding,   setNoPadding]   = useState<boolean>(false);

  return (
    <AppLayout
      title={title}
      subtitle={subtitle}
      onSearch={onSearch}
      headerRight={headerRight}
      noPadding={noPadding}
    >
      <Outlet context={{
        setTitle, setSubtitle, setOnSearch, setHeaderRight, setNoPadding,
      } satisfies DashboardLayoutContext} />
    </AppLayout>
  );
}
