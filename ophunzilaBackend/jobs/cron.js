const cron = require('node-cron');
const pool = require('../models/db');
const { emitToGroup } = require('../services/socket.service');

function initCronJobs() {
  // Run everyday at midnight (00:00)
  cron.schedule('0 0 * * *', async () => {
    console.log("Running Hard Delete Job for expired users...");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      
      // Find users older than 30 days
      const expiredUsersQuery = await client.query(`
        SELECT id FROM users 
        WHERE deleted_at IS NOT NULL 
          AND deleted_at <= NOW() - INTERVAL '30 days'
      `);
      
      for (let row of expiredUsersQuery.rows) {
        // Create 'System' Audit log (admin_id can be NULL for system actions)
        await client.query(`
          INSERT INTO audit_logs (admin_id, target_user_id, action_type)
          VALUES (NULL, $1, 'HARD_DELETE')
        `, [row.id]);
        
        // Permanently Delete User
        await client.query("DELETE FROM users WHERE id = $1", [row.id]);
      }

      await client.query("COMMIT");
      if (expiredUsersQuery.rowCount > 0) {
        console.log(`Hard deleted ${expiredUsersQuery.rowCount} expired users.`);
      }
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("Hard Delete Job Failed:", err.message);
    } finally {
      client.release();
    }
  });

  // --- Discussion System Cron Jobs ---

  // 1. Check for Passed Deadlines - Hourly
  cron.schedule("0 * * * *", async () => {
    console.log("Checking for passed discussion deadlines...");
    try {
      const res = await pool.query(
        `UPDATE discussion_groups 
         SET status = 'Archived', active_subtopic_id = NULL 
         WHERE status = 'Active' AND deadline < NOW() 
         RETURNING id, name`
      );

      if (res.rows.length > 0) {
        console.log(`Archived ${res.rows.length} groups due to deadline.`);
        res.rows.forEach(group => {
          emitToGroup(group.id, "group_archived", { 
            groupId: group.id, 
            reason: "Deadline passed" 
          });
        });
      }
    } catch (err) {
      console.error("Cron Deadline Check Error:", err.message);
    }
  });

  // 2. Check for Daily Session Starts - Every Minute
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().split(' ')[0].substring(0, 5); // "HH:MM"

      // Find active groups where daily_start_time is now and not notified today
      const res = await pool.query(
        `SELECT g.id, g.name, g.daily_start_time,
                json_agg(gm.user_id) as member_ids
         FROM discussion_groups g
         JOIN discussion_group_members gm ON g.id = gm.group_id
         WHERE g.status = 'Active' 
         AND g.daily_start_time <= $1
         AND (g.last_session_notif IS NULL OR g.last_session_notif < $2)
         GROUP BY g.id`,
        [currentTime, todayStr]
      );

      for (const group of res.rows) {
        console.log(`Starting daily session for: ${group.name}`);
        
        // 1. Create notifications for all members
        for (const userId of group.member_ids) {
          await pool.query(
            `INSERT INTO notifications (user_id, title, message, type) 
             VALUES ($1, $2, $3, $4)`,
            [
              userId, 
              "Discussion Session Starting!", 
              `Your session for '${group.name}' is starting now. Join your peers!`,
              "discussion_start"
            ]
          );
        }

        // 2. Update last_session_notif to today
        await pool.query(
          "UPDATE discussion_groups SET last_session_notif = $1 WHERE id = $2",
          [todayStr, group.id]
        );

        // 3. Emit real-time signal
        emitToGroup(group.id, "session_started", { groupId: group.id });
      }
    } catch (err) {
      console.error("Cron Session Start Error:", err.message);
    }
  });

  console.log("Cron jobs initialized.");
}

module.exports = initCronJobs;
