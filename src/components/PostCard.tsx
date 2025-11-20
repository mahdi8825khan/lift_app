import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Post, UserProfile } from '@/types/supabase';
import { useSupabase } from '@/components/SessionContextProvider';
import { showError } from '@/utils/toast';
import { useQueryClient, useMutation } from '@tanstack/react-query';

interface PostCardProps {
  post: Post & { users?: UserProfile };
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { supabase, session } = useSupabase();
  const queryClient = useQueryClient();
  const currentUserId = session?.user?.id;

  const incrementLikesMutation = useMutation({
    mutationFn: async (postId: string) => {
      const { data, error } = await supabase.rpc('increment_likes', { row_id: postId });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error) => {
      showError(`Failed to like post: ${error.message}`);
    },
  });

  const handleLike = () => {
    if (!currentUserId) {
      showError('You must be logged in to like posts.');
      return;
    }
    incrementLikesMutation.mutate(post.id);
  };

  const userProfile = post.users;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center gap-4 pb-2">
        <Avatar>
          <AvatarImage src={userProfile?.avatar_url || '/placeholder.svg'} alt={userProfile?.username || 'User'} />
          <AvatarFallback>{userProfile?.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <CardTitle className="text-lg">{userProfile?.username || 'Anonymous'}</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {new Date(post.created_at).toLocaleDateString()}
          </p>
        </div>
      </CardHeader>
      <CardContent>
        {post.image_url && (
          <img src={post.image_url} alt="Post image" className="w-full h-64 object-cover rounded-md mb-4" />
        )}
        <p className="text-gray-700 dark:text-gray-200 mb-4">{post.content}</p>
        <div className="flex justify-between items-center mt-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleLike} disabled={incrementLikesMutation.isPending}>
              <Heart className="h-4 w-4 mr-1" /> {post.likes || 0} Likes
            </Button>
            <Button variant="ghost" size="sm">
              <MessageCircle className="h-4 w-4 mr-1" /> Comment
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PostCard;