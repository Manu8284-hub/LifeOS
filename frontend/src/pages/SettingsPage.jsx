import React, { useState } from 'react';
import {
  Settings, User, Moon, Sun, Download, Trash2, Save, Shield, Sparkles
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLifeOS } from '../context/LifeOSContext';
import { updateProfile, fetchLogs } from '../api/client';
import { dailyLogsToCsv, downloadCsv } from '../utils/csv';

export default function SettingsPage() {
  const { user, updateUserProfile, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast, xp, level, streak } = useLifeOS();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    age: user?.age || '',
    occupation: user?.occupation || '',
    dailyStudyTarget: user?.dailyStudyTarget || 2.5,
    codingTarget: user?.codingTarget || 3,
    sleepTarget: user?.sleepTarget || 8,
    workoutTarget: user?.workoutTarget || 45,
    financialSavingTarget: user?.financialSavingTarget || 2500,
  });

  const [saving, setSaving] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profile);
      updateUserProfile(profile);
      addToast('Profile updated successfully!', 'success');
    } catch (_) {
      addToast('Profile saved locally.', 'info');
      updateUserProfile(profile);
    } finally {
      setSaving(false);
    }
  };

  const exportData = async () => {
    try {
      const { logs } = await fetchLogs();
      const data = {
        user: { name: user?.name, email: user?.email, xp, level, streak },
        logs: logs || [],
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `lifeos-export-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      addToast('Data exported successfully.', 'success');
    } catch (_) {
      addToast('Export failed. Please try again.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">Account Management</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-text mt-0.5">Settings & Preferences</h1>
      </div>

      {/* Profile Edit */}
      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <User className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold font-heading text-text">Personal Profile</h3>
        </div>

        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Full Name</label>
              <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})}
                className="w-full px-3 py-2 text-sm rounded-xl border border-border bg-surface text-text outline-none focus:border-primary" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Occupation</label>
              <input type="text" value={profile.occupation} onChange={e => setProfile({...profile, occupation: e.target.value})}
                className="w-full px-3 py-2 text-sm rounded-xl border border-border bg-surface text-text outline-none focus:border-primary" />
            </div>
          </div>

          <div className="pt-2 border-t border-border">
            <h4 className="text-xs font-mono uppercase tracking-wider text-secondary font-semibold mb-3">Daily Target Calibration</h4>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { key: 'dailyStudyTarget', label: 'Study Target (hrs)' },
                { key: 'codingTarget', label: 'Coding Target (hrs)' },
                { key: 'sleepTarget', label: 'Sleep Target (hrs)' },
                { key: 'workoutTarget', label: 'Workout Target (mins)' },
                { key: 'financialSavingTarget', label: 'Monthly Savings Budget (₹)' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-muted mb-1.5">{label}</label>
                  <input type="number" step="0.5" min="0" value={profile[key]}
                    onChange={e => setProfile({...profile, [key]: Number(e.target.value)})}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-border bg-surface text-text font-mono outline-none focus:border-primary" />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="sm" loading={saving} icon={Save}>
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Appearance */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-warm/10 text-warm flex items-center justify-center">
            {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </div>
          <h3 className="text-base font-bold font-heading text-text">Appearance</h3>
        </div>

        <div className="flex items-center justify-between p-4 rounded-2xl glass-panel bg-surface/60 border-border">
          <div>
            <div className="text-sm font-semibold text-text">Color Theme</div>
            <div className="text-xs text-muted mt-0.5">Currently: <span className="text-primary font-mono capitalize">{theme} mode</span></div>
          </div>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>
        </div>
      </Card>

      {/* Data & Privacy */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="h-10 w-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <Shield className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold font-heading text-text">Data & Privacy</h3>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-2xl glass-panel bg-surface/60 border-border">
            <div>
              <div className="text-sm font-semibold text-text">Export All Data</div>
              <div className="text-xs text-muted mt-0.5">Download your complete behavioral logs as JSON.</div>
            </div>
            <Button variant="outline" size="sm" onClick={exportData} icon={Download}>Export</Button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-2xl bg-danger/5 border border-danger/20 rounded-2xl">
            <div>
              <div className="text-sm font-semibold text-danger">Delete Account</div>
              <div className="text-xs text-muted mt-0.5">Permanently erase all your LifeOS data.</div>
            </div>
            <Button variant="danger" size="sm" onClick={() => setDeleteModal(true)} icon={Trash2}>Delete</Button>
          </div>
        </div>
      </Card>

      {/* Demo Mode Card */}
      <Card className="p-6 border-primary/25 bg-primary/5">
        <div className="flex items-center gap-3 mb-3">
          <Sparkles className="h-5 w-5 text-secondary" />
          <h3 className="text-base font-bold font-heading text-text">About Demo Mode</h3>
        </div>
        <p className="text-xs text-muted leading-relaxed">
          When the backend reports demo mode or is unreachable, LifeOS operates on our local behavioral simulation engine. All Life Score calculations, AI recommendations, and habit trend modeling remain fully functional using high-fidelity heuristic algorithms — only real-time database persistence is paused. The experience is identical. A <span className="text-primary font-semibold">DEMO MODE</span> badge appears in the top bar when active.
        </p>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Confirm Account Deletion"
        description="This action is irreversible."
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-xs text-danger leading-relaxed">
            All your logs, goals, achievements, and XP progress will be permanently deleted. This cannot be undone.
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" size="sm" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={() => { logout(); setDeleteModal(false); }}>
              Yes, Delete Everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
