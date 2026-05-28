export interface Post {
  averageColor?: string;
  createdAt: string;
  id: string;
  imageUrl: string;
  isLiked?: boolean;
  likes: number;
  title: string;
}

export interface PostResponse {
  hasNextPage: boolean;
  page: number;
  posts: Post[];
}
