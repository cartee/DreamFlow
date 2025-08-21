import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Calendar, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ReservationCalendar from '@/components/reservations/reservation-calendar';
import type { Reservation } from '@/types';
import { useAuth } from '@/hooks/use-auth';

export default function ReservationsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('calendar');

  const { data: userReservations = [] } = useQuery<Reservation[]>({
    queryKey: ['/api/reservations', 'user', user?.id],
    enabled: !!user,
  });

  const { data: crewReservations = [] } = useQuery<Reservation[]>({
    queryKey: ['/api/reservations', 'crew', user?.crewId],
    enabled: !!user?.crewId,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'canceled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatReservationTime = (reservation: Reservation) => {
    const start = new Date(reservation.startsAt);
    const end = new Date(reservation.endsAt);
    
    if (start.toDateString() === end.toDateString()) {
      return `${start.toLocaleDateString()} ${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return `${start.toLocaleDateString()} ${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleDateString()} ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-medium text-gray-900 dark:text-white">Reservations</h2>
          <Button className="ripple" data-testid="button-new-reservation">
            <Plus className="h-4 w-4 mr-2" />
            New
          </Button>
        </div>

        {/* View Toggle */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calendar" className="flex items-center" data-testid="tab-calendar">
              <Calendar className="h-4 w-4 mr-2" />
              Calendar
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center" data-testid="tab-list">
              <List className="h-4 w-4 mr-2" />
              List
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="mt-6">
            <ReservationCalendar reservations={[...userReservations, ...crewReservations]} />
          </TabsContent>

          <TabsContent value="list" className="mt-6">
            <div className="space-y-4">
              {/* My Reservations */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">My Reservations</h3>
                {userReservations.length > 0 ? (
                  <div className="space-y-3">
                    {userReservations.map((reservation) => (
                      <Card key={reservation.id} className="shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-3 h-3 bg-primary rounded-full"></div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-white" data-testid={`text-reservation-equipment-${reservation.id}`}>
                                  {reservation.equipment?.name || 'Unknown Equipment'}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-reservation-time-${reservation.id}`}>
                                  {formatReservationTime(reservation)}
                                </p>
                              </div>
                            </div>
                            <Badge className={getStatusColor(reservation.status)} data-testid={`badge-reservation-status-${reservation.id}`}>
                              {reservation.status}
                            </Badge>
                          </div>
                          <div className="mt-3 flex space-x-2">
                            {reservation.status === 'approved' && (
                              <Button size="sm" className="ripple" data-testid={`button-start-reservation-${reservation.id}`}>
                                Start Use
                              </Button>
                            )}
                            <Button variant="outline" size="sm" className="ripple" data-testid={`button-edit-reservation-${reservation.id}`}>
                              Edit
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600 border-red-300 hover:bg-red-50 ripple" data-testid={`button-cancel-reservation-${reservation.id}`}>
                              Cancel
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-sm">
                    <CardContent className="p-6 text-center">
                      <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Reservations</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">You don't have any equipment reservations.</p>
                      <Button data-testid="button-create-first-reservation">
                        Create Your First Reservation
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Crew Reservations (if user is crew lead) */}
              {user?.role === 'CrewLead' && crewReservations.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Crew Reservations</h3>
                  <div className="space-y-3">
                    {crewReservations.filter(r => r.userId !== user.id).map((reservation) => (
                      <Card key={reservation.id} className="shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-white" data-testid={`text-crew-reservation-equipment-${reservation.id}`}>
                                  {reservation.equipment?.name || 'Unknown Equipment'}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-crew-reservation-time-${reservation.id}`}>
                                  {formatReservationTime(reservation)}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-crew-reservation-user-${reservation.id}`}>
                                  Reserved by {reservation.user?.name || 'Unknown User'}
                                </p>
                              </div>
                            </div>
                            <Badge className={getStatusColor(reservation.status)} data-testid={`badge-crew-reservation-status-${reservation.id}`}>
                              {reservation.status}
                            </Badge>
                          </div>
                          {reservation.status === 'pending' && (
                            <div className="mt-3 flex space-x-2">
                              <Button size="sm" className="ripple" data-testid={`button-approve-reservation-${reservation.id}`}>
                                Approve
                              </Button>
                              <Button variant="outline" size="sm" className="text-red-600 border-red-300 hover:bg-red-50 ripple" data-testid={`button-reject-reservation-${reservation.id}`}>
                                Reject
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
