import { useState } from "react";
import api from "../../api/axios";

const CommentSection = ({ ticket, onUpdated }) => {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleAddComment = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await api.post(`/tickets/${ticket._id}/comments`, { message });
      setMessage("");
      onUpdated(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      style={{
        background: "#fff",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        marginTop: "24px",
      }}
    >
      <h2>Comments</h2>

      {ticket.comments?.length ? (
        <div style={{ marginBottom: "20px" }}>
          {ticket.comments.map((comment) => (
            <div
              key={comment._id}
              style={{
                borderBottom: "1px solid #eee",
                padding: "10px 0",
              }}
            >
              <p style={{ margin: "0 0 6px" }}>
                <strong>{comment.user?.name || "Unknown User"}</strong>
              </p>
              <p style={{ margin: "0 0 6px" }}>{comment.message}</p>
              <small>{new Date(comment.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      ) : (
        <p>No comments yet.</p>
      )}

      <form onSubmit={handleAddComment}>
        <textarea
          rows="3"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Add a comment"
          style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Posting..." : "Add Comment"}
        </button>
      </form>
    </section>
  );
};

export default CommentSection;