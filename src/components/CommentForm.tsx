import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useSupabase } from '@/components/SessionContextProvider';
import { showError } from '@/utils/toast';
import { Send } from 'lucide-react';

const formSchema = z.object({
  content: z.string().min(1, { message: 'Comment cannot be empty.' }).max(250, { message: 'Comment cannot exceed 250 characters.' }),
});

interface CommentFormProps {
  postId: string;
  onCommentCreated: () => void;
}

const CommentForm: React.FC<CommentFormProps> = ({ postId, onCommentCreated }) => {
  const { supabase, session } = useSupabase();
  const user = session?.user;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      showError('You must be logged in to comment.');
      return;
    }

    const { error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: user.id,
        content: values.content,
      });

    if (error) {
      showError(`Error adding comment: ${error.message}`);
    } else {
      form.reset();
      onCommentCreated();
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2 items-center">
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input
                  placeholder="Add a comment..."
                  {...field}
                  className="pr-10" // Make space for the send button
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="icon" disabled={!form.formState.isValid || form.formState.isSubmitting}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Form>
  );
};

export default CommentForm;