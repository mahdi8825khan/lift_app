import React, { useState } from 'react';
import { MadeWithDyad } from '@/components/made-with-dyad';
import { useUser } from '@/hooks/use-user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import EditProfileForm from '@/components/EditProfileForm';
import CreateProfileForm from '@/components/CreateProfileForm'; // New import
import { useSupabase } from '@/components/SessionContextProvider';
import { showError, showSuccess } from '@/utils/toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Post } from '@/types/supabase';
import PostCard from '@/components/PostCard';
import { Trash2, Edit } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const Profile = () => {
  const { session, userProfile, isLoading, refetchProfile } = useUser();
  const { supabase } = useSupabase();
  const queryClient = useQueryClient();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isCreateProfileOpen, setIsCreateProfileOpen] = useState(false); // New state for create profile dialog

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showError(`Error signing out: ${error.message}`);
    } else {
      showSuccess('Signed out successfully!');
    }
  };

  const { data: userPosts, isLoading: postsLoading, error: postsError, refetch: refetchUserPosts } = useQuery<Post[]>({
    queryKey: ['userPosts', userProfile?.id],
    queryFn: async () => {
      if (!userProfile?.id) return [];
      const { data, error } = await supabase
        .from('posts')
        .select('*, users(username, avatar_url)')
        .eq('user_id', userProfile.id)
        .order('created_at', { ascending: false });
      if (error) {
        throw error;
      }
      return data as (Post & { users?: { username: string | null; avatar_url: string | null } })[];
    },
    enabled: !!userProfile?.id,
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from('posts').delete().eq('id', postId);
      if (error) throw error;
    },
    onSuccess: () => {
      showSuccess('Post deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['userPosts', userProfile?.id] });
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // Invalidate main feed too
    },
    onError: (error) => {
      showError(`Failed to delete post: ${error.message}`);
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 text-center text-gray-600 dark:text-gray-300">
        Loading profile...
      </div>
    );
  }

  // If user is logged in but profile is not found, prompt to create one
  if (!userProfile && session?.user) {
    return (
      <div className="container mx-auto py-8 text-center flex flex-col items-center justify-center min-h-[calc(100vh-100px)]">
        <h1 className="text-4xl font-bold mb-4 text-heading-color dark:text-heading-color">Welcome!</h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          It looks like you don't have a profile yet. Let's create one!
        </p>
        <Dialog open={isCreateProfileOpen} onOpenChange={setIsCreateProfileOpen}>
          <DialogTrigger asChild>
            <Button>Create My Profile</Button>
          </DialogTrigger>
          <CreateProfileForm
            onProfileCreated={() => {
              refetchProfile(); // Refetch profile after creation
              setIsCreateProfileOpen(false);
            }}
            onClose={() => setIsCreateProfileOpen(false)}
          />
        </Dialog>
        <div className="mt-8">
          <Button variant="destructive" onClick={handleSignOut}>Sign Out</Button>
        </div>
        <MadeWithDyad />
      </div>
    );
  }

  // If not loading and no session/userProfile (meaning not logged in), this case should be handled by SessionContextProvider redirecting to /login
  if (!userProfile && !session?.user) {
    return null;
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-center mb-8 text-heading-color dark:text-heading-color">Your Profile</h1>
      <p className="text-center text-lg text-gray-600 dark:text-gray-300 mb-12">
        Manage your profile and view your posts here.
      </p>

      <Card className="mb-8">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={userProfile.avatar_url || '/placeholder.svg'} alt={userProfile.username || 'User'} />
              <AvatarFallback>{userProfile.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{userProfile.username || 'Anonymous'}</CardTitle>
              <p className="text-gray-600 dark:text-gray-300">{userProfile.email}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">Role: {userProfile.role}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-2" /> Edit Profile
                </Button>
              </DialogTrigger>
              <EditProfileForm
                userProfile={userProfile}
                onProfileUpdated={refetchProfile}
                onClose={() => setIsEditProfileOpen(false)}
              />
            </Dialog>
            <Button variant="destructive" size="sm" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-200">
            First Name: {userProfile.first_name || 'N/A'}
          </p>
          <p className="text-gray-700 dark:text-gray-200">
            Last Name: {userProfile.last_name || 'N/A'}
          </p>
        </CardContent>
      </Card>

      <h2 className="text-3xl font-bold text-center mb-6 text-heading-color dark:text-heading-color">Your Posts</h2>
      {postsLoading ? (
        <div className="text-center text-gray-600 dark:text-gray-300">Loading your posts...</div>
      ) : postsError ? (
        <div className="text-center text-red-500">Failed to load your posts.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {userPosts?.map((post) => (
            <div key={post.id} className="relative">
              <PostCard post={post} />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8"
                    disabled={deletePostMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete your post.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deletePostMutation.mutate(post.id)}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
          {userPosts?.length === 0 && (
            <p className="col-span-full text-center text-gray-600 dark:text-gray-300">You haven't made any posts yet.</p>
          )}
        </div>
      )}

      <MadeWithDyad />
    </div>
  );
};

export default Profile;