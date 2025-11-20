import React from 'react';
import { MadeWithDyad } from '@/components/made-with-dyad';

const Chat = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">Chat with LIFT</h1>
      <p className="text-center text-lg text-gray-600 dark:text-gray-300 mb-12">
        Connect with volunteers for free or therapists for a fee.
      </p>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
        <p className="text-xl font-semibold text-gray-800 dark:text-white">Chat functionality coming soon!</p>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Here you will be able to see a list of available volunteers and therapists to start a conversation.
        </p>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Chat;