import { ReactNode } from "react";
import MainLayout from "./MainLayout";
import { MessageCircle, ArrowRight } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export default function PlaceholderPage({
  title,
  description,
  icon,
}: PlaceholderPageProps) {
  return (
    <MainLayout>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-4">
        <div className="text-center space-y-6 max-w-md">
          {icon ? (
            <div className="flex justify-center">{icon}</div>
          ) : (
            <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center mx-auto">
              <MessageCircle className="h-6 w-6 text-primary" />
            </div>
          )}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          <div className="pt-4 rounded-lg border-2 border-dashed border-border p-6 bg-secondary/30">
            <p className="text-sm text-muted-foreground">
              This page is being built. Continue chatting with the assistant to generate this feature.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-primary">
            <MessageCircle className="h-4 w-4" />
            Tell me what you want to build here
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
