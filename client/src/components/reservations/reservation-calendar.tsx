import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Reservation } from '@/types';

interface ReservationCalendarProps {
  reservations: Reservation[];
}

export default function ReservationCalendar({ reservations }: ReservationCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getWeekDates = (date: Date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const weekDate = new Date(startOfWeek);
      weekDate.setDate(startOfWeek.getDate() + i);
      dates.push(weekDate);
    }
    return dates;
  };

  const getReservationsForDate = (date: Date) => {
    const dateStr = date.toDateString();
    return reservations.filter(reservation => {
      const startDate = new Date(reservation.startsAt).toDateString();
      const endDate = new Date(reservation.endsAt).toDateString();
      return startDate === dateStr || endDate === dateStr;
    });
  };

  const formatWeekRange = (dates: Date[]) => {
    const start = dates[0];
    const end = dates[6];
    
    if (start.getMonth() === end.getMonth()) {
      return `${start.toLocaleDateString('en-US', { month: 'long' })} ${start.getDate()}-${end.getDate()}, ${start.getFullYear()}`;
    } else {
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${start.getFullYear()}`;
    }
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  const getReservationColor = (index: number) => {
    const colors = [
      'bg-primary-100 text-primary-800',
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-yellow-100 text-yellow-800',
      'bg-purple-100 text-purple-800',
    ];
    return colors[index % colors.length];
  };

  const weekDates = getWeekDates(currentDate);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div>
      {/* Calendar Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 mb-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigateWeek('prev')}
            className="p-2 rounded-lg ripple"
            data-testid="button-prev-week"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white" data-testid="text-week-range">
            {formatWeekRange(weekDates)}
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigateWeek('next')}
            className="p-2 rounded-lg ripple"
            data-testid="button-next-week"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {dayNames.map((day, index) => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 dark:text-gray-400 py-2" data-testid={`header-day-${index}`}>
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {weekDates.map((date, dateIndex) => {
          const dayReservations = getReservationsForDate(date);
          const isToday = date.toDateString() === new Date().toDateString();
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;

          return (
            <Card
              key={date.toISOString()}
              className={`min-h-32 ${isWeekend ? 'bg-gray-50 dark:bg-gray-800' : 'bg-white dark:bg-gray-900'}`}
              data-testid={`calendar-day-${dateIndex}`}
            >
              <CardContent className="p-2">
                <div className={`text-sm font-medium mb-2 ${isToday ? 'text-primary font-bold' : 'text-gray-900 dark:text-white'}`} data-testid={`date-${dateIndex}`}>
                  {date.getDate()}
                </div>
                <div className="space-y-1">
                  {dayReservations.slice(0, 3).map((reservation, index) => (
                    <div
                      key={reservation.id}
                      className={`text-xs px-2 py-1 rounded truncate ${getReservationColor(index)}`}
                      data-testid={`reservation-${reservation.id}`}
                    >
                      {reservation.equipment?.name || 'Unknown Equipment'}
                    </div>
                  ))}
                  {dayReservations.length > 3 && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 px-2" data-testid={`more-reservations-${dateIndex}`}>
                      +{dayReservations.length - 3} more
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-primary-100 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">My Reservations</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-100 rounded"></div>
          <span className="text-gray-600 dark:text-gray-400">Crew Reservations</span>
        </div>
      </div>
    </div>
  );
}
