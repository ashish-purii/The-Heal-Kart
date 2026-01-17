import { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

const Prescription = () => {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [user, setUser] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setUser(user);
        } else {
            // Optional: Redirect if strict auth required, or just show alert on submit
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            alert("Please login to upload a prescription.");
            navigate('/login');
            return;
        }

        if (!file) {
            alert("Please select a file.");
            return;
        }

        setLoading(true);

        try {
            // 1. Upload to Supabase Storage
            // Path format: user_id/timestamp_filename
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}.${fileExt}`;
            const filePath = `${user.id}/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('prescriptions')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // 2. Insert record into Database
            const { error: dbError } = await supabase
                .from('prescriptions')
                .insert({
                    user_id: user.id,
                    image_url: filePath // Storing path to keep it simple, or use getPublicUrl if bucket is public
                });

            if (dbError) throw dbError;

            setSubmitted(true);
            setFile(null); // Clear file input
        } catch (error: any) {
            console.error("Upload failed:", error);
            alert("Failed to upload prescription: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow-sm">
                        <Card.Header className="bg-success text-white">
                            <h4 className="mb-0">Upload Prescription</h4>
                        </Card.Header>
                        <Card.Body>
                            <p className="text-muted mb-4">
                                Please upload a clear image of your valid prescription to proceed with your order.
                            </p>

                            {submitted ? (
                                <Alert variant="success">
                                    Prescription uploaded successfully! We will review it shortly.
                                    <br />
                                    <Button variant="outline-success" size="sm" className="mt-2" onClick={() => setSubmitted(false)}>
                                        Upload Another
                                    </Button>
                                </Alert>
                            ) : (
                                <Form onSubmit={handleSubmit}>
                                    <Form.Group controlId="formFile" className="mb-4">
                                        <Form.Label>Select Prescription Image</Form.Label>
                                        <Form.Control type="file" onChange={handleFileChange} accept="image/*" required />
                                    </Form.Group>
                                    <div className="d-grid">
                                        <Button variant="success" type="submit" size="lg" disabled={loading}>
                                            {loading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : 'Upload & Continue'}
                                        </Button>
                                    </div>
                                </Form>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Prescription;
