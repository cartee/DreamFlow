import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Music2, MapPin, Layers } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import EquipmentCard from '@/components/equipment/equipment-card';
import type { Equipment, EquipmentCategory, Location } from '@/types';

export default function EquipmentPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  const { data: equipment = [] } = useQuery<Equipment[]>({
    queryKey: ['/api/equipment', { category: selectedCategory !== 'all' ? selectedCategory : undefined, status: selectedStatus !== 'all' ? selectedStatus : undefined, location: selectedLocation !== 'all' ? selectedLocation : undefined, search: searchQuery || undefined }],
  });

  const { data: categories = [] } = useQuery<EquipmentCategory[]>({
    queryKey: ['/api/categories'],
  });

  const { data: locations = [] } = useQuery<Location[]>({
    queryKey: ['/api/locations'],
  });

  const filteredEquipment = equipment.filter(item => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return item.name.toLowerCase().includes(query) || item.tag.toLowerCase().includes(query);
    }
    return true;
  });

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedStatus('all');
    setSelectedLocation('all');
    setSearchQuery('');
  };

  const hasActiveFilters = selectedCategory !== 'all' || selectedStatus !== 'all' || selectedLocation !== 'all' || searchQuery;

  return (
    <div className="h-full overflow-y-auto">
      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-4">
        <div className="flex items-center space-x-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-equipment"
            />
          </div>
          <Button variant="outline" size="sm" className="p-3" data-testid="button-open-filters">
            <Music2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-auto min-w-32" data-testid="select-category">
              <div className="flex items-center">
                <Layers className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-auto min-w-32" data-testid="select-status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Available">Available</SelectItem>
              <SelectItem value="Reserved">Reserved</SelectItem>
              <SelectItem value="In-Service">In Service</SelectItem>
              <SelectItem value="Out-of-Service">Out of Service</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedLocation} onValueChange={setSelectedLocation}>
            <SelectTrigger className="w-auto min-w-32" data-testid="select-location">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Location" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>
                  {location.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="px-4 py-6">
        {filteredEquipment.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredEquipment.map((item) => (
              <EquipmentCard key={item.id} equipment={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Search className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Equipment Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {hasActiveFilters
                ? 'Try adjusting your filters to see more results.'
                : 'No equipment is currently available.'}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters-empty">
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
