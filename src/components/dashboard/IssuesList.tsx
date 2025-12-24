// src/components/dashboard/IssuesList.tsx - Updated
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Issue } from '@/types/index';

interface IssuesListProps {
  issues: Issue[];
  maxItems?: number;
}

export function IssuesList({ issues, maxItems = 5 }: IssuesListProps) {
  const displayedIssues = issues.slice(0, maxItems);

  if (!displayedIssues || displayedIssues.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
        <p className="text-muted-foreground">No issues detected</p>
        <p className="text-sm text-muted-foreground mt-2">All reviews are looking good!</p>
      </div>
    );
  }

  const getPriorityIcon = (priority: Issue['priority']) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <AlertCircle className="h-4 w-4 text-blue-500" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-4">
      {displayedIssues.map((issue, index) => (
        <div key={index} className="flex items-start space-x-3 p-3 rounded-lg border">
          {getPriorityIcon(issue.priority)}
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{issue.category}</p>
              <Badge 
                variant={
                  issue.priority === 'high' ? 'destructive' :
                  issue.priority === 'medium' ? 'secondary' : 'outline'
                }
              >
                {issue.priority}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{issue.description}</p>
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <span>Guest: {issue.guestName}</span>
              <span className="flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                {new Date(issue.submittedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      ))}
      {issues.length > maxItems && (
        <div className="text-center text-sm text-muted-foreground">
          +{issues.length - maxItems} more issues
        </div>
      )}
    </div>
  );
}