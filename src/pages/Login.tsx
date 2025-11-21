import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useSupabase } from '@/components/SessionContextProvider';
import { MadeWithDyad } from '@/components/made-with-dyad';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const Login = () => {
  const { supabase } = useSupabase();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
        <img src="/logo.png" alt="LIFT Logo" className="h-20 w-auto mx-auto mb-6" /> {/* Added logo here */}
        <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-6">Welcome to LIFT</h1>
        <Auth
          supabaseClient={supabase}
          providers={[]} // We'll keep it simple with email/password for now
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: 'hsl(var(--primary))',
                  brandAccent: 'hsl(var(--primary-foreground))',
                },
              },
            },
          }}
          theme="light" // Use light theme for Auth UI
          redirectTo={window.location.origin} // Redirect to the current origin after auth
        />
        <div className="mt-6 text-center">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">Join Us as a Volunteer or Therapist</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Join LIFT</DialogTitle>
                <DialogDescription>
                  Interested in becoming a volunteer or therapist for LIFT? Please contact us via email.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 text-center">
                <p className="text-lg font-medium">Email: <a href="mailto:contact@liftapp.com" className="text-blue-600 hover:underline">contact@liftapp.com</a></p>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Login;