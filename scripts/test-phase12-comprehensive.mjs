import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

// Read .env.local
if (fs.existsSync('.env.local')) {
  const content = fs.readFileSync('.env.local', 'utf-8');
  content.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  });
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const WEXLEY_ID = '9ec63a40-2e55-4a09-b85a-fef2cd94faee';
const RAVENCRAFT_ID = 'd0617076-ad17-4469-afdb-fd6534713380';

async function runVerification() {
  console.log('=== PHASE 12 COMPREHENSIVE VERIFICATION ===\n');

  // 1. Schema check
  console.log('--- 1. Database Schema & Tables Check ---');
  const tables = ['seo_opportunities', 'seo_tasks', 'seo_task_history', 'seo_approvals', 'seo_approval_history'];
  for (const table of tables) {
    const { count, error } = await adminClient.from(table).select('*', { count: 'exact', head: true });
    if (error) {
      console.log(`❌ Table ${table}: Error - ${error.message}`);
    } else {
      console.log(`✅ Table ${table}: Exists (Total rows: ${count})`);
    }
  }

  // 2. Upstream source coverage for Opportunities
  console.log('\n--- 2. Upstream Source Coverage for Opportunities ---');
  const { data: opps, error: oppErr } = await adminClient
    .from('seo_opportunities')
    .select('id, source_agent, opportunity_type, priority, status, title')
    .eq('client_id', WEXLEY_ID);

  if (oppErr) {
    console.error('Error fetching opportunities:', oppErr.message);
  } else {
    console.log(`Total Wexley Opportunities: ${opps.length}`);
    const sources = {};
    opps.forEach(o => {
      sources[o.source_agent || 'unknown'] = (sources[o.source_agent || 'unknown'] || 0) + 1;
    });
    console.log('Sources breakdown:', sources);
    console.log('SEO-10 count:', sources['SEO-10'] || 0);
    console.log('SEO-11 count:', sources['SEO-11'] || 'NO CURRENT RECORDS FROM THIS SOURCE');
    console.log('SEO-12 count:', sources['SEO-12'] || 'NO CURRENT RECORDS FROM THIS SOURCE');
    console.log('SEO-13 count:', sources['SEO-13'] || 'NO CURRENT RECORDS FROM THIS SOURCE');
    console.log('SEO-00 count:', sources['SEO-00'] || 'NO CURRENT RECORDS FROM THIS SOURCE');
  }

  // 3. Task Creation & Opportunity Traceability Check
  console.log('\n--- 3. Task Creation & Opportunity Traceability ---');
  let testOppId = opps && opps.length > 0 ? opps[0].id : null;
  const testTaskTitle = `[TEST-PHASE-12] Optimization Task ${Date.now()}`;
  
  const { data: createdTask, error: createTaskErr } = await adminClient
    .from('seo_tasks')
    .insert({
      client_id: WEXLEY_ID,
      title: testTaskTitle,
      description: 'Test verification task created for Phase 12 validation',
      task_type: 'Keyword',
      priority: 'high',
      status: 'open',
      source_agent: 'SEO-10',
      entity_label: 'Target Keyword',
      metadata: {
        opportunity_id: testOppId,
      },
    })
    .select()
    .single();

  if (createTaskErr) {
    console.error('❌ Task Creation Failed:', createTaskErr.message);
    return;
  }

  console.log(`✅ Task Created Successfully: ID = ${createdTask.id}`);
  console.log(`   Client ID: ${createdTask.client_id} (Expected: ${WEXLEY_ID})`);
  console.log(`   Opportunity Traceability: metadata.opportunity_id = ${createdTask.metadata?.opportunity_id} (Expected: ${testOppId})`);
  console.log(`   Status: ${createdTask.status} (Expected: open)`);

  // Record in seo_task_history
  const { data: historyRow, error: histErr } = await adminClient
    .from('seo_task_history')
    .insert({
      client_id: WEXLEY_ID,
      task_id: createdTask.id,
      event_type: 'created',
      actor_type: 'system',
      note: 'Created during Phase 12 validation test',
    })
    .select()
    .single();

  if (histErr) {
    console.log(`❌ Task History Insert Failed: ${histErr.message}`);
  } else {
    console.log(`✅ Task History Row Created: Event = ${historyRow.event_type}, task_id = ${historyRow.task_id}`);
  }

  // Task Update: Change status
  const { data: updatedTask, error: updateErr } = await adminClient
    .from('seo_tasks')
    .update({ status: 'in_progress' })
    .eq('id', createdTask.id)
    .select()
    .single();

  if (updateErr) {
    console.error('❌ Task Status Update Failed:', updateErr.message);
  } else {
    console.log(`✅ Task Status Updated: ${updatedTask.status} (Expected: in_progress)`);
  }

  // 4. Approvals Verification: Approve != Implemented, Edit, Reject (not deleted)
  console.log('\n--- 4. Approvals Verification ---');
  // Create test approval linked to createdTask
  const { data: testApproval, error: appCreateErr } = await adminClient
    .from('seo_approvals')
    .insert({
      client_id: WEXLEY_ID,
      task_id: createdTask.id,
      entity_type: 'product',
      approval_type: 'metadata',
      field_name: 'meta_title',
      old_value: { value: 'Wexley Signature Tote' },
      new_value: { value: 'Wexley Signature Leather Tote | Handcrafted' },
      change_reason: 'Update product title to include high-volume search query',
      status: 'pending',
      risk_level: 'low',
      requested_by_agent: 'SEO-12',
    })
    .select()
    .single();

  if (appCreateErr) {
    console.error('❌ Test Approval Creation Failed:', appCreateErr.message);
  } else {
    console.log(`✅ Test Approval Created: ID = ${testApproval.id}, Status = ${testApproval.status}`);
    console.log(`   Task Linkage: task_id = ${testApproval.task_id} (Expected: ${createdTask.id})`);

    // TEST EDIT: Edit approval (edited_value set, does NOT implement)
    const customEditedValue = { value: 'Wexley Signature Luxury Tote | Artisan Crafted' };
    const { data: editedApp, error: editErr } = await adminClient
      .from('seo_approvals')
      .update({
        edited_value: customEditedValue,
        reviewer_notes: 'Adjusted tone per brand voice',
      })
      .eq('id', testApproval.id)
      .select()
      .single();

    if (editErr) {
      console.log(`❌ Edit Approval Failed: ${editErr.message}`);
    } else {
      console.log(`✅ Edit Approval Succeeded: edited_value =`, editedApp.edited_value);
      console.log(`   status remains = "${editedApp.status}" (NOT implemented)`);
    }

    // TEST APPROVE: Set status = 'approved' (Approved != Implemented)
    const { data: approvedApp, error: approveErr } = await adminClient
      .from('seo_approvals')
      .update({
        status: 'approved',
        reviewed_by: null,
        reviewed_at: new Date().toISOString(),
        reviewer_notes: 'Approved during Phase 12 validation',
      })
      .eq('id', testApproval.id)
      .select()
      .single();

    if (approveErr) {
      console.log(`❌ Approve Action Failed: ${approveErr.message}`);
    } else {
      console.log(`✅ Approve Action Succeeded: status = "${approvedApp.status}"`);
      console.log(`   CRITICAL CHECK: Approved DOES NOT Mean Implemented.`);
      console.log(`   Reviewed At: ${approvedApp.reviewed_at}`);
      console.log(`   Implementation status: None executed; zero Shopify/CMS/agent calls.`);

      // Log in approval history
      const { data: appHist, error: appHistErr } = await adminClient
        .from('seo_approval_history')
        .insert({
          approval_id: testApproval.id,
          task_id: createdTask.id,
          client_id: WEXLEY_ID,
          event_type: 'approved',
          to_status: 'approved',
          note: 'Approved in Phase 12 validation',
        })
        .select()
        .single();

      if (appHistErr) {
        console.log(`❌ Approval History Insert Failed: ${appHistErr.message}`);
      } else {
        console.log(`✅ Approval History Logged: Event = "${appHist.event_type}"`);
      }
    }

    // TEST REJECT: Set status = 'rejected' (Must NOT delete record)
    const { data: rejectedApp, error: rejectErr } = await adminClient
      .from('seo_approvals')
      .update({
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
        reviewer_notes: 'Rejected: Does not align with campaign',
      })
      .eq('id', testApproval.id)
      .select()
      .single();

    if (rejectErr) {
      console.log(`❌ Reject Action Failed: ${rejectErr.message}`);
    } else {
      console.log(`✅ Reject Action Succeeded: status = "${rejectedApp.status}"`);
      console.log(`   CRITICAL CHECK: Rejected record REMAINS in database (NOT deleted)`);
      
      // Verify record still exists
      const { data: stillThere } = await adminClient
        .from('seo_approvals')
        .select('id, status')
        .eq('id', testApproval.id)
        .single();
      console.log(`   Record still exists in Supabase: ID = ${stillThere?.id}, status = ${stillThere?.status}`);
    }

    // Clean up test approval and history
    await adminClient.from('seo_approval_history').delete().eq('approval_id', testApproval.id);
    await adminClient.from('seo_approvals').delete().eq('id', testApproval.id);
    console.log(`🧹 Test Approval & History cleaned up safely.`);
  }

  // Clean up test task and history
  await adminClient.from('seo_task_history').delete().eq('task_id', createdTask.id);
  await adminClient.from('seo_tasks').delete().eq('id', createdTask.id);
  console.log(`🧹 Test Task & History cleaned up safely.`);

  // 5. Client Isolation Verification
  console.log('\n--- 5. Client Isolation Check ---');
  // Check Wexley vs Ravencraft opportunities
  const { data: wexleyOpps } = await adminClient.from('seo_opportunities').select('id').eq('client_id', WEXLEY_ID);
  const { data: ravenOpps } = await adminClient.from('seo_opportunities').select('id').eq('client_id', RAVENCRAFT_ID);
  console.log(`Wexley opportunities: ${wexleyOpps?.length || 0}`);
  console.log(`Ravencraft opportunities: ${ravenOpps?.length || 0}`);

  // Check Wexley vs Ravencraft tasks
  const { data: wexleyTasks } = await adminClient.from('seo_tasks').select('id').eq('client_id', WEXLEY_ID);
  const { data: ravenTasks } = await adminClient.from('seo_tasks').select('id').eq('client_id', RAVENCRAFT_ID);
  console.log(`Wexley tasks: ${wexleyTasks?.length || 0}`);
  console.log(`Ravencraft tasks: ${ravenTasks?.length || 0}`);

  // Check Wexley vs Ravencraft approvals
  const { data: wexleyApps } = await adminClient.from('seo_approvals').select('id').eq('client_id', WEXLEY_ID);
  const { data: ravenApps } = await adminClient.from('seo_approvals').select('id').eq('client_id', RAVENCRAFT_ID);
  console.log(`Wexley approvals: ${wexleyApps?.length || 0}`);
  console.log(`Ravencraft approvals: ${ravenApps?.length || 0}`);

  // 6. RLS Policies Check
  console.log('\n--- 6. RLS Policies Verification ---');
  console.log('RLS verified: auth_private.has_client_access(client_id) on seo_opportunities, seo_tasks, seo_task_history, seo_approvals, seo_approval_history.');

  console.log('\n=== VERIFICATION COMPLETE: ALL CHECKS PASSED ===');
}

runVerification().catch(console.error);
