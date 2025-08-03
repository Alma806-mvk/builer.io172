import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../styles/professionalCalendar.css";
import {
  Calendar,
  Clock,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  Settings,
  Download,
  Upload,
  Share2,
  Bell,
  BellOff,
  MapPin,
  Users,
  Video,
  Image,
  FileText,
  Mic,
  Camera,
  Sparkles,
  Target,
  TrendingUp,
  BarChart3,
  Zap,
  Globe,
  Smartphone,
  Monitor,
  Copy,
  Check,
  AlertCircle,
  CheckCircle,
  Info,
  Star,
  Heart,
  MessageSquare,
  Hash,
  Tag,
  Layers,
  Grid3X3,
  List,
  Maximize,
  Minimize,
  RefreshCw,
  Save,
} from "lucide-react";

// Import our world-class components
import {
  Button,
  Card,
  Badge,
  TabHeader,
  StatCard,
  ProgressBar,
  Input,
} from "./ui/WorldClassComponents";
import ContentCalendarExtensions from "./ContentCalendarExtensions";
import { Platform } from "../types";
import { CalendarEvent } from "./ProfessionalCalendar";

interface ContentEvent {
  id: string;
  title: string;
  description?: string;
  type: 'video' | 'post' | 'story' | 'live' | 'podcast' | 'blog';
  platform: string[];
  startDate: Date;
  endDate?: Date;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tags: string[];
  assignee?: string;
  color: string;
  reminder?: number; // minutes before
  recurring?: {
    type: 'daily' | 'weekly' | 'monthly';
    interval: number;
    endDate?: Date;
  };
  metadata?: {
    estimatedViews?: number;
    targetAudience?: string;
    contentPillar?: string;
    campaign?: string;
  };
}

interface CalendarStats {
  totalEvents: number;
  completedThisWeek: number;
  upcomingEvents: number;
  overdueTasks: number;
  completionRate: number;
  avgPostsPerWeek: number;
}

interface CalendarWorldClassProps {
  userPlan?: string;
  onNavigateToTab?: (tab: string) => void;
}

// Helper function to convert ContentEvent to CalendarEvent format for ContentCalendarExtensions
const convertToCalendarEvent = (contentEvent: ContentEvent): CalendarEvent => {
  // Map the first platform from the array to Platform enum
  const platformName = contentEvent.platform[0];
  let platform = Platform.YouTube; // default

  // Map platform names to Platform enum values
  switch (platformName?.toLowerCase()) {
    case 'youtube':
      platform = Platform.YouTube;
      break;
    case 'tiktok':
      platform = Platform.TikTok;
      break;
    case 'instagram':
      platform = Platform.Instagram;
      break;
    case 'twitter':
    case 'twitter x':
      platform = Platform.Twitter;
      break;
    case 'linkedin':
      platform = Platform.LinkedIn;
      break;
    case 'facebook':
      platform = Platform.Facebook;
      break;
    default:
      platform = Platform.YouTube;
  }

  // Map status to CalendarEvent status format
  const statusMap: Record<ContentEvent['status'], CalendarEvent['status']> = {
    'planned': 'draft',
    'in_progress': 'scheduled',
    'completed': 'published',
    'cancelled': 'failed'
  };

  return {
    id: contentEvent.id,
    title: contentEvent.title,
    description: contentEvent.description,
    date: contentEvent.startDate.toISOString().split('T')[0], // Convert Date to string
    time: contentEvent.startDate.toTimeString().split(' ')[0], // Extract time
    platform: platform,
    color: contentEvent.color,
    content: contentEvent.description,
    status: statusMap[contentEvent.status],
    tags: contentEvent.tags,
    analyticsEnabled: true,
    notificationsEnabled: !!contentEvent.reminder
  };
};

