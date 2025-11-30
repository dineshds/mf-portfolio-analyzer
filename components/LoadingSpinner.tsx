import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({ message = "Loading..." }: LoadingSpinnerProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
          <p className="text-gray-600">{message}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function LoadingCard({ message = "Loading..." }: LoadingSpinnerProps) {
  return (
    <Card>
      <CardContent className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600 mb-2" />
          <p className="text-sm text-gray-600">{message}</p>
        </div>
      </CardContent>
    </Card>
  );
}

