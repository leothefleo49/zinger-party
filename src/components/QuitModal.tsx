import { Modal } from './Modal';

export function QuitModal({ open, onClose, onLeave }: { open: boolean; onClose: () => void; onLeave: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Leave this game?"
      tone="dark"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-outline-light" onClick={onClose}>
            Keep playing
          </button>
          <button type="button" className="btn btn-coral" onClick={onLeave}>
            Leave game
          </button>
        </>
      }
    >
      <p>
        Your progress is saved on this device, so you can resume from the home screen. Heads up: if the timer is
        running right now, it keeps ticking while you’re away.
      </p>
    </Modal>
  );
}
