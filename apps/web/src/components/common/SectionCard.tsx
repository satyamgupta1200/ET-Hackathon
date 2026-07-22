import { ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface SectionCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  headerSlot?: ReactNode;
}

export function SectionCard({ title, description, children, headerSlot }: SectionCardProps) {
  return (
    <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-lg font-bold text-white">{title}</CardTitle>
          {description && <CardDescription className="text-slate-400 mt-1">{description}</CardDescription>}
        </div>
        {headerSlot && <div>{headerSlot}</div>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
