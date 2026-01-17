import { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [showResend, setShowResend] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMsg('');
        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                if (error.message.includes("Email not confirmed")) {
                    setError("Email not verified. Please check your inbox.");
                    setShowResend(true);
                } else {
                    setError(error.message);
                }
                setLoading(false);
                return;
            }

            if (data.user) {
                // Check if admin
                if (data.user.email === "admin@thehealkart.com") {
                    console.log("Admin login successful");
                    localStorage.setItem('userRole', 'admin');
                    navigate('/admin/dashboard');
                } else {
                    console.log("User login successful");
                    localStorage.setItem('userRole', 'user');
                    navigate('/');
                }
            }
        } catch (err) {
            console.error("Login error:", err);
            setError("An unexpected error occurred.");
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setMsg('');
        const { error } = await supabase.auth.resend({
            type: 'signup',
            email: email,
            options: {
                emailRedirectTo: window.location.origin
            }
        });
        if (error) {
            setError(error.message);
        } else {
            setMsg("Verification email resent! Please check your inbox.");
            setShowResend(false);
        }
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={6} lg={5}>
                    <Card className="shadow">
                        <Card.Body className="p-5">
                            <h3 className="text-center mb-4">Login</h3>
                            {error && <Alert variant="danger">{error}
                                {showResend && (
                                    <div className="mt-2">
                                        <Button variant="outline-danger" size="sm" onClick={handleResend}>
                                            Resend Verification Email
                                        </Button>
                                    </div>
                                )}
                            </Alert>}
                            {msg && <Alert variant="success">{msg}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3" controlId="formBasicEmail">
                                    <Form.Label>Email address</Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="Enter email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-4" controlId="formBasicPassword">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                <div className="d-grid mb-3">
                                    <Button variant="primary" type="submit" size="lg" disabled={loading}>
                                        {loading ? 'Logging in...' : 'Login'}
                                    </Button>
                                </div>

                                <div className="text-center">
                                    <Link to="/register" className="text-decoration-none">
                                        Don't have an account? Sign up
                                    </Link>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Login;
