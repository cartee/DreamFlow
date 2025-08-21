import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarCheck, Clock, AlertTriangle, Wrench } from 'lucide-react';
import type { DashboardStats, Reservation, Issue } from '@/types';

export default function HomePage() {
  const { user } = useAuth();

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
    enabled: !!user,
  });

  const { data: upcomingReservations } = useQuery<Reservation[]>({
    queryKey: ['/api/reservations', 'upcoming'],
    enabled: !!user,
  });

  const { data: activeIssues } = useQuery<Issue[]>({
    queryKey: ['/api/issues', 'active'],
    enabled: !!user,
  });

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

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
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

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

  return (
    <div className="h-full overflow-y-auto">
      {/* Dashboard Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-medium text-gray-900 dark:text-white">Dashboard</h2>
            <p className="text-gray-600 dark:text-gray-400" data-testid="text-current-datetime">
              {formatDateTime(new Date())}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 dark:text-gray-400">Active Crew</div>
            <div className="font-medium text-gray-900 dark:text-white" data-testid="text-active-crew">
              {user?.crewId ? 'Landscaping Team A' : 'No Crew Assigned'}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-4 py-6 bg-gray-50 dark:bg-gray-900">
        <div className="grid grid-cols-2 gap-4">
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <CalendarCheck className="h-5 w-5 text-primary-600" />
                </div>
                <div className="ml-3">
                  <div className="text-2xl font-semibold text-gray-900 dark:text-white" data-testid="stat-active-reservations">
                    {stats?.activeReservations || 0}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Active Reservations</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div className="ml-3">
                  <div className="text-2xl font-semibold text-gray-900 dark:text-white" data-testid="stat-due-soon">
                    {stats?.dueSoon || 0}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Due Soon</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Next Reservations */}
      <div className="px-4 py-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
          <CalendarCheck className="mr-2 h-5 w-5" />
          Next Reservations
        </h3>

        {upcomingReservations && upcomingReservations.length > 0 ? (
          <div className="space-y-3">
            {upcomingReservations.slice(0, 3).map((reservation) => (
              <Card key={reservation.id} className="shadow-sm border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <img
                        src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"
                        alt="Equipment"
                        className="w-16 h-16 rounded-lg object-cover"
                        data-testid={`img-equipment-${reservation.id}`}
                      />
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white" data-testid={`text-equipment-name-${reservation.id}`}>
                          {reservation.equipment?.name || 'Unknown Equipment'}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-equipment-tag-${reservation.id}`}>
                          {reservation.equipment?.tag || 'No Tag'}
                        </p>
                        <div className="flex items-center mt-1">
                          <Clock className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-reservation-time-${reservation.id}`}>
                            {new Date(reservation.startsAt).toLocaleDateString()} {new Date(reservation.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(reservation.endsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Badge className={getStatusColor(reservation.status)} data-testid={`badge-status-${reservation.id}`}>
                      {reservation.status}
                    </Badge>
                  </div>
                  <div className="mt-3 flex space-x-2">
                    <Button className="flex-1 ripple" data-testid={`button-start-use-${reservation.id}`}>
                      Start Use
                    </Button>
                    <Button variant="outline" className="ripple" data-testid={`button-details-${reservation.id}`}>
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="shadow-sm">
            <CardContent className="p-6 text-center">
              <CalendarCheck className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Upcoming Reservations</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">You don't have any equipment reserved for the near future.</p>
              <Button data-testid="button-create-reservation">
                Create Reservation
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Equipment Issues */}
      <div className="px-4 py-6 bg-gray-50 dark:bg-gray-900">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
          <AlertTriangle className="mr-2 h-5 w-5 text-red-500" />
          Equipment Issues
        </h3>

        {activeIssues && activeIssues.length > 0 ? (
          <div className="space-y-3">
            {activeIssues.slice(0, 2).map((issue) => (
              <Card key={issue.id} className="shadow-sm border border-red-200">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <img
                      src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=80&h=80"
                      alt="Equipment with issue"
                      className="w-16 h-16 rounded-lg object-cover"
                      data-testid={`img-issue-equipment-${issue.id}`}
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-white" data-testid={`text-issue-equipment-${issue.id}`}>
                        {issue.equipment?.name || 'Unknown Equipment'}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-issue-equipment-tag-${issue.id}`}>
                        {issue.equipment?.tag || 'No Tag'}
                      </p>
                      <p className="text-sm text-red-600 mt-1" data-testid={`text-issue-description-${issue.id}`}>
                        {issue.description}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <Badge className={getSeverityColor(issue.severity)} data-testid={`badge-severity-${issue.id}`}>
                          {issue.severity.toUpperCase()} Priority
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400" data-testid={`text-issue-time-${issue.id}`}>
                          Reported {issue.createdAt ? new Date(issue.createdAt).toRelativeTimeString() : 'recently'}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="shadow-sm">
            <CardContent className="p-6 text-center">
              <AlertTriangle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Active Issues</h3>
              <p className="text-gray-600 dark:text-gray-400">All equipment is functioning properly.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
