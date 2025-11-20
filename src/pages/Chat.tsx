import React, { useState } from 'react';
import { MadeWithDyad } from '@/components/made-with-dyad';
import ChatList from '@/components/ChatList';
import ChatWindow from '@/components/ChatWindow';
import { UserProfile, TherapistAccess } from '@/types/supabase'; // Import TherapistAccess
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import AvailableProfessionalsList from '@/components/AvailableProfessionalsList';
import { showError, showSuccess } from '@/utils/toast';
import { useQuery } from '@tanstack/react-query'; // Import useQuery

const ADMIN_USER_ID = import.meta.env.VITE_ADMIN_USER_ID; // Admin user ID from environment variables

const Chat = () => {
  const [selectedChatPartner, setSelectedChatPartner] = useState<UserProfile | null>(null);
  const { isLoading: userProfileLoading, userProfile: currentUserProfile } = useUser();
  const { supabase, session } = useSupabase();
  const currentUserId = session?.user?.id;

  // Fetch admin user profile
  const { data: adminUserProfile, isLoading: adminLoading, error: adminError } = useQuery<UserProfile | null>({
    queryKey: ['adminUserProfile', ADMIN_USER_ID],
    queryFn: async () => {
      if (!ADMIN_USER_ID) {
        console.warn("VITE_ADMIN_USER_ID is not set. Admin chat functionality will be limited.");
        return null;
      }
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', ADMIN_USER_ID)
        .single();
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      return data || null;
    },
    enabled: !!ADMIN_USER_ID,
  });

  // Fetch user's therapist access records
  const { data: therapistAccess, isLoading: accessLoading, refetch: refetchTherapistAccess } = useQuery<TherapistAccess[]>({
    queryKey: ['therapistAccess', currentUserId],
    queryFn: async () => {
      if (!currentUserId) return [];
      const { data, error } = await supabase
        .from('therapist_access')
        .select('*')
        .eq('user_id', currentUserId);
      if (error) {
        throw error;
      }
      return data;
    },
    enabled: !!currentUserId,
  });

  const handleSelectChat = async (partner: UserProfile) => {
    if (!currentUserId) {
      showError("You must be logged in to start a chat.");
      return;
    }

    if (partner.role === 'therapist') {
      // Check if user already has access to this therapist
      const hasAccess = therapistAccess?.some(access => access.therapist_id === partner.id);

      if (hasAccess) {
        setSelectedChatPartner(partner);
      } else {
        // If no access, redirect to admin chat for payment
        if (adminUserProfile) {
          setSelectedChatPartner(adminUserProfile);
          showSuccess(`Please chat with ${adminUserProfile.username || 'the admin'} to arrange payment for ${partner.username || 'this therapist'}.`);
        } else {
          showError("Admin user not found. Cannot arrange payment for therapist.");
        }
      }
    } else {
      // For volunteers or other users, proceed directly to chat
      setSelectedChatPartner(partner);
    }
  };

  if (userProfileLoading || adminLoading || accessLoading) {
    return (
      <div className="container mx-auto py-8 text-center text-gray-600 dark:text-gray-300">
        Loading chat page...
      </div>
    );
  }

  if (adminError) {
    showError(`Error loading admin profile: ${adminError.message}`);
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
              <CardTitle>Your Conversations</CardTitle>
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
            <AvailableProfessionalsList onSelectProfessional={handleSelectChat} />
          )}
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Chat;