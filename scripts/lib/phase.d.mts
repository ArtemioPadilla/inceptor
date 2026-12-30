export interface IssueComment {
  body: string | null;
  issue_url: string;
  author_association: string;
  created_at: string;
}
export function rejections(comments: IssueComment[]): { issue: number; why: string; at: string }[];
export function reverts(log: string): string[];
