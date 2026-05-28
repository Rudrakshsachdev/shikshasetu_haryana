import React, { useState, useEffect } from 'react';
import { 
  Building2, ShieldCheck, Cpu, Sparkles, FileText, Database, Activity 
} from 'lucide-react';
import styles from './PremiumLoader.module.css';

const LOADING_PHASES = {
  dashboard: [
    'Connecting to ShikshaSetu Haryana core servers...',
    'Synchronizing statewide institutional registries...',
    'Aggregating accreditation profiles & NIRF metrics...',
    'Compiling real-time NAAC readiness datasets...',
    'Synthesizing compliance reports & active status updates...',
    'Rendering state administrative dashboard...'
  ],
  submissions: [
    'Connecting to secure institutional database node...',
    'Fetching college profile & statutory recognitions...',
    'Compiling self-assessment criteria response streams...',
    'Verifying digital attachments & compliance audit records...',
    'Building interactive timeline ledger...',
    'Finalizing detailed portfolio review portal...'
  ],
  generic: [
    'Establishing encrypted communication handshake...',
    'Querying cloud repository services...',
    'Retrieving layout resources and styles...',
    'Parsing data structures & structures integrity...',
    'Completing handshake protocol...',
    'Rendering user interface panels...'
  ]
};

const PremiumLoader = ({ type = 'generic', inline = true, minHeight = '400px' }) => {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const phases = LOADING_PHASES[type] || LOADING_PHASES.generic;

  useEffect(() => {
    const interval = setInterval(() => {
      setPhaseIndex((prev) => (prev < phases.length - 1 ? prev + 1 : prev));
    }, 700);

    return () => clearInterval(interval);
  }, [phases]);

  // Select center icon based on type
  const renderCenterIcon = () => {
    switch (type) {
      case 'dashboard':
        return <Building2 className={styles.centerIcon} size={28} />;
      case 'submissions':
        return <ShieldCheck className={styles.centerIcon} size={28} />;
      case 'generic':
      default:
        return <Cpu className={styles.centerIcon} size={28} />;
    }
  };

  // Select animated secondary decorative icon
  const renderSubIcon = () => {
    if (type === 'dashboard') {
      return <Activity className={styles.subIcon} size={14} />;
    }
    return <Sparkles className={styles.subIcon} size={14} />;
  };

  // Progress percentage based on phase
  const progressPct = Math.round(((phaseIndex + 1) / phases.length) * 100);

  const loaderContent = (
    <div className={styles.loaderContent}>
      {/* Decorative floating ambient elements */}
      <div className={styles.ambientBlob1} />
      <div className={styles.ambientBlob2} />
      
      {/* Premium Loader Ring Animation */}
      <div className={styles.spinnerContainer}>
        <div className={styles.pulseRing} />
        <div className={styles.doubleSpinOuter} />
        <div className={styles.doubleSpinInner} />
        <div className={styles.iconCore}>
          {renderCenterIcon()}
        </div>
        <div className={styles.subIconBadge}>
          {renderSubIcon()}
        </div>
      </div>

      {/* Stepper Texts */}
      <div className={styles.textWrapper}>
        <h3 className={styles.loadingTitle}>
          {type === 'dashboard' && 'Compiling Portal Intelligence'}
          {type === 'submissions' && 'Securing Institutional Portfolio'}
          {type === 'generic' && 'Synchronizing Services'}
        </h3>
        <p className={styles.currentPhaseText}>{phases[phaseIndex]}</p>
      </div>

      {/* Progress Bar & Percentage */}
      <div className={styles.progressWrapper}>
        <div className={styles.progressBarBg}>
          <div 
            className={styles.progressBarFill} 
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className={styles.progressFooter}>
          <span className={styles.progressLabel}>
            {phaseIndex === phases.length - 1 ? 'READY' : `COMPILING · PHASE ${phaseIndex + 1}/${phases.length}`}
          </span>
          <span className={styles.progressPct}>{progressPct}%</span>
        </div>
      </div>

      {/* Database/Secure Shield Indicators */}
      <div className={styles.secureBadge}>
        <Database size={12} className={styles.secureIcon} />
        <span>SHA-256 SECURED CLIENT CONNECTION</span>
      </div>
    </div>
  );

  if (!inline) {
    return (
      <div className={styles.fullscreenOverlay}>
        <div className={styles.overlayCard}>
          {loaderContent}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.cardContainer} style={{ minHeight }}>
      {loaderContent}
    </div>
  );
};

export default PremiumLoader;
