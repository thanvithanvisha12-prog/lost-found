export type ViewName = 'overview' | 'explore' | 'report-lost' | 'report-found' | 'matches' | 'recoveries' | 'activity' | 'admin';
export type ItemType = 'lost' | 'found';
export type Confidence = 'High potential match' | 'Possible match' | 'Weak match';
export type RecoveryStatus = 'reported' | 'potential_match' | 'verification_pending' | 'approved' | 'recovery_scheduled' | 'recovered' | 'closed';

export interface Item {
  id: string;
  user_id?: string | null;
  item_type: ItemType;
  category: string;
  title: string;
  description: string;
  image_url?: string | null;
  location: string;
  event_date: string;
  event_time?: string | null;
  color?: string | null;
  brand?: string | null;
  condition?: string | null;
  storage_location?: string | null;
  visibility: 'public' | 'private';
  status: RecoveryStatus;
  is_demo: boolean;
  created_at: string;
}

export interface MatchResult {
  id: string;
  lost_item_id: string;
  found_item_id: string;
  score: number;
  confidence_category: Confidence;
  explanation: string;
  shared_attributes: string[];
  differences: string[];
  status: 'new' | 'verification_pending' | 'approved' | 'rejected' | 'recovered';
  created_at: string;
  lostItem?: Item;
  foundItem?: Item;
}

export interface AgentRun {
  id: string;
  workflow_id?: string | null;
  agent_name: string;
  task: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  output_summary: string;
  is_demo: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read_at?: string | null;
  created_at: string;
}

export interface WorkspaceData {
  items: Item[];
  matches: MatchResult[];
  agentRuns: AgentRun[];
  notifications: Notification[];
}

export interface ReportDraft {
  itemType: ItemType;
  title: string;
  category: string;
  description: string;
  eventDate: string;
  eventTime: string;
  location: string;
  color: string;
  brand: string;
  condition: string;
  storageLocation: string;
  privateDetails: string;
  imageUrl: string;
}
