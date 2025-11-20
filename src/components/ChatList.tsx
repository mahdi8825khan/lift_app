import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSupabase } from '@/components/SessionContextProvider';
import { UserProfile } from '@/types/supabase';
import { showError } from '@/utils/toast';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

interface ChatListProps {
  onSelectChat: (partner: UserProfile) => void;
}

const ChatList: React.FC<ChatListProps> = ({ onSelectChat }) => {
  const { supabase, session } = useSupabase();
  const currentUser = session?.user;

  const { data: chatPartners, isLoading, error } = useQuery<UserProfile[]>({
    queryKey: ['chatPartners', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return [];

      // Fetch users who are 'volunteer' or 'therapist'
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .in('role', ['volunteer', 'therapist'])
        .neq('id', currentUser.id); // Exclude current user

      if (error) {
        throw error;
      }
      return data;
    },
    enabled: !!currentUser,
  });

  if (isLoading) {
    return <div className="text-center text-gray-600 dark:text-gray-300">Loading chat partners...</div>;
  }

  if (error) {
    showError(`Error loading chat partners: ${error.message}`);
    return <div className="text-center text-red-500">Failed to load chat partners.</div>;
  }

  return (
    <div className="space-y-4">
      {chatPartners?.length === 0 && (
        <p className="text-center text-gray-600 dark:text-gray-300">No volunteers or therapists available for chat.</p>
      )}
      {chatPartners?.map((partner) => (
        <Card key={partner.id} className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={partner.avatar_url || '/placeholder.svg'} alt={partner.username || 'User'} />
              <AvatarFallback>{partner.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{partner.username || 'Anonymous'}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{partner.role}</p>
            </div>
          </div>
          <Button onClick={() => onSelectChat(partner)} size="sm">
            <MessageSquare className="h-4 w-4 mr-2" /> Chat
          </Button>
        </Card>
      ))}
    </div>
  );
};

export default ChatList;