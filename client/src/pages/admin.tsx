import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Bolt, MapPin, Layers, BarChart3, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import type { User, Equipment, Crew, EquipmentCategory, Location, AuditLog, DashboardStats } from '@/types';

export default function AdminPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Redirect if not admin
  if (user?.role !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <h2 className="text-xl font-medium text-gray-900 dark:text-white mb-2">Access Denied</h2>
        <p className="text-gray-600 dark:text-gray-400">You don't have permission to access this page.</p>
      </div>
    );
  }

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  const { data: equipment = [] } = useQuery<Equipment[]>({
    queryKey: ['/api/equipment'],
  });

  const { data: crews = [] } = useQuery<Crew[]>({
    queryKey: ['/api/crews'],
  });

  const { data: categories = [] } = useQuery<EquipmentCategory[]>({
    queryKey: ['/api/categories'],
  });

  const { data: locations = [] } = useQuery<Location[]>({
    queryKey: ['/api/locations'],
  });

  const { data: auditLogs = [] } = useQuery<AuditLog[]>({
    queryKey: ['/api/audit-logs'],
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-100 text-purple-800';
      case 'ShopTech':
        return 'bg-blue-100 text-blue-800';
      case 'CrewLead':
        return 'bg-green-100 text-green-800';
      case 'CrewMember':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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

  return (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <h1 className="text-2xl font-medium text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage users, equipment, and system settings</p>
      </div>

      <div className="px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="equipment" data-testid="tab-equipment">Equipment</TabsTrigger>
            <TabsTrigger value="audit" data-testid="tab-audit">Audit</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="ml-3">
                      <div className="text-2xl font-semibold text-gray-900 dark:text-white" data-testid="stat-total-users">
                        {users.length}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Total Users</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Bolt className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="ml-3">
                      <div className="text-2xl font-semibold text-gray-900 dark:text-white" data-testid="stat-total-equipment">
                        {equipment.length}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Equipment</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="ml-3">
                      <div className="text-2xl font-semibold text-gray-900 dark:text-white" data-testid="stat-total-crews">
                        {crews.length}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Crews</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div className="ml-3">
                      <div className="text-2xl font-semibold text-gray-900 dark:text-white" data-testid="stat-total-locations">
                        {locations.length}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Locations</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <Button className="h-20 flex flex-col items-center justify-center" data-testid="button-add-user">
                    <Users className="h-6 w-6 mb-2" />
                    Add User
                  </Button>
                  <Button className="h-20 flex flex-col items-center justify-center" data-testid="button-add-equipment">
                    <Bolt className="h-6 w-6 mb-2" />
                    Add Equipment
                  </Button>
                  <Button className="h-20 flex flex-col items-center justify-center" data-testid="button-add-location">
                    <MapPin className="h-6 w-6 mb-2" />
                    Add Location
                  </Button>
                  <Button className="h-20 flex flex-col items-center justify-center" data-testid="button-add-category">
                    <Layers className="h-6 w-6 mb-2" />
                    Add Category
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  User Management
                  <Button size="sm" data-testid="button-create-user">
                    <Users className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <Users className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-user-name-${user.id}`}>
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-user-email-${user.id}`}>
                            {user.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getRoleColor(user.role)} data-testid={`badge-user-role-${user.id}`}>
                          {user.role}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-edit-user-${user.id}`}>
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="equipment" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Equipment Management
                  <Button size="sm" data-testid="button-create-equipment">
                    <Bolt className="h-4 w-4 mr-2" />
                    Add Equipment
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {equipment.slice(0, 10).map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <img
                          src={item.photoUrls?.[0] || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover"
                          data-testid={`img-equipment-${item.id}`}
                        />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-equipment-name-${item.id}`}>
                            {item.name}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-equipment-tag-${item.id}`}>
                            {item.tag}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(item.status)} data-testid={`badge-equipment-status-${item.id}`}>
                          {item.status}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-edit-equipment-${item.id}`}>
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Audit Log</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {auditLogs.slice(0, 20).map((log) => (
                    <div key={log.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white" data-testid={`text-audit-action-${log.id}`}>
                            {log.action} {log.entity}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-audit-actor-${log.id}`}>
                            by {log.actor?.name || 'System'} on {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : 'Unknown date'}
                          </div>
                        </div>
                        <Badge variant="outline" data-testid={`badge-audit-entity-${log.id}`}>
                          {log.entity}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
