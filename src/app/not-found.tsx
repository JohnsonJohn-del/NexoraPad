import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HelpCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      <Card className="max-w-md border-slate-800 bg-slate-900/90 text-center">
        <CardHeader className="items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
            <HelpCircle className="h-6 w-6" />
          </div>
          <CardTitle className="mt-4 text-2xl">Page Not Found</CardTitle>
          <CardDescription>
            The page or operational view you are looking for does not exist or has been moved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/">
            <Button variant="primary">Return to NexoraPad Home</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
