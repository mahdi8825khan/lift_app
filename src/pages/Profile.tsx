import React from 'react';
import { MadeWithDyad } from '@/components/made-with-dyad';

const Profile = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">Your Profile</h1>
      <p className="text-center text-lg text-gray-600 dark:text-gray-300 mb-12">
        Manage your profile and view your posts here.
      </p>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-center">
        <p className="text-xl font-semibold text-gray-800 dark:text-white">Profile management coming soon!</p>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          You'll be able to edit your username, avatar, and see all your posts here.
        </p>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Profile;