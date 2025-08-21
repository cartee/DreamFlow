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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/use-auth';
import type { Equipment } from '@/types';

const reservationSchema = z.object({
  equipmentId: z.string().min(1, 'Equipment is required'),
  startsAt: z.string().min(1, 'Start time is required'),
  endsAt: z.string().min(1, 'End time is required'),
  notes: z.string().optional(),
});

type ReservationFormData = z.infer<typeof reservationSchema>;

interface ReservationFormProps {
  isOpen: boolean;
  onClose: () => void;
  equipment?: Equipment;
  availableEquipment: Equipment[];
}

export default function ReservationForm({ 
  isOpen, 
  onClose, 
  equipment, 
  availableEquipment 
}: ReservationFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ReservationFormData>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      equipmentId: equipment?.id || '',
      startsAt: '',
      endsAt: '',
      notes: '',
    },
  });

  const createReservationMutation = useMutation({
    mutationFn: async (data: ReservationFormData) => {
      const reservationData = {
        ...data,
        userId: user?.id,
        crewId: user?.crewId,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
      };
      
      const response = await apiRequest('POST', '/api/reservations', reservationData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reservations'] });
      toast({
        title: 'Reservation Created',
        description: 'Your equipment reservation has been submitted for approval.',
      });
      onClose();
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create reservation.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ReservationFormData) => {
    // Validate that end time is after start time
    const startTime = new Date(data.startsAt);
    const endTime = new Date(data.endsAt);
    
    if (endTime <= startTime) {
      toast({
        title: 'Invalid Time Range',
        description: 'End time must be after start time.',
        variant: 'destructive',
      });
      return;
    }

    // Validate minimum duration (30 minutes)
    const duration = endTime.getTime() - startTime.getTime();
    const minDuration = 30 * 60 * 1000; // 30 minutes in milliseconds
    
    if (duration < minDuration) {
      toast({
        title: 'Invalid Duration',
        description: 'Minimum reservation duration is 30 minutes.',
        variant: 'destructive',
      });
      return;
    }

    createReservationMutation.mutate(data);
  };

  const getQuickTimeOptions = () => {
    const now = new Date();
    const options = [];

    // Today PM
    const todayPM = new Date(now);
    todayPM.setHours(14, 0, 0, 0);
    if (todayPM > now) {
      options.push({
        label: 'Today 2:00 PM',
        value: todayPM.toISOString().slice(0, 16),
      });
    }

    // Tomorrow AM
    const tomorrowAM = new Date(now);
    tomorrowAM.setDate(now.getDate() + 1);
    tomorrowAM.setHours(8, 0, 0, 0);
    options.push({
      label: 'Tomorrow 8:00 AM',
      value: tomorrowAM.toISOString().slice(0, 16),
    });

    // Next Week
    const nextWeek = new Date(now);
    nextWeek.setDate(now.getDate() + 7);
    nextWeek.setHours(9, 0, 0, 0);
    options.push({
      label: 'Next Week',
      value: nextWeek.toISOString().slice(0, 16),
    });

    return options;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-reservation-form">
        <DialogHeader>
          <DialogTitle>Create Reservation</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-reservation">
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

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startsAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        {...field}
                        data-testid="input-start-time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endsAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        {...field}
                        data-testid="input-end-time"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Quick Time Presets */}
            <div>
              <Label className="text-sm text-gray-600 dark:text-gray-400">Quick Presets</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {getQuickTimeOptions().map((option) => (
                  <Button
                    key={option.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      form.setValue('startsAt', option.value);
                      // Set end time to 4 hours later
                      const endTime = new Date(option.value);
                      endTime.setHours(endTime.getHours() + 4);
                      form.setValue('endsAt', endTime.toISOString().slice(0, 16));
                    }}
                    data-testid={`button-preset-${option.label.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add any special instructions or notes..."
                      {...field}
                      data-testid="textarea-notes"
                    />
                  </FormControl>
                  <FormMessage />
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
                disabled={createReservationMutation.isPending}
                data-testid="button-submit"
              >
                {createReservationMutation.isPending ? 'Creating...' : 'Create Reservation'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
