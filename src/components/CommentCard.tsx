import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Comment, UserProfile } from '@/types/supabase';

interface CommentCardProps {
  comment: Comment & { users?: UserProfile };
}

const CommentCard: React.FC<CommentCardProps> = ({ comment }) => {
  const commenterProfile = comment.users;

  return (
    <div className="flex items-start gap-3 p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
      <Avatar className="h-8 w-8">
        <AvatarImage src={commenterProfile?.avatar_url || '/placeholder.svg'} alt={commenterProfile?.username || 'User'} />
        <AvatarFallback>{commenterProfile?.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-baseline gap-2">
          <p className="font-semibold text-sm">{commenterProfile?.username || 'Anonymous'}</p>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(comment.created_at).toLocaleDateString()}
          </span>
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-200 mt-1">{comment.content}</p>
      </div>
    </div>
  );
};

export default CommentCard;