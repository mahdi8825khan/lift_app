import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSupabase } from '@/components/SessionContextProvider';
import { UserProfile } from '@/types/supabase';
import { showError } from '@/utils/toast';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

interface AvailableProfessionalsListProps {
  onSelectProfessional: (professional: UserProfile) => void;
}

const AvailableProfessionalsList: React.FC<AvailableProfessionalsListProps> = ({ onSelectProfessional }) => {
  const { supabase, session } = useSupabase();
  const currentUserId = session?.user?.id;

  const { data: professionals, isLoading, error } = useQuery<UserProfile[]>({
    queryKey: ['availableProfessionals', currentUserId],
    queryFn: async () => {
      if (!currentUserId) return [];

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .in('role', ['therapist', 'volunteer'])
        .neq('id', currentUserId); // Exclude the current user

      if (error) {
        throw error;
      }
      return data;
    },
    enabled: !!currentUserId,
  });

  if (isLoading) {
    return <div className="text-center text-gray-600 dark:text-gray-300">Loading professionals...</div>;
  }

  if (error) {
    showError(`Error loading professionals: ${error.message}`);
    return <div className="text-center text-red-500">Failed to load professionals.</div>;
  }

  return (
    <Card className="h-full flex flex-col">
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        <h2 className="text-xl font-semibold mb-4 text-center">Start a New Conversation</h2>
        {professionals?.length === 0 && (
          <p className="text-center text-gray-600 dark:text-gray-300">No available professionals at the moment.</p>
        )}
        {professionals?.map((professional) => (
          <div key={professional.id} className="flex items-center justify-between p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={professional.avatar_url || '/placeholder.svg'} alt={professional.username || 'User'} />
                <AvatarFallback>{professional.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <p className="font-semibold">{professional.username || 'Anonymous'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{professional.role}</p>
              </div>
            </div>
            <Button onClick={() => onSelectProfessional(professional)} size="sm">
              <MessageSquare className="h-4 w-4 mr-2" /> Chat
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default AvailableProfessionalsList;