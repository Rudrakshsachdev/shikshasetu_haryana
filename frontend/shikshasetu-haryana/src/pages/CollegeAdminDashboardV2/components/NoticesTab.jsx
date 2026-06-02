import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Eye, Clock, CheckCircle2, AlertCircle, X,
  FileText, Calendar, Building2, ExternalLink, RefreshCw,
  SlidersHorizontal, Trash2, Edit3, Plus, Upload, Megaphone,
  Pin, Link as LinkIcon, Paperclip, Loader2, Check
} from 'lucide-react';
import {
  fetchAdminNewsNotices,
  createNewsNotice,
  updateNewsNotice,
  deleteNewsNotice,
  uploadToCloudinary
} from '../../../services/api';
import styles from './NoticesTab.module.css';
import { useAuth } from '../../../context/AuthContext';

const NoticesTab = ({ triggerToast = () => {} }) => {
  const { user } = useAuth();
  
  // Data State
  const [notices, setNotices] = useState([]);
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
  const [formCategory, setFormCategory] = useState('notice');
  const [formBadgeText, setFormBadgeText] = useState('Circular');
  const [formExcerpt, setFormExcerpt] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formPublishDate, setFormPublishDate] = useState('');
  const [formExpiryDate, setFormExpiryDate] = useState('');
  const [formIsPublished, setFormIsPublished] = useState(true);
  const [formIsPinned, setFormIsPinned] = useState(false);
  const [formExternalLink, setFormExternalLink] = useState('');
  
  // Attachment upload State
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [attachmentName, setAttachmentName] = useState('');
  const [cloudinaryUrl, setCloudinaryUrl] = useState('');
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState('');
  const fileInputRef = useRef(null);

  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await fetchAdminNewsNotices();
      setNotices(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching admin news notices:', err);
      setError('Failed to sync bulletins with Higher Education database.');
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
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '—';
    }
  };

  // Convert Date to Local Input string format: YYYY-MM-DDThh:mm
  const toLocalInputFormat = (isoStr) => {
    if (!isoStr) return '';
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return '';
      
      const tzOffset = date.getTimezoneOffset() * 60000;
      const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
      return localISOTime;
    } catch {
      return '';
    }
  };

  // Calculation for KPI Stats card row
  const kpiStats = useMemo(() => {
    const safeNotices = Array.isArray(notices) ? notices : [];
    const total = safeNotices.length;
    const published = safeNotices.filter(item => item.is_published).length;
    const pinned = safeNotices.filter(item => item.is_pinned).length;
    const drafts = safeNotices.filter(item => !item.is_published).length;
    return { total, published, pinned, drafts };
  }, [notices]);

  // Handle Search & Filter logic
  const filteredNotices = useMemo(() => {
    const safeNotices = Array.isArray(notices) ? notices : [];
    return safeNotices.filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.excerpt || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.badge_text || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;

      const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
      let matchesStatus = true;
      if (statusFilter === 'published') {
        matchesStatus = item.is_published && !isExpired;
      } else if (statusFilter === 'draft') {
        matchesStatus = !item.is_published;
      } else if (statusFilter === 'expired') {
        matchesStatus = !!isExpired;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [notices, searchQuery, categoryFilter, statusFilter]);

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormTitle('');
    setFormCategory('notice');
    setFormBadgeText('Circular');
    setFormExcerpt('');
    setFormContent('');
    
    // Set default publish date to current local datetime
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localNow = new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
    
    setFormPublishDate(localNow);
    setFormExpiryDate('');
    setFormIsPublished(true);
    setFormIsPinned(false);
    setFormExternalLink('');
    setAttachmentName('');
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
    setFormCategory(item.category);
    setFormBadgeText(item.badge_text || '');
    setFormExcerpt(item.excerpt || '');
    setFormContent(item.content || '');
    setFormPublishDate(toLocalInputFormat(item.publish_date));
    setFormExpiryDate(toLocalInputFormat(item.expiry_date));
    setFormIsPublished(item.is_published);
    setFormIsPinned(item.is_pinned);
    setFormExternalLink(item.external_link || '');
    
    setAttachmentName(item.attachment_name || '');
    setCloudinaryUrl(item.cloudinary_url || '');
    setCloudinaryPublicId(item.cloudinary_public_id || '');
    setUploadProgress(0);
    setUploading(false);
    setModalOpen(true);
  };

  // Handle Cloudinary Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Standard safety validation
    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Document exceeds maximum size threshold of 5MB', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const folderUserId = user?.id || 'admin-portal';
      const cloudRes = await uploadToCloudinary(file, folderUserId, (progress) => {
        setUploadProgress(progress);
      });

      setCloudinaryUrl(cloudRes.secure_url);
      setCloudinaryPublicId(cloudRes.public_id);
      setAttachmentName(file.name);
      triggerToast('Bulletin document uploaded to Cloudinary successfully', 'success');
    } catch (err) {
      console.error('Cloudinary upload failure:', err);
      triggerToast('Cloudinary upload registry failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAttachment = () => {
    setCloudinaryUrl('');
    setCloudinaryPublicId('');
    setAttachmentName('');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      triggerToast('Title field is required', 'error');
      return;
    }

    const payload = {
      title: formTitle,
      category: formCategory,
      badge_text: formBadgeText,
      excerpt: formExcerpt,
      content: formContent,
      publish_date: formPublishDate ? new Date(formPublishDate).toISOString() : new Date().toISOString(),
      expiry_date: formExpiryDate ? new Date(formExpiryDate).toISOString() : null,
      is_published: formIsPublished,
      is_pinned: formIsPinned,
      external_link: formExternalLink,
      attachment_name: attachmentName,
      cloudinary_url: cloudinaryUrl,
      cloudinary_public_id: cloudinaryPublicId
    };

    try {
      if (editingItem) {
        await updateNewsNotice(editingItem.id, payload);
        triggerToast('Bulletin entry updated successfully', 'success');
      } else {
        await createNewsNotice(payload);
        triggerToast('Bulletin entry created successfully', 'success');
      }
      setModalOpen(false);
      loadData(true);
    } catch (err) {
      console.error('Failed to save notice:', err);
      triggerToast('Error saving bulletin. Please verify input fields.', 'error');
    }
  };

  // Handle Delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this notice?')) return;
    try {
      await deleteNewsNotice(id);
      triggerToast('Bulletin deleted successfully', 'success');
      loadData(true);
    } catch (err) {
      console.error('Delete notice failure:', err);
      triggerToast('Error deleting notice.', 'error');
    }
  };

  const isFilterActive = searchQuery !== '' || categoryFilter !== 'All' || statusFilter !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('All');
    triggerToast('Filters reset.', 'success');
  };

  return (
    <div className={styles.container}>
      {/* ── KPI Stat Row ── */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconTotal}`}>
            <Megaphone size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Bulletins</span>
            <span className={styles.statValue}>{kpiStats.total}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconPublished}`}>
            <CheckCircle2 size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Active Public</span>
            <span className={styles.statValue}>{kpiStats.published}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconPinned}`}>
            <Pin size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Pinned Notices</span>
            <span className={styles.statValue}>{kpiStats.pinned}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconDraft}`}>
            <FileText size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Draft Bulletins</span>
            <span className={styles.statValue}>{kpiStats.draft}</span>
          </div>
        </div>
      </div>

      {/* ── Filter Controls Card ── */}
      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitleGroup}>
            <div className={styles.titleWithIcon}>
              <SlidersHorizontal size={18} className={styles.titleIcon} />
              <h3>Bulletin Management Center</h3>
            </div>
            <p>Publish guidelines, scheme updates, calendars, and circulars directly to the portal home page.</p>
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
              <span>Create Announcement</span>
            </button>
          </div>
        </div>

        <div className={styles.controlsRow}>
          {/* Search bar */}
          <div className={`${styles.controlGroup} ${styles.controlGroupFill}`}>
            <span className={styles.controlLabel}>Search Announcements</span>
            <div className={styles.searchInputWrapper}>
              <Search className={styles.searchIcon} size={16} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by title, tag, content..."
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
                <option value="news">News</option>
                <option value="notice">Notices</option>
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
                <option value="published">Published & Active</option>
                <option value="draft">Drafts</option>
                <option value="expired">Expired</option>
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
            <p style={{ color: '#64748b', fontSize: '13.5px', fontWeight: 500 }}>Synchronizing portal announcements...</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            {filteredNotices.length > 0 ? (
              <table className={styles.appsTable}>
                <thead>
                  <tr>
                    <th>Bulletin Header</th>
                    <th>Category</th>
                    <th>Tag</th>
                    <th>Publish Date</th>
                    <th>Attachments</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNotices.map((item) => {
                    const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
                    
                    let statusLabel = 'Published';
                    let statusClass = styles.statusPublished;
                    if (!item.is_published) {
                      statusLabel = 'Draft';
                      statusClass = styles.statusDraft;
                    } else if (isExpired) {
                      statusLabel = 'Expired';
                      statusClass = styles.statusDraft;
                    } else if (item.is_pinned) {
                      statusLabel = 'Pinned';
                      statusClass = styles.statusPinned;
                    }

                    return (
                      <tr key={item.id} className={styles.appsRow}>
                        <td>
                          <div className={styles.titleCell}>
                            <span className={styles.newsTitle}>
                              {item.is_pinned && <Pin size={12} style={{ display: 'inline', marginRight: '6px', color: '#f47920' }} />}
                              {item.title}
                            </span>
                            <span className={styles.newsExcerpt}>{item.excerpt || item.content}</span>
                            {item.notice_id && (
                              <span className={styles.noticeIdBadge} title="Announcement Serial ID">
                                {item.notice_id}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={item.category === 'news' ? styles.badgeNews : styles.badgeNotice}>
                            {item.category}
                          </span>
                        </td>
                        <td>
                          <span className={styles.tagBadge}>{item.badge_text || 'Notice'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: 500 }}>
                            {formatDateString(item.publish_date)}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {item.cloudinary_url && (
                              <a
                                href={item.cloudinary_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Attachment: ${item.attachment_name}`}
                                style={{ color: '#2563eb', display: 'flex', alignItems: 'center' }}
                              >
                                <Paperclip size={14} />
                              </a>
                            )}
                            {item.external_link && (
                              <a
                                href={item.external_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`External: ${item.external_link}`}
                                style={{ color: '#059669', display: 'flex', alignItems: 'center' }}
                              >
                                <LinkIcon size={14} />
                              </a>
                            )}
                            {!item.cloudinary_url && !item.external_link && <span style={{ color: '#94a3b8' }}>None</span>}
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
                            <button className={styles.editBtn} onClick={() => handleOpenEdit(item)} title="Edit announcement">
                              <Edit3 size={13} />
                            </button>
                            <button className={styles.deleteBtn} onClick={() => handleDelete(item.id)} title="Delete announcement">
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
                <h4>No matching bulletins found</h4>
                <p>Verify search keywords or filter settings. Click create announcement to post a new item.</p>
                {isFilterActive && (
                  <button className={styles.emptyStateResetBtn} onClick={handleResetFilters}>
                    Clear Search Filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── ADD/EDIT MODAL ── */}
      {modalOpen && (
        <div className={styles.modalOverlay}>
          <form className={styles.modalContent} onSubmit={handleSubmit}>
            <div className={styles.modalHeader}>
              <h3>{editingItem ? 'Edit Announcement' : 'Post New Announcement'}</h3>
              <button type="button" className={styles.closeBtn} onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label>Announcement Title *</label>
                <input
                  type="text"
                  required
                  className={styles.textInput}
                  placeholder="e.g. Circular: NAAC Compliance window extension announced"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Category Type</label>
                  <div className={styles.selectWrapper}>
                    <select
                      className={styles.selectInput}
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                    >
                      <option value="notice">Notice</option>
                      <option value="news">News Article</option>
                    </select>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Tag / Badge Label</label>
                  <input
                    type="text"
                    className={styles.textInput}
                    placeholder="e.g. Circular, Academic, Tender"
                    value={formBadgeText}
                    onChange={(e) => setFormBadgeText(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Excerpt / Short Summary</label>
                <textarea
                  className={styles.textareaInput}
                  placeholder="Brief synopsis of the circular (displayed on the main feed)..."
                  value={formExcerpt}
                  onChange={(e) => setFormExcerpt(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Detailed Announcement Text (Optional)</label>
                <textarea
                  className={styles.textareaInput}
                  placeholder="Enter full announcement details here..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                />
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Publication Date & Time</label>
                  <input
                    type="datetime-local"
                    className={styles.textInput}
                    value={formPublishDate}
                    onChange={(e) => setFormPublishDate(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Expiry Date & Time (Optional)</label>
                  <input
                    type="datetime-local"
                    className={styles.textInput}
                    value={formExpiryDate}
                    onChange={(e) => setFormExpiryDate(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>External URL / Web Link</label>
                <input
                  type="url"
                  className={styles.textInput}
                  placeholder="https://example.gov.in/circulars/47"
                  value={formExternalLink}
                  onChange={(e) => setFormExternalLink(e.target.value)}
                />
              </div>

              {/* Toggles */}
              <div className={styles.formGrid} style={{ margin: '8px 0' }}>
                <div className={styles.checkboxGroup} onClick={() => setFormIsPublished(!formIsPublished)}>
                  <input
                    type="checkbox"
                    checked={formIsPublished}
                    readOnly
                    className={styles.checkboxInput}
                  />
                  <span className={styles.checkboxLabel}>Publish Immediately</span>
                </div>

                <div className={styles.checkboxGroup} onClick={() => setFormIsPinned(!formIsPinned)}>
                  <input
                    type="checkbox"
                    checked={formIsPinned}
                    readOnly
                    className={styles.checkboxInput}
                  />
                  <span className={styles.checkboxLabel}>Pin to Bulletin Top</span>
                </div>
              </div>

              {/* File Attachment Dropzone */}
              <div className={styles.formGroup}>
                <label>Official PDF Circular / Attachment (Cloudinary)</label>
                
                {cloudinaryUrl ? (
                  <div className={styles.fileCard}>
                    <div className={styles.fileDetails}>
                      <Paperclip size={16} className={styles.fileIcon} />
                      <span className={styles.fileName}>{attachmentName}</span>
                    </div>
                    <button type="button" className={styles.removeFileBtn} onClick={handleRemoveAttachment} title="Delete attachment">
                      <X size={14} />
                    </button>
                  </div>
                ) : uploading ? (
                  <div className={styles.progressContainer}>
                    <div className={styles.progressBar}>
                      <div className={styles.progressBarFill} style={{ width: `${uploadProgress}%` }} />
                    </div>
                    <div className={styles.progressLabel}>
                      <span>Uploading to Cloudinary storage registry...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                  </div>
                ) : (
                  <div className={styles.attachmentBox}>
                    <Upload size={20} className={styles.uploadIcon} />
                    <p className={styles.uploadText}>
                      <span>Click to upload</span> official circular PDF
                    </p>
                    <p className={styles.uploadHelp}>PDF files up to 5MB</p>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".pdf"
                      onChange={handleFileUpload}
                      className={styles.fileInputHidden}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button type="button" className={styles.cancelBtn} onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn} disabled={uploading}>
                <Check size={14} />
                <span>Save Announcement</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default NoticesTab;
