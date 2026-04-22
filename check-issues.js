const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://iyjiyfstgadzvdepsurs.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5aml5ZnN0Z2FkenZkZXBzdXJzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjgyOTc1OCwiZXhwIjoyMDkyNDA1NzU4fQ.O9LVcGjOXmoxdYz095O6lnFK4PDfVLS_n7FXVx08g8Y'
);

(async () => {
  const { data, error } = await supabase
    .from('issue_reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(3);

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('\n=== LATEST ISSUE REPORTS ===\n');
  data.forEach(issue => {
    console.log(`📋 ${issue.id} | ${issue.asset_name}`);
    console.log(`   Type: ${issue.issue_type} | Priority: ${issue.priority} | Status: ${issue.status}`);
    console.log(`   Reported by: ${issue.reported_by_name}`);
    console.log(`   Description: ${issue.description}\n`);
  });
})();
