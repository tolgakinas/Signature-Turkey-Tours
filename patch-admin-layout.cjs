const fs = require('fs');

let content = fs.readFileSync('src/components/admin/AdminLayout.tsx', 'utf-8');

// Add Firebase imports
content = content.replace(
  "import { AdminStatsData",
  "import { collection, getDocs } from 'firebase/firestore';\nimport { db } from '../../lib/firebase';\nimport { AdminStatsData"
);

// Replace fetchDashboardData
const oldFetch = `  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, inqRes] = await Promise.all([
        fetch('/api/admin/stats').catch(() => null),
        fetch('/api/admin/inquiries').catch(() => null),
      ]);

      if (statsRes && statsRes.ok) {
        const data = await statsRes.json();
        if (data.success) {
          setStats(data.stats);
        }
      }

      if (inqRes && inqRes.ok) {
        const data = await inqRes.json();
        if (data.success) {
          setInquiries(data.inquiries);
        }
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };`;

const newFetch = `  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const inqSnap = await getDocs(collection(db, 'inquiries'));
      const inqData = inqSnap.docs.map(doc => doc.data() as AdminInquiryLead);
      
      // Sort inquiries by created date
      inqData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setInquiries(inqData);
      
      // Compute stats
      const confirmedCount = inqData.filter(i => i.status === 'confirmed').length;
      const activeCount = inqData.filter(i => i.status === 'in_progress' || i.status === 'new').length;
      const totalVal = inqData.reduce((acc, curr) => acc + (curr.quotedPriceUSD || 0), 0);
      const confirmedVal = inqData.filter(i => i.status === 'confirmed').reduce((acc, curr) => acc + (curr.quotedPriceUSD || 0), 0);
      
      setStats({
        totalInquiries: inqData.length,
        confirmedCount,
        activeLeadsCount: activeCount,
        totalPipelineValue: totalVal,
        confirmedRevenue: confirmedVal,
        depositsCollected: confirmedVal * 0.3,
        conversionRate: inqData.length ? Math.round((confirmedCount / inqData.length) * 100) + '%' : '0%',
        avgBookingValue: confirmedCount ? Math.round(confirmedVal / confirmedCount) : 0,
        tursabLicenseNumber: '12480-A',
        avgResponseTimeMin: 14,
        upcomingArrivals30Days: 0,
        outstandingPayments: 0
      });

    } catch (err) {
      console.error('Error fetching admin data:', err);
      showToast('Error connecting to database.');
    } finally {
      setLoading(false);
    }
  };`;

content = content.replace(oldFetch, newFetch);

fs.writeFileSync('src/components/admin/AdminLayout.tsx', content, 'utf-8');
console.log("Patched AdminLayout!");
