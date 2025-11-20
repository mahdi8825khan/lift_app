import React, { useState } from 'react';
import { MadeWithDyad } from '@/components/made-with-dyad';
import ChatList from '@/components/ChatList';
import ChatWindow from '@/components/ChatWindow';
import { UserProfile } from '@/types/supabase';
import { useSupabase } from '@/components/SessionContextProvider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user'; // Import useUser to get current user's role
import { showError } from '@/utils/toast';

const Chat = () => {
  const [selectedChatPartner, setSelectedChatPartner] = useState<UserProfile | null>(null);
  const { userProfile, isLoading: userProfileLoading } = useUser();
  const currentUserRole = userProfile?.role;

  const handleSelectChat = (partner: UserProfile) => {
    if (currentUserRole === 'user' && (partner.role === 'volunteer' || partner.role === 'therapist')) {
      setSelectedChatPartner(partner);
    } else {
      showError("You can only chat with volunteers or therapists.");
    }
  };

  if (userProfileLoading) {
    return (
      <div className="container mx-auto py-8 text-center text-gray-600 dark:text-gray-300">
        Loading chat page...
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 h-full flex flex-col">
      <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">Chat with LIFT</h1>
      <p className="text-center text-lg text-gray-600 dark:text-gray-300 mb-12">
        Connect with volunteers for free or therapists for a fee.
      </p>

      <div className="flex-1 flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-1/3">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Available Chat Partners</CardTitle>
            </CardHeader>
            <CardContent className="h-[calc(100%-80px)] overflow-y-auto">
              <ChatList onSelectChat={handleSelectChat} />
            </CardContent>
          </Card>
        </div>
        <div className="w-full md:w-2/3">
          {selectedChatPartner ? (
            <ChatWindow chatPartner={selectedChatPartner} onBack={() => setSelectedChatPartner(null)} />
          ) : (
            <Card className="h-full flex items-center justify-center">
              <CardContent className="text-center text-gray-600 dark:text-gray-300">
                <p className="text-xl font-semibold">Select a partner to start chatting.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Chat;