import { MadeWithDyad } from "@/components/made-with-dyad";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { PlusCircle } from "lucide-react";
import PostForm from "@/components/PostForm";
import PostCard from "@/components/PostCard";
import { useSupabase } from "@/components/SessionContextProvider";
import { useQuery } from "@tanstack/react-query";
import { Post } from "@/types/supabase";
import { showError } from "@/utils/toast";
import { useState } from "react";

const Feed = () => {
  const { supabase } = useSupabase();
  const [isPostFormOpen, setIsPostFormOpen] = useState(false);

  const { data: posts, isLoading, error, refetch } = useQuery<Post[]>({
    queryKey: ['posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*, users(username, avatar_url)')
        .order('created_at', { ascending: false });
      if (error) {
        throw error;
      }
      return data as (Post & { users?: { username: string | null; avatar_url: string | null } })[];
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 text-center text-gray-600 dark:text-gray-300">
        Loading feed...
      </div>
    );
  }

  if (error) {
    showError(`Error loading posts: ${error.message}`);
    return (
      <div className="container mx-auto py-8 text-center text-red-500">
        Failed to load posts.
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-center mb-8 text-heading-color dark:text-heading-color">LIFT Feed</h1>
      <p className="text-center text-lg text-gray-600 dark:text-gray-300 mb-12">
        Welcome to your personalized feed. Share your thoughts and connect with others!
      </p>

      <div className="flex justify-center mb-8">
        <Dialog open={isPostFormOpen} onOpenChange={setIsPostFormOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5" /> Add New Post
            </Button>
          </DialogTrigger>
          <PostForm onPostCreated={refetch} onClose={() => setIsPostFormOpen(false)} />
        </Dialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts?.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {posts?.length === 0 && (
          <p className="col-span-full text-center text-gray-600 dark:text-gray-300">No posts yet. Be the first to share!</p>
        )}
      </div>

      <MadeWithDyad />
    </div>
  );
};

export default Feed;