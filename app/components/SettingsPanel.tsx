'use client';

import { useState } from 'react';
import { Calendar } from './Calendar';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  arbitrageMargin: number;
  apiGainedAccess: string | null;
  onApiKeyChange: (key: string) => void;
  onArbitrageMarginChange: (margin: number) => void;
  onApiGainedAccessChange: (timestamp: string | null) => void;
  onLogout: () => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
  apiKey,
  arbitrageMargin,
  apiGainedAccess,
  onApiKeyChange,
  onArbitrageMarginChange,
  onApiGainedAccessChange,
  onLogout,
}: SettingsPanelProps) {
  const [newApiKey, setNewApiKey] = useState(apiKey);
  const [newMargin, setNewMargin] = useState(arbitrageMargin.toString());
  const [newApiGainedAccess, setNewApiGainedAccess] = useState(apiGainedAccess || '');
  const [showApiKey, setShowApiKey] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    if (newApiKey.trim() && newApiKey !== apiKey) {
      onApiKeyChange(newApiKey.trim());
    }
    const marginValue = parseFloat(newMargin);
    if (!isNaN(marginValue) && marginValue > 0 && marginValue !== arbitrageMargin) {
      onArbitrageMarginChange(marginValue);
    }
    if (newApiGainedAccess !== (apiGainedAccess || '')) {
      onApiGainedAccessChange(newApiGainedAccess.trim() || null);
    }
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Settings</h2>
          <button
            className="text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
            onClick={onClose}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* API Key */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">API Key</label>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              className="input pr-10"
              value={newApiKey}
              onChange={(e) => setNewApiKey(e.target.value)}
              placeholder="Enter your API key"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
              onClick={() => setShowApiKey(!showApiKey)}
            >
              {showApiKey ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* API Gained Access */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">API Gained Access (Optional)</label>
          <Calendar value={newApiGainedAccess} onChange={setNewApiGainedAccess} />
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Date when API access was gained. Leave empty to use server's value.
          </p>
        </div>

        {/* Arbitrage Margin */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Arbitrage Margin (%)
          </label>
          <input
            type="number"
            className="input"
            value={newMargin}
            onChange={(e) => setNewMargin(e.target.value)}
            min="0.1"
            max="20"
            step="0.1"
            placeholder="2"
          />
          <p className="text-xs text-[var(--foreground-muted)] mt-1">
            Used to estimate arbitrage costs. Default: 2%
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button className="btn btn-primary flex-1" onClick={handleSave}>
            Save Changes
          </button>
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>

        {/* Logout */}
        <div className="mt-6 pt-6 border-t border-[var(--border)]">
          <button className="btn btn-danger w-full" onClick={onLogout}>
            Disconnect Account
          </button>
          <p className="text-xs text-[var(--foreground-muted)] text-center mt-2">
            This will clear your API key and cached data
          </p>
        </div>
      </div>
    </div>
  );
}
