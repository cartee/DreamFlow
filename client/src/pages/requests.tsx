import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, AlertTriangle, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Issue, ServiceRequest } from '@/types';

export default function RequestsPage() {
  const [activeTab, setActiveTab] = useState('issues');

  const { data: issues = [] } = useQuery<Issue[]>({
    queryKey: ['/api/issues'],
  });

  const { data: serviceRequests = [] } = useQuery<ServiceRequest[]>({
    queryKey: ['/api/service-requests'],
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'med':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'assigned':
        return 'bg-orange-100 text-orange-800';
      case 'resolved':
      case 'done':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceTypeColor = (type: string) => {
    switch (type) {
      case 'fuel':
        return 'bg-blue-100 text-blue-800';
      case 'oil':
        return 'bg-yellow-100 text-yellow-800';
      case 'attachment':
        return 'bg-purple-100 text-purple-800';
      case 'other':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-medium text-gray-900 dark:text-white">Requests</h2>
          <Button className="ripple" data-testid="button-new-request">
            <Plus className="h-4 w-4 mr-2" />
            New
          </Button>
        </div>

        {/* Request Type Toggle */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="issues" className="flex items-center" data-testid="tab-issues">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Issues
            </TabsTrigger>
            <TabsTrigger value="service" className="flex items-center" data-testid="tab-service">
              <Wrench className="h-4 w-4 mr-2" />
              Service
            </TabsTrigger>
          </TabsList>

          <TabsContent value="issues" className="mt-6">
            <div className="px-4 space-y-4">
              {issues.length > 0 ? (
                issues.map((issue) => (
                  <Card key={issue.id} className="shadow-sm border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <AlertTriangle className="h-6 w-6 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900 dark:text-white" data-testid={`text-issue-equipment-${issue.id}`}>
                              {issue.equipment?.name || 'Unknown Equipment'}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-issue-description-${issue.id}`}>
                              {issue.description}
                            </p>
                            <div className="flex items-center mt-2 space-x-4">
                              <span className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-issue-reported-${issue.id}`}>
                                Reported {issue.createdAt ? formatTimeAgo(issue.createdAt) : 'recently'}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-issue-reporter-${issue.id}`}>
                                by {issue.reporter?.name || 'Unknown User'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Badge className={getSeverityColor(issue.severity)} data-testid={`badge-issue-severity-${issue.id}`}>
                          {issue.severity.toUpperCase()}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(issue.status)} data-testid={`badge-issue-status-${issue.id}`}>
                            {issue.status.replace('_', ' ')}
                          </Badge>
                          {issue.assignedTech && (
                            <span className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-issue-assigned-${issue.id}`}>
                              Assigned to {issue.assignedTech.name}
                            </span>
                          )}
                        </div>
                        <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10 ripple" data-testid={`button-view-issue-${issue.id}`}>
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="shadow-sm">
                  <CardContent className="p-6 text-center">
                    <AlertTriangle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Issues Reported</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">All equipment is functioning properly.</p>
                    <Button data-testid="button-report-first-issue">
                      Report an Issue
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="service" className="mt-6">
            <div className="px-4 space-y-4">
              {serviceRequests.length > 0 ? (
                serviceRequests.map((request) => (
                  <Card key={request.id} className="shadow-sm border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Wrench className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900 dark:text-white" data-testid={`text-service-title-${request.id}`}>
                              {request.type.charAt(0).toUpperCase() + request.type.slice(1)} Service
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-service-description-${request.id}`}>
                              {request.description}
                            </p>
                            <div className="flex items-center mt-2 space-x-4">
                              <span className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-service-requested-${request.id}`}>
                                Requested {request.createdAt ? formatTimeAgo(request.createdAt) : 'recently'}
                              </span>
                              {request.location && (
                                <span className="flex items-center text-xs text-gray-500 dark:text-gray-400" data-testid={`text-service-location-${request.id}`}>
                                  <span className="material-icons text-xs mr-1">location_on</span>
                                  {request.location.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge className={getServiceTypeColor(request.type)} data-testid={`badge-service-type-${request.id}`}>
                          {request.type}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between">
                        <Badge className={getStatusColor(request.status)} data-testid={`badge-service-status-${request.id}`}>
                          {request.status.replace('_', ' ')}
                        </Badge>
                        <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10 ripple" data-testid={`button-view-service-${request.id}`}>
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="shadow-sm">
                  <CardContent className="p-6 text-center">
                    <Wrench className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Service Requests</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">You haven't made any service requests yet.</p>
                    <Button data-testid="button-create-first-service-request">
                      Request Service
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
