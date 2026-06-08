import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Trash2, FolderPlus, Search, 
  MapPin, ShieldAlert, CheckCircle2, ChevronRight,
  Loader2, Mail, Phone, Info
} from 'lucide-react';
import { 
  fetchAdminMentors, 
  fetchAdminMentorAssignments, 
  createMentorAssignment, 
  deleteMentorAssignment,
  fetchColleges 
} from '../../../services/api';
import styles from './ApplicationsTab.module.css'; // Reusing premium table/form styles

const MentorsTab = ({ triggerToast }) => {
  const [mentors, setMentors] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected Mentor & Assignment state
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedCollegeId, setSelectedCollegeId] = useState('');
  const [assignmentNotes, setAssignmentNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [mentorsData, assignmentsData, collegesData] = await Promise.all([
        fetchAdminMentors(),
        fetchAdminMentorAssignments(),
        fetchColleges(),
      ]);
      setMentors(mentorsData || []);
      setAssignments(assignmentsData || []);
      setColleges(collegesData || []);
      
      // Auto-select first mentor if none selected or refresh
      if (mentorsData && mentorsData.length > 0) {
        if (!selectedMentor) {
          setSelectedMentor(mentorsData[0]);
        } else {
          const updatedSelected = mentorsData.find(m => m.id === selectedMentor.id);
          setSelectedMentor(updatedSelected || mentorsData[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load mentor management data:', err);
      triggerToast('Error loading mentor details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssignCollege = async (e) => {
    e.preventDefault();
    if (!selectedCollegeId) {
      alert('Please select an institution to assign.');
      return;
    }
    
    setActionLoading(true);
    try {
      await createMentorAssignment({
        mentor_id: selectedMentor.id,
        college_id: parseInt(selectedCollegeId, 10),
        notes: assignmentNotes.trim()
      });
      triggerToast('College assigned to mentor successfully.');
      setAssignModalOpen(false);
      setSelectedCollegeId('');
      setAssignmentNotes('');
      await loadData();
    } catch (err) {
      triggerToast(err.message || 'Failed to assign college.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveAssignment = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to remove this assignment? The mentor will lose access to this college.')) return;
    
    setActionLoading(true);
    try {
      await deleteMentorAssignment(assignmentId);
      triggerToast('Assignment removed successfully.');
      await loadData();
    } catch (err) {
      triggerToast(err.message || 'Failed to remove assignment.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter mentors by name or email
  const filteredMentors = mentors.filter(m => {
    const q = searchQuery.toLowerCase();
    return (
      m.full_name?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q)
    );
  });

  // Get colleges assigned to the currently selected mentor
  const mentorAssignments = assignments.filter(a => a.mentor_id === selectedMentor?.id);

  // Get list of colleges not yet assigned to the selected mentor
  const availableColleges = colleges.filter(c => 
    !mentorAssignments.some(a => a.college_id === c.id)
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px', flexDirection: 'column', gap: '12px' }}>
        <Loader2 className="animate-spin" size={36} style={{ color: 'var(--primary-color)' }} />
        <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 500 }}>Loading Mentor Management...</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px', width: '100%', alignItems: 'start' }}>
      
      {/* ── MENTORS LIST PANEL ── */}
      <div className={styles.tableCard} style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>Mentors Directory</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
              Select a mentor to manage their assigned colleges.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '10px', color: '#94a3b8' }} size={16} />
          <input
            type="text"
            placeholder="Search mentors by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 36px',
              borderRadius: '8px',
              border: '1.5px solid #e2e8f0',
              fontSize: '13.5px',
              outline: 'none',
            }}
          />
        </div>

        {/* Mentors Vertical List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '550px', overflowY: 'auto', paddingRight: '4px' }}>
          {filteredMentors.length > 0 ? (
            filteredMentors.map((m) => {
              const isSelected = selectedMentor?.id === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMentor(m)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 18px',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid #ea580c' : '1px solid #e2e8f0',
                    background: isSelected ? '#fff7ed' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div>
                    <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 600, color: isSelected ? '#ea580c' : '#1e293b' }}>
                      {m.full_name}
                    </h4>
                    <span style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                      <Mail size={12} /> {m.email}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '12px',
                      background: m.assigned_colleges_count > 0 ? '#eff6ff' : '#f1f5f9',
                      color: m.assigned_colleges_count > 0 ? '#1d4ed8' : '#64748b'
                    }}>
                      {m.assigned_colleges_count} College{m.assigned_colleges_count !== 1 ? 's' : ''}
                    </span>
                    <ChevronRight size={16} style={{ color: '#94a3b8' }} />
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8', fontSize: '14px' }}>
              No mentors found.
            </div>
          )}
        </div>
      </div>

      {/* ── SELECTED MENTOR DETAIL & ASSIGNMENTS ── */}
      {selectedMentor ? (
        <div className={styles.tableCard} style={{ padding: '24px' }}>
          {/* Mentor Profile Header */}
          <div style={{ paddingBottom: '20px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                  {selectedMentor.full_name}
                </h3>
                <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: 700, background: '#ea580c15', color: '#ea580c', padding: '2px 8px', borderRadius: '12px', marginTop: '6px' }}>
                  Mentor Profile
                </span>
              </div>
              <button
                onClick={() => setAssignModalOpen(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#ea580c',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(234, 88, 12, 0.2)'
                }}
              >
                <FolderPlus size={15} /> Assign College
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
              <div style={{ fontSize: '13px', color: '#475569' }}>
                <strong>Email:</strong> {selectedMentor.email}
              </div>
              <div style={{ fontSize: '13px', color: '#475569' }}>
                <strong>Phone:</strong> {selectedMentor.phone_number || 'N/A'}
              </div>
            </div>
          </div>

          {/* Assigned Colleges List */}
          <div>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '14.5px', fontWeight: 700, color: '#475569' }}>
              Assigned Colleges ({mentorAssignments.length})
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mentorAssignments.length > 0 ? (
                mentorAssignments.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '14px',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      background: '#f8fafc',
                    }}
                  >
                    <div>
                      <h5 style={{ margin: 0, fontSize: '13.5px', fontWeight: 600, color: '#1e293b' }}>
                        {a.college_name}
                      </h5>
                      <div style={{ display: 'flex', gap: '12px', marginTop: '4px', fontSize: '12px', color: '#64748b' }}>
                        <span>Code: {a.college_code}</span>
                        <span>|</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <MapPin size={11} /> {a.college_district}
                        </span>
                      </div>
                      {a.notes && (
                        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#475569', background: '#fff', padding: '6px 10px', borderRadius: '4px', borderLeft: '3px solid #cbd5e1' }}>
                          <strong>Note:</strong> {a.notes}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveAssignment(a.id)}
                      disabled={actionLoading}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '6px',
                        borderRadius: '6px',
                        transition: 'background 0.2s',
                      }}
                      title="Unassign College"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                  No colleges assigned to this mentor yet. Click 'Assign College' to allocate institutions.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
          Select a mentor from the directory to review and update their assignments.
        </div>
      )}

      {/* ── ASSIGN COLLEGE MODAL ── */}
      {assignModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 999
        }}>
          <div style={{
            background: '#fff', borderRadius: '12px', width: '90%', maxWidth: '480px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
            overflow: 'hidden'
          }}>
            <div style={{ padding: '20px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                Assign College to {selectedMentor?.full_name}
              </h3>
              <button 
                onClick={() => setAssignModalOpen(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '18px', color: '#94a3b8', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAssignCollege} style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Select Institution *
                </label>
                <select
                  value={selectedCollegeId}
                  onChange={(e) => setSelectedCollegeId(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '13.5px',
                    color: '#334155',
                    background: '#fff',
                    outline: 'none'
                  }}
                >
                  <option value="">-- Choose Institution --</option>
                  {availableColleges.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code}) - {c.district || 'District Not Specified'}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Assignment Notes / Allocation Instructions (Optional)
                </label>
                <textarea
                  placeholder="Specify instructions or assignment remarks..."
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #e2e8f0',
                    fontSize: '13.5px',
                    outline: 'none',
                    resize: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '4px', padding: '10px', background: '#eff6ff', borderRadius: '8px', marginBottom: '20px' }}>
                <Info size={16} style={{ color: '#1d4ed8', shrink: 0, marginTop: '2px' }} />
                <p style={{ margin: 0, fontSize: '11.5px', color: '#1d4ed8', lineHeight: '1.4' }}>
                  Once allocated, this college will immediately appear on the mentor's dashboard, granting them read-only access to verify all submitted Annexure reports and enter remarks.
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  style={{
                    background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px',
                    padding: '8px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !selectedCollegeId}
                  style={{
                    background: '#ea580c', color: '#fff', border: 'none', borderRadius: '8px',
                    padding: '8px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                    opacity: (!selectedCollegeId || actionLoading) ? 0.6 : 1
                  }}
                >
                  {actionLoading ? 'Allocating...' : 'Confirm Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MentorsTab;
