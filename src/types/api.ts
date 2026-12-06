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
