// src/pages/SettingsPage.tsx
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Globe,
  Bell,
  Shield,
  Download,
  Save,
  RefreshCw,
  Key,
  Database,
  Clock,
} from 'lucide-react';
import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter 
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-hot-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function SettingsPage() {
  const [apiSettings, setApiSettings] = useState({
    googleApiKey: '',
    syncFrequency: 'daily',
    autoApproveThreshold: 4,
    enableEmailNotifications: true,
    enableSmsNotifications: false,
  });

  const [reviewSettings, setReviewSettings] = useState({
    autoPublish: false,
    requireApproval: true,
    minWordsForApproval: 10,
    enableResponseEmails: true,
    responseTemplate: 'Thank you for your review! We appreciate your feedback.',
  });

  const [exportSettings, setExportSettings] = useState({
    format: 'csv',
    includePrivate: false,
    includeMetadata: true,
  });

  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (settings: any) => {
      // In a real app, you would send this to your backend
      return new Promise((resolve) => {
        setTimeout(() => resolve(settings), 1000);
      });
    },
    onSuccess: () => {
      toast.success('Settings saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: () => {
      toast.error('Failed to save settings');
    },
  });

  const handleSave = () => {
    saveMutation.mutate({
      apiSettings,
      reviewSettings,
      exportSettings,
    });
  };

  const handleTestConnection = async () => {
    try {
      await api.health.check();
      toast.success('Connection test successful!');
    } catch (error) {
      toast.error('Connection test failed');
    }
  };

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
          <p className="text-muted-foreground">
            Configure your account and application settings
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleTestConnection}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Test Connection
          </Button>
          <Button onClick={handleSave} disabled={saveMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* API Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API & Integration Settings
          </CardTitle>
          <CardDescription>
            Configure API keys and third-party integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="google-api-key">Google API Key</Label>
                <div className="flex gap-2">
                  <Input
                    id="google-api-key"
                    type="password"
                    placeholder="Enter your Google API key"
                    value={apiSettings.googleApiKey}
                    onChange={(e) => setApiSettings({ ...apiSettings, googleApiKey: e.target.value })}
                  />
                  <Button variant="outline" size="icon">
                    <Globe className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Required for Google Places API and Google Reviews integration
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sync-frequency">Sync Frequency</Label>
                <Select
                  value={apiSettings.syncFrequency}
                  onValueChange={(value) => setApiSettings({ ...apiSettings, syncFrequency: value })}
                >
                  <SelectTrigger id="sync-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Every Hour</SelectItem>
                    <SelectItem value="daily">Once Daily</SelectItem>
                    <SelectItem value="weekly">Once Weekly</SelectItem>
                    <SelectItem value="manual">Manual Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="auto-approve">Auto-approve Threshold</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="auto-approve"
                    type="number"
                    min="1"
                    max="5"
                    step="0.5"
                    value={apiSettings.autoApproveThreshold}
                    onChange={(e) => setApiSettings({ ...apiSettings, autoApproveThreshold: parseFloat(e.target.value) })}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">stars and above</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Reviews with this rating or higher will be auto-approved
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email alerts for new reviews
                  </p>
                </div>
                <Switch
                  checked={apiSettings.enableEmailNotifications}
                  onCheckedChange={(checked) => 
                    setApiSettings({ ...apiSettings, enableEmailNotifications: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive SMS alerts for critical reviews
                  </p>
                </div>
                <Switch
                  checked={apiSettings.enableSmsNotifications}
                  onCheckedChange={(checked) => 
                    setApiSettings({ ...apiSettings, enableSmsNotifications: checked })
                  }
                />
              </div>

              <Alert>
                <Bell className="h-4 w-4" />
                <AlertTitle>Notification Settings</AlertTitle>
                <AlertDescription>
                  Configure notification preferences for review alerts and updates
                </AlertDescription>
              </Alert>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review Management Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Review Management
          </CardTitle>
          <CardDescription>
            Configure how reviews are moderated and displayed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-publish Reviews</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically publish approved reviews
                  </p>
                </div>
                <Switch
                  checked={reviewSettings.autoPublish}
                  onCheckedChange={(checked) => 
                    setReviewSettings({ ...reviewSettings, autoPublish: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Require Approval</Label>
                  <p className="text-sm text-muted-foreground">
                    Manually approve all reviews before publishing
                  </p>
                </div>
                <Switch
                  checked={reviewSettings.requireApproval}
                  onCheckedChange={(checked) => 
                    setReviewSettings({ ...reviewSettings, requireApproval: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="min-words">Minimum Words for Approval</Label>
                <Input
                  id="min-words"
                  type="number"
                  min="0"
                  value={reviewSettings.minWordsForApproval}
                  onChange={(e) => setReviewSettings({ ...reviewSettings, minWordsForApproval: parseInt(e.target.value) })}
                  className="w-32"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Response Emails</Label>
                  <p className="text-sm text-muted-foreground">
                    Send thank you emails for reviews
                  </p>
                </div>
                <Switch
                  checked={reviewSettings.enableResponseEmails}
                  onCheckedChange={(checked) => 
                    setReviewSettings({ ...reviewSettings, enableResponseEmails: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="response-template">Response Template</Label>
                <Textarea
                  id="response-template"
                  placeholder="Enter your response template"
                  value={reviewSettings.responseTemplate}
                  onChange={(e) => setReviewSettings({ ...reviewSettings, responseTemplate: e.target.value })}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  This template will be used for automated responses
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Settings
          </CardTitle>
          <CardDescription>
            Configure how reviews are exported and shared
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="export-format">Export Format</Label>
                <Select
                  value={exportSettings.format}
                  onValueChange={(value) => setExportSettings({ ...exportSettings, format: value })}
                >
                  <SelectTrigger id="export-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csv">CSV (Excel)</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="pdf">PDF Report</SelectItem>
                    <SelectItem value="xlsx">Excel (.xlsx)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Include Private Reviews</Label>
                  <p className="text-sm text-muted-foreground">
                    Include unpublished reviews in exports
                  </p>
                </div>
                <Switch
                  checked={exportSettings.includePrivate}
                  onCheckedChange={(checked) => 
                    setExportSettings({ ...exportSettings, includePrivate: checked })
                  }
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Include Metadata</Label>
                  <p className="text-sm text-muted-foreground">
                    Include review metadata and analytics
                  </p>
                </div>
                <Switch
                  checked={exportSettings.includeMetadata}
                  onCheckedChange={(checked) => 
                    setExportSettings({ ...exportSettings, includeMetadata: checked })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Export Schedule</Label>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Clock className="mr-2 h-4 w-4" />
                    Schedule Export
                  </Button>
                  <Badge variant="outline">Manual</Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-4">
          <div className="text-sm text-muted-foreground w-full">
            <p>Note: Export settings apply to all future exports. Historical exports remain unchanged.</p>
          </div>
        </CardFooter>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            System Information
          </CardTitle>
          <CardDescription>
            Application version and system details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <Label className="text-sm">Version</Label>
              <p className="font-medium">1.0.0</p>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">Environment</Label>
              <Badge variant="outline">Production</Badge>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">API Status</Label>
              <Badge variant="success">Connected</Badge>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">Database</Label>
              <p className="font-medium">MongoDB Atlas</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-4">
          <Button variant="outline" className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            Check for Updates
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}