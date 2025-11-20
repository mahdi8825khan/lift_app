import React from 'react';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { showSuccess, showError } from '@/utils/toast';

interface PaymentDialogProps {
  therapistName: string;
  onPaymentSuccess: () => void;
  onClose: () => void;
}

const PaymentDialog: React.FC<PaymentDialogProps> = ({ therapistName, onPaymentSuccess, onClose }) => {
  const handleMockPayment = () => {
    // In a real application, this would integrate with a payment gateway (e.g., Stripe Checkout)
    // For now, we'll simulate a successful payment.
    showSuccess(`Payment for chat with ${therapistName} successful!`);
    onPaymentSuccess();
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Chat with a Therapist</DialogTitle>
        <DialogDescription>
          Chatting with a therapist like <span className="font-semibold">{therapistName}</span> requires a payment.
          This is a mock payment for demonstration purposes.
        </DialogDescription>
      </DialogHeader>
      <div className="py-4 text-center">
        <p className="text-lg font-medium">Cost: $10.00 (Mock Payment)</p>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={handleMockPayment}>Proceed to Mock Payment</Button>
      </DialogFooter>
    </DialogContent>
  );
};

export default PaymentDialog;