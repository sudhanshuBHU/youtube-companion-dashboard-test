// /app/_components/comments-section.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { youtube_v3 } from 'googleapis';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, MessageSquareReply } from 'lucide-react';

interface CommentsSectionProps {
  initialComments: youtube_v3.Schema$CommentThread[];
}

// Sub-component for a single comment. This keeps the logic clean.
function Comment({ comment, onAction }: { comment: youtube_v3.Schema$Comment, onAction: () => void }) {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const snippet = comment.snippet!;

  const handleDelete = async () => {
    const toastId = toast.loading('Deleting comment...');
    const res = await fetch('/api/video/comment', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commentId: comment.id }),
    });
    if (res.ok) {
      toast.success('Comment deleted.', { id: toastId });
      onAction();
    } else {
      toast.error('Failed to delete comment.', { id: toastId });
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const toastId = toast.loading('Posting reply...');
    const res = await fetch('/api/video/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId: comment.id, text: replyText }),
    });

    if (res.ok) {
      toast.success('Reply posted.', { id: toastId });
      setReplyText('');
      setShowReply(false);
      onAction();
    } else {
      toast.error('Failed to post reply.', { id: toastId });
    }
    setIsSubmitting(false);
  };
  
  return (
    <div className="flex items-start space-x-3">
      <img src={snippet.authorProfileImageUrl || ''} alt={snippet.authorDisplayName || 'User'} className="h-8 w-8 rounded-full" />
      <div className="flex-1">
        <p className="text-sm font-semibold">{snippet.authorDisplayName || 'Anonymous'}</p>
        <p className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: snippet.textDisplay! }}></p>
        <div className="mt-1 flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setShowReply(!showReply)}>
            <MessageSquareReply className="h-3 w-3 mr-1" /> Reply
          </Button>
          {/* A proper app would check if the comment author is the current user. 
              For this single-user dashboard, a delete button on all is acceptable. */}
          <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600" onClick={handleDelete}>
            <Trash2 className="h-3 w-3 mr-1" /> Delete
          </Button>
        </div>
        {showReply && (
          <form onSubmit={handleReplySubmit} className="mt-2">
            <Textarea 
              placeholder={`Replying to ${snippet.authorDisplayName}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="mb-2"
            />
            <div className="flex justify-end space-x-2">
              <Button variant="ghost" size="sm" onClick={() => setShowReply(false)}>Cancel</Button>
              <Button size="sm" type="submit" disabled={isSubmitting || !replyText}>
                {isSubmitting ? 'Replying...' : 'Reply'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

// Main Component
export function CommentsSection({ initialComments }: CommentsSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // This is the correct way to trigger a data refresh from the server.
  const refreshData = () => router.refresh();

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const toastId = toast.loading('Posting comment...');

    const res = await fetch('/api/video/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newComment }),
    });

    if (res.ok) {
      toast.success('Comment posted successfully!', { id: toastId });
      setNewComment('');
      refreshData();
    } else {
      toast.error('Failed to post comment.', { id: toastId });
    }
    setIsSubmitting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments ({comments.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {/* New Comment Form */}
        <form onSubmit={handleCommentSubmit} className="mb-6">
          <Textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="mb-2"
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting || !newComment}>
              {isSubmitting ? 'Commenting...' : 'Comment'}
            </Button>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-6">
          {comments.map((thread) => (
            <div key={thread.id}>
              <Comment comment={thread.snippet!.topLevelComment!} onAction={refreshData} />
              {thread.replies && (
                <div className="pl-8 mt-4 space-y-4 border-l-2 ml-4">
                    {thread.replies.comments?.map(reply => (
                        <Comment key={reply.id} comment={reply} onAction={refreshData} />
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}