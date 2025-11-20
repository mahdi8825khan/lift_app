import React, { useState } from 'react';
import { MadeWithDyad } from '@/components/made-with-dyad';
import ChatList from '@/components/ChatList';
import ChatWindow from '@/components/ChatWindow';
import { UserProfile } from '@/types/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import AvailableProfessionalsList from '@/components/AvailableProfessionalsList';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import PaymentDialog from '@/components/PaymentDialog';
import { showError } from '@/utils/toast';

const Chat = () => {
  const [selectedChatPartner, setSelectedChatPartner] = useState<UserProfile | null>(null);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [therapistToPayFor, setTherapistToPayFor] = useState<UserProfile | null>(null);
  const { isLoading: userProfileLoading, userProfile: currentUserProfile } = useUser();

  const handleSelectChat = (partner: UserProfile) => {
    if (partner.role === 'therapist') {
      // If the selected partner is a therapist, initiate payment flow
      setTherapistToPayFor(partner);
      setIsPaymentDialogOpen(true);
    } else {
      // For volunteers or after successful payment, set as selected chat partner
      setSelectedChatPartner(partner);
    }
  };

  const handlePaymentSuccess = () => {
    if (therapistToPayFor) {
      setSelectedChatPartner(therapistToPayFor);
      setIsPaymentDialogOpen(false);
      setTherapistToPayFor(null);
    }
  };

  const handlePaymentCancel = () => {
    setIsPaymentDialogOpen(false);
    setTherapistToPayFor(null);
    showError("Payment cancelled. You cannot chat with a therapist without payment.");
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

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        {therapistToPayFor && (
          <PaymentDialog
            therapistName={therapistToPayFor.username || 'Therapist'}
            onPaymentSuccess={handlePaymentSuccess}
            onClose={handlePaymentCancel}
          />
        )}
      </Dialog>

      <MadeWithDyad />
    </div>
  );
};

export default Chat;