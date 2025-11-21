import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Post, UserProfile, Comment } from '@/types/supabase';
import { useSupabase } from '@/components/SessionContextProvider';
import { showError } from '@/utils/toast';
import { useQueryClient, useMutation, useQuery } from '@tanstack/react-query';
import CommentForm from './CommentForm';
import CommentCard from './CommentCard';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: Post & { users?: UserProfile };
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { supabase, session } = useSupabase();
  const queryClient = useQueryClient();
  const currentUserId = session?.user?.id;
  const [showComments, setShowComments] = useState(false);

  const { data: comments, isLoading: commentsLoading, error: commentsError, refetch: refetchComments } = useQuery<
    (Comment & { users?: UserProfile })[]
  >({
    queryKey: ['comments', post.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('comments')
        .select('*, users(username, avatar_url)')
        .eq('post_id', post.id)
        .order('created_at', { ascending: true });
      if (error) {
        throw error;
      }
      return data as (Comment & { users?: UserProfile })[];
    },
    enabled: showComments, // Only fetch comments when the section is open
  });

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
      </CardContent>
      <CardFooter className="flex flex-col items-start pt-0">
        <div className="flex justify-between items-center w-full text-sm text-gray-500 dark:text-gray-400 border-t pt-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleLike} disabled={incrementLikesMutation.isPending}>
              <Heart className="h-4 w-4 mr-1" /> {post.likes || 0} Likes
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)}>
              <MessageCircle className="h-4 w-4 mr-1" /> {comments?.length || 0} Comments
              {showComments ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
            </Button>
          </div>
        </div>
        {showComments && (
          <div className="w-full mt-4 space-y-4">
            <CommentForm postId={post.id} onCommentCreated={refetchComments} />
            {commentsLoading ? (
              <p className="text-center text-gray-600 dark:text-gray-300">Loading comments...</p>
            ) : commentsError ? (
              <p className="text-center text-red-500">Failed to load comments.</p>
            ) : comments?.length === 0 ? (
              <p className="text-center text-gray-600 dark:text-gray-300">No comments yet. Be the first!</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {comments?.map((comment) => (
                  <CommentCard key={comment.id} comment={comment} />
                ))}
              </div>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default PostCard;