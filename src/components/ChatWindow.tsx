import React, { useEffect, useRef, useState } from 'react';
import { useSupabase } from '@/components/SessionContextProvider';
import { Message, UserProfile } from '@/types/supabase';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { showError, showSuccess } from '@/utils/toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface ChatWindowProps {
  chatPartner: UserProfile;
  onBack: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chatPartner, onBack }) => {
  const { supabase, session } = useSupabase();
  const currentUser = session?.user;
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading, error } = useQuery<Message[]>({
    queryKey: ['messages', currentUser?.id, chatPartner.id],
    queryFn: async () => {
      if (!currentUser) return [];

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`(sender_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id})`)
        .or(`(sender_id.eq.${chatPartner.id},receiver_id.eq.${chatPartner.id})`)
        .order('created_at', { ascending: true });

      if (error) {
        throw error;
      }
      return data.filter(
        (msg) =>
          (msg.sender_id === currentUser.id && msg.receiver_id === chatPartner.id) ||
          (msg.sender_id === chatPartner.id && msg.receiver_id === currentUser.id)
      );
    },
    enabled: !!currentUser && !!chatPartner.id,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!currentUser) throw new Error('User not authenticated.');
      const { error } = await supabase.from('messages').insert({
        sender_id: currentUser.id,
        receiver_id: chatPartner.id,
        content,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['messages', currentUser?.id, chatPartner.id] });
    },
    onError: (error) => {
      showError(`Failed to send message: ${error.message}`);
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && currentUser) {
      sendMessageMutation.mutate(newMessage.trim());
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!currentUser || !chatPartner.id) return;

    const channel = supabase
      .channel(`chat_${currentUser.id}_${chatPartner.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${chatPartner.id}.and.receiver_id=eq.${currentUser.id}`,
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['messages', currentUser.id, chatPartner.id] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${currentUser.id}.and.receiver_id=eq.${chatPartner.id}`,
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['messages', currentUser.id, chatPartner.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, chatPartner.id, supabase, queryClient]);

  if (isLoading) {
    return <div className="text-center text-gray-600 dark:text-gray-300">Loading messages...</div>;
  }

  if (error) {
    showError(`Error loading messages: ${error.message}`);
    return <div className="text-center text-red-500">Failed to load messages.</div>;
  }

  return (
    <Card className="flex flex-col h-[calc(100vh-120px)] md:h-[calc(100vh-100px)]">
      <CardHeader className="flex flex-row items-center justify-between border-b p-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3 flex-grow ml-4">
          <Avatar>
            <AvatarImage src={chatPartner.avatar_url || '/placeholder.svg'} alt={chatPartner.username || 'User'} />
            <AvatarFallback>{chatPartner.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-xl">{chatPartner.username || 'Anonymous'}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages?.length === 0 && (
          <p className="text-center text-gray-600 dark:text-gray-300">Start a conversation!</p>
        )}
        {messages?.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender_id === currentUser?.id ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] p-3 rounded-lg ${
                msg.sender_id === currentUser?.id
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
              }`}
            >
              <p>{msg.content}</p>
              <span className="block text-xs mt-1 opacity-75">
                {new Date(msg.created_at || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </CardContent>
      <CardFooter className="border-t p-4">
        <form onSubmit={handleSendMessage} className="flex w-full gap-2">
          <Input
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1"
            disabled={sendMessageMutation.isPending}
          />
          <Button type="submit" disabled={!newMessage.trim() || sendMessageMutation.isPending}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
};

export default ChatWindow;