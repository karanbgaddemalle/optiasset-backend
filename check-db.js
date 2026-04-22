const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://iyjiyfstgadzvdepsurs.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5aml5ZnN0Z2FkenZkZXBzdXJzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjgyOTc1OCwiZXhwIjoyMDkyNDA1NzU4fQ.O9LVcGjOXmoxdYz095O6lnFK4PDfVLS_n7FXVx08g8Y'
);

async function checkAssets() {
  console.log('\n=== CHECKING DATABASE ASSIGNMENTS ===\n');
  
  // Get all assets
  const { data: assets, error } = await supabase
    .from('assets')
    .select('id, name, assigned_to, assigned_to_id, status');

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log(`Total assets in database: ${assets.length}\n`);
  console.log('Assets with assignments:');
  console.log('─'.repeat(100));
  
  const assigned = assets.filter(a => a.assigned_to_id);
  
  if (assigned.length === 0) {
    console.log('No assets assigned yet');
  } else {
    assigned.forEach(asset => {
      console.log(`📦 ${asset.id} | ${asset.name}`);
      console.log(`   └─ Assigned To: ${asset.assigned_to} (ID: ${asset.assigned_to_id})`);
      console.log(`   └─ Status: ${asset.status}`);
    });
  }

  console.log('\n─'.repeat(100));
  console.log(`\nTotal assigned: ${assigned.length} / ${assets.length}\n`);
}

checkAssets().catch(console.error);
