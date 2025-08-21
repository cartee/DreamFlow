import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { ArrowLeft, Calendar, MapPin, QrCode, AlertTriangle, Wrench, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { Equipment, Reservation, Issue, ServiceLog } from '@/types';

interface EquipmentDetailPageProps {
  equipmentId: string;
}

export default function EquipmentDetailPage({ equipmentId }: EquipmentDetailPageProps) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: equipment, isLoading } = useQuery<Equipment>({
    queryKey: ['/api/equipment', equipmentId],
  });

  const { data: reservations = [] } = useQuery<Reservation[]>({
    queryKey: ['/api/reservations', 'equipment', equipmentId],
    enabled: !!equipmentId,
  });

  const { data: issues = [] } = useQuery<Issue[]>({
    queryKey: ['/api/issues', 'equipment', equipmentId],
    enabled: !!equipmentId,
  });

  const { data: serviceLogs = [] } = useQuery<ServiceLog[]>({
    queryKey: ['/api/service-logs', 'equipment', equipmentId],
    enabled: !!equipmentId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const response = await apiRequest('PATCH', `/api/equipment/${equipmentId}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/equipment', equipmentId] });
      toast({
        title: 'Status Updated',
        description: 'Equipment status has been updated successfully.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update equipment status.',
        variant: 'destructive',
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h2 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Equipment Not Found</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">The requested equipment could not be found.</p>
        <Button onClick={() => navigate('/equipment')} data-testid="button-back-to-equipment">
          Back to Equipment
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'status-available';
      case 'Reserved':
        return 'status-reserved';
      case 'Out-of-Service':
        return 'status-out-of-service';
      case 'In-Service':
        return 'status-in-service';
      case 'Checked-Out':
        return 'status-checked-out';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const canReserve = equipment.status === 'Available';
  const canStartUse = equipment.status === 'Reserved';

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="flex items-center space-x-3 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/equipment')}
            className="ripple"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-medium text-gray-900 dark:text-white">Equipment Details</h1>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Equipment Info Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <img
                src={equipment.photoUrls?.[0] || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=120&h=120"}
                alt={equipment.name}
                className="w-24 h-24 rounded-lg object-cover"
                data-testid="img-equipment"
              />
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-medium text-gray-900 dark:text-white" data-testid="text-equipment-name">
                      {equipment.name}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400" data-testid="text-equipment-tag">
                      {equipment.tag}
                    </p>
                    {equipment.location && (
                      <div className="flex items-center mt-2 text-sm text-gray-500 dark:text-gray-400">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span data-testid="text-equipment-location">{equipment.location.name}</span>
                      </div>
                    )}
                  </div>
                  <Badge className={getStatusColor(equipment.status)} data-testid="badge-equipment-status">
                    {equipment.status}
                  </Badge>
                </div>

                {/* Specifications */}
                {equipment.specs && (
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    {Object.entries(equipment.specs).map(([key, value]) => (
                      <div key={key}>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{key}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400" data-testid={`spec-${key}`}>
                          {String(value)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex space-x-3">
              {canReserve && (
                <Button className="flex-1 ripple" data-testid="button-reserve">
                  <Calendar className="h-4 w-4 mr-2" />
                  Reserve
                </Button>
              )}
              {canStartUse && (
                <Button className="flex-1 ripple" data-testid="button-start-use">
                  Start Use
                </Button>
              )}
              <Button variant="outline" className="ripple" data-testid="button-report-issue">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Report Issue
              </Button>
              <Button variant="outline" className="ripple" data-testid="button-request-service">
                <Wrench className="h-4 w-4 mr-2" />
                Service
              </Button>
              <Button variant="outline" size="sm" className="ripple" data-testid="button-show-qr">
                <QrCode className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for additional information */}
        <Tabs defaultValue="reservations" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="reservations" data-testid="tab-reservations">Reservations</TabsTrigger>
            <TabsTrigger value="issues" data-testid="tab-issues">Issues</TabsTrigger>
            <TabsTrigger value="service" data-testid="tab-service">Service</TabsTrigger>
          </TabsList>

          <TabsContent value="reservations" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Reservation History</CardTitle>
              </CardHeader>
              <CardContent>
                {reservations.length > 0 ? (
                  <div className="space-y-3">
                    {reservations.slice(0, 5).map((reservation) => (
                      <div key={reservation.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-reservation-user-${reservation.id}`}>
                            {reservation.user?.name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-reservation-time-${reservation.id}`}>
                            {new Date(reservation.startsAt).toLocaleDateString()} - {new Date(reservation.endsAt).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge className={getStatusColor(reservation.status)} data-testid={`badge-reservation-status-${reservation.id}`}>
                          {reservation.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No reservations found for this equipment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="issues" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Issue History</CardTitle>
              </CardHeader>
              <CardContent>
                {issues.length > 0 ? (
                  <div className="space-y-3">
                    {issues.slice(0, 5).map((issue) => (
                      <div key={issue.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-issue-description-${issue.id}`}>
                              {issue.description}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1" data-testid={`text-issue-reporter-${issue.id}`}>
                              Reported by {issue.reporter?.name || 'Unknown User'} on {issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'Unknown date'}
                            </div>
                          </div>
                          <Badge className={getStatusColor(issue.status)} data-testid={`badge-issue-status-${issue.id}`}>
                            {issue.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <AlertTriangle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No issues reported for this equipment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="service" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Service History</CardTitle>
              </CardHeader>
              <CardContent>
                {serviceLogs.length > 0 ? (
                  <div className="space-y-3">
                    {serviceLogs.slice(0, 5).map((log) => (
                      <div key={log.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-service-notes-${log.id}`}>
                          {log.notes}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mt-1" data-testid={`text-service-tech-${log.id}`}>
                          Serviced by {log.tech?.name || 'Unknown Tech'} on {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : 'Unknown date'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Wrench className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">No service history for this equipment.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
