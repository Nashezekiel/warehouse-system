import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <MainLayout>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-4">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-6xl font-bold text-primary">404</h1>
            <p className="text-2xl font-semibold text-foreground">
              Page not found
            </p>
          </div>
          <p className="text-lg text-muted-foreground max-w-md">
            Sorry, we couldn't find the page you're looking for. This page might have been removed or the path might be incorrect.
          </p>
          <p className="text-sm text-muted-foreground font-mono bg-secondary p-2 rounded">
            {location.pathname}
          </p>
          <div className="pt-4">
            <Link to="/">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Home className="mr-2 h-4 w-4" />
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default NotFound;
