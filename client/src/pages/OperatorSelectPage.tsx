import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FullscreenButton } from '../components/FullscreenButton';
import { OperatorAvatar } from '../components/OperatorAvatar';
import { useFullscreen } from '../hooks/useFullscreen';
import { addOperator, listOperators, setCurrentOperator, syncWdtOperators } from '../services/operatorSession';
import { api, ApiError } from '../services/api';
import { audioAlerts } from '../utils/sound';

export function OperatorSelectPage() {
  const navigate = useNavigate();
  const { isFullscreen, label, toggleFullscreen } = useFullscreen();
  const [operators, setOperators] = useState(listOperators);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSelect = (operatorId: string) => {
    audioAlerts.unlock();
    setCurrentOperator(operatorId);
    navigate('/orders');
  };

  const handleCreate = () => {
    try {
      const created = addOperator(newName);
      setOperators(listOperators());
      setCurrentOperator(created.id);
      setNewName('');
      setFormMessage(null);
      setIsAdding(false);
      navigate('/orders');
    } catch (error) {
      setFormMessage(error instanceof Error ? error.message : 'Unable to add operator.');
    }
  };

  const handleSyncWdtOperators = async () => {
    setIsSyncing(true);
    try {
      const operatorsFromWdt = await api.listWdtOperators();
      setOperators(syncWdtOperators(operatorsFromWdt));
      setFormMessage(null);
    } catch (error) {
      setFormMessage(error instanceof ApiError ? error.message : 'Unable to load WMS operators.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="page-shell operator-shell">
      <section className="panel operator-panel">
        <div className="page-heading operator-heading">
          <div>
            <p className="eyebrow">Warehouse PDA</p>
            <h1>Select Scanner</h1>
          </div>
          <div className="header-actions">
            <button type="button" className="btn btn-secondary btn-inline" onClick={() => void handleSyncWdtOperators()}>
              <span>{isSyncing ? 'Syncing' : 'Sync WMS'}</span>
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-primary"
              aria-label="Add operator"
              onClick={() => {
                setIsAdding((current) => !current);
                setFormMessage(null);
              }}
            >
              {isAdding ? <X size={16} /> : <Plus size={16} />}
            </button>
            <FullscreenButton isFullscreen={isFullscreen} label={label} onToggle={toggleFullscreen} />
          </div>
        </div>

        {isAdding ? (
          <div className="operator-create-panel">
            <input
              className="compact-input"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              onFocus={() => audioAlerts.unlock()}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleCreate();
                }
              }}
              placeholder="Enter operator name"
            />
            <button type="button" className="btn btn-primary" onClick={handleCreate}>
              Save
            </button>
            {formMessage ? <p className="operator-form-message">{formMessage}</p> : null}
          </div>
        ) : null}

        <div className="operator-grid">
          {operators.map((operator) => (
            <button
              key={operator.id}
              type="button"
              className="operator-tile"
              onClick={() => handleSelect(operator.id)}
            >
              <OperatorAvatar operator={operator} />
              <span className="operator-name">{operator.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
