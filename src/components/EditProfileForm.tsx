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
import { UserProfile } from '@/types/supabase';
import { v4 as uuidv4 } from 'uuid';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const formSchema = z.object({
  username: z.string().min(2, { message: 'Username must be at least 2 characters.' }).max(50, { message: 'Username cannot exceed 50 characters.' }).optional().or(z.literal('')),
  first_name: z.string().max(50, { message: 'First name cannot exceed 50 characters.' }).optional().or(z.literal('')),
  last_name: z.string().max(50, { message: 'Last name cannot exceed 50 characters.' }).optional().or(z.literal('')),
  avatar: z.any().optional(),
});

interface EditProfileFormProps {
  userProfile: UserProfile;
  onProfileUpdated: () => void;
  onClose: () => void;
}

const EditProfileForm: React.FC<EditProfileFormProps> = ({ userProfile, onProfileUpdated, onClose }) => {
  const { supabase, session } = useSupabase();
  const user = session?.user;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: userProfile.username || '',
      first_name: userProfile.first_name || '',
      last_name: userProfile.last_name || '',
      avatar: undefined,
    },
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null>(userProfile.avatar_url);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setAvatarFile(file);
      setPreviewAvatarUrl(URL.createObjectURL(file));
    } else {
      setAvatarFile(null);
      setPreviewAvatarUrl(userProfile.avatar_url);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      showError('You must be logged in to update your profile.');
      return;
    }

    const toastId = showLoading('Updating profile...');

    let newAvatarUrl: string | null = userProfile.avatar_url;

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

      // Optionally delete old avatar if it exists and is not the default
      if (userProfile.avatar_url && userProfile.avatar_url !== '/placeholder.svg') {
        const oldFilePath = userProfile.avatar_url.split('avatars/')[1];
        if (oldFilePath) {
          await supabase.storage.from('avatars').remove([oldFilePath]);
        }
      }
    }

    const { error } = await supabase
      .from('users')
      .update({
        username: values.username || null,
        first_name: values.first_name || null,
        last_name: values.last_name || null,
        avatar_url: newAvatarUrl,
      })
      .eq('id', user.id);

    dismissToast(toastId);

    if (error) {
      showError(`Error updating profile: ${error.message}`);
    } else {
      showSuccess('Profile updated successfully!');
      onProfileUpdated();
      onClose();
    }
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogDescription>
          Update your personal information and avatar.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-24 w-24">
              <AvatarImage src={previewAvatarUrl || '/placeholder.svg'} alt={userProfile.username || 'User'} />
              <AvatarFallback>{userProfile.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <FormField
              control={form.control}
              name="avatar"
              render={() => (
                <FormItem>
                  <FormLabel>Change Avatar</FormLabel>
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
                  <Input placeholder="Your username" {...field} />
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
                <FormLabel>First Name</FormLabel>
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
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Your last name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default EditProfileForm;