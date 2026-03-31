"use client";

import { useEffect, useState, FormEvent, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Container, Row, Col, Card, Form, Button, Spinner, ListGroup, Badge, Alert } from "react-bootstrap";
import { Send, Trash2, Bot, User, MessageSquare } from "lucide-react";

type HistoryItem = {
  id: number;
  prompt: string;
  response: string;
};

export default function HomePage() {
  const [prompt, setPrompt] = useState<string>("");
  const [responseText, setResponseText] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("ai-history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse history", err);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("ai-history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (responseText) {
      endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [responseText]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setLoading(true);
    setError("");
    setResponseText("");

    try {
      const res = await fetch("/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResponseText(data.text);

      const newItem: HistoryItem = {
        id: Date.now(),
        prompt,
        response: data.text,
      };

      setHistory((prev) => [newItem, ...prev]);
      setPrompt("");
    } catch (err: any) {
      setError(err.message || "Failed to fetch AI response.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setPrompt("");
    setResponseText("");
    setError("");
    setHistory([]);
    localStorage.removeItem("ai-history");
  }

  function handleDeleteItem(e: React.MouseEvent, id: number) {
    e.stopPropagation();
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <Container className="py-5 max-w-6xl">
      <Row className="g-4">
        <Col md={8} lg={9}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Header className="bg-white border-bottom-0 pt-4 pb-0 text-center">
              <h2 className="fw-bold text-primary mb-1">AI Prompt Assistant</h2>
              <p className="text-muted small">Ask me anything, I'm here to help.</p>
            </Card.Header>
            <Card.Body className="d-flex flex-column" style={{ minHeight: "60vh" }}>
              <div className="flex-grow-1 overflow-auto bg-light rounded p-3 mb-3 border chat-history">
                {!responseText && !loading && !error && (
                  <div className="h-100 d-flex flex-column align-items-center justify-content-center text-muted">
                    <MessageSquare size={48} className="mb-3 opacity-50" />
                    <h5>Ready for your prompt...</h5>
                  </div>
                )}

                {error && (
                  <Alert variant="danger" className="mb-3">
                    <strong>Error:</strong> {error}
                  </Alert>
                )}

                {(responseText || loading) && (
                  <div className="d-flex flex-column gap-3 pb-4">
                    {prompt && (
                      <div className="align-self-end w-75">
                        <div className="bg-primary text-white rounded p-3 shadow-sm">
                          <div className="small fw-bold mb-1 d-flex align-items-center gap-2 text-white-50">
                            <User size={14} /> You
                          </div>
                          <div>{prompt}</div>
                        </div>
                      </div>
                    )}

                    <div className="align-self-start w-100">
                      <div className="response-box rounded p-3 shadow-sm border">
                        <div className="small fw-bold mb-2 text-primary d-flex align-items-center gap-2">
                          <Bot size={14} /> AI Assistant
                        </div>
                        {loading ? (
                          <div className="d-flex align-items-center text-muted">
                            <Spinner animation="border" size="sm" className="me-2" />
                            Thinking...
                          </div>
                        ) : (
                          <div className="markdown-body">
                            <ReactMarkdown>{responseText}</ReactMarkdown>
                          </div>
                        )}
                      </div>
                    </div>
                    <div ref={endOfMessagesRef} />
                  </div>
                )}
              </div>

              <Form onSubmit={handleSubmit} className="mt-auto">
                <div className="position-relative">
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (!loading) {
                          const formEvent = e as unknown as FormEvent<HTMLFormElement>;
                          handleSubmit(formEvent);
                        }
                      }
                    }}
                    placeholder="Type your prompt here... (Press Enter to send)"
                    disabled={loading}
                    className="pe-5 resize-none border-primary shadow-sm"
                    style={{ resize: "none" }}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="position-absolute bottom-0 end-0 mb-2 me-2 rounded-circle"
                    style={{ padding: "8px 10px", zIndex: 10 }}
                  >
                    {loading ? <Spinner animation="border" size="sm" /> : <Send size={18} />}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} lg={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center pt-3 pb-2">
              <h6 className="mb-0 fw-bold d-flex align-items-center gap-2">
                <MessageSquare size={16} /> History
              </h6>
              {history.length > 0 && (
                <Button variant="outline-danger" size="sm" onClick={handleClear} title="Clear history">
                  <Trash2 size={14} />
                </Button>
              )}
            </Card.Header>
            
            <ListGroup variant="flush" className="chat-history">
              {history.length === 0 ? (
                <ListGroup.Item className="text-center text-muted py-5 border-0 bg-transparent">
                  <small>No history yet</small>
                </ListGroup.Item>
              ) : (
                history.map((item) => (
                  <ListGroup.Item 
                    key={item.id} 
                    className="py-3 border-bottom"
                    style={{ cursor: "pointer" }}
                    action
                    onClick={() => {
                      setPrompt(item.prompt);
                      setResponseText(item.response);
                      setError("");
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <div className="fw-bold text-truncate" style={{ maxWidth: "85%", fontSize: "0.9rem" }}>
                        {item.prompt}
                      </div>
                      <span 
                        className="p-2 text-danger ms-2"
                        onClick={(e) => {
                          e.preventDefault();
                          handleDeleteItem(e, item.id);
                        }}
                        title="Delete message"
                        style={{ cursor: "pointer", position: "relative", zIndex: 10, margin: "-8px" }}
                      >
                        <Trash2 size={16} />
                      </span>
                    </div>
                    <div className="text-muted small text-truncate" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", whiteSpace: "normal" }}>
                      {item.response}
                    </div>
                  </ListGroup.Item>
                ))
              )}
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}