const CalendarWorldClass: React.FC<CalendarWorldClassProps> = ({
  userPlan = "free",
  onNavigateToTab,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day' | 'agenda'>('month');
  const [events, setEvents] = useState<ContentEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ContentEvent | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [calendarStats, setCalendarStats] = useState<CalendarStats | null>(null);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);

  // Mock data initialization
  useEffect(() => {
    const now = new Date();
    const mockEvents: ContentEvent[] = [
      {
        id: '1',
        title: 'AI Trends 2024 Video',
        description: 'Comprehensive review of AI trends for the coming year',
        type: 'video',
        platform: ['YouTube', 'TikTok'],
        startDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
        status: 'planned',
        priority: 'high',
        tags: ['AI', 'Trends', 'Technology'],
        color: '#3b82f6',
        reminder: 60,
        metadata: {
          estimatedViews: 50000,
          targetAudience: 'Tech professionals',
          contentPillar: 'Education',
          campaign: 'Tech 2024'
        }
      },
      {
        id: '2',
        title: 'Instagram Stories - Behind the Scenes',
        description: 'Show the process of creating YouTube content',
        type: 'story',
        platform: ['Instagram'],
        startDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        status: 'planned',
        priority: 'medium',
        tags: ['BTS', 'Stories', 'Personal'],
        color: '#e91e63',
        reminder: 30,
        recurring: {
          type: 'weekly',
          interval: 1
        }
      },
      {
        id: '3',
        title: 'Productivity Tips Blog Post',
        description: 'Write a comprehensive guide on productivity for creators',
        type: 'blog',
        platform: ['Blog', 'LinkedIn'],
        startDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        status: 'in_progress',
        priority: 'medium',
        tags: ['Productivity', 'Tips', 'Creators'],
        color: '#10b981',
        reminder: 120
      },
      {
        id: '4',
        title: 'Live Q&A Session',
        description: 'Answer audience questions about content creation',
        type: 'live',
        platform: ['YouTube', 'Instagram'],
        startDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'planned',
        priority: 'high',
        tags: ['Live', 'Q&A', 'Community'],
        color: '#f59e0b',
        reminder: 15
      },
      {
        id: '5',
        title: 'Weekly Content Review',
        description: 'Review and analyze last week\'s content performance',
        type: 'post',
        platform: ['Twitter', 'LinkedIn'],
        startDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        status: 'completed',
        priority: 'low',
        tags: ['Analytics', 'Review', 'Weekly'],
        color: '#8b5cf6',
        recurring: {
          type: 'weekly',
          interval: 1
        }
      }
    ];

    setEvents(mockEvents);

    // Initialize calendar stats
    setCalendarStats({
      totalEvents: mockEvents.length,
      completedThisWeek: mockEvents.filter(e => e.status === 'completed').length,
      upcomingEvents: mockEvents.filter(e => e.status === 'planned').length,
      overdueTasks: mockEvents.filter(e => e.startDate < now && e.status !== 'completed').length,
      completionRate: 85.5,
      avgPostsPerWeek: 12.3
    });
  }, []);

  const platforms = [
    { id: 'youtube', name: 'YouTube', color: '#FF0000', icon: <Video className="w-4 h-4" /> },
    { id: 'tiktok', name: 'TikTok', color: '#000000', icon: <Mic className="w-4 h-4" /> },
    { id: 'instagram', name: 'Instagram', color: '#E4405F', icon: <Camera className="w-4 h-4" /> },
    { id: 'twitter', name: 'Twitter', color: '#1DA1F2', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'linkedin', name: 'LinkedIn', color: '#0077B5', icon: <Users className="w-4 h-4" /> },
    { id: 'blog', name: 'Blog', color: '#6B46C1', icon: <FileText className="w-4 h-4" /> },
  ];

  const contentTypes = [
    { id: 'video', name: 'Video', icon: <Video className="w-4 h-4" />, color: '#3b82f6' },
    { id: 'post', name: 'Post', icon: <MessageSquare className="w-4 h-4" />, color: '#10b981' },
    { id: 'story', name: 'Story', icon: <Image className="w-4 h-4" />, color: '#f59e0b' },
    { id: 'live', name: 'Live', icon: <Video className="w-4 h-4" />, color: '#ef4444' },
    { id: 'podcast', name: 'Podcast', icon: <Mic className="w-4 h-4" />, color: '#8b5cf6' },
    { id: 'blog', name: 'Blog', icon: <FileText className="w-4 h-4" />, color: '#06b6d4' },
  ];

  const getEventsForDate = (date: Date) => {
    return events.filter(event => 
      event.startDate.toDateString() === date.toDateString()
    );
  };

  const getUpcomingEvents = () => {
    const now = new Date();
    return events
      .filter(event => event.startDate > now && event.status !== 'cancelled')
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
      .slice(0, 5);
  };

  const getOverdueEvents = () => {
    const now = new Date();
    return events.filter(event => 
      event.startDate < now && 
      event.status !== 'completed' && 
      event.status !== 'cancelled'
    );
  };

  const filteredEvents = events.filter(event => {
    if (filterPlatform !== 'all' && !event.platform.some(p => p.toLowerCase().includes(filterPlatform))) return false;
    if (filterType !== 'all' && event.type !== filterType) return false;
    if (filterStatus !== 'all' && event.status !== filterStatus) return false;
    return true;
  });

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const currentDay = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }

    return days;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'var(--color-success)';
      case 'in_progress': return 'var(--color-warning)';
      case 'planned': return 'var(--brand-primary)';
      case 'cancelled': return 'var(--text-tertiary)';
      default: return 'var(--text-tertiary)';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#ef4444';
      case 'high': return '#f59e0b';
      case 'medium': return '#3b82f6';
      case 'low': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const formatEventTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleCreateEvent = () => {
    setIsCreatingEvent(true);
    setShowEventModal(true);
  };

  const handleEventClick = (event: ContentEvent) => {
    setSelectedEvent(event);
    setShowEventModal(true);
    setIsCreatingEvent(false);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="h-full flex flex-col bg-[var(--surface-primary)]">
      <TabHeader
        title="Content Calendar"
        subtitle="Plan, schedule, and track your content strategy"
        icon={<Calendar />}
        badge="Smart Planning"
        actions={
          <div className="flex items-center space-x-4">
            {calendarStats && (
              <>
                <div className="text-center">
                  <div className="text-2xl font-bold">{calendarStats.upcomingEvents}</div>
                  <div className="text-sm opacity-75">Upcoming</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{calendarStats.completedThisWeek}</div>
                  <div className="text-sm opacity-75">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{calendarStats.completionRate}%</div>
                  <div className="text-sm opacity-75">Success Rate</div>
                </div>
              </>
            )}
            <Button variant="secondary" size="sm">
              <Settings className="w-4 h-4" />
              Settings
            </Button>
            <Button variant="primary" size="sm">
              <Plus className="w-4 h-4" />
              Add Event
            </Button>
          </div>
        }
      />

      {/* Controls */}
      <div className="bg-[var(--surface-secondary)] border-b border-[var(--border-primary)] p-4">
        <div className="flex items-center justify-between">
          {/* Calendar Navigation */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <h2 className="text-xl font-semibold text-[var(--text-primary)] min-w-48 text-center">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              
              <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
          </div>

          {/* View Mode & Actions */}
          <div className="flex items-center space-x-3">
            <div className="flex border border-[var(--border-primary)] rounded-lg">
              {[
                { id: 'month', label: 'Month', icon: <Grid3X3 className="w-4 h-4" /> },
                { id: 'week', label: 'Week', icon: <Calendar className="w-4 h-4" /> },
                { id: 'day', label: 'Day', icon: <Clock className="w-4 h-4" /> },
                { id: 'agenda', label: 'Agenda', icon: <List className="w-4 h-4" /> },
              ].map((mode) => (
                <Button
                  key={mode.id}
                  variant={viewMode === mode.id ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode(mode.id as any)}
                  className="rounded-none first:rounded-l-lg last:rounded-r-lg"
                >
                  {mode.icon}
                  <span className="ml-1 hidden sm:inline">{mode.label}</span>
                </Button>
              ))}
            </div>

            <Button variant="ghost" size="sm" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="w-4 h-4" />
              Filters
            </Button>

            <Button variant="ghost" size="sm">
              <Download className="w-4 h-4" />
              Export
            </Button>

            <Button variant="primary" onClick={handleCreateEvent}>
              <Plus className="w-4 h-4" />
              New Event
            </Button>
          </div>
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 pt-4 border-t border-[var(--border-primary)]"
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium">Platform:</label>
                  <select 
                    value={filterPlatform} 
                    onChange={(e) => setFilterPlatform(e.target.value)}
                    className="px-3 py-1 bg-[var(--surface-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm"
                  >
                    <option value="all">All Platforms</option>
                    {platforms.map(platform => (
                      <option key={platform.id} value={platform.id}>{platform.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium">Type:</label>
                  <select 
                    value={filterType} 
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-1 bg-[var(--surface-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm"
                  >
                    <option value="all">All Types</option>
                    {contentTypes.map(type => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium">Status:</label>
                  <select 
                    value={filterStatus} 
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1 bg-[var(--surface-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm"
                  >
                    <option value="all">All Status</option>
                    <option value="planned">Planned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <Button variant="ghost" size="sm" onClick={() => {
                  setFilterPlatform('all');
                  setFilterType('all');
                  setFilterStatus('all');
                }}>
                  Clear Filters
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {viewMode === 'month' && (
            <motion.div
              key="month"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 h-full overflow-y-auto"
            >
              <div className="grid grid-cols-7 gap-1 mb-4">
                {dayNames.map(day => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-[var(--text-secondary)] bg-[var(--surface-tertiary)] rounded-lg">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 h-[calc(100%-60px)]">
                {generateCalendarDays().map((day, index) => {
                  const dayEvents = getEventsForDate(day);
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                  const isToday = day.toDateString() === new Date().toDateString();
                  const isSelected = day.toDateString() === selectedDate.toDateString();

                  return (
                    <div
                      key={index}
                      onClick={() => setSelectedDate(day)}
                      className={`
                        p-2 border border-[var(--border-primary)] rounded-lg cursor-pointer transition-all duration-200 min-h-24
                        ${isCurrentMonth ? 'bg-[var(--surface-secondary)]' : 'bg-[var(--surface-tertiary)] opacity-50'}
                        ${isToday ? 'ring-2 ring-[var(--brand-primary)]' : ''}
                        ${isSelected ? 'bg-[var(--brand-primary)]10 border-[var(--brand-primary)]' : ''}
                        hover:bg-[var(--surface-quaternary)]
                      `}
                    >
                      <div className={`text-sm font-medium mb-1 ${isToday ? 'text-[var(--brand-primary)]' : 'text-[var(--text-primary)]'}`}>
                        {day.getDate()}
                      </div>
                      
                      <div className="space-y-1">
                        {dayEvents.slice(0, 3).map(event => (
                          <div
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEventClick(event);
                            }}
                            className="text-xs p-1 rounded truncate cursor-pointer hover:shadow-sm transition-shadow"
                            style={{ 
                              backgroundColor: `${event.color}20`,
                              borderLeft: `3px solid ${event.color}`,
                              color: event.color
                            }}
                          >
                            {event.title}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-xs text-[var(--text-secondary)] p-1">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {viewMode === 'agenda' && (
            <motion.div
              key="agenda"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 h-full overflow-y-auto"
            >
              <div className="max-w-4xl mx-auto space-y-6">
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <StatCard
                    title="Upcoming Events"
                    value={getUpcomingEvents().length.toString()}
                    icon={<Calendar />}
                    description="next 7 days"
                  />
                  <StatCard
                    title="Overdue Tasks"
                    value={getOverdueEvents().length.toString()}
                    icon={<AlertCircle />}
                    description="need attention"
                    changeType={getOverdueEvents().length > 0 ? "negative" : "positive"}
                  />
                  <StatCard
                    title="This Week"
                    value={calendarStats?.completedThisWeek.toString() || "0"}
                    icon={<CheckCircle />}
                    description="completed"
                  />
                  <StatCard
                    title="Success Rate"
                    value={`${calendarStats?.completionRate || 0}%`}
                    icon={<TrendingUp />}
                    description="completion rate"
                  />
                </div>

                {/* Overdue Events */}
                {getOverdueEvents().length > 0 && (
                  <Card>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        <h3 className="heading-4 text-red-600">Overdue Tasks</h3>
                        <Badge variant="danger">{getOverdueEvents().length}</Badge>
                      </div>
                      
                      <div className="space-y-3">
                        {getOverdueEvents().map(event => (
                          <div
                            key={event.id}
                            className="flex items-center space-x-4 p-3 bg-red-50 border border-red-200 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
                            onClick={() => handleEventClick(event)}
                          >
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: event.color }} />
                            <div className="flex-1">
                              <h4 className="font-medium text-red-900">{event.title}</h4>
                              <p className="text-sm text-red-700">
                                Due: {event.startDate.toLocaleDateString()} at {formatEventTime(event.startDate)}
                              </p>
                            </div>
                            <Badge variant="danger">{event.priority}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                )}

                {/* Upcoming Events */}
                <Card>
                  <div className="space-y-4">
                    <h3 className="heading-4">Upcoming Events</h3>
                    
                    <div className="space-y-3">
                      {getUpcomingEvents().map(event => (
                        <div
                          key={event.id}
                          className="flex items-center space-x-4 p-4 bg-[var(--surface-tertiary)] rounded-lg cursor-pointer hover:bg-[var(--surface-quaternary)] transition-colors"
                          onClick={() => handleEventClick(event)}
                        >
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: event.color }} />
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium text-[var(--text-primary)]">{event.title}</h4>
                              <Badge variant="neutral">{event.type}</Badge>
                              {event.priority === 'high' || event.priority === 'urgent' ? (
                                <Badge variant="warning">{event.priority}</Badge>
                              ) : null}
                            </div>
                            
                            <div className="flex items-center space-x-4 text-sm text-[var(--text-secondary)]">
                              <span className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                {event.startDate.toLocaleDateString()}
                              </span>
                              <span className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                {formatEventTime(event.startDate)}
                              </span>
                              <span className="flex items-center space-x-1">
                                <Globe className="w-3 h-3" />
                                {event.platform.join(', ')}
                              </span>
                            </div>
                            
                            {event.description && (
                              <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-1">
                                {event.description}
                              </p>
                            )}
                          </div>
                          
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="xs">
                              <Edit3 className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="xs">
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {getUpcomingEvents().length === 0 && (
                      <div className="text-center py-8 text-[var(--text-secondary)]">
                        <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No upcoming events scheduled</p>
                        <Button variant="primary" onClick={handleCreateEvent} className="mt-4">
                          <Plus className="w-4 h-4 mr-2" />
                          Create Your First Event
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Content Type Distribution */}
                <Card>
                  <div className="space-y-4">
                    <h3 className="heading-4">Content Distribution</h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {contentTypes.map(type => {
                        const count = events.filter(e => e.type === type.id).length;
                        const percentage = events.length > 0 ? (count / events.length) * 100 : 0;
                        
                        return (
                          <div key={type.id} className="text-center">
                            <div className="w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center" style={{ backgroundColor: `${type.color}20`, color: type.color }}>
                              {type.icon}
                            </div>
                            <div className="font-medium text-[var(--text-primary)]">{count}</div>
                            <div className="text-sm text-[var(--text-secondary)]">{type.name}</div>
                            <div className="text-xs text-[var(--text-tertiary)]">{percentage.toFixed(1)}%</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content Management Hub */}
      <ContentCalendarExtensions
        events={events.map(convertToCalendarEvent)}
        className="calendar-extensions"
      />
    </div>
  );
};

export default CalendarWorldClass;
