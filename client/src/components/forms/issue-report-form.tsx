import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import { Camera, Upload } from 'lucide-react';
import type { Equipment } from '@/types';

const issueReportSchema = z.object({
  equipmentId: z.string().min(1, 'Equipment is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  severity: z.enum(['low', 'med', 'high']),
  markOutOfService: z.boolean().default(false),
});

type IssueReportFormData = z.infer<typeof issueReportSchema>;

interface IssueReportFormProps {
  isOpen: boolean;
  onClose: () => void;
  equipment?: Equipment;
  availableEquipment: Equipment[];
}

export default function IssueReportForm({ 
  isOpen, 
  onClose, 
  equipment, 
  availableEquipment 
}: IssueReportFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [photos, setPhotos] = useState<File[]>([]);

  const form = useForm<IssueReportFormData>({
    resolver: zodResolver(issueReportSchema),
    defaultValues: {
      equipmentId: equipment?.id || '',
      description: '',
      severity: 'med',
      markOutOfService: false,
    },
  });

  const createIssueMutation = useMutation({
    mutationFn: async (data: IssueReportFormData) => {
      // In a real app, upload photos first and get URLs
      const photoUrls: string[] = [];
      
      for (const photo of photos) {
        // Simulate photo upload
        const url = `https://example.com/photos/${Date.now()}-${photo.name}`;
        photoUrls.push(url);
      }

      const issueData = {
        ...data,
        reporterId: user?.id,
        photoUrls,
      };
      
      const response = await apiRequest('POST', '/api/issues', issueData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/issues'] });
      queryClient.invalidateQueries({ queryKey: ['/api/equipment'] });
      toast({
        title: 'Issue Reported',
        description: 'Your issue report has been submitted successfully.',
      });
      onClose();
      form.reset();
      setPhotos([]);
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to report issue.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: IssueReportFormData) => {
    createIssueMutation.mutate(data);
  };

  const handlePhotoCapture = () => {
    // In a real app, this would open camera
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

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-issue-report">
        <DialogHeader>
          <DialogTitle>Report Issue</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-issue-report">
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
              name="severity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Severity</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-severity">
                        <SelectValue placeholder="Select severity" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low - Minor issue</SelectItem>
                      <SelectItem value="med">Medium - Affects operation</SelectItem>
                      <SelectItem value="high">High - Safety concern</SelectItem>
                    </SelectContent>
                  </Select>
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
                      placeholder="Describe the issue in detail..."
                      {...field}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Photo Capture */}
            <div>
              <Label>Photos</Label>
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
                          alt={`Issue photo ${index + 1}`}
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
              </div>
            </div>

            <FormField
              control={form.control}
              name="markOutOfService"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-mark-out-of-service"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Mark equipment as out of service
                    </FormLabel>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      This will prevent new reservations until the issue is resolved.
                    </p>
                  </div>
                </FormItem>
              )}
            />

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
                disabled={createIssueMutation.isPending}
                data-testid="button-submit"
              >
                {createIssueMutation.isPending ? 'Reporting...' : 'Report Issue'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
