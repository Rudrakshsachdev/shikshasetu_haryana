import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Eye, Clock, CheckCircle2, AlertCircle, X,
  FileText, Calendar, Building2, ExternalLink, RefreshCw,
  SlidersHorizontal, Trash2, Edit3, Plus, Upload, Megaphone,
  Pin, Link as LinkIcon, Paperclip, Loader2, Check, Download as DownloadIcon, Info
} from 'lucide-react';
import {
  fetchAdminDownloads,
  createDownload,
  updateDownload,
  deleteDownload,
  uploadToCloudinary
} from '../../../services/api';
import styles from './DownloadsTab.module.css';
import { useAuth } from '../../../context/AuthContext';

const DownloadsTab = ({ triggerToast = () => {} }) => {
  const { user } = useAuth();
  
  // Data State
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('syllabus');
  const [formVersion, setFormVersion] = useState('1.0.0');
  const [formExternalUrl, setFormExternalUrl] = useState('');
  const [formIsPublished, setFormIsPublished] = useState(true);
  const [formIsFeatured, setFormIsFeatured] = useState(false);

  // Cloudinary direct upload State
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [cloudinaryUrl, setCloudinaryUrl] = useState('');
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState('');
  const fileInputRef = useRef(null);

  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await fetchAdminDownloads();
      setDownloads(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error('Error fetching admin downloads:', err);
      setError('Failed to sync document repository.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Format Helper
  const formatDateString = (isoStr) => {
    if (!isoStr) return '—';
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return '—';
    }
  };

  // KPI Stats
  const kpiStats = useMemo(() => {
    const total = downloads.length;
    const published = downloads.filter(item => item.is_published).length;
    const featured = downloads.filter(item => item.is_featured).length;
    const totalDownloads = downloads.reduce((acc, curr) => acc + (curr.download_count || 0), 0);
    return { total, published, featured, totalDownloads };
  }, [downloads]);

  // Handle Search & Filter logic
  const filteredDownloads = useMemo(() => {
    return downloads.filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.file_name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;

      let matchesStatus = true;
      if (statusFilter === 'published') {
        matchesStatus = item.is_published;
      } else if (statusFilter === 'draft') {
        matchesStatus = !item.is_published;
      } else if (statusFilter === 'featured') {
        matchesStatus = item.is_featured;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [downloads, searchQuery, categoryFilter, statusFilter]);

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormTitle('');
    setFormDescription('');
    setFormCategory('syllabus');
    setFormVersion('1.0.0');
    setFormExternalUrl('');
    setFormIsPublished(true);
    setFormIsFeatured(false);

    setFileName('');
    setCloudinaryUrl('');
    setCloudinaryPublicId('');
    setUploadProgress(0);
    setUploading(false);
    setModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormDescription(item.description || '');
    setFormCategory(item.category);
    setFormVersion(item.version || '1.0.0');
    setFormExternalUrl(item.external_url || '');
    setFormIsPublished(item.is_published);
    setFormIsFeatured(item.is_featured);
    
    setFileName(item.file_name || '');
    setCloudinaryUrl(item.cloudinary_url || '');
    setCloudinaryPublicId(item.cloudinary_public_id || '');
    setUploadProgress(0);
    setUploading(false);
    setModalOpen(true);
  };

  // Cloudinary Attachment Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      triggerToast('Document exceeds maximum size threshold of 15MB', 'error');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(10);
      const folderUserId = user?.id || 'dhe_admin';
      const cloudRes = await uploadToCloudinary(file, folderUserId, (progress) => {
        setUploadProgress(Math.max(10, progress));
      });

      setFileName(file.name);
      setCloudinaryUrl(cloudRes.secure_url);
      setCloudinaryPublicId(cloudRes.public_id);
      triggerToast('Document file successfully stored on Cloudinary!', 'success');
    } catch (err) {
      console.error('File upload failed:', err);
      triggerToast('Failed to upload document file to Cloudinary.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setFileName('');
    setCloudinaryUrl('');
    setCloudinaryPublicId('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formTitle.trim() || !fileName) {
      triggerToast('Document Title and uploaded File are strictly mandatory.', 'error');
      return;
    }

    const payload = {
      title: formTitle,
      description: formDescription,
      category: formCategory,
      version: formVersion,
      external_url: formExternalUrl,
      is_published: formIsPublished,
      is_featured: formIsFeatured,
      file_name: fileName,
      cloudinary_url: cloudinaryUrl,
      cloudinary_public_id: cloudinaryPublicId
    };

    try {
      if (editingItem) {
        await updateDownload(editingItem.id, payload);
        triggerToast('Document version parameters updated successfully.', 'success');
      } else {
        await createDownload(payload);
        triggerToast('Document registered into repository successfully.', 'success');
      }
      setModalOpen(false);
      loadData(true);
    } catch (err) {
      console.error('Failed to submit document:', err);
      triggerToast('Ecosystem synchronization error. Please check validation rules.', 'error');
    }
  };

  // Delete Handler
  const handleDelete = async (id) => {
    if (!window.confirm('Are you absolutely sure you want to permanently delete and unregister this document from the repository?')) return;
    try {
      await deleteDownload(id);
      triggerToast('Document permanently removed from archives.', 'success');
      loadData(true);
    } catch (err) {
      console.error('Failed to delete document:', err);
      triggerToast('Database action failure. Contact dashboard engineer.', 'error');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  const isFilterActive = searchQuery !== '' || categoryFilter !== 'All' || statusFilter !== 'All';

  const categoryNames = {
    syllabus: 'Syllabus',
    prospectus: 'Prospectus',
    guidelines: 'Guidelines/Acts',
    forms: 'Forms & Formats',
    other: 'Other Docs'
  };

  return (
    <div className={styles.container}>
      {/* ── Summary Stats Cards ── */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconTotal}`}>
            <FileText size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total registered docs</span>
            <span className={styles.statValue}>{kpiStats.total}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconPublished}`}>
            <CheckCircle2 size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Active published</span>
            <span className={styles.statValue}>{kpiStats.published}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconPinned}`}>
            <Pin size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Featured Guides</span>
            <span className={styles.statValue}>{kpiStats.featured}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconDraft}`}>
            <DownloadIcon size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total downloaded count</span>
            <span className={styles.statValue}>{kpiStats.totalDownloads}</span>
          </div>
        </div>
      </div>

      {/* ── Filter Controls Card ── */}
      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitleGroup}>
            <div className={styles.titleWithIcon}>
              <SlidersHorizontal size={18} className={styles.titleIcon} />
              <h3>Downloads & Documents Workspace</h3>
            </div>
            <p>Upload prospectuses, NEP guidelines, acts, syllabus frameworks, and standard forms for institutional and student access.</p>
          </div>

          <div className={styles.headerActions}>
            {isFilterActive && (
              <button className={styles.clearBtn} onClick={handleResetFilters}>
                <Trash2 size={13} />
                <span>Reset Filters</span>
              </button>
            )}
            <button className={styles.addBtn} onClick={handleOpenCreate}>
              <Plus size={14} />
              <span>Register Document</span>
            </button>
          </div>
        </div>

        <div className={styles.controlsRow}>
          {/* Search bar */}
          <div className={`${styles.controlGroup} ${styles.controlGroupFill}`}>
            <span className={styles.controlLabel}>Search Documents</span>
            <div className={styles.searchInputWrapper}>
              <Search className={styles.searchIcon} size={16} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by title, file name, keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className={styles.searchClear}
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Category Filter</span>
            <div className={styles.selectWrapper}>
              <select
                className={styles.selectInput}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="syllabus">Syllabus</option>
                <option value="prospectus">Prospectus</option>
                <option value="guidelines">Guidelines/Acts</option>
                <option value="forms">Forms & Formats</option>
                <option value="other">Other Documents</option>
              </select>
            </div>
          </div>

          {/* Status Filter */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Status Filter</span>
            <div className={styles.selectWrapper}>
              <select
                className={styles.selectInput}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
                <option value="featured">Featured Guides</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Table Card ── */}
      <div className={styles.tableCard}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 0', gap: '1rem' }}>
            <Loader2 size={36} className="animate-spin" style={{ color: 'var(--gov-saffron)' }} />
            <p style={{ color: '#64748b', fontSize: '13.5px', fontWeight: 500 }}>Synchronizing documents repository...</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            {filteredDownloads.length > 0 ? (
              <table className={styles.appsTable}>
                <thead>
                  <tr>
                    <th>Document Header</th>
                    <th>Category</th>
                    <th>Version</th>
                    <th>Uploaded Date</th>
                    <th>Download Link</th>
                    <th>Download Counter</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDownloads.map((item) => {
                    let statusLabel = 'Published';
                    let statusClass = styles.statusPublished;
                    if (!item.is_published) {
                      statusLabel = 'Draft';
                      statusClass = styles.statusDraft;
                    } else if (item.is_featured) {
                      statusLabel = 'Featured';
                      statusClass = styles.statusPinned;
                    }

                    return (
                      <tr key={item.id} className={styles.appsRow}>
                        <td>
                          <div className={styles.titleCell}>
                            <span className={styles.newsTitle}>
                              {item.is_featured && <Pin size={12} style={{ display: 'inline', marginRight: '6px', color: '#f47920' }} />}
                              {item.title}
                            </span>
                            <span className={styles.newsExcerpt}>{item.description || 'No description provided.'}</span>
                            {item.download_id && (
                              <span className={styles.noticeIdBadge} title="Document Serial ID">
                                {item.download_id}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={styles.categoryTag}>
                            {categoryNames[item.category] || item.category}
                          </span>
                        </td>
                        <td>
                          <span className={styles.versionTag}>
                            v{item.version || '1.0.0'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: 500 }}>
                            {formatDateString(item.created_at)}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {item.cloudinary_url && (
                              <a
                                href={item.cloudinary_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Download Attachment: ${item.file_name}`}
                                className={styles.downloadLink}
                              >
                                <Paperclip size={14} />
                                <span style={{ fontSize: '11px', textDecoration: 'underline' }}>PDF Doc</span>
                              </a>
                            )}
                            {item.external_url && (
                              <a
                                href={item.external_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`External Reference Link: ${item.external_url}`}
                                style={{ color: '#059669', display: 'flex', alignItems: 'center' }}
                              >
                                <LinkIcon size={14} />
                              </a>
                            )}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: 'var(--gov-navy)' }}>
                            <DownloadIcon size={13} style={{ color: '#64748b' }} />
                            <span>{item.download_count || 0} hits</span>
                          </div>
                        </td>
                        <td>
                          <span className={`${styles.statusBadge} ${statusClass}`}>
                            <span className={styles.statusDot} />
                            {statusLabel}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionCell}>
                            <button className={styles.editBtn} onClick={() => handleOpenEdit(item)} title="Modify Document Parameters">
                              <Edit3 size={13} />
                            </button>
                            <button className={styles.deleteBtn} onClick={() => handleDelete(item.id)} title="Deregister Document">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className={styles.emptyState}>
                <Megaphone size={40} className={styles.emptyStateIcon} />
                <h4>No registered documents found</h4>
                <p>Filter or search dynamically, or upload a brand new syllabus or acts framework PDF.</p>
                {isFilterActive && (
                  <button className={styles.emptyStateResetBtn} onClick={handleResetFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Add/Edit Modal Overlay ── */}
      {modalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{editingItem ? 'Configure Document Parameters' : 'Register Document in Repository'}</h3>
              <button className={styles.closeBtn} onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.modalBody}>
                {/* Title */}
                <div className={styles.formGroup}>
                  <label>Document Title *</label>
                  <input
                    type="text"
                    required
                    className={styles.textInput}
                    placeholder="e.g. Haryana State Higher Education Council Act, 2018"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                  />
                </div>

                {/* Description */}
                <div className={styles.formGroup}>
                  <label>Document Description / Scope</label>
                  <textarea
                    className={styles.textareaInput}
                    placeholder="Provide highlights of the syllabus update, prospectus amendment details, guidelines revisions, or act scopes..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                  />
                </div>

                {/* Category & Version */}
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Document Category *</label>
                    <div className={styles.selectWrapper}>
                      <select
                        className={styles.selectInput}
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                      >
                        <option value="syllabus">Syllabus</option>
                        <option value="prospectus">Prospectus</option>
                        <option value="guidelines">Guidelines / Acts</option>
                        <option value="forms">Forms & Formats</option>
                        <option value="other">Other Documents</option>
                      </select>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Version Number *</label>
                    <input
                      type="text"
                      required
                      className={styles.textInput}
                      placeholder="e.g. 1.0.0 or 2026-v2"
                      value={formVersion}
                      onChange={(e) => setFormVersion(e.target.value)}
                    />
                  </div>
                </div>

                {/* External Link */}
                <div className={styles.formGroup}>
                  <label>External Reference / Source URL (Optional)</label>
                  <input
                    type="url"
                    className={styles.textInput}
                    placeholder="e.g. https://highereduharyana.ac.in/acts"
                    value={formExternalUrl}
                    onChange={(e) => setFormExternalUrl(e.target.value)}
                  />
                </div>

                {/* Cloudinary PDF Upload */}
                <div className={styles.formGroup}>
                  <label>Document File Upload *</label>
                  {!cloudinaryUrl ? (
                    <div className={styles.attachmentBox}>
                      <input
                        type="file"
                        className={styles.fileInputHidden}
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        disabled={uploading}
                      />
                      {uploading ? (
                        <div className={styles.progressContainer}>
                          <div className={styles.progressBar}>
                            <div className={styles.progressBarFill} style={{ width: `${uploadProgress}%` }} />
                          </div>
                          <div className={styles.progressLabel}>
                            <span>Uploading document to portal...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className={styles.uploadIcon} size={22} />
                          <span className={styles.uploadText}>
                            Drag document file here or <span>browse folders</span>
                          </span>
                          <span className={styles.uploadHelp}>PDF, DOCX, XLSX files up to 15MB</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className={styles.fileCard}>
                      <div className={styles.fileDetails}>
                        <FileText className={styles.fileIcon} size={18} />
                        <span className={styles.fileName}>{fileName}</span>
                      </div>
                      <button type="button" className={styles.removeFileBtn} onClick={handleRemoveFile}>
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className={styles.formGrid}>
                  <label className={styles.checkboxGroup}>
                    <input
                      type="checkbox"
                      className={styles.checkboxInput}
                      checked={formIsPublished}
                      onChange={(e) => setFormIsPublished(e.target.checked)}
                    />
                    <span className={styles.checkboxLabel}>Publish immediately to web feed</span>
                  </label>

                  <label className={styles.checkboxGroup}>
                    <input
                      type="checkbox"
                      className={styles.checkboxInput}
                      checked={formIsFeatured}
                      onChange={(e) => setFormIsFeatured(e.target.checked)}
                    />
                    <span className={styles.checkboxLabel}>Featured Document (Pin to top)</span>
                  </label>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className={styles.cancelBtn} onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.saveBtn} disabled={uploading}>
                  {uploading ? 'Processing File...' : editingItem ? 'Update Version Parameters' : 'Register Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DownloadsTab;
