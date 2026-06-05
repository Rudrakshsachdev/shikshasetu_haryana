import React from 'react';
import { SkeletonElement, SkeletonCard } from './Skeleton';
import dashboardStyles from '../../pages/CollegeAdminDashboardV2/CollegeAdminDashboardV2.module.css';

const DashboardSkeleton = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      {/* ── Greeting Skeleton ── */}
      <div className={dashboardStyles.greetingSection} style={{ marginBottom: '12px' }}>
        <div style={{ width: '100%', maxWidth: '480px' }}>
          <SkeletonElement type="text" width="160px" height="12px" style={{ marginBottom: '8px' }} />
          <SkeletonElement type="heading" width="320px" height="28px" style={{ marginBottom: '8px' }} />
          <SkeletonElement type="text" width="240px" height="14px" />
        </div>
      </div>

      {/* ── KPI Row Skeleton ── */}
      <div className={dashboardStyles.kpiRow}>
        {[1, 2, 3, 4].map((index) => (
          <div key={index} className={dashboardStyles.kpiCard}>
            <div className={dashboardStyles.kpiCardAccent} style={{ background: '#e2e8f0' }} />
            <SkeletonElement type="circle" width="38px" height="38px" style={{ position: 'absolute', top: '16px', right: '18px' }} />
            <div style={{ paddingRight: '48px' }}>
              <SkeletonElement type="text" width="110px" height="11px" style={{ marginBottom: '12px' }} />
              <SkeletonElement type="heading" width="60px" height="34px" style={{ marginBottom: '12px' }} />
              <SkeletonElement type="text" width="130px" height="12px" />
            </div>
          </div>
        ))}
      </div>

      {/* ── 3-Column Charts Grid Skeleton ── */}
      <div className={dashboardStyles.chartsGridV3}>
        {[1, 2, 3].map((index) => (
          <SkeletonCard key={index} style={{ minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <SkeletonElement type="text" width="80px" height="10px" style={{ marginBottom: '6px' }} />
              <SkeletonElement type="heading" width="180px" height="18px" style={{ marginBottom: '24px' }} />
            </div>
            {/* Visual placeholder for pie/donut/bar chart */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, margin: '20px 0' }}>
              {index === 1 ? (
                <SkeletonElement type="circle" width="140px" height="140px" />
              ) : index === 2 ? (
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', height: '120px' }}>
                  <SkeletonElement type="block" width="20px" height="60px" />
                  <SkeletonElement type="block" width="20px" height="90px" />
                  <SkeletonElement type="block" width="20px" height="40px" />
                  <SkeletonElement type="block" width="20px" height="110px" />
                  <SkeletonElement type="block" width="20px" height="75px" />
                </div>
              ) : (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[1, 2, 3, 4].map((bar) => (
                    <div key={bar} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <SkeletonElement type="text" width="50px" height="12px" />
                      <SkeletonElement type="block" height="12px" style={{ flex: 1 }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
              <SkeletonElement type="text" width="60px" height="12px" />
              <SkeletonElement type="text" width="60px" height="12px" />
            </div>
          </SkeletonCard>
        ))}
      </div>

      {/* ── Roadmap projections full width Skeleton ── */}
      <div className={dashboardStyles.chartsGridFull}>
        <SkeletonCard style={{ minHeight: '340px', display: 'flex', flexDirection: 'column' }}>
          <SkeletonElement type="text" width="120px" height="10px" style={{ marginBottom: '6px' }} />
          <SkeletonElement type="heading" width="280px" height="18px" style={{ marginBottom: '28px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '24px', height: '180px', borderLeft: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1', padding: '0 10px 10px 10px' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                <SkeletonElement key={bar} type="block" style={{ flex: 1 }} height={`${20 + Math.random() * 120}px`} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: '16px' }}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((lbl) => (
                <SkeletonElement key={lbl} type="text" width="40px" height="10px" />
              ))}
            </div>
          </div>
        </SkeletonCard>
      </div>

      {/* ── Split Grid (Activity Feed & Table) Skeleton ── */}
      <div className={dashboardStyles.splitGrid} style={{ marginTop: '24px' }}>
        {/* Activity feed card skeleton */}
        <div className={dashboardStyles.splitCard} style={{ padding: '24px' }}>
          <div style={{ marginBottom: '24px' }}>
            <SkeletonElement type="text" width="120px" height="10px" style={{ marginBottom: '6px' }} />
            <SkeletonElement type="heading" width="180px" height="18px" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {[1, 2, 3, 4].map((item) => (
              <div key={item} style={{ display: 'flex', gap: '16px' }}>
                <SkeletonElement type="circle" width="32px" height="32px" />
                <div style={{ flex: 1 }}>
                  <SkeletonElement type="text" width="85%" height="12px" style={{ marginBottom: '6px' }} />
                  <SkeletonElement type="text" width="40%" height="10px" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Applications table card skeleton */}
        <div className={dashboardStyles.splitCard} style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <SkeletonElement type="text" width="120px" height="10px" style={{ marginBottom: '6px' }} />
              <SkeletonElement type="heading" width="200px" height="18px" />
            </div>
            <SkeletonElement type="text" width="70px" height="14px" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: '40%' }}>
                  <SkeletonElement type="text" width="90%" height="13px" />
                </div>
                <div style={{ width: '25%' }}>
                  <SkeletonElement type="text" width="70%" height="12px" />
                </div>
                <div style={{ width: '20%', display: 'flex', justifyContent: 'flex-end' }}>
                  <SkeletonElement type="block" width="80px" height="22px" style={{ borderRadius: '12px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeleton;
