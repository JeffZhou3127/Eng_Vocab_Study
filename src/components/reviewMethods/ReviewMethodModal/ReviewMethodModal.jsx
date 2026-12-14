import { useEffect, useRef, useState } from "react";
import ReviewMethodCard from "../ReviewMethodCard/ReviewMethodCard.jsx";
import SetCredits from "../../studySets/SetCredits/SetCredits.jsx";
import learnIcon from "../../../assets/icons/learn.svg";
import recallIcon from "../../../assets/icons/recall.svg";
import contextIcon from "../../../assets/icons/context.svg";
import examIcon from "../../../assets/icons/exam.svg";
import "./ReviewMethodModal.css";

const reviewMethods = [
  {
    id: "learn",
    title: "Learn",
    description: "View the study set in a grid format",
    icon: learnIcon,
    color: "var(--method-learn)",
  },
  {
    id: "recall",
    title: "Recall",
    description: "Use flashcards to test your memory",
    icon: recallIcon,
    color: "var(--method-recall)",
  },
  {
    id: "context",
    title: "Context",
    description: "Practice concepts in a contextual quiz",
    icon: contextIcon,
    color: "var(--method-context)",
  },
  {
    id: "exam",
    title: "Exam",
    description: "Take a practice exam to test your knowledge",
    icon: examIcon,
    color: "var(--method-exam)",
  },
];

const ReviewMethodModal = ({ studySet, color, initialMethod, onClose, onStudy }) => {
  const dialogRef = useRef(null);
  const [selectedMethod, setSelectedMethod] = useState(
    reviewMethods.some((method) => method.id === initialMethod) ? initialMethod : null,
  );
  const selectedMethodColor = reviewMethods.find((method) => method.id === selectedMethod)?.color;

  useEffect(() => {
    const dialog = dialogRef.current;
    // Guarded because StrictMode runs effects twice in dev.
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const closeDialog = () => {
    // Fires the dialog's close event, which calls onClose.
    dialogRef.current?.close();
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      closeDialog();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="review-method-modal"
      aria-labelledby="review-method-modal-title"
      style={{ "--set-color": color }}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="review-method-modal__panel">
        <button
          type="button"
          className="review-method-modal__close"
          aria-label="Close"
          onClick={closeDialog}
        >
          ×
        </button>
        <h2 id="review-method-modal-title" className="review-method-modal__title">
          <span className="review-method-modal__highlight">Select a method of reviewing</span>
        </h2>
        <p className="review-method-modal__subtitle">{studySet.title}</p>
        <div className="review-method-modal__methods">
          {reviewMethods.map((method) => (
            <ReviewMethodCard
              key={method.id}
              title={method.title}
              description={method.description}
              icon={method.icon}
              color={method.color}
              selected={selectedMethod === method.id}
              onSelect={() => setSelectedMethod(method.id)}
            />
          ))}
        </div>
        <div className="review-method-modal__actions">
          <div className="review-method-modal__credits">
            <SetCredits credits={studySet.credits} />
          </div>
          <button
            type="button"
            className="review-method-modal__study"
            disabled={!selectedMethod}
            style={{ "--method-color": selectedMethodColor }}
            onClick={() => onStudy(selectedMethod)}
          >
            Study
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ReviewMethodModal;
