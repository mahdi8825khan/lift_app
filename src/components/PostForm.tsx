import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useSupabase } from '@/components/SessionContextProvider';
import { showSuccess, showError, showLoading, dismissToast } from '@/utils/toast';
import { v4 as uuidv4 } from 'uuid';

const formSchema = z.object({
  content: z.string().min(1, { message: 'Post content cannot be empty.' }).max(500, { message: 'Post content cannot exceed 500 characters.' }),
  image: z.any().optional(),
});

interface PostFormProps {
  onPostCreated: () => void;
  onClose: () => void;
}

const PostForm: React.FC<PostFormProps> = ({ onPostCreated, onClose }) => {
  const { supabase, session } = useSupabase();
  const user = session?.user;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: '',
      image: undefined,
    },
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setImageFile(event.target.files[0]);
    } else {
      setImageFile(null);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      showError('You must be logged in to create a post.');
      return;
    }

    const toastId = showLoading('Creating post...');

    let imageUrl: string | null = null;

    if (imageFile) {
      const fileExtension = imageFile.name.split('.').pop();
      const filePath = `${user.id}/${uuidv4()}.${fileExtension}`;
      const { error: uploadError } = await supabase.storage
        .from('post_images')
        .upload(filePath, imageFile);

      if (uploadError) {
        dismissToast(toastId);
        showError(`Error uploading image: ${uploadError.message}`);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from('post_images')
        .getPublicUrl(filePath);

      imageUrl = publicUrlData.publicUrl;
    }

    const { error } = await supabase
      .from('posts')
      .insert({
        user_id: user.id,
        content: values.content,
        image_url: imageUrl,
      });

    dismissToast(toastId);

    if (error) {
      showError(`Error creating post: ${error.message}`);
    } else {
      showSuccess('Post created successfully!');
      form.reset();
      setImageFile(null);
      onPostCreated();
      onClose();
    }
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Create New Post</DialogTitle>
        <DialogDescription>
          Share your thoughts or an image with the community.
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Content</FormLabel>
                <FormControl>
                  <Textarea placeholder="What's on your mind?" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="image"
            render={() => (
              <FormItem>
                <FormLabel>Image (Optional)</FormLabel>
                <FormControl>
                  <Input type="file" accept="image/*" onChange={handleImageChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Create Post</Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
};

export default PostForm;