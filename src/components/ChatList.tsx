import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSupabase } from '@/components/SessionContextProvider';
import { UserProfile, Message, ChatListItem } from '@/types/supabase'; // Import Message and ChatListItem types
import { showError } from '@/utils/toast';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

interface ChatListProps {
  onSelectChat: (partner: UserProfile) => void;
}

const ChatList: React.FC<ChatListProps> = ({ onSelectChat }) => {
  const { supabase, session } = useSupabase();
  const currentUser = session?.user;

  const { data: conversationPartners, isLoading, error } = useQuery<ChatListItem[]>({
    queryKey: ['conversationPartners', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return [];

      // Fetch all messages involving the current user
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select('sender_id, receiver_id, content, created_at')
        .or(`sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`)
        .order('created_at', { ascending: false }); // Order to easily get the latest message

      if (messagesError) {
        throw messagesError;
      }

      const conversationSummaries = new Map<string, { lastMessage: Message; partnerId: string }>();

      messagesData.forEach(msg => {
        const partnerId = msg.sender_id === currentUser.id ? msg.receiver_id : msg.sender_id;
        if (partnerId && partnerId !== currentUser.id) {
          // Only keep the latest message for each partner
          if (!conversationSummaries.has(partnerId) || new Date(msg.created_at!) > new Date(conversationSummaries.get(partnerId)!.lastMessage.created_at!)) {
            conversationSummaries.set(partnerId, { lastMessage: msg, partnerId });
          }
        }
      });

      const uniquePartnerIds = Array.from(conversationSummaries.keys());

      if (uniquePartnerIds.length === 0) {
        return [];
      }

      // Fetch profiles for these unique partners
      const { data: profilesData, error: profilesError } = await supabase
        .from('users')
        .select('*')
        .in('id', uniquePartnerIds);

      if (profilesError) {
        throw profilesError;
      }

      // Augment profiles with last message for sorting and display
      const partnersWithLastMessage: ChatListItem[] = profilesData.map(profile => ({
        ...profile,
        lastMessage: conversationSummaries.get(profile.id)?.lastMessage,
      }));

      // Sort partners by the latest message's created_at
      partnersWithLastMessage.sort((a, b) => {
        if (!a.lastMessage?.created_at || !b.lastMessage?.created_at) return 0;
        return new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime();
      });

      return partnersWithLastMessage;
    },
    enabled: !!currentUser,
  });

  if (isLoading) {
    return <div className="text-center text-gray-600 dark:text-gray-300">Loading conversations...</div>;
  }

  if (error) {
    showError(`Error loading conversations: ${error.message}`);
    return <div className="text-center text-red-500">Failed to load conversations.</div>;
  }

  return (
    <div className="space-y-4">
      {conversationPartners?.length === 0 && (
        <p className="text-center text-gray-600 dark:text-gray-300">No active conversations. Start a new chat!</p>
      )}
      {conversationPartners?.map((partner) => (
        <Card key={partner.id} className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={partner.avatar_url || '/placeholder.svg'} alt={partner.username || 'User'} />
              <AvatarFallback>{partner.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <p className="font-semibold">{partner.username || 'Anonymous'}</p>
              {partner.lastMessage && (
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[150px]">
                  {partner.lastMessage.content}
                </p>
              )}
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