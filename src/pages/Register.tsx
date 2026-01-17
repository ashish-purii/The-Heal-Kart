import { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');


    const [registrationSuccess, setRegistrationSuccess] = useState(false);
    const [email, setEmail] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        try {
            const { data, error } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        full_name: formData.name,
                    },
                    emailRedirectTo: window.location.origin,
                },
            });

            if (error) {
                setError(error.message);
                return;
            }

            if (data.session) {
                // Session exists = No email verification required (or auto-confirmed)
                // Create Profile
                const { error: profileError } = await supabase
                    .from('profiles')
                    .insert([
                        {
                            id: data.user?.id,
                            full_name: formData.name,
                        }
                    ]);

                if (profileError) {
                    console.error("Profile creation error:", profileError);
                }

                // Redirect or show success
                // For now, let's treat it as a login
                // (You might want to redirect to / or login)
                // But since we want to handle the "Check Email" case, let's handle via state

                // Ensure we know if it was "Check Email" or "Logged In"
                // If session is present, they are logged in.
                setRegistrationSuccess(false); // No need to show "Check Email"
                // Redirect logic could go here, or simple alert
                // For consistency with Login.tsx, we might want to navigate
                window.location.href = '/';
            } else if (data.user && !data.session) {
                // User created but NO session = Email Verification Required
                setRegistrationSuccess(true);
                setEmail(formData.email);
            }
        } catch (err) {
            console.error("Registration error:", err);
            setError("An unexpected error occurred.");
        }
    };

    if (registrationSuccess) {
        return (
            <Container className="py-5">
                <Row className="justify-content-center">
                    <Col md={6} lg={5}>
                        <Card className="shadow text-center p-5">
                            <Card.Body>
                                <div className="mb-4 text-success">
                                    <i className="fas fa-envelope-open-text fa-4x"></i>
                                </div>
                                <h3 className="mb-3">Check Your Email</h3>
                                <p className="text-muted mb-4">
                                    We have sent a verification link to <strong>{email}</strong>.
                                    Please click the link to verify your account and log in.
                                </p>
                                <Button as={Link as any} to="/login" variant="primary">
                                    Go to Login
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={6} lg={5}>
                    <Card className="shadow">
                        <Card.Body className="p-5">
                            <h3 className="text-center mb-4">Create Account</h3>
                            {error && <Alert variant="danger">{error}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Full Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="name"
                                        placeholder="Enter your name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Email address</Form.Label>
                                    <Form.Control
                                        type="email"
                                        name="email"
                                        placeholder="Enter email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        name="password"
                                        placeholder="Password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label>Confirm Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        name="confirmPassword"
                                        placeholder="Confirm Password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <div className="d-grid mb-3">
                                    <Button variant="success" type="submit" size="lg">
                                        Sign Up
                                    </Button>
                                </div>

                                <div className="text-center">
                                    <Link to="/login" className="text-decoration-none">
                                        Already have an account? Login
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

export default Register;
