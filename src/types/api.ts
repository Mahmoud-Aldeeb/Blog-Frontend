/** Shape of the error body the API returns. */
export interface ApiErrorBody {
  message: string;
  field?: string;
  details?: string;
}

/** Query used by the post list endpoints. */
export interface PostQuery {
  category?: string;
  pageNumber?: number;
}

/** A person in a followers, following or likers list. */
export interface Person {
  _id: string;
  username: string;
  bio?: string;
  profilePhoto?: { url?: string };
}

/** One page of people, as the follow and liker endpoints return it. */
export interface PeoplePage {
  total: number;
  people: Person[];
}

export type NotificationType =
  | "like_post"
  | "like_comment"
  | "comment"
  | "reply"
  | "follow"
  | "mention";

/** One entry in the signed-in reader's notifications list. */
export interface AppNotification {
  _id: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  actor: { _id: string; username: string; profilePhoto?: { url?: string } };
  postId: string | null;
  postTitle: string | null;
  commentText: string | null;
}

export interface NotificationsPage {
  total: number;
  unread: number;
  page: number;
  hasMore: boolean;
  notifications: AppNotification[];
}
