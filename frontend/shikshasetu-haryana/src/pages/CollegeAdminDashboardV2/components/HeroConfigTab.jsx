import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, Image as ImageIcon, Link as LinkIcon, UploadCloud, RefreshCw, Save, Trash2 } from 'lucide-react';
import styles from './HeroConfigTab.module.css';
import { fetchHeroConfig, updateHeroConfig, uploadToCloudinary } from '../../../services/api';

const HeroConfigTab = ({ triggerToast }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form states
  const [heading, setHeading] = useState('');
  const [subheading, setSubheading] = useState('');
  const [description, setDescription] = useState('');
  const [ctaRegisterText, setCtaRegisterText] = useState('');
  const [ctaLoginText, setCtaLoginText] = useState('');
  const [ctaManualText, setCtaManualText] = useState('');
  const [brandSealUrl, setBrandSealUrl] = useState('');
  const [brandSealPublicId, setBrandSealPublicId] = useState('');

  // Initial loaded config for cancel reset
  const [initialConfig, setInitialConfig] = useState(null);

  // Fetch configuration on load
  const loadConfig = async () => {
    try {
      setLoading(true);
      const res = await fetchHeroConfig();
      if (res && res.success && res.data) {
        const d = res.data;
        setInitialConfig(d);
        populateFields(d);
      }
    } catch (err) {
      console.error('Failed to load hero config:', err);
      triggerToast('Failed to fetch Hero Section configuration from servers.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const populateFields = (d) => {
    setHeading(d.heading || '');
    setSubheading(d.subheading || '');
    setDescription(d.description || '');
    setCtaRegisterText(d.cta_register_text || '');
    setCtaLoginText(d.cta_login_text || '');
    setCtaManualText(d.cta_manual_text || '');
    setBrandSealUrl(d.brand_seal_cloudinary_url || '');
    setBrandSealPublicId(d.brand_seal_cloudinary_public_id || '');
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleCancel = () => {
    if (initialConfig) {
      populateFields(initialConfig);
      triggerToast('Form changes reverted to last saved state.', 'success');
    }
  };

  // Cloudinary Logo Upload
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerToast('Brand seal must be a valid image file (PNG/JPG/WEBP)', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Logo image exceeds maximum threshold of 5MB', 'error');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(10);
      const folderUserId = 'dhe_admin';
      const cloudRes = await uploadToCloudinary(file, folderUserId, (progress) => {
        setUploadProgress(Math.max(10, progress));
      });

      setBrandSealUrl(cloudRes.secure_url);
      setBrandSealPublicId(cloudRes.public_id);
      triggerToast('Brand seal logo uploaded successfully to Cloudinary!', 'success');
    } catch (err) {
      console.error('Image upload failed:', err);
      triggerToast('Failed to upload logo image to Cloudinary.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setBrandSealUrl('');
    setBrandSealPublicId('');
    triggerToast('Brand seal logo removed from configuration state.', 'success');
  };

  // Submit configuration
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        heading,
        subheading,
        description,
        cta_register_text: ctaRegisterText,
        cta_login_text: ctaLoginText,
        cta_manual_text: ctaManualText,
        brand_seal_cloudinary_url: brandSealUrl,
        brand_seal_cloudinary_public_id: brandSealPublicId,
      };

      const res = await updateHeroConfig(payload);
      if (res && res.success) {
        setInitialConfig(res.data);
        triggerToast('Hero Section updated successfully. Changes are now live!', 'success');
      } else {
        triggerToast('Failed to update Hero configuration details.', 'error');
      }
    } catch (err) {
      console.error('Failed saving hero section config:', err);
      triggerToast('Failed saving Hero configuration to servers.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <RefreshCw className="animate-spin" size={40} style={{ color: '#e8630a' }} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerArea}>
        <div className={styles.titleArea}>
          <h2>Hero Section Layout Parameters</h2>
          <p>Configure homepage title, descriptions, branding assets and call to action tags dynamically.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={styles.formGrid}>
        {/* Left Side: General Fields */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <FileText size={18} style={{ color: '#e8630a' }} />
            <h3 className={styles.cardTitle}>Hero Section Content</h3>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="hero-heading">Main Heading</label>
            <input
              id="hero-heading"
              type="text"
              className={styles.formInput}
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder="e.g., MSCMEP"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="hero-subheading">Portal Subheading</label>
            <input
              id="hero-subheading"
              type="text"
              className={styles.formInput}
              value={subheading}
              onChange={(e) => setSubheading(e.target.value)}
              placeholder="Model Sanskriti's College — Monitoring & Evaluation Portal"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="hero-description">Detailed Description</label>
            <textarea
              id="hero-description"
              className={`${styles.formInput} ${styles.formTextarea}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter homepage detailed paragraph..."
              required
            />
          </div>

          <div className={styles.cardHeader} style={{ marginTop: '12px' }}>
            <LinkIcon size={18} style={{ color: '#e8630a' }} />
            <h3 className={styles.cardTitle}>Call-to-Action Buttons</h3>
          </div>

          <div className={styles.ctaGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cta-register">Register Button Text</label>
              <input
                id="hero-cta-register"
                type="text"
                className={styles.formInput}
                value={ctaRegisterText}
                onChange={(e) => setCtaRegisterText(e.target.value)}
                placeholder="Register Institution"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="hero-cta-login">Login Button Text</label>
              <input
                id="hero-cta-login"
                type="text"
                className={styles.formInput}
                value={ctaLoginText}
                onChange={(e) => setCtaLoginText(e.target.value)}
                placeholder="Institution Login"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="hero-cta-manual">User Manual Button Text</label>
              <input
                id="hero-cta-manual"
                type="text"
                className={styles.formInput}
                value={ctaManualText}
                onChange={(e) => setCtaManualText(e.target.value)}
                placeholder="User Manual"
                required
              />
            </div>
          </div>
        </div>

        {/* Right Side: Media Asset (Logo/Seal) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className={styles.settingsCard}>
            <div className={styles.cardHeader}>
              <ImageIcon size={18} style={{ color: '#e8630a' }} />
              <h3 className={styles.cardTitle}>Official Seal / Brand Logo</h3>
            </div>

            {brandSealUrl ? (
              <div className={styles.previewContainer}>
                <img src={brandSealUrl} alt="Logo Preview" className={styles.previewImage} />
                <span className={styles.fileInfo}>Uploaded to Cloudinary successfully</span>
                <button type="button" onClick={handleRemoveLogo} className={styles.removeButton}>
                  <Trash2 size={14} /> Remove Logo
                </button>
              </div>
            ) : (
              <label className={styles.uploadWrapper}>
                <UploadCloud size={32} className={styles.uploadIcon} />
                <span className={styles.uploadLabel}>Upload Brand Seal</span>
                <span className={styles.uploadSublabel}>PNG, JPG or WEBP (Max 5MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className={styles.hiddenInput}
                  disabled={uploading}
                />
              </label>
            )}

            {uploading && (
              <div style={{ marginTop: '8px' }}>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Uploading to Cloudinary... {uploadProgress}%</span>
                <div className={styles.progressBarContainer}>
                  <div className={styles.progressBar} style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className={styles.saveArea}>
            <button
              type="button"
              onClick={handleCancel}
              className={`${styles.btn} ${styles.btnSecondary}`}
              disabled={saving || uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={saving || uploading}
            >
              {saving ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default HeroConfigTab;
