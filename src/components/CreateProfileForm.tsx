import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useSupabase } from '@/components/SessionContextProvider';
import { showSuccess, showError, showLoading, dismissToast } from '@/utils/toast';
import { v4 as uuidv4 } from 'uuid';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const formSchema = z.object({
  username: z.string().min(2, { message: 'Username must be at least 2 characters.' }).max(50, { message: 'Username cannot exceed 50 characters.' }),
  first_name: z.string().max(50, { message: 'First name cannot exceed 50 characters.' }).optional().or(z.literal('')),
  last_name: z.string().max(50, { message: 'Last name cannot exceed 50 characters.' }).optional().or(z.literal('')),
  avatar: z.any().optional(),
});

interface CreateProfileFormProps {
  onProfileCreated: () => void;
  onClose: () => void;
}

const CreateProfileForm: React.FC<CreateProfileFormProps> = ({ onProfileCreated, onClose }) => {
  const { supabase, session } = useSupabase();
  const user = session?.user;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      first_name: '',
      last_name: '',
      avatar: undefined,
    },
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null>(null);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setAvatarFile(file);
      setPreviewAvatarUrl(URL.createObjectURL(file));
    } else {
      setAvatarFile(null);
      setPreviewAvatarUrl(null);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      showError('You must be logged in to create your profile.');
      return;
    }

    const toastId = showLoading('Creating profile...');

    let newAvatarUrl: string | null = null;

    if (avatarFile) {
      const fileExtension = avatarFile.name.split('.').pop();
      const filePath = `${user.id}/${uuidv4()}.${fileExtension}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, avatarFile);

      if (uploadError) {
        dismissToast(toastId);
        showError(`Error uploading avatar: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      newAvatarUrl = publicUrlData.publicUrl;
    }

    const { error } = await supabase
      .from('users')
      .insert({
        id: user.id, // Ensure the user ID is linked
        username: values.username,
        first_name: values.first_name || null,
        last_name: values.last_name || null,
        avatar_url: newAvatarUrl,
        email: user.email, // Pre-fill email from auth session
        role: 'user', // Default role
      });

    dismissToast(toastId);

    if (error) {
      showError(`Error creating profile: ${error.message}`);
    } else {
      showSuccess('Profile created successfully!');
      onProfileCreated();
      onClose();
    }
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Create Your Profile</DialogTitle>
        <DialogDescription>
          Please provide your details to set up your profile.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-24 w-24">
              <AvatarImage src={previewAvatarUrl || '/placeholder.svg'} alt={user?.email || 'User'} />
              <AvatarFallback>{user?.email?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <FormField
              control={form.control}
              name="avatar"
              render={() => (
                <FormItem>
                  <FormLabel>Upload Avatar (Optional)</FormLabel>
                  <FormControl>
                    <Input type="file" accept="image/*" onChange={handleAvatarChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <Input placeholder="Choose a username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="Your first name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="last_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="Your last name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Create Profile</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default CreateProfileForm;