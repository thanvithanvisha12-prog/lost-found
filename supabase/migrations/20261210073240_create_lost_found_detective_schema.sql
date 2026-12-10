/*
# Create Lost & Found Detective schema

1. New Tables
- `profiles`: authenticated user display names and roles.
- `items`: safe, searchable lost and found reports with ownership and workflow status.
- `item_private_details`: private distinguishing details kept outside public item listings.
- `matches`: explainable candidate matches connecting lost and found reports.
- `verification_requests`: private claimant verification questions and answers.
- `recoveries`: recovery coordination and lifecycle status.
- `notifications`: private in-app notifications for each user.
- `agent_runs`: visible orchestration activity for demo and authenticated workflows.
- `activity_logs`: audit-friendly record of user actions.

2. Security
- Every table has row level security enabled.
- Authenticated users can access only their own private records, related records, or intentionally public/demo records.
- Public-facing item fields exclude confidential verification details.
- Grants are limited to the authenticated role and only the operations used by the app.

3. Important Notes
- User ownership defaults to `auth.uid()` so browser inserts cannot omit the owner safely.
- Demo rows have no owner and are clearly marked with `is_demo = true`.
- Private details and verification answers are stored separately from searchable public item data.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Detective',
  email text,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('lost', 'found')),
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  image_url text,
  location text NOT NULL,
  event_date date NOT NULL,
  event_time text,
  color text,
  brand text,
  condition text,
  storage_location text,
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  status text NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'potential_match', 'verification_pending', 'approved', 'recovery_scheduled', 'recovered', 'closed')),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.item_private_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL UNIQUE REFERENCES public.items(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lost_item_id uuid NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  found_item_id uuid NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  score numeric(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
  confidence_category text NOT NULL CHECK (confidence_category IN ('High potential match', 'Possible match', 'Weak match')),
  explanation text NOT NULL,
  shared_attributes jsonb NOT NULL DEFAULT '[]'::jsonb,
  differences jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'verification_pending', 'approved', 'rejected', 'recovered')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.verification_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  claimant_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  private_answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  review_status text NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.recoveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'verification_pending' CHECK (status IN ('reported', 'potential_match', 'verification_pending', 'approved', 'recovery_scheduled', 'recovered', 'closed')),
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  recovery_time timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.agent_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  agent_name text NOT NULL,
  task text NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  output_summary text NOT NULL,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_private_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.item_private_details TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matches TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.verification_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recoveries TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;
GRANT SELECT, INSERT ON public.agent_runs TO authenticated;
GRANT SELECT, INSERT ON public.activity_logs TO authenticated;

DROP POLICY IF EXISTS "Users can view their profile" ON public.profiles;
CREATE POLICY "Users can view their profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can create their profile" ON public.profiles;
CREATE POLICY "Users can create their profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update their profile" ON public.profiles;
CREATE POLICY "Users can update their profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users cannot delete profiles" ON public.profiles;
CREATE POLICY "Users cannot delete profiles" ON public.profiles FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "Users can view own and public items" ON public.items;
CREATE POLICY "Users can view own and public items" ON public.items FOR SELECT TO authenticated USING (auth.uid() = user_id OR is_demo OR visibility = 'public');
DROP POLICY IF EXISTS "Users can create own items" ON public.items;
CREATE POLICY "Users can create own items" ON public.items FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND is_demo = false);
DROP POLICY IF EXISTS "Users can update own items" ON public.items;
CREATE POLICY "Users can update own items" ON public.items FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id AND is_demo = false);
DROP POLICY IF EXISTS "Users can delete own items" ON public.items;
CREATE POLICY "Users can delete own items" ON public.items FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view private details they own" ON public.item_private_details;
CREATE POLICY "Users can view private details they own" ON public.item_private_details FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create private details" ON public.item_private_details;
CREATE POLICY "Users can create private details" ON public.item_private_details FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.items WHERE items.id = item_private_details.item_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can update private details" ON public.item_private_details;
CREATE POLICY "Users can update private details" ON public.item_private_details FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete private details" ON public.item_private_details;
CREATE POLICY "Users can delete private details" ON public.item_private_details FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view related matches" ON public.matches;
CREATE POLICY "Users can view related matches" ON public.matches FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = matches.lost_item_id AND (items.user_id = auth.uid() OR items.is_demo OR items.visibility = 'public')) OR EXISTS (SELECT 1 FROM public.items WHERE items.id = matches.found_item_id AND (items.user_id = auth.uid() OR items.is_demo OR items.visibility = 'public')));
DROP POLICY IF EXISTS "Users can create matches for own reports" ON public.matches;
CREATE POLICY "Users can create matches for own reports" ON public.matches FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.items WHERE items.id = matches.lost_item_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can update related matches" ON public.matches;
CREATE POLICY "Users can update related matches" ON public.matches FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = matches.lost_item_id AND items.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.items WHERE items.id = matches.lost_item_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can delete own matches" ON public.matches;
CREATE POLICY "Users can delete own matches" ON public.matches FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.items WHERE items.id = matches.lost_item_id AND items.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can view own verification requests" ON public.verification_requests;
CREATE POLICY "Users can view own verification requests" ON public.verification_requests FOR SELECT TO authenticated USING (auth.uid() = claimant_id OR EXISTS (SELECT 1 FROM public.matches JOIN public.items ON items.id = matches.found_item_id WHERE matches.id = verification_requests.match_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can create verification requests" ON public.verification_requests;
CREATE POLICY "Users can create verification requests" ON public.verification_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = claimant_id);
DROP POLICY IF EXISTS "Users can update own verification requests" ON public.verification_requests;
CREATE POLICY "Users can update own verification requests" ON public.verification_requests FOR UPDATE TO authenticated USING (auth.uid() = claimant_id OR EXISTS (SELECT 1 FROM public.matches JOIN public.items ON items.id = matches.found_item_id WHERE matches.id = verification_requests.match_id AND items.user_id = auth.uid())) WITH CHECK (auth.uid() = claimant_id OR EXISTS (SELECT 1 FROM public.matches JOIN public.items ON items.id = matches.found_item_id WHERE matches.id = verification_requests.match_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can delete own verification requests" ON public.verification_requests;
CREATE POLICY "Users can delete own verification requests" ON public.verification_requests FOR DELETE TO authenticated USING (auth.uid() = claimant_id);

DROP POLICY IF EXISTS "Users can view related recoveries" ON public.recoveries;
CREATE POLICY "Users can view related recoveries" ON public.recoveries FOR SELECT TO authenticated USING (auth.uid() = requester_id OR EXISTS (SELECT 1 FROM public.matches JOIN public.items ON items.id = matches.found_item_id WHERE matches.id = recoveries.match_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can create recoveries" ON public.recoveries;
CREATE POLICY "Users can create recoveries" ON public.recoveries FOR INSERT TO authenticated WITH CHECK (auth.uid() = requester_id);
DROP POLICY IF EXISTS "Users can update related recoveries" ON public.recoveries;
CREATE POLICY "Users can update related recoveries" ON public.recoveries FOR UPDATE TO authenticated USING (auth.uid() = requester_id OR EXISTS (SELECT 1 FROM public.matches JOIN public.items ON items.id = matches.found_item_id WHERE matches.id = recoveries.match_id AND items.user_id = auth.uid())) WITH CHECK (auth.uid() = requester_id OR EXISTS (SELECT 1 FROM public.matches JOIN public.items ON items.id = matches.found_item_id WHERE matches.id = recoveries.match_id AND items.user_id = auth.uid()));
DROP POLICY IF EXISTS "Users can delete own recoveries" ON public.recoveries;
CREATE POLICY "Users can delete own recoveries" ON public.recoveries FOR DELETE TO authenticated USING (auth.uid() = requester_id);

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create own notifications" ON public.notifications;
CREATE POLICY "Users can create own notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users cannot delete notifications" ON public.notifications;
CREATE POLICY "Users cannot delete notifications" ON public.notifications FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "Users can view demo and own agent runs" ON public.agent_runs;
CREATE POLICY "Users can view demo and own agent runs" ON public.agent_runs FOR SELECT TO authenticated USING (is_demo OR auth.uid() = actor_id);
DROP POLICY IF EXISTS "Users can create own agent runs" ON public.agent_runs;
CREATE POLICY "Users can create own agent runs" ON public.agent_runs FOR INSERT TO authenticated WITH CHECK (auth.uid() = actor_id AND is_demo = false);
DROP POLICY IF EXISTS "Users cannot update agent runs" ON public.agent_runs;
CREATE POLICY "Users cannot update agent runs" ON public.agent_runs FOR UPDATE TO authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "Users cannot delete agent runs" ON public.agent_runs;
CREATE POLICY "Users cannot delete agent runs" ON public.agent_runs FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "Users can view own activity" ON public.activity_logs;
CREATE POLICY "Users can view own activity" ON public.activity_logs FOR SELECT TO authenticated USING (auth.uid() = actor_id);
DROP POLICY IF EXISTS "Users can create own activity" ON public.activity_logs;
CREATE POLICY "Users can create own activity" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = actor_id);
DROP POLICY IF EXISTS "Users cannot update activity" ON public.activity_logs;
CREATE POLICY "Users cannot update activity" ON public.activity_logs FOR UPDATE TO authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "Users cannot delete activity" ON public.activity_logs;
CREATE POLICY "Users cannot delete activity" ON public.activity_logs FOR DELETE TO authenticated USING (false);

CREATE INDEX IF NOT EXISTS items_type_status_idx ON public.items (item_type, status);
CREATE INDEX IF NOT EXISTS items_category_idx ON public.items (category);
CREATE INDEX IF NOT EXISTS items_event_date_idx ON public.items (event_date DESC);
CREATE INDEX IF NOT EXISTS matches_lost_item_idx ON public.matches (lost_item_id);
CREATE INDEX IF NOT EXISTS matches_found_item_idx ON public.matches (found_item_id);
CREATE INDEX IF NOT EXISTS notifications_user_created_idx ON public.notifications (user_id, created_at DESC);

INSERT INTO public.items (id, user_id, item_type, category, title, description, image_url, location, event_date, event_time, color, brand, condition, storage_location, visibility, status, is_demo)
VALUES
('7c0b2d17-6c5a-4d36-a9cd-1f0be4a48d11', NULL, 'lost', 'Electronics', 'Blue wireless headphone case', 'Compact navy case with a small silver scratch on the lid. Last seen after a study session.', 'https://images.pexels.com/photos/2080611/pexels-photo-2080611.jpeg?auto=compress&cs=tinysrgb&w=800', 'North Library · Study Hall', '2026-12-08', '16:20', 'Navy blue', 'Sony', 'Good', NULL, 'public', 'potential_match', true),
('5a9ac5f8-1a10-4fd6-bb54-0c2f7a8f03e2', NULL, 'found', 'Electronics', 'Wireless headphone case', 'Blue charging case found beside the quiet zone lockers. One silver mark on the top.', 'https://images.pexels.com/photos/10357008/pexels-photo-10357008.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'North Library · Quiet Zone', '2026-12-08', '17:05', 'Blue', 'Sony', 'Good', 'Library help desk', 'public', 'potential_match', true),
('a4a9c5ad-4810-4f7a-8e1a-4b4a3a54b2d4', NULL, 'found', 'Accessories', 'Silver water bottle', 'Matte silver bottle with a teal carry loop found near the arts quad.', 'https://images.pexels.com/photos/27173307/pexels-photo-27173307.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 'Arts Quad · Fountain', '2026-12-07', '12:10', 'Silver', 'Hydro Flask', 'Good', 'Campus security desk', 'public', 'reported', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.matches (id, lost_item_id, found_item_id, score, confidence_category, explanation, shared_attributes, differences, status)
VALUES ('f0a7a57b-2c12-4b5f-9c71-5806f7ef0a22', '7c0b2d17-6c5a-4d36-a9cd-1f0be4a48d11', '5a9ac5f8-1a10-4fd6-bb54-0c2f7a8f03e2', 92.00, 'High potential match', 'Both reports describe a blue Sony charging case near the North Library on the same afternoon. The silver lid mark is a strong shared detail.', '["category", "color", "brand", "location", "time", "silver lid mark"]'::jsonb, '["Finder report does not confirm the exact scratch shape"]'::jsonb, 'new')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.agent_runs (id, workflow_id, agent_name, task, status, output_summary, is_demo)
VALUES
('e4bb6f48-3132-4c18-a33e-3d1c0fdbf8f1', 'f0a7a57b-2c12-4b5f-9c71-5806f7ef0a22', 'Intake Agent', 'Normalize the incoming item reports', 'completed', 'Detected matching category, color, brand, and a shared silver lid mark.', true),
('0c32e05f-3bce-4d82-bfd3-6ad1ed54c27b', 'f0a7a57b-2c12-4b5f-9c71-5806f7ef0a22', 'Matching Agent', 'Rank compatible lost and found reports', 'completed', 'Ranked the headphone case pair at 92/100 with transparent evidence.', true),
('b8e2d5f5-5f7f-4f86-99f1-9aebd6d51347', 'f0a7a57b-2c12-4b5f-9c71-5806f7ef0a22', 'Verification Agent', 'Prepare safe ownership questions', 'completed', 'Created private questions without exposing the hidden marking publicly.', true)
ON CONFLICT (id) DO NOTHING;
