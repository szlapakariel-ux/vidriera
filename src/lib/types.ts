export type VideoItem = {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  createdAt: string;
  user: { username: string; displayName: string };
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
};

export type CommentItem = {
  id: string;
  text: string;
  createdAt: string;
  user: { username: string; displayName: string };
};
