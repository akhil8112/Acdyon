export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Dynamic import to avoid edge runtime issues
    const { orchestrator } = await import('@/lib/ingestion/orchestrator');
    
    console.log('[phantom] 🟢 Starting ingestion pipeline...');
    
    // Run initial ingestion after a short delay (let server fully start)
    setTimeout(async () => {
      try {
        await orchestrator.runIngestion();
        console.log('[phantom] ✅ Initial ingestion complete');
      } catch (err) {
        console.error('[phantom] ❌ Initial ingestion failed:', err);
      }
    }, 3000);
    
    // Schedule periodic re-ingestion every 30 minutes
    setInterval(async () => {
      try {
        console.log('[phantom] 🔄 Running scheduled ingestion...');
        await orchestrator.runIngestion();
        console.log('[phantom] ✅ Scheduled ingestion complete');
      } catch (err) {
        console.error('[phantom] ❌ Scheduled ingestion failed:', err);
      }
    }, 30 * 60 * 1000);
  }
}
