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
