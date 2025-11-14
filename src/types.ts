export interface JiraQuery {
  name: string;
  type: 'assignee' | 'quickFilter';
  value: string;
}
