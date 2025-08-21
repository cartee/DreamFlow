import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Camera, Upload, MapPin } from 'lucide-react';
import type { Equipment, Location } from '@/types';

const serviceRequestSchema = z.object({
  equipmentId: z.string().min(1, 'Equipment is required'),
  type: z.enum(['fuel', 'oil', 'attachment', 'other']),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  locationId: z.string().optional(),
  customLocation: z.string().optional(),
});

type ServiceRequestFormData = z.infer<typeof serviceRequestSchema>;

interface ServiceRequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  equipment?: Equipment;
  availableEquipment: Equipment[];
}

export default function ServiceRequestForm({ 
  isOpen, 
  onClose, 
  equipment, 
  availableEquipment 
}: ServiceRequestFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [photos, setPhotos] = useState<File[]>([]);
  const [useGPS, setUseGPS] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{lat: number, lng: number} | null>(null);

  const { data: locations = [] } = useQuery<Location[]>({
    queryKey: ['/api/locations'],
  });

  const form = useForm<ServiceRequestFormData>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: {
      equipmentId: equipment?.id || '',
      type: 'fuel',
      description: '',
      locationId: '',
      customLocation: '',
    },
  });

  const createServiceRequestMutation = useMutation({
    mutationFn: async (data: ServiceRequestFormData) => {
      // In a real app, upload photos first and get URLs
      const photoUrls: string[] = [];
      
      for (const photo of photos) {
        // Simulate photo upload
        const url = `https://example.com/photos/${Date.now()}-${photo.name}`;
        photoUrls.push(url);
      }

      const requestData = {
        ...data,
        requesterId: user?.id,
        photoUrls,
        lat: gpsCoords?.lat?.toString(),
        lng: gpsCoords?.lng?.toString(),
      };
      
      const response = await apiRequest('POST', '/api/service-requests', requestData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/service-requests'] });
      toast({
        title: 'Service Request Created',
        description: 'Your service request has been submitted successfully.',
      });
      onClose();
      form.reset();
      setPhotos([]);
      setGpsCoords(null);
      setUseGPS(false);
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create service request.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ServiceRequestFormData) => {
    createServiceRequestMutation.mutate(data);
  };

  const handlePhotoCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.multiple = true;
    
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      setPhotos(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
    };
    
    input.click();
  };

  const handlePhotoUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      setPhotos(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
    };
    
    input.click();
  };

  const getCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setUseGPS(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          toast({
            title: 'Location Captured',
            description: 'GPS coordinates have been recorded.',
          });
        },
        (error) => {
          setUseGPS(false);
          toast({
            title: 'Location Error',
            description: 'Unable to get your current location.',
            variant: 'destructive',
          });
        }
      );
    } else {
      toast({
        title: 'GPS Not Available',
        description: 'Your device does not support GPS location.',
        variant: 'destructive',
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const getServiceTypeDescription = (type: string) => {
    switch (type) {
      case 'fuel':
        return 'Request fuel delivery to equipment location';
      case 'oil':
        return 'Request oil/hydraulic fluid service';
      case 'attachment':
        return 'Request tool attachment or blade service';
      case 'other':
        return 'Other maintenance or service needs';
      default:
        return '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" data-testid="dialog-service-request">
        <DialogHeader>
          <DialogTitle>Request Service</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-service-request">
            <FormField
              control={form.control}
              name="equipmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Equipment</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={!!equipment}>
                    <FormControl>
                      <SelectTrigger data-testid="select-equipment">
                        <SelectValue placeholder="Select equipment" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableEquipment.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} ({item.tag})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-service-type">
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="fuel">Fuel Delivery</SelectItem>
                      <SelectItem value="oil">Oil/Hydraulic Service</SelectItem>
                      <SelectItem value="attachment">Attachment Service</SelectItem>
                      <SelectItem value="other">Other Service</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {getServiceTypeDescription(field.value)}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the service needed in detail..."
                      {...field}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location Selection */}
            <div className="space-y-3">
              <Label>Service Location</Label>
              
              <FormField
                control={form.control}
                name="locationId"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-location">
                          <SelectValue placeholder="Select a location" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">Custom Location</SelectItem>
                        {locations.map((location) => (
                          <SelectItem key={location.id} value={location.id}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {!form.watch('locationId') && (
                <FormField
                  control={form.control}
                  name="customLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          placeholder="Enter custom location description"
                          {...field}
                          data-testid="input-custom-location"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* GPS Location */}
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={getCurrentLocation}
                  disabled={useGPS}
                  className="flex-1"
                  data-testid="button-get-gps"
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  {useGPS ? 'Getting Location...' : 'Use Current Location'}
                </Button>
                {gpsCoords && (
                  <div className="flex-1 text-sm text-gray-600 dark:text-gray-400 flex items-center">
                    GPS: {gpsCoords.lat.toFixed(4)}, {gpsCoords.lng.toFixed(4)}
                  </div>
                )}
              </div>
            </div>

            {/* Photo Capture */}
            <div>
              <Label>Photos (Optional)</Label>
              <div className="mt-2 space-y-3">
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePhotoCapture}
                    className="flex-1"
                    data-testid="button-capture-photo"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Take Photo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePhotoUpload}
                    className="flex-1"
                    data-testid="button-upload-photo"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>

                {photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(photo)}
                          alt={`Service photo ${index + 1}`}
                          className="w-full h-20 object-cover rounded-lg"
                          data-testid={`img-photo-${index}`}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                          onClick={() => removePhoto(index)}
                          data-testid={`button-remove-photo-${index}`}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Add photos to help technicians understand the service needed.
                </p>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={createServiceRequestMutation.isPending}
                data-testid="button-submit"
              >
                {createServiceRequestMutation.isPending ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
