import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Eye, Clock, CheckCircle2, AlertCircle, X,
  FileText, Calendar, Building2, ExternalLink, RefreshCw,
  SlidersHorizontal, Trash2, Edit3, Plus, Upload, Megaphone,
  Pin, Link as LinkIcon, Paperclip, Loader2, Check, MapPin, User as UserIcon
} from 'lucide-react';
import {
  fetchAdminEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  uploadToCloudinary
} from '../../../services/api';
import styles from './EventsTab.module.css';
import { useAuth } from '../../../context/AuthContext';

const EventsTab = ({ triggerToast = () => {} }) => {
  const { user } = useAuth();
  
  // Data State
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formOrganizer, setFormOrganizer] = useState('');
  const [formRegistrationLink, setFormRegistrationLink] = useState('');
  const [formExternalLink, setFormExternalLink] = useState('');
  const [formIsPublished, setFormIsPublished] = useState(true);
  const [formIsPinned, setFormIsPinned] = useState(false);

  // Visuals upload State
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [bannerName, setBannerName] = useState('');
  const [bannerCloudinaryUrl, setBannerCloudinaryUrl] = useState('');
  const [bannerCloudinaryPublicId, setBannerCloudinaryPublicId] = useState('');
  const fileInputRef = useRef(null);

  const loadData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await fetchAdminEvents();
      setEvents(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error('Error fetching admin events:', err);
      setError('Failed to sync events with Higher Education database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Format Helpers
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

  // KPI Stats
  const kpiStats = useMemo(() => {
    const total = events.length;
    const published = events.filter(item => item.is_published).length;
    const pinned = events.filter(item => item.is_pinned).length;
    const upcoming = events.filter(item => new Date(item.start_date) > new Date()).length;
    return { total, published, pinned, upcoming };
  }, [events]);

  // Handle Search & Filter logic
  const filteredEvents = useMemo(() => {
    return events.filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.organizer.toLowerCase().includes(searchQuery.toLowerCase());

      const isPast = new Date(item.end_date) < new Date();
      let matchesStatus = true;
      if (statusFilter === 'published') {
        matchesStatus = item.is_published && !isPast;
      } else if (statusFilter === 'draft') {
        matchesStatus = !item.is_published;
      } else if (statusFilter === 'past') {
        matchesStatus = isPast;
      }

      return matchesSearch && matchesStatus;
    });
  }, [events, searchQuery, statusFilter]);

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormTitle('');
    setFormDescription('');
    setFormLocation('');
    setFormOrganizer('Department of Higher Education, Haryana');
    setFormRegistrationLink('');
    setFormExternalLink('');
    setFormIsPublished(true);
    setFormIsPinned(false);
    
    // Set default start/end dates
    const now = new Date();
    const future = new Date(now.getTime() + 2 * 60 * 60 * 1000); // +2 hours
    setFormStartDate(toLocalInputFormat(now.toISOString()));
    setFormEndDate(toLocalInputFormat(future.toISOString()));

    setBannerName('');
    setBannerCloudinaryUrl('');
    setBannerCloudinaryPublicId('');
    setUploadProgress(0);
    setUploading(false);
    setModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormDescription(item.description);
    setFormLocation(item.location);
    setFormOrganizer(item.organizer || '');
    setFormRegistrationLink(item.registration_link || '');
    setFormExternalLink(item.external_link || '');
    setFormStartDate(toLocalInputFormat(item.start_date));
    setFormEndDate(toLocalInputFormat(item.end_date));
    setFormIsPublished(item.is_published);
    setFormIsPinned(item.is_pinned);
    
    setBannerName(item.banner_name || '');
    setBannerCloudinaryUrl(item.banner_cloudinary_url || '');
    setBannerCloudinaryPublicId(item.banner_cloudinary_public_id || '');
    setUploadProgress(0);
    setUploading(false);
    setModalOpen(true);
  };

  // Cloudinary Banner Image Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerToast('Event banner must be a valid image file (PNG/JPG/WEBP)', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      triggerToast('Image exceeds maximum size threshold of 5MB', 'error');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(10);
      const folderUserId = user?.id || 'dhe_admin';
      const cloudRes = await uploadToCloudinary(file, folderUserId, (progress) => {
        setUploadProgress(Math.max(10, progress));
      });

      setBannerName(file.name);
      setBannerCloudinaryUrl(cloudRes.secure_url);
      setBannerCloudinaryPublicId(cloudRes.public_id);
      triggerToast('Event banner uploaded successfully!', 'success');
    } catch (err) {
      console.error('Image upload failed:', err);
      triggerToast('Failed to upload image banner to Cloudinary ecosystem.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setBannerName('');
    setBannerCloudinaryUrl('');
    setBannerCloudinaryPublicId('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formTitle.trim() || !formDescription.trim() || !formLocation.trim() || !formOrganizer.trim()) {
      triggerToast('Please populate all mandatory fields.', 'error');
      return;
    }

    if (new Date(formStartDate) >= new Date(formEndDate)) {
      triggerToast('Event start date/time must be strictly before the end date/time.', 'error');
      return;
    }

    const payload = {
      title: formTitle,
      description: formDescription,
      start_date: new Date(formStartDate).toISOString(),
      end_date: new Date(formEndDate).toISOString(),
      location: formLocation,
      organizer: formOrganizer,
      registration_link: formRegistrationLink,
      external_link: formExternalLink,
      is_published: formIsPublished,
      is_pinned: formIsPinned,
      banner_name: bannerName,
      banner_cloudinary_url: bannerCloudinaryUrl,
      banner_cloudinary_public_id: bannerCloudinaryPublicId
    };

    try {
      if (editingItem) {
        await updateEvent(editingItem.id, payload);
        triggerToast('Institutional Event updated successfully.', 'success');
      } else {
        await createEvent(payload);
        triggerToast('New Institutional Event scheduled successfully.', 'success');
      }
      setModalOpen(false);
      loadData(true);
    } catch (err) {
      console.error('Failed to submit event:', err);
      triggerToast('Service synchronization error. Please validate your inputs.', 'error');
    }
  };

  // Delete Handler
  const handleDelete = async (id) => {
    if (!window.confirm('Are you absolutely sure you want to permanently cancel and remove this scheduled event?')) return;
    try {
      await deleteEvent(id);
      triggerToast('Event record successfully archived and removed.', 'success');
      loadData(true);
    } catch (err) {
      console.error('Failed to delete event:', err);
      triggerToast('Database action failed. Contact portal administrator.', 'error');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
  };

  const isFilterActive = searchQuery !== '' || statusFilter !== 'All';

  return (
    <div className={styles.container}>
      {/* ── Summary Stats Cards ── */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconTotal}`}>
            <Calendar size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Events</span>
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
            <span className={styles.statLabel}>Featured Events</span>
            <span className={styles.statValue}>{kpiStats.pinned}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconDraft}`}>
            <Clock size={20} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Upcoming Scheduled</span>
            <span className={styles.statValue}>{kpiStats.upcoming}</span>
          </div>
        </div>
      </div>

      {/* ── Filter Controls Card ── */}
      <div className={styles.filterCard}>
        <div className={styles.filterHeader}>
          <div className={styles.filterTitleGroup}>
            <div className={styles.titleWithIcon}>
              <SlidersHorizontal size={18} className={styles.titleIcon} />
              <h3>Events Workspace</h3>
            </div>
            <p>Schedule college programs, webinars, NEP conferences, and workshops directly onto the portal events map.</p>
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
              <span>Schedule Event</span>
            </button>
          </div>
        </div>

        <div className={styles.controlsRow}>
          {/* Search Bar */}
          <div className={`${styles.controlGroup} ${styles.controlGroupFill}`}>
            <span className={styles.controlLabel}>Search Events</span>
            <div className={styles.searchInputWrapper}>
              <Search className={styles.searchIcon} size={16} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by event title, host organizer, venue location..."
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

          {/* Status Filter */}
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Status Filter</span>
            <div className={styles.selectWrapper}>
              <select
                className={styles.selectInput}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Timelines</option>
                <option value="published">Published & Active</option>
                <option value="draft">Drafts</option>
                <option value="past">Completed / Past</option>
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
            <p style={{ color: '#64748b', fontSize: '13.5px', fontWeight: 500 }}>Synchronizing active events database...</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            {filteredEvents.length > 0 ? (
              <table className={styles.appsTable}>
                <thead>
                  <tr>
                    <th>Event Header</th>
                    <th>Organizer</th>
                    <th>Location / Venue</th>
                    <th>Schedule Date</th>
                    <th>Banner Asset</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((item) => {
                    const isPast = new Date(item.end_date) < new Date();
                    let statusLabel = 'Published';
                    let statusClass = styles.statusPublished;
                    if (!item.is_published) {
                      statusLabel = 'Draft';
                      statusClass = styles.statusDraft;
                    } else if (isPast) {
                      statusLabel = 'Completed';
                      statusClass = styles.statusPast;
                    } else if (item.is_pinned) {
                      statusLabel = 'Featured';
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
                            <span className={styles.newsExcerpt}>{item.description}</span>
                            {item.event_id && (
                              <span className={styles.noticeIdBadge} title="Event Serial ID">
                                {item.event_id}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 600, fontSize: '13px', color: '#334155' }}>
                            {item.organizer}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#475569', fontSize: '12.5px' }}>
                            <MapPin size={13} style={{ color: '#ef4444' }} />
                            <span>{item.location}</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '12px' }}>
                            <span style={{ fontWeight: 600, color: '#0f172a' }}>
                              Start: {formatDateString(item.start_date)}
                            </span>
                            <span style={{ color: '#64748b' }}>
                              End: {formatDateString(item.end_date)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {item.banner_cloudinary_url && (
                              <a
                                href={item.banner_cloudinary_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Banner: ${item.banner_name}`}
                                style={{ color: '#2563eb', display: 'flex', alignItems: 'center' }}
                              >
                                <Paperclip size={14} />
                              </a>
                            )}
                            {item.registration_link && (
                              <a
                                href={item.registration_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Registration Link"
                                style={{ color: '#059669', display: 'flex', alignItems: 'center' }}
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                            {!item.banner_cloudinary_url && !item.registration_link && <span style={{ color: '#94a3b8' }}>None</span>}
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
                            <button className={styles.editBtn} onClick={() => handleOpenEdit(item)} title="Edit Event Details">
                              <Edit3 size={13} />
                            </button>
                            <button className={styles.deleteBtn} onClick={() => handleDelete(item.id)} title="Cancel/Delete Event">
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
                <h4>No scheduled events found</h4>
                <p>Verify your search tags or add a brand new event program dynamically.</p>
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
              <h3>{editingItem ? 'Modify Program Parameters' : 'Schedule Higher Education Event'}</h3>
              <button className={styles.closeBtn} onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.modalBody}>
                {/* Event Title */}
                <div className={styles.formGroup}>
                  <label>Event Program Title *</label>
                  <input
                    type="text"
                    required
                    className={styles.textInput}
                    placeholder="e.g. NEP 2020 Implementation & Best Practices Summit"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                  />
                </div>

                {/* Event Description */}
                <div className={styles.formGroup}>
                  <label>Detailed Program Description *</label>
                  <textarea
                    required
                    className={styles.textareaInput}
                    placeholder="Provide full session highlights, guest speaker panels, eligibility parameters, and target audiences..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                  />
                </div>

                {/* Date Grid */}
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Event Start Date & Time *</label>
                    <input
                      type="datetime-local"
                      required
                      className={styles.textInput}
                      value={formStartDate}
                      onChange={(e) => setFormStartDate(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Event End Date & Time *</label>
                    <input
                      type="datetime-local"
                      required
                      className={styles.textInput}
                      value={formEndDate}
                      onChange={(e) => setFormEndDate(e.target.value)}
                    />
                  </div>
                </div>

                {/* Location & Organizer Grid */}
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Venue Location *</label>
                    <input
                      type="text"
                      required
                      className={styles.textInput}
                      placeholder="e.g. Audiorium Hall 2, HSHEC HQ, Panchkula"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Host Organizer / Department *</label>
                    <input
                      type="text"
                      required
                      className={styles.textInput}
                      placeholder="e.g. Department of Higher Education, Haryana"
                      value={formOrganizer}
                      onChange={(e) => setFormOrganizer(e.target.value)}
                    />
                  </div>
                </div>

                {/* Link Grid */}
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Registration URL (Optional)</label>
                    <input
                      type="url"
                      className={styles.textInput}
                      placeholder="e.g. https://forms.gle/registration"
                      value={formRegistrationLink}
                      onChange={(e) => setFormRegistrationLink(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>External Website Reference (Optional)</label>
                    <input
                      type="url"
                      className={styles.textInput}
                      placeholder="e.g. https://hshec.haryana.gov.in"
                      value={formExternalLink}
                      onChange={(e) => setFormExternalLink(e.target.value)}
                    />
                  </div>
                </div>

                {/* Cloudinary Banner Upload */}
                <div className={styles.formGroup}>
                  <label>Event Banner / Poster Image</label>
                  {!bannerCloudinaryUrl ? (
                    <div className={styles.attachmentBox}>
                      <input
                        type="file"
                        accept="image/*"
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
                            <span>Uploading banner poster...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className={styles.uploadIcon} size={22} />
                          <span className={styles.uploadText}>
                            Drag event poster here or <span>browse folders</span>
                          </span>
                          <span className={styles.uploadHelp}>Only images (JPG, PNG, WEBP) up to 5MB</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className={styles.fileCard}>
                      <div className={styles.fileDetails}>
                        <FileText className={styles.fileIcon} size={18} />
                        <span className={styles.fileName}>{bannerName}</span>
                      </div>
                      <button type="button" className={styles.removeFileBtn} onClick={handleRemoveFile}>
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Checklist options */}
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
                      checked={formIsPinned}
                      onChange={(e) => setFormIsPinned(e.target.checked)}
                    />
                    <span className={styles.checkboxLabel}>Feature Event (Pin to top)</span>
                  </label>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className={styles.cancelBtn} onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.saveBtn} disabled={uploading}>
                  {uploading ? 'Processing Banner...' : editingItem ? 'Update Program' : 'Schedule Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsTab;
