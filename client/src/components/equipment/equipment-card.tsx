import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, QrCode, Clock, Layers } from 'lucide-react';
import type { Equipment } from '@/types';

interface EquipmentCardProps {
  equipment: Equipment;
}

export default function EquipmentCard({ equipment }: EquipmentCardProps) {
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
  const isReserved = equipment.status === 'Reserved';

  return (
    <Card className="shadow-sm border overflow-hidden" data-testid={`card-equipment-${equipment.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          <img
            src={equipment.photoUrls?.[0] || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"}
            alt={equipment.name}
            className="w-20 h-20 rounded-lg object-cover"
            data-testid={`img-equipment-${equipment.id}`}
          />
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white" data-testid={`text-equipment-name-${equipment.id}`}>
                  {equipment.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-equipment-tag-${equipment.id}`}>
                  {equipment.tag}
                </p>
                {equipment.location && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center" data-testid={`text-equipment-location-${equipment.id}`}>
                    <MapPin className="h-3 w-3 mr-1" />
                    {equipment.location.name}
                  </p>
                )}
              </div>
              <Badge className={getStatusColor(equipment.status)} data-testid={`badge-equipment-status-${equipment.id}`}>
                {equipment.status}
              </Badge>
            </div>

            <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
              {equipment.category && (
                <span className="flex items-center" data-testid={`text-equipment-category-${equipment.id}`}>
                  <Layers className="h-3 w-3 mr-1" />
                  {equipment.category.name}
                </span>
              )}
              <span className="flex items-center" data-testid={`text-equipment-next-${equipment.id}`}>
                <Clock className="h-3 w-3 mr-1" />
                {isReserved ? 'Reserved' : 'Available'}
              </span>
            </div>

            <div className="mt-4 flex space-x-2">
              {canReserve ? (
                <Button className="flex-1 ripple" data-testid={`button-reserve-${equipment.id}`}>
                  Reserve
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  className="flex-1 cursor-not-allowed"
                  disabled
                  data-testid={`button-unavailable-${equipment.id}`}
                >
                  {equipment.status === 'Reserved' ? 'Reserved' : 'Unavailable'}
                </Button>
              )}
              <Link href={`/equipment/${equipment.id}`}>
                <Button variant="outline" className="ripple" data-testid={`button-details-${equipment.id}`}>
                  Details
                </Button>
              </Link>
              <Button variant="outline" size="sm" className="p-2 ripple" data-testid={`button-qr-${equipment.id}`}>
                <QrCode className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